"""Sancak ve Taht modelleri.  Çalıştırma:  blender -b -P modeller.py   (ya da: python3 modeller.py, bpy kuruluyken)
Üretir: ../modeller.js (oyunun okuduğu), sancak_modeller.blend, onizleme.png
Koordinatlar oyundaki gibidir: x sağ, y yukarı, z ileri."""
import bpy, bmesh, math, random, json, base64, os, array
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

YOL = os.path.dirname(os.path.abspath(__file__))
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)

def lin(h):
    f = lambda c: c/12.92 if c <= .04045 else ((c+.055)/1.055)**2.4
    return tuple(f(int(h[i:i+2], 16)/255) for i in (1, 3, 5))
B = lambda p: Vector((p[0], -p[2], p[1]))      # oyun -> Blender
O = lambda v: (v.x, v.z, -v.y)                 # Blender -> oyun
BEYAZ = '#ffffff'

class P:
    """parça: köşeler (Blender uzayı), yüzler, her köşeye renk"""
    def __init__(s, v, f, c, kapali=True):
        s.v, s.f = v, f
        s.c = c if isinstance(c, list) else [lin(c)]*len(v)
        if kapali:
            bm = bmesh.new(); vs = [bm.verts.new(p) for p in v]
            for q in f: bm.faces.new([vs[i] for i in q])
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
            bm.verts.index_update()
            s.f = [[x.index for x in q.verts] for q in bm.faces]; bm.free()

def halka_ag(halkalar, renkler, kapak=True):
    n = len(halkalar[0]); v = [p for h in halkalar for p in h]; f = []
    for j in range(len(halkalar)-1):
        for i in range(n):
            a, b = j*n+i, j*n+(i+1) % n; f.append([a, b, b+n, a+n])
    if kapak:
        f.append(list(range(n))[::-1]); f.append(list(range((len(halkalar)-1)*n, len(halkalar)*n)))
    return P(v, f, [lin(k) for k in renkler for _ in range(n)])

def torna(halkalar, renk, n=10, dalga=0, dilim=0):
    """dikey eksende döndürme. halka: (y, rx, rz[, cx, cz, renk])"""
    H, R = [], []
    for h in halkalar:
        y, rx, rz = h[:3]; cx, cz = (h[3], h[4]) if len(h) > 4 else (0, 0)
        halka = []
        for i in range(n):
            a = i/n*math.tau; k = 1 + (dalga*math.cos(a*dilim) if dilim else 0)
            halka.append(B((cx+math.cos(a)*rx*k, y, cz+math.sin(a)*rz*k)))
        H.append(halka); R.append(h[5] if len(h) > 5 else renk)
    return halka_ag(H, R)

def boru(yol, yaricap, renk, n=8, basik=1.0):
    """yol boyunca tüp; renk tek ya da nokta başına liste"""
    pts = [B(p) for p in yol]; H = []
    for j, p in enumerate(pts):
        t = (pts[min(j+1, len(pts)-1)] - pts[max(j-1, 0)]).normalized()
        a = t.orthogonal() if abs(t.x) > .9 else Vector((1, 0, 0)) - t*t.x
        a.normalize(); b = t.cross(a)
        r = yaricap[j]
        H.append([p + a*math.cos(i/n*math.tau)*r + b*math.sin(i/n*math.tau)*r*basik for i in range(n)])
    return halka_ag(H, renk if isinstance(renk, list) else [renk]*len(pts))

def kure(m, r, renk, alt=1, puruz=0):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=alt, radius=1)
    bm.verts.index_update(); v = []
    for x in bm.verts:
        k = 1 + (random.random()-.5)*puruz
        v.append(B(m) + Vector((x.co.x*r[0]*k, x.co.y*r[2]*k, x.co.z*r[1]*k)))
    f = [[x.index for x in q.verts] for q in bm.faces]; bm.free()
    return P(v, f, renk)

def kutu(m, o, renk, pah=.012, don=(0, 0, 0)):
    """pahlı kutu"""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=(o[0], o[2], o[1]), verts=bm.verts)
    if pah: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=pah, segments=1, affect='EDGES', profile=.5)
    R = Matrix.Rotation(don[0], 4, 'X') @ Matrix.Rotation(don[1], 4, 'Z') @ Matrix.Rotation(-don[2], 4, 'Y')
    bm.verts.index_update()
    v = [B(m) + R @ x.co for x in bm.verts]; f = [[x.index for x in q.verts] for q in bm.faces]; bm.free()
    return P(v, f, renk)

def nesne(ad, parcalar, keskin=42):
    v, f, c = [], [], []
    for p in parcalar:
        o = len(v); v += p.v; f += [[i+o for i in q] for q in p.f]; c += p.c
    me = bpy.data.meshes.new(ad); me.from_pydata(v, [], f); me.update()
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.triangulate(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    for q in me.polygons: q.use_smooth = True
    me.set_sharp_from_angle(angle=math.radians(keskin))
    ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    for i, k in enumerate(c): ca.data[i].color = (*k, 1)
    ob = bpy.data.objects.new(ad, me); bpy.context.collection.objects.link(ob)
    return ob

def yogur(parcalar, voksel, ucgen, renk_fn):
    """Blender voxel remesh + yumuşatma + sadeleştirme: organik gövdeler için"""
    ob = nesne('gecici', parcalar)
    r = ob.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = voksel
    s = ob.modifiers.new('s', 'SMOOTH'); s.iterations = 6; s.factor = .6
    def sonuc():
        dg = bpy.context.evaluated_depsgraph_get()
        return bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    me = sonuc(); me.calc_loop_triangles()
    d = ob.modifiers.new('d', 'DECIMATE'); d.ratio = min(1, ucgen/len(me.loop_triangles))
    bpy.data.meshes.remove(me); me = sonuc()
    v = [x.co.copy() for x in me.vertices]; f = [list(q.vertices) for q in me.polygons]
    c = [lin(renk_fn(O(p))) for p in v]
    bpy.data.meshes.remove(me); bpy.data.objects.remove(ob)
    return P(v, f, c)

# ---------------- ASKER ----------------
M = {}
def govde():
    L = [torna([(.56,.34,.27),(.60,.345,.27),(.74,.27,.21),(.90,.215,.165),(1.02,.235,.17),(1.18,.29,.185),(1.31,.29,.17),(1.39,.17,.13),(1.45,.09,.09)], BEYAZ, 12, .05, 6),
         torna([(.56,.352,.278),(.615,.356,.28)], '#d9b86a', 12, .05, 6),
         kutu((0,1.13,.180),(.045,.42,.02),'#d9b86a'),
         kure((.29,1.31,0),(.11,.10,.11),BEYAZ), kure((-.29,1.31,0),(.11,.10,.11),BEYAZ),
         boru([(.31,1.30,0),(.37,1.10,-.01),(.39,.93,.02)],[.085,.068,.055],BEYAZ,8),
         torna([(.90,.062,.062,.39,.02),(.94,.068,.068,.39,.015)], '#d9b86a', 8)]
    for y in (1.02, 1.13, 1.24):
        L += [kutu((.06,y,.180),(.075,.022,.018),'#d9b86a',.004), kutu((-.06,y,.180),(.075,.022,.018),'#d9b86a',.004)]
    M['govde'] = nesne('govde', L)

def ten():
    deri = '#c9936c'
    L = [kure((0,1.57,.005),(.14,.155,.14),deri,2),
         boru([(0,1.60,.130),(0,1.555,.168),(0,1.54,.145)],[.018,.028,.02],deri,6),
         kure((.052,1.595,.128),(.022,.014,.012),'#2a1c14'), kure((-.052,1.595,.128),(.022,.014,.012),'#2a1c14'),
         kutu((.055,1.625,.132),(.065,.018,.02),'#3a2618',.004), kutu((-.055,1.625,.132),(.065,.018,.02),'#3a2618',.004),
         yogur([kure((0,1.485,.085),(.095,.085,.07),'#3a2618',2), kure((.085,1.525,.05),(.05,.06,.06),'#3a2618'), kure((-.085,1.525,.05),(.05,.06,.06),'#3a2618')], .025, 110, lambda p: '#35231a'),
         boru([(-.075,1.50,.125),(0,1.522,.148),(.075,1.50,.125)],[.008,.022,.008],'#2a1a10',6),
         torna([(1.40,.075,.075),(1.47,.07,.07)], deri, 8),
         kure((.39,.86,.035),(.052,.065,.05),deri),
         torna([(.865,.228,.180),(.945,.230,.180)], '#7a5a28', 12),
         kutu((0,.905,.183),(.085,.07,.025),'#e2b340'),
         kutu((-.21,.80,.10),(.04,.30,.07),'#4a2c18',.012,(0,0,.15))]
    M['ten'] = nesne('ten', L)

def uzuvlar():
    M['kol'] = nesne('kol', [kure((0,0,0),(.11,.11,.11),BEYAZ),
        boru([(0,0,0),(-.012,-.20,-.012),(0,-.30,0),(0,-.47,.008)],[.098,.072,.07,.052],BEYAZ,8),
        torna([(-.485,.062,.062),(-.435,.066,.066)], '#d9b86a', 8),
        kure((0,-.54,.008),(.055,.07,.058),'#c9936c')])
    M['bacak'] = nesne('bacak', [boru([(0,.02,0),(0,-.20,.012),(0,-.36,.02)],[.115,.092,.07],'#7a6650',8),
        torna([(-.70,.07,.075),(-.52,.072,.08),(-.40,.088,.094),(-.35,.096,.10,0,.012)], '#3b2618', 10),
        boru([(0,-.70,-.02),(0,-.72,.07),(0,-.735,.17)],[.07,.062,.028],'#2c1c12',8, .7)])
    M['kaftan'] = nesne('kaftan', [
        torna([(.02,.47,.40),(.07,.465,.395),(.40,.36,.30),(.80,.25,.20),(.92,.22,.17),(1.00,.22,.17)], BEYAZ, 18, .055, 9),
        torna([(.02,.482,.41),(.085,.478,.406)], '#e8c060', 18, .055, 9),
        boru([(0,.07,.425),(0,.45,.33),(0,.80,.215),(0,.98,.185)],[.028,.026,.022,.02],'#e8c060',6,.4)])

def silahlar():
    # kılıç (kilij): eğri, uca doğru genişleyen namlu
    y = -.54
    M['kilic'] = nesne('kilic', [
        boru([(0,y,.06),(0,y-.004,.35),(0,y+.012,.62),(0,y+.055,.83),(0,y+.11,.99),(0,y+.165,1.07)],[.036,.038,.042,.062,.045,.004],'#e8edf2',6,.16),
        kutu((0,y,.07),(.05,.20,.035),'#c89838'),
        boru([(0,y,-.10),(0,y,.06)],[.022,.022],'#3a2414',6),
        kure((0,y-.012,-.115),(.032,.04,.032),'#c89838')], 35)
    e = .35; d = lambda t: (0, -.30+t*math.cos(e), .40+t*math.sin(e))
    M['mizrak'] = nesne('mizrak', [boru([d(-1.3), d(1.3)],[.028,.026],'#8a6438',6),
        boru([d(1.30), d(1.40), d(1.66)],[.028,.062,.003],'#d8dde2',6,.3),
        boru([d(1.20), d(1.31)],[.038,.038],'#c89838',6),
        boru([d(1.22), (0,d(1.22)[1]-.16,d(1.22)[2]-.02)],[.045,.01],'#b02a22',6,.4)])
    yol = [(0,-.55+a, b) for a, b in [(-.56,-.10),(-.50,-.135),(-.34,-.02),(-.15,.045),(0,.02),(.15,.045),(.34,-.02),(.50,-.135),(.56,-.10)]]
    M['yay'] = nesne('yay', [boru(yol,[.012,.018,.028,.032,.038,.032,.028,.018,.012],'#8a5a30',6),
        boru([(0,-.55,.02),(0,-.548,.022)],[.043,.043],'#3a2414',6),
        boru([yol[1], (0,-.55,-.135), yol[-2]],[.004,.004,.004],'#eee6d0',3)])
    c = (.46,1.02); n = 16
    halka = lambda r, z, k: ([B((c[0]+math.cos(i/n*math.tau)*r, c[1]+math.sin(i/n*math.tau)*r, z)) for i in range(n)], k)
    hk = [halka(.31,.085,'#8a6438'), halka(.34,.11,'#b08830'), halka(.305,.135,'#b08830'), halka(.29,.128,BEYAZ),
          halka(.19,.165,BEYAZ), halka(.175,.172,'#e8c060'), halka(.15,.176,BEYAZ), halka(.085,.19,BEYAZ), halka(.07,.215,'#ffd070'), halka(.012,.265,'#ffd070')]
    M['kalkan'] = nesne('kalkan', [halka_ag([h for h, _ in hk], [k for _, k in hk])], 35)

def basliklar():
    celik, altin = '#c8ccd2', '#c9a040'
    M['h_bork'] = nesne('h_bork', [
        torna([(1.665,.162,.162),(1.73,.165,.165)], altin, 12),
        torna([(1.73,.152,.152),(1.92,.158,.15),(2.03,.168,.14,0,-.02),(2.08,.13,.09,0,-.06)], '#f2efe6', 12),
        boru([(0,2.06,-.08),(0,1.98,-.21),(0,1.80,-.245),(0,1.56,-.235),(0,1.36,-.245)],[.11,.14,.135,.125,.09],'#f2efe6',8,.28),
        kutu((0,1.80,.158),(.05,.20,.035),altin),
        kure((0,1.93,.168),(.022,.07,.014),'#b02a22')])
    M['h_migfer'] = nesne('h_migfer', [
        torna([(1.62,.168,.168),(1.66,.172,.172)], '#a87830', 12),
        torna([(1.66,.165,.165),(1.73,.158,.158),(1.81,.115,.115),(1.87,.055,.055),(1.91,.018,.018),(1.97,.022,.022),(2.0,.002,.002)], celik, 12),
        boru([(0,1.66,.172),(0,1.56,.182)],[.018,.014],celik,5),
        torna([(1.43,.185,.16,0,-.045),(1.52,.172,.15,0,-.04),(1.64,.162,.14,0,-.035)], '#8d939b', 12)], 35)
    M['h_sorguc'] = nesne('h_sorguc', [
        torna([(1.615,.172,.172),(1.665,.176,.176)], altin, 16),
        torna([(1.665,.17,.17),(1.75,.158,.158),(1.85,.108,.108),(1.94,.04,.04),(2.02,.022,.022)], '#e0e4ea', 16, .07, 8),
        kure((0,2.04,0),(.035,.035,.035),altin),
        boru([(0,2.05,0),(0,2.19,-.04),(0,2.25,-.13),(0,2.20,-.24)],[.02,.055,.05,.004],'#c03028',6,.6),
        boru([(0,1.66,.176),(0,1.54,.188)],[.02,.015],altin,5),
        torna([(1.43,.19,.165,0,-.045),(1.52,.178,.155,0,-.04),(1.63,.166,.145,0,-.035)], '#9aa0a8', 12)], 35)
    M['h_kulah'] = nesne('h_kulah', [
        boru([(0,1.65,0),(0,1.77,0),(0,1.88,-.015),(0,1.96,-.07),(0,1.98,-.14)],[.165,.135,.085,.045,.006],'#a83228',10),
        torna([(1.635,.175,.175),(1.66,.192,.192),(1.70,.185,.185),(1.72,.165,.165)], '#d8cfb8', 14, .045, 7)])
    def sarik(ad, y0, rb, h, tepe, sorgucu=False):
        hk = []
        for i in range(7):
            t = i/6; r = rb*(.80+.32*math.sin(math.pi*(t*.82+.09)))
            hk.append((y0+h*t, r, r))
        L = [torna(hk, '#f1ede2', 18, .04, 9)]
        for k, e in enumerate((-.32, .30, -.14)):
            yy = y0+h*(.28+.24*k); r = rb*(1.09-.05*k)
            L.append(boru([(math.cos(a/14*math.tau)*r, yy+math.cos(a/14*math.tau)*e*r, math.sin(a/14*math.tau)*r) for a in range(15)], [.028]*15, '#e4ded0', 5))
        L.append(kure((0,y0+h,0),(rb*.55,rb*.5,rb*.55),tepe,2))
        if sorgucu:
            L += [kure((0,y0+h*.5,rb*1.14),(.035,.045,.02),'#e2b340'), kure((0,y0+h*.5,rb*1.17),(.017,.022,.012),'#b01830'),
                  boru([(0,y0+h*.55,rb*1.13),(0,y0+h+.12,rb*.85),(0,y0+h+.20,rb*.35)],[.012,.04,.004],'#f4f1e8',6,.45)]
        M[ad] = nesne(ad, L)
    sarik('h_sarik', 1.645, .175, .15, '#a83228')
    sarik('h_kavuk', 1.645, .235, .30, '#1f6a50', True)
    M['h_kalpak'] = nesne('h_kalpak', [
        yogur([torna([(1.65,.19,.19),(1.70,.205,.205),(1.82,.185,.185),(1.87,.12,.12)], '#3b2a1c', 14)], .035, 170,
              lambda p: random.choice(['#3b2a1c','#4a3424','#2e2016'])),
        torna([(1.86,.13,.13),(1.93,.09,.09),(1.96,.02,.02)], '#8a2a22', 10)], 75)

# ---------------- AT ----------------
def at():
    don, koyu = '#6b4428', '#241810'
    def renk(p):
        x, y, z = p
        if z > 1.42 and y < 1.92: return '#3a271c'                       # burun
        if z > 1.12 and y > 1.9 and abs(x) < .045: return '#e8e0d0'      # akıtma
        if y < .95: return '#5a3822'
        return random.choice(['#6b4428','#6e472a','#684127'])
    r = lambda m, o: kure(m, o, don, 3)
    beden = yogur([r((0,1.17,0),(.36,.36,.62)), r((0,1.20,.48),(.34,.40,.40)), r((0,1.23,-.55),(.37,.39,.42)),
        boru([(0,1.28,.55),(0,1.58,.86),(0,1.88,1.04),(0,2.02,1.12)],[.30,.20,.145,.12],don,12,.72),
        boru([(0,2.04,1.08),(0,1.92,1.31),(0,1.78,1.46),(0,1.72,1.53)],[.15,.125,.082,.075],don,12,.8),
        r((.17,1.12,.55),(.13,.24,.15)), r((-.17,1.12,.55),(.13,.24,.15)),
        r((.20,1.14,-.60),(.15,.27,.20)), r((-.20,1.14,-.60),(.15,.27,.20))], .045, 1100, renk)
    L = [beden]
    for s in (1, -1):
        L += [boru([(s*.075,2.10,1.10),(s*.095,2.20,1.09),(s*.11,2.29,1.07)],[.045,.035,.004],don,6,.55),
              kure((s*.108,1.99,1.23),(.022,.028,.032),'#0e0a08'),
              kure((s*.04,1.73,1.56),(.018,.022,.016),'#120c08'),
              boru([(s*.105,1.81,1.42),(s*.135,2.02,1.13),(0,2.19,1.07)],[.012,.012,.012],'#8a1f22',5),
              boru([(s*.10,1.80,1.42),(s*.30,1.72,.80),(s*.22,1.78,.30)],[.009,.009,.009],'#3a1a12',4),
              boru([(s*.42,1.42,.0),(s*.45,1.02,.02)],[.012,.012],'#2a1a10',4),
              kutu((s*.45,.97,.02),(.05,.09,.11),'#b8bec6')]
    L.append(boru([(0,2.14,1.02),(0,2.06,.92),(0,1.88,.78),(0,1.66,.60),(0,1.52,.44)],[.03,.085,.11,.095,.025],koyu,8,.45))
    L.append(boru([(0,2.20,1.10),(0,2.13,1.21),(0,2.02,1.27)],[.035,.038,.006],koyu,6,.5))
    L.append(boru([(0,1.45,-.90),(0,1.42,-1.05),(0,1.15,-1.17),(0,.80,-1.20),(0,.52,-1.16)],[.055,.11,.14,.115,.012],koyu,8,.75))
    # haşa (örtü), eyer
    n = 12
    def yay(z, rx, ry, renk):
        dis = [B((math.cos(a)*rx, 1.18+math.sin(a)*ry, z)) for a in [math.pi*(-.10+1.20*i/(n-1)) for i in range(n)]]
        ic = [B((math.cos(a)*(rx-.03), 1.18+math.sin(a)*(ry-.03), z)) for a in [math.pi*(-.10+1.20*i/(n-1)) for i in range(n)]]
        return dis+ic[::-1], renk
    hk = [yay(z, rx, ry, k) for z, rx, ry, k in [(-.50,.415,.405,'#e2b340'),(-.43,.42,.41,'#e2b340'),(-.429,.42,.41,'#8a1f22'),
          (.30,.39,.39,'#8a1f22'),(.301,.39,.39,'#e2b340'),(.37,.385,.385,'#e2b340')]]
    L.append(halka_ag([h for h, _ in hk], [k for _, k in hk]))
    L += [kutu((0,1.585,-.06),(.34,.07,.44),'#4a2414',.03), boru([(-.14,1.60,.17),(0,1.70,.18),(.14,1.60,.17)],[.035,.045,.035],'#5a2c18',6),
          boru([(-.16,1.60,-.29),(0,1.71,-.31),(.16,1.60,-.29)],[.04,.055,.04],'#5a2c18',6),
          boru([(0,1.55,.62),(0,1.30,.88),(0,1.14,.90)],[.014,.016,.035],'#e2b340',5)]
    M['at'] = nesne('at', L, 55)
    M['atbacak'] = nesne('atbacak', [
        boru([(0,.06,0),(0,-.20,.01),(0,-.46,-.01),(0,-.53,0),(0,-.60,0),(0,-.90,0),(0,-.96,.02)],
             [.125,.085,.056,.066,.045,.042,.058],['#6b4428','#684127','#5e3a22','#5e3a22','#4a2e1a','#3a2416','#3a2416'],8),
        torna([(-1.055,.09,.10,0,.03),(-.955,.066,.072,0,.022)], '#171009', 10)], 50)

# ---------------- TOP, AĞAÇ ----------------
def top():
    # namlu: eksen z, oyun içinde y=1.35, z=.3 merkezli ve hafif kalkık
    n = 20
    def cember(z, r, k):
        return [B((math.cos(i/n*math.tau)*r, math.sin(i/n*math.tau)*r, z)) for i in range(n)], k
    prof = [(-2.02,.05),(-1.96,.16),(-1.84,.13),(-1.82,.40),(-1.78,.66),(-1.62,.66),(-1.60,.60),(-.75,.58),(-.73,.64),(-.60,.64),(-.58,.54),
            (.55,.48),(.57,.55),(.68,.55),(.70,.45),(1.45,.42),(1.47,.54),(1.80,.54),(1.80,.30)]
    hk = [cember(z, r, BEYAZ) for z, r in prof] + [cember(1.801,.295,'#181412'), cember(1.45,.27,'#181412')]
    M['namlu'] = nesne('namlu', [halka_ag([h for h, _ in hk], [k for _, k in hk])], 32)
    L = []
    for s in (1, -1):
        L.append(kutu((s*.62,.72,-.45),(.24,.42,3.0),BEYAZ,.04))
        tek = [B((s*.86+dx, .75+math.sin(i/18*math.tau)*r, -.2+math.cos(i/18*math.tau)*r)) for dx, r in [(0,0)] for i in range(18) for _ in [0]]
        jant = []
        for dx, r in [(-.11,.60),(-.11,.78),(.11,.78),(.11,.60),(-.11,.60)]:
            jant.append([B((s*.90+dx, .78+math.sin(i/18*math.tau)*r, -.2+math.cos(i/18*math.tau)*r)) for i in range(18)])
        L.append(halka_ag(jant, [BEYAZ]*5, False))
        for i in range(8):
            a = i/8*math.tau
            L.append(boru([(s*.90,.78,-.2),(s*.90,.78+math.sin(a)*.66,-.2+math.cos(a)*.66)],[.06,.048],BEYAZ,6))
        L.append(boru([(s*.76,.78,-.2),(s*1.08,.78,-.2)],[.17,.14],'#77706a',10))
    for z in (-1.7, .1, .9): L.append(kutu((0,.62,z),(1.1,.2,.24),BEYAZ,.03))
    M['kundak'] = nesne('kundak', L)

def agaclar():
    govde = '#53392a'
    hk, renk = [], []
    L = [boru([(0,0,0),(0,.9,0),(0,2.4,0)],[.22,.15,.08],govde,6)]
    for i in range(5):
        y = 1.05+i*.55; r = 1.35-i*.22; n = 11
        alt = [B((math.cos(a/n*math.tau+i)*r*(1 if a % 2 == 0 else .72), y+(0 if a % 2 == 0 else .14), math.sin(a/n*math.tau+i)*r*(1 if a % 2 == 0 else .72))) for a in range(n)]
        uc = [B((math.cos(a/n*math.tau+i)*.03, y+.85, math.sin(a/n*math.tau+i)*.03)) for a in range(n)]
        L.append(halka_ag([alt, uc], ['#2b4a2c', '#4a6e3c']))
    M['cam'] = nesne('cam', L, 30)
    def yaprak(kumeler, ucgen):
        return yogur([kure(m, (r, r*.82, r), '#4c6b2c', 2, .35) for m, r in kumeler], .16, ucgen,
            lambda p: random.choice(['#48662a','#57752f','#3f5d28']) if p[1] < 3.1 else random.choice(['#667f34','#5d7a31']))
    for ad, k in (('mese', [((0,2.7,0),1.1),((.95,2.35,.2),.7),((-.9,2.45,-.3),.75),((.1,3.55,.3),.7),((-.2,2.4,.9),.6)]),
                  ('mese2', [((0,2.5,0),.95),((.6,3.1,-.4),.75),((-.75,2.9,.3),.7),((.3,2.3,.8),.65)])):
        M[ad] = nesne(ad, [boru([(0,0,0),(.05,.9,0),(0,1.9,0)],[.28,.17,.13],govde,7),
            boru([(.02,1.3,0),(.6,2.0,.1),(.9,2.3,.2)],[.11,.07,.04],govde,5),
            boru([(.02,1.5,0),(-.5,2.2,-.2),(-.8,2.5,-.3)],[.10,.06,.04],govde,5), yaprak(k, 260)], 60)
    M['cali'] = nesne('cali', [yogur([kure((0,.35,0),(.5,.42,.5),'#587038',2,.4), kure((.45,.28,.2),(.36,.3,.36),'#46612f',2,.4),
        kure((-.38,.3,-.2),(.38,.33,.38),'#46612f',2,.4)], .1, 110, lambda p: random.choice(['#587038','#4a652f','#65803c']))], 60)

for f in (govde, ten, uzuvlar, silahlar, basliklar, at, top, agaclar): f()

# ---------------- AMBIENT OCCLUSION PİŞİRME ----------------
def pisir(ob, guc, menzil, yer_golge=False):
    me = ob.data
    bvh = BVHTree.FromPolygons([v.co for v in me.vertices], [list(p.vertices) for p in me.polygons])
    normal = [v.normal.copy() for v in me.vertices]
    yonler = []
    for i in range(48):
        z = 1-2*(i+.5)/48; a = i*2.39996; r = math.sqrt(1-z*z); yonler.append(Vector((r*math.cos(a), r*math.sin(a), z)))
    ca = me.color_attributes['Col']
    for i, v in enumerate(me.vertices):
        n = normal[i]; top_, vur = 0, 0
        for d in yonler:
            k = d.dot(n)
            if k <= .15: continue
            top_ += k
            if bvh.ray_cast(v.co + n*.006, d, menzil)[0] is not None: vur += k
        ao = 1 - guc*(vur/top_ if top_ else 0)
        if yer_golge: ao *= .72 + .28*min(1, max(0, v.co.z/2.2))
        c = ca.data[i].color; ca.data[i].color = (c[0]*ao, c[1]*ao, c[2]*ao, 1)

for ad, ob in M.items():
    agac = ad in ('cam', 'mese', 'mese2', 'cali')
    pisir(ob, .6 if agac else .55, 1.2 if agac else .3, agac)

# ---------------- OYUNA DIŞA AKTAR ----------------
def srgb(c): return 12.92*c if c <= .0031308 else 1.055*c**(1/2.4)-.055
def b64(tip, veri): return base64.b64encode(array.array(tip, veri).tobytes()).decode()
def hafif(ob, oran):
    """Blender Decimate ile telefon için hafif sürüm"""
    d = ob.modifiers.new('d', 'DECIMATE'); d.ratio = oran; d.use_collapse_triangulate = True
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    ob.modifiers.remove(d); me.set_sharp_from_angle(angle=math.radians(48))
    return me
ORAN = {'govde':.45, 'ten':.4, 'kaftan':.55, 'kalkan':.45, 'bacak':.6, 'h_bork':.6, 'h_migfer':.55, 'h_sorguc':.5, 'h_kulah':.65,
        'h_sarik':.32, 'h_kavuk':.35, 'h_kalpak':.6, 'at':.45, 'namlu':.5, 'kundak':.5, 'cam':.5, 'mese':.36, 'mese2':.36, 'cali':.5}
aktar = [(ad, ob.data) for ad, ob in M.items()] + [(ad+'_az', hafif(M[ad], o)) for ad, o in ORAN.items()]
cikti, rapor = {}, {}
for ad, me in aktar:
    ca = me.color_attributes['Col']; cn = me.corner_normals
    harita, P_, N_, C_, I_ = {}, [], [], [], []
    for poly in me.polygons:
        for li in poly.loop_indices:
            vi = me.loops[li].vertex_index
            p = tuple(round(x*4096) for x in O(me.vertices[vi].co))
            n = tuple(max(-127, min(127, round(x*127))) for x in O(cn[li].vector))
            c = tuple(min(255, round(srgb(x)*255)) for x in ca.data[vi].color[:3])
            k = (p, n, c)
            if k not in harita:
                harita[k] = len(harita); P_ += p; N_ += n; C_ += c
            I_.append(harita[k])
    assert len(harita) < 65536
    cikti[ad] = {'p': b64('h', P_), 'n': b64('b', N_), 'c': b64('B', C_), 'i': b64('H', I_)}
    rapor[ad] = len(I_)//3
with open(os.path.join(YOL, '..', 'modeller.js'), 'w') as f:
    f.write('/* Blender ile üretildi: blender/modeller.py */\nG.MODEL=' + json.dumps(cikti, separators=(',', ':')) + ';\n')
print('UCGEN', rapor)

# ---------------- ÖNİZLEME SAHNESİ + .blend ----------------
mat = bpy.data.materials.new('kose_rengi'); mat.use_nodes = True
nt = mat.node_tree; bsdf = nt.nodes['Principled BSDF']
at_ = nt.nodes.new('ShaderNodeAttribute'); at_.attribute_name = 'Col'
nt.links.new(at_.outputs['Color'], bsdf.inputs['Base Color']); bsdf.inputs['Roughness'].default_value = .65
for ob in M.values():
    ob.data.materials.append(mat); bpy.context.collection.objects.unlink(ob)
parcalar = bpy.data.collections.new('Parcalar (oyuna aktarilan)'); bpy.context.scene.collection.children.link(parcalar)
for ob in M.values(): parcalar.objects.link(ob); ob.hide_render = True; ob.hide_viewport = True
vitrin = bpy.data.collections.new('Vitrin'); bpy.context.scene.collection.children.link(vitrin)
def koy(ad, m, boya=None, ek=(0,0,0), rx=0):
    ob = M[ad].copy()
    if boya:
        ob.data = ob.data.copy(); k = lin(boya)
        for d in ob.data.color_attributes['Col'].data: c = d.color; d.color = (c[0]*k[0], c[1]*k[1], c[2]*k[2], 1)
    ob.hide_render = ob.hide_viewport = False; vitrin.objects.link(ob)
    ob.matrix_world = m @ Matrix.Translation(B(ek)) @ Matrix.Rotation(rx, 4, 'X')
def asker(x, z, don, baslik, silah, boya, kalkan=False, kaftan=False, atli=False):
    kok = Matrix.Translation(B((x,0,z))) @ Matrix.Rotation(don, 4, 'Z'); ust = kok
    if atli:
        koy('at', kok)
        for i in range(4): koy('atbacak', kok, ek=(.24 if i % 2 else -.24, 1.05, .55 if i < 2 else -.55), rx=[-.25,.2,.25,-.2][i])
        ust = kok @ Matrix.Translation(B((0,.82,-.05)))
    koy('govde', ust, boya); koy('ten', ust); koy(baslik, ust)
    if kaftan: koy('kaftan', ust, boya)
    else:
        for s in (-1, 1): koy('bacak', ust, ek=(s*(.34 if atli else .13), .76, .08 if atli else 0), rx=-.45 if atli else 0)
    kol = ust @ Matrix.Translation(B((-.34,1.34,0))) @ Matrix.Rotation(-1.35 if silah == 'yay' else -.25, 4, 'X')
    koy('kol', kol, boya)
    if silah: koy(silah, kol)
    if kalkan: koy('kalkan', ust, boya)
K, Y = '#b3261e', '#1f6a50'
asker(-4.4, 0, .3, 'h_kavuk', None, Y, kaftan=True)
asker(-3.0, .5, .25, 'h_bork', 'kilic', K, True)
asker(-1.6, 0, .15, 'h_migfer', 'mizrak', K, True)
asker(-.2, .5, -.5, 'h_sarik', 'yay', K)
asker(1.7, 0, -.75, 'h_sorguc', 'mizrak', K, True, atli=True)
asker(3.9, .6, -.9, 'h_kalpak', 'kilic', '#2a4a8a', atli=True)
kok = Matrix.Translation(B((6.6,0,-.8))) @ Matrix.Rotation(-.8, 4, 'Z')
for ad, ek, eg, k in (('namlu',(0,1.35,.3),.14,'#b8894a'), ('kundak',(0,0,0),0,'#8c603a')):
    koy(ad, kok @ Matrix.Translation(B(ek)) @ Matrix.Rotation(-eg, 4, 'X'), k)
for ad, x, z in (('cam',-6.5,-4),('mese',-3,-5),('mese2',1.5,-5.5),('cam',5,-5),('cali',-5.4,-1.5),('cali',.6,-2.5)):
    koy(ad, Matrix.Translation(B((x,0,z))))
zemin = nesne('zemin', [kutu((0,-.06,-3),(60,.1,40),'#8f9a62',0)]); zemin.data.materials.append(mat)
sc = bpy.context.scene
cam = bpy.data.objects.new('kamera', bpy.data.cameras.new('kamera')); sc.collection.objects.link(cam); sc.camera = cam
cam.location = B((.9, 4.6, 15.5)); cam.rotation_euler = (B((.9,1.35,-1)) - cam.location).to_track_quat('-Z','Y').to_euler(); cam.data.lens = 48
gun = bpy.data.objects.new('gunes', bpy.data.lights.new('gunes','SUN')); sc.collection.objects.link(gun)
gun.data.energy = 3.2; gun.data.color = (1,.9,.76); gun.data.angle = .1; gun.rotation_euler = (math.radians(48), math.radians(-28), 0)
w = bpy.data.worlds.new('gok'); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs[0].default_value = (*lin('#b9cbe6'), 1); w.node_tree.nodes['Background'].inputs[1].default_value = .75
sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; sc.render.resolution_x, sc.render.resolution_y = 1600, 800
sc.view_settings.view_transform = 'Standard'
sc.render.filepath = os.path.join(YOL, 'onizleme.png')
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(YOL, 'sancak_modeller.blend'), compress=True)
bpy.ops.render.render(write_still=True)
