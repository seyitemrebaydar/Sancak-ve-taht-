"""3B kuşatma savunması: sağ kalan düşman evine döner."""
from ortak import *
from senaryo import hazir


def test(b):
    o = Oyun(b); q = o.q
    o.yeni(); o.ay()
    o.yukle(hazir(o.kayit(), 5)); a = o.kayit()
    q('()=>{window.r0=Math.random;Math.random=()=>0.13}'); (q('Zaman.ilerle()'), o.g.wait_for_timeout(300)); q('()=>{Math.random=window.r0}')
    s = o.kayit(); ordu = sum(s['kuyruk'][0]['ordu'].values())
    q("document.querySelector('#mDugme button').click()"); o.g.wait_for_timeout(2000)
    o.g.wait_for_function('Savas.acik', timeout=SURE); o.g.wait_for_timeout(1500)
    q("()=>{Savas.basla();for(let i=0;i<6000&&document.querySelector('#modal').hidden;i++)Savas.guncelle(.05)}")
    o.g.wait_for_selector('#modal:not([hidden])', timeout=SURE)
    o.tik('#mDugme button', 800); r = o.kayit()
    ok(f'sağ kalanlar döndü, kayıp kalıcı ({asker(a,"biz")} -> {asker(r,"biz")}, sefer {ordu})', not r['kuyruk'] and asker(a, 'biz') - ordu <= asker(r, 'biz') <= asker(a, 'biz'))


calistir(test)
