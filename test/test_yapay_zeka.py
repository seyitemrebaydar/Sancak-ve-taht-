"""Yapay zekâ seferleri: garnizondan asker çıkar, geri döner; rakipler arası savaş."""
from ortak import *
from senaryo import hazir


def test(b):
    o = Oyun(b); q = o.q
    o.yeni(); o.ay()
    taban = o.kayit()
    def sefer(guclu):
        o.yukle(hazir(taban, guclu)); once = o.kayit()
        q('()=>{window.r0=Math.random;Math.random=()=>0.13}')  # sefer açılır, olay çıkmaz
        (q('Zaman.ilerle()'), o.g.wait_for_timeout(300)); q('()=>{Math.random=window.r0}')
        return once, o.kayit()
    a, s = sefer(5); K = s['kuyruk']
    ok('sefer oluşuyor', len(K) == 1)
    ordu = sum(K[0]['ordu'].values()) if K else 0
    ok(f'asker garnizonlardan düştü ({asker(a,"biz")} -> {asker(s,"biz")} + {ordu} yolda)', ordu > 0 and asker(s, 'biz') + ordu == asker(a, 'biz'))
    ok('kaynak şehirler günlükte', 'seyreldi' in s['gunluk'][0])
    o.yukle(s)
    ok('kayıt yüklenince sefer soruluyor', 'kuşatma' in q("document.querySelector('#mBaslik').textContent"))
    q("[...document.querySelectorAll('#mDugme button')].pop().click()"); o.g.wait_for_timeout(500)  # otomatik çöz
    r = o.kayit()
    ok(f'savunma sonrası düşman kayıp verdi ({asker(a,"biz")} -> {asker(r,"biz")})', not r['kuyruk'] and asker(r, 'biz') < asker(a, 'biz'))
    a, s = sefer(400)
    ok('güçlü savunmaya saldırmıyor', not s['kuyruk'] and asker(s, 'biz') == asker(a, 'biz'))
    a, s = sefer(5); ordu = sum(s['kuyruk'][0]['ordu'].values()) if s['kuyruk'] else 0
    q("()=>{document.querySelector('#modal').hidden=true;document.querySelector('[data-sekme=dip]').click()}")
    o.tik('[data-is=baris][data-a=biz]', 300); r = o.kayit()
    ok('barışta ordu geri döndü', ordu > 0 and not r['kuyruk'] and asker(r, 'biz') == asker(a, 'biz'))
    e = hazir(taban, 5)
    e['kuyruk'] = [{'h': sehirler(e, 'ben')[0], 'd': 'biz', 'ordu': {'azap': 10, 'yaya': 10, 'okcu': 5, 'akinci': 0, 'sipahi': 0, 'yeniceri': 0, 'top': 0}}]
    o.yukle(e); q("[...document.querySelectorAll('#mDugme button')].pop().click()"); o.g.wait_for_timeout(400)
    ok('kaynaksız eski sefer çalışıyor', not o.kayit()['kuyruk'])
    y = kopya(taban); y.update(ay=20, hazine={c['o']: 10**9 for c in y['sehir']})
    for c in y['sehir']:
        if c['o'] != 'ben':
            for k in c['g']:
                if k != 'top':
                    c['g'][k] = 500
    o.yukle(y); bulundu = None
    toplam = lambda s: sum(v for c in s['sehir'] for k, v in c['g'].items() if k != 'top')
    for i in range(60):
        a = o.kayit()
        q('x=>{window.r0=Math.random;Math.random=()=>x}', 0.04 + i * 0.001); o.ay(sakin=False); q('()=>{Math.random=window.r0}')
        r = o.kayit(); yeni = r['gunluk'][0]
        if 'elinden aldı' in yeni or 'püskürtüldü' in yeni:
            bulundu = (yeni, toplam(a), toplam(r)); break
    ok(f'rakipler arası savaş kayıplı: {bulundu}', bulundu and bulundu[2] < bulundu[1])


calistir(test)
