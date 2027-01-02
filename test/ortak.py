"""Testlerin ortak parçaları: tarayıcı, oyun sayfası, kayıt yardımcıları."""
import json, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

KOK = Path(__file__).resolve().parent.parent
URL = (KOK / 'index.html').as_uri()
THREE = Path(__file__).resolve().parent / 'node_modules/three/build/three.min.js'
SURE = 200000
SONUC, HATA = [], []


def ok(ad, kosul):
    SONUC.append(bool(kosul))
    print(('GECTI ' if kosul else 'KALDI ') + ad, flush=True)


class Oyun:
    def __init__(self, b, w=844, h=390, dokunmatik=True, betik=None):
        self.g = b.new_page(viewport={'width': w, 'height': h}, has_touch=dokunmatik, is_mobile=dokunmatik)
        self.g.on('pageerror', lambda e: HATA.append(str(e)))
        self.g.route('**/cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=str(THREE), content_type='application/javascript'))
        self.g.route('**/fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
        self.g.add_init_script('window.ZAMAN_DUR=true')
        if betik:
            self.g.add_init_script(betik)
        self.g.goto(URL)
        self.hazir()
        self.q = self.g.evaluate

    def hazir(self):
        self.g.wait_for_selector('#yukle', state='hidden', timeout=SURE)

    def tik(self, secici, bekle=0):
        self.g.evaluate('s=>document.querySelector(s).click()', secici)
        if bekle:
            self.g.wait_for_timeout(bekle)

    def kayit(self):
        return json.loads(self.q("localStorage.getItem('sancak-kayit')"))

    def yeni(self):
        self.tik('#kurBtn')
        self.tik('#mDugme button', 500)
        return self.kayit()

    def yukle(self, s):
        """Verilen kaydı yazar, sayfayı yeniler ve devam eder."""
        ham = s if isinstance(s, str) else json.dumps(s)
        self.q("s=>localStorage.setItem('sancak-kayit',s)", ham)
        self.g.reload()
        self.hazir()
        self.tik('#devam', 300)

    def ay(self, n=1, sakin=True):
        """Ay ilerletir. sakin: rastgele olay, savaş ve sefer olmaz."""
        if sakin:
            self.q('()=>{window.r0=Math.random;Math.random=()=>.99}')
        for _ in range(n):
            self.q("()=>{document.querySelector('#modal').hidden=true;Zaman.ilerle()}")
        if sakin:
            self.q('()=>{Math.random=window.r0}')


def kopya(s):
    return json.loads(json.dumps(s))


def sehirler(s, d):
    return [i for i, c in enumerate(s['sehir']) if c['o'] == d]


def asker(s, d):
    """Devletin garnizonlarındaki asker sayısı (top hariç)."""
    return sum(v for i in sehirler(s, d) for k, v in s['sehir'][i]['g'].items() if k != 'top')


def calistir(test):
    if not THREE.exists():
        sys.exit('three.js yok: önce "cd test && npm install"')
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        try:
            test(b)
        finally:
            b.close()
    ok(f'sayfa hatası yok {HATA[:3]}', not HATA)
    print(f'{sum(SONUC)}/{len(SONUC)}')
    sys.exit(0 if all(SONUC) else 1)
