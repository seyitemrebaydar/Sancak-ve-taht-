"""Natural Earth kıyı verisinden (world-atlas paketi) oyunun kara maskesini üretir: python3 uret.py <world-atlas klasörü>"""
import json, sys, base64, os
from PIL import Image, ImageDraw

def halkalar(yol):
    t = json.load(open(yol)); sx, sy = t['transform']['scale']; ox, oy = t['transform']['translate']
    yaylar = []
    for a in t['arcs']:
        x = y = 0; p = []
        for dx, dy in a: x += dx; y += dy; p.append((x*sx+ox, y*sy+oy))
        yaylar.append(p)
    def halka(idx):
        p = []
        for i in idx:
            a = yaylar[i] if i >= 0 else yaylar[~i][::-1]
            p += a[1:] if p else a
        return p
    for g in t['objects']['land']['geometries']:
        for poli in ([g['arcs']] if g['type'] == 'Polygon' else g['arcs']):
            yield [halka(r) for r in poli]

def maske(yol, lon0, lon1, lat0, lat1, res):
    w, h, k = round((lon1-lon0)/res), round((lat1-lat0)/res), 3
    im = Image.new('L', (w*k, h*k), 0); d = ImageDraw.Draw(im)
    for poli in halkalar(yol):
        for n, r in enumerate(poli):
            if len(r) > 2: d.polygon([((x-lon0)/res*k, (lat1-y)/res*k) for x, y in r], fill=0 if n else 255)
    im = im.resize((w, h), Image.BOX).point(lambda v: 255 if v > 110 else 0)
    px = im.load(); out = bytearray()
    def yaz(n):
        while n >= 128: out.append(n & 127 | 128); n >>= 7
        out.append(n)
    for y in range(h):
        son, n = 0, 0
        for x in range(w):
            v = 1 if px[x, y] else 0
            if v == son: n += 1
            else: yaz(n); son, n = v, 1
        yaz(n)
    return {'w': w, 'h': h, 'lon0': lon0, 'lat1': lat1, 'res': res, 'rle': base64.b64encode(bytes(out)).decode()}, im

K = sys.argv[1]
dunya, im = maske(K+'/land-50m.json', -180, 180, -58, 78, .25)
yakin, im2 = maske(K+'/land-10m.json', 18.5, 38.5, 35, 46, .04)
with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'kara.js'), 'w') as f:
    f.write('/* Natural Earth kıyıları (kamu malı), harita/uret.py ile üretildi */\nG.KARA=' + json.dumps({'dunya': dunya, 'yakin': yakin}, separators=(',', ':')) + ';\n')
if len(sys.argv) > 2: im.save(sys.argv[2])
