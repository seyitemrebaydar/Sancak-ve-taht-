"""Rakip devlet ekonomisi ve oyuncu ekonomisinin sabit kalması."""
from ortak import *

UCRET = {'azap': 10, 'yaya': 20, 'okcu': 22, 'akinci': 35, 'sipahi': 90, 'yeniceri': 100, 'top': 600}


def test(b):
    o = Oyun(b); q = o.q
    taban = o.yeni()
    devletler = sorted({c['o'] for c in taban['sehir']} - {'ben'})
    def bosalt(s, d):
        for i in sehirler(s, d):
            for k in s['sehir'][i]['g']:
                s['sehir'][i]['g'][k] = 0
    e = kopya(taban); e.pop('surum'); e.pop('hazine'); o.yukle(e); o.ay(); s = o.kayit()
    ok(f'ekonomi öncesi kayıtta {len(devletler)} devletin hazinesi oluştu', all(s['hazine'].get(d, -1) >= 0 for d in devletler))
    acik = [d for d in devletler if not s['hazine'][d] > 0]
    ok(f'başlangıçta her devletin bütçesi artıda {acik[:5]}', not acik)
    a = kopya(taban); bosalt(a, 'biz'); a['hazine'] = {'biz': 100}; o.yukle(a); o.ay(); s = o.kayit()
    harcanan = sum(s['sehir'][i]['g'][k] * UCRET[k] for i in sehirler(s, 'biz') for k in UCRET)
    gelir = s['hazine']['biz'] + harcanan - 100
    ok(f'alınan asker ödendi: gelir {gelir}, harcama {harcanan}', gelir > 0 and gelir % 75 == 0 and harcanan <= 100 + gelir)
    a = kopya(taban)
    for i in sehirler(a, 'biz'):
        for k in ['azap', 'yaya', 'okcu', 'sipahi']:
            a['sehir'][i]['g'][k] = 2000
    a['hazine'] = {'biz': 0}; o.yukle(a); once = asker(o.kayit(), 'biz'); o.ay(); s = o.kayit()
    ok(f'maaş ödenemeyince ordu dağılıyor ({once} -> {asker(s,"biz")})', asker(s, 'biz') < once * .91 and s['hazine']['biz'] == 0)
    a = kopya(taban); bosalt(a, 'biz'); o.yukle(a); o.ay(); bir = asker(o.kayit(), 'biz'); o.ay(35)
    son, tam = asker(o.kayit(), 'biz'), asker(taban, 'biz')
    ok(f'kayıp zamanla telafi: 1. ay {bir}, 36. ay {son}, başlangıç {tam}', 0 < bir < tam * .4 and tam * .6 < son <= tam * 1.15)
    a = kopya(taban); bosalt(a, 'biz'); a['hazine'] = {'biz': 0}; o.yukle(a); o.ay(); n1 = asker(o.kayit(), 'biz')
    a['iliski']['biz']['vasal'] = True; o.yukle(a); o.ay(); n2 = asker(o.kayit(), 'biz')
    ok(f'haraç veren vasal daha az asker alıyor ({n1} > {n2})', n2 < n1)
    a = kopya(taban); a['ay'] = 10; a['iliski']['germ']['vasal'] = True; o.yukle(a); o.ay()
    ok(f'oyuncu ekonomisi sabit (akçe {o.kayit()["akce"]}, beklenen 2109)', o.kayit()['akce'] == 2109)
    o.yukle(taban)
    for _ in range(150):
        q("()=>{let n=0;while(!document.querySelector('#modal').hidden&&n++<5){const L=[...document.querySelectorAll('#mDugme button')];if(/Yeni devlet/.test(L[0].textContent))return;L.pop().click()}document.querySelector('#ayBitir').click()}")
    s = o.kayit()
    eksi = [v for c in s['sehir'] for v in c['g'].values() if v < 0 or v != int(v)]
    ok(f'150 ay: ay {s["ay"]}, eksi asker ve hazine yok', s['ay'] >= 60 and not eksi and min(s['hazine'].values()) >= 0)


calistir(test)
