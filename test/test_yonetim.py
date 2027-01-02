"""Diplomasi ekranındaki yönetim seçenekleri: vergi, bahşiş, aş dağıtımı."""
from ortak import *


def test(b):
    o = Oyun(b); q = o.q
    taban = o.yeni(); taban['akce'] = 5000
    o.yukle(taban); o.tik('[data-sekme=dip]', 300)
    once = q("+/aylık gelir (\\d+)/.exec(document.querySelector('#panel').innerText)[1]")
    o.tik('[data-is=vergi][data-a="1"]', 300)
    sonra = q("+/aylık gelir (\\d+)/.exec(document.querySelector('#panel').innerText)[1]")
    ok(f'ağır vergi geliri artırıyor ({once} -> {sonra})', sonra > once and o.kayit()['vergi'] == 1)
    o.ay(8); s = o.kayit()
    ok(f'ağır vergi huzuru düşürüyor (60 -> {s["huzur"]})', s['huzur'] <= 25)
    o.tik('[data-sekme=harita]', 200); o.tik('[data-sekme=dip]', 300)
    a = o.kayit(); o.tik('[data-is=bahsis]', 300); s = o.kayit()
    ok(f'bahşiş akçe harcayıp şevki artırıyor ({a["moral"]} -> {s["moral"]})', s['moral'] == a['moral'] + 25 and s['akce'] < a['akce'])
    ok('bahşiş üç ay dolmadan tekrar verilemiyor', q("document.querySelector('[data-is=bahsis]').disabled"))
    a = o.kayit(); o.tik('[data-is=as]', 300); s = o.kayit()
    ok('aş dağıtımı huzuru artırıyor', s['huzur'] == a['huzur'] + 15 and s['akce'] == a['akce'] - 300)
    e = kopya(taban); e['surum'] = 2
    for k in ['vergi', 'huzur', 'moral', 'bahsisAy']:
        e.pop(k)
    o.yukle(e); o.ay(); s = o.kayit()
    ok('eski kayıt dönüştürüldü', s['surum'] == 3 and s['vergi'] == 0 and s['moral'] == 50)


calistir(test)
