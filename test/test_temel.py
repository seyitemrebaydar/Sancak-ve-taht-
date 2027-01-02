"""Dokunarak temel döngü: paşa, yapı, ay, asker."""
from ortak import *


def test(b):
    o = Oyun(b)
    def tap(s):
        o.g.locator(s).first.tap(timeout=60000)
        o.g.wait_for_timeout(500)
    tap('#kurBtn'); tap('#mDugme button')
    tap('[data-sekme=divan]'); tap('[data-is=tut]'); tap('[data-is=vezir]')
    ok('paşa tutuldu ve sadrazam oldu', o.kayit()['vezir'] is not None)
    s = o.kayit(); s['akce'] = 5000; o.yukle(s)
    tap('[data-sekme=divan]')
    once = sum(o.kayit()['yapi'].values()); tap('[data-is=yap]:not([disabled])')
    ok('yapı inşa edildi', sum(o.kayit()['yapi'].values()) == once + 1)
    ay = o.kayit()['ay']; o.q('Zaman.ilerle()')
    for _ in range(3):
        if o.q("!document.querySelector('#modal').hidden"):
            tap('#mDugme button >> nth=-1')
    ok('ay ilerledi', o.kayit()['ay'] == ay + 1)
    tap('[data-sekme=ordu]')
    once = sum(o.kayit()['ordu'].values()); tap('[data-is=yaz]')
    ok('asker yazıldı', sum(o.kayit()['ordu'].values()) > once)


calistir(test)
