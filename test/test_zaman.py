"""Ayı Bitir düğmesi yok; zaman haritada kendiliğinden akar, menü ve pencerede durur."""
from ortak import *


def test(b):
    o = Oyun(b); q = o.q
    o.yeni()
    ok('"Ayı bitir" düğmesi kaldırıldı', q("!document.querySelector('#ayBitir') && !/Ayı bitir/i.test(document.body.innerText)"))
    ay = lambda: o.kayit()['ay']
    q('()=>{Math.random=()=>.99; Zaman.SURE=1500; Zaman.dur=false}')
    a = ay(); o.g.wait_for_function(f"JSON.parse(localStorage.getItem('sancak-kayit')).ay>{a}", timeout=SURE)
    ok('haritada ay kendiliğinden ilerledi', ay() > a)
    o.tik('[data-sekme=ordu]', 500); a = ay(); o.g.wait_for_timeout(5000)
    ok('Ordu açıkken zaman durdu', ay() == a)
    o.tik('[data-sekme=harita]', 300); o.tik('#grafikBtn', 500); a = ay(); o.g.wait_for_timeout(5000)
    ok('pencere açıkken zaman durdu', ay() == a)


calistir(test)
