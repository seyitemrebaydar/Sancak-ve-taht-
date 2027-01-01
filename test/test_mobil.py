"""Yatay zorunluluğu, yön kilidi, farklı ekran boyutları ve dokunmatik kontroller."""
from ortak import *

KUTU = """s=>[...document.querySelectorAll(s)].filter(e=>e.getClientRects().length).map(e=>{const r=e.getBoundingClientRect();
return{ad:e.id||e.textContent.trim().slice(0,16),x:r.x,y:r.y,w:r.width,h:r.height,r:r.right,b:r.bottom}})"""
SAHTE = """window.cagri=[];Element.prototype.requestFullscreen=function(){cagri.push('tam');return Promise.resolve()};
Object.defineProperty(screen,'orientation',{configurable:true,value:{lock:v=>{cagri.push(v);
return window.kilitHata?Promise.reject(new Error('yok')):Promise.resolve()}}});"""
UYARI = "getComputedStyle(document.querySelector('#cevir')).display!=='none'"
BOYUTLAR = [(797, 297), (667, 375), (780, 360), (844, 390), (915, 412), (1280, 800)]


def kucuk(L, m=47.5):
    return [f"{e['ad']} {round(e['w'])}x{round(e['h'])}" for e in L if e['h'] < m or e['w'] < m]


def disari(L, w, h):
    return [e['ad'] for e in L if e['x'] < -.5 or e['y'] < -.5 or e['r'] > w + .5 or e['b'] > h + .5]


def cakisan(L):
    return [(a['ad'], c['ad']) for i, a in enumerate(L) for c in L[i + 1:]
            if a['x'] < c['r'] - 1 and c['x'] < a['r'] - 1 and a['y'] < c['b'] - 1 and c['y'] < a['b'] - 1]


def test(b):
    (KOK / 'test/ekran').mkdir(exist_ok=True)
    o = Oyun(b, 390, 760, betik=SAHTE); q = o.q
    ok('dikey telefonda çevir uyarısı görünüyor', q(UYARI))
    o.g.locator('#kilitBtn').tap(); o.g.wait_for_timeout(300)
    ok(f"kilit düğmesi tam ekran ve yatay kilit istiyor {q('cagri')}", q('cagri') == ['tam', 'landscape'])
    q('window.kilitHata=true'); o.g.locator('#kilitBtn').tap(); o.g.wait_for_timeout(300)
    ok('kilit olmayınca açıklama görünüyor', not q("document.querySelector('#kilitNot').hidden"))
    o.yeni(); a = q('G.zaman.value'); o.g.wait_for_timeout(2000)
    ok('dikeyde oyun duruyor', q('G.zaman.value') == a)
    o.g.set_viewport_size({'width': 844, 'height': 390}); o.g.wait_for_function(f'G.zaman.value>{a}', timeout=SURE)
    ok('yataya dönünce uyarı kalkıyor ve oyun sürüyor', not q(UYARI))
    o.g.close()

    o = Oyun(b, 600, 900, dokunmatik=False)
    ok('masaüstünde dar pencere engellenmiyor', not o.q(UYARI))
    o.g.close()

    o = Oyun(b, 844, 390, betik=SAHTE)
    o.g.locator('#kurBtn').tap(); o.g.wait_for_timeout(300)
    ok("yeni oyunda yön kilidi isteniyor", o.q('cagri') == ['tam', 'landscape'])
    o.g.close()

    for w, h in BOYUTLAR:
        o = Oyun(b, w, h, betik=SAHTE); q = o.q; ad = f'{w}x{h}'  # gerçek tam ekran testte boyut değiştirmeyi engeller
        L = q(KUTU, '#giris input,#giris button')
        ok(f'{ad} açılış ekranı sığıyor {disari(L, w, h)}', not disari(L, w, h))
        s = o.yeni(); o.tik('[data-sekme=ordu]', 1200)
        panel = q(KUTU, '#panel')[0]; yaz = q(KUTU, '#panel [data-is=yaz]')
        gizli = [e['ad'] for e in yaz if e['y'] < panel['y'] or e['b'] > panel['b'] + .5 or e['r'] > panel['r'] + .5]
        kayma = q("(p=>p.scrollHeight-p.clientHeight)(document.querySelector('#panel'))")
        ok(f'{ad} ordu panelinde 7 asker satırı tam görünüyor (gizli {gizli}, kayma {kayma})', len(yaz) == 7 and not gizli and kayma <= 1)
        dugme = q(KUTU, '#nav button,#panel button,#dunyaBtn')
        m = 39.5 if h < 340 else 47.5
        ok(f'{ad} düğmeler en az {round(m)} px {kucuk(dugme, m)[:4]}', not kucuk(dugme, m))
        ok(f'{ad} taşma yok {disari(dugme + [panel], w, h)}', not disari(dugme + [panel], w, h) and q('document.documentElement.scrollWidth') <= w)
        p = q(f"Dunya.ekran({s['konum']},{w},{h})")
        ok(f"{ad} ordunun şehri panelin solunda görünüyor ({round(p['x'])} < {round(panel['x'])})", 0 < p['x'] < panel['x'])
        o.g.screenshot(path=str(KOK / f'test/ekran/ordu_{w}.png'), timeout=SURE)

        o.tik('[data-sekme=harita]', 300); o.tik('[data-is=eskiya]')
        o.g.wait_for_function('Savas.acik', timeout=SURE); o.g.wait_for_timeout(1500)
        t = q(KUTU, '#taktik button,#ustTus button')
        kayma = q("(p=>p.scrollHeight-p.clientHeight)(document.querySelector('#taktik'))")
        ok(f'{ad} taktik seçimi kaydırmadan sığıyor (kayma {kayma})', kayma <= 1 and not disari(t, w, h) and not kucuk(t, 39.5))
        o.g.screenshot(path=str(KOK / f'test/ekran/taktik_{w}.png'), timeout=SURE)
        o.tik('#baslaBtn', 1000)
        hud = q(KUTU, '#ustTus button,#joy,#vurBtn,#emirler button,#kcanDis')
        ok(f'{ad} savaş kontrolleri ekranda, çakışmıyor {disari(hud, w, h)} {cakisan(hud)[:3]}', not disari(hud, w, h) and not cakisan(hud))
        k = kucuk([e for e in hud if e['ad'] != 'kcanDis'], 39.5)
        ok(f'{ad} savaş düğmeleri en az 40 px {k}', not k)
        o.g.screenshot(path=str(KOK / f'test/ekran/savas_{w}.png'), timeout=SURE)
        if w == 844:
            j = q(KUTU, '#joy')[0]
            o.g.mouse.move(j['x'] + j['w'] / 2, j['y'] + j['h'] / 2); o.g.mouse.down(); o.g.mouse.move(j['x'] + j['w'] / 2, j['y'] + 5)
            ok('hareket çubuğu ileri veriyor', q('Savas.joy.y') < -.5)
            o.g.set_viewport_size({'width': 390, 'height': 844}); o.g.wait_for_timeout(500)
            ok('savaşta dikeye dönünce çubuk bırakılıyor', q('Savas.joy.y') == 0 and q(UYARI))
            o.g.mouse.up()
        o.g.close()


calistir(test)
