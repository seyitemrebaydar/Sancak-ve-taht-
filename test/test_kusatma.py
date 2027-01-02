"""Kuşatma zorluğu: kalın sur ve kapı, burç okçuları, siper."""
from ortak import *

KUR = """([n,m])=>{if(Savas.acik)Savas.kapat();const g=n=>({azap:n,yaya:n,okcu:n});
Savas.baslat({benim:g(n),dusman:g(m),benimRenk:'#c1272d',dusmanRenk:'#2a4a8a',kusatma:true,savunan:1,sur:0,serdar:0,tohum:4,bitince(x){window.r=x}});
document.querySelector('#modal').hidden=true;window.r=null;Savas.basla()}"""
OYNA = "n=>{let i=0;for(;i<n&&!window.r;i++)Savas.guncelle(.05);return i*.05}"


def test(b):
    o = Oyun(b); q = o.q
    o.yeni()
    q(KUR, [30, 1])
    can = q('()=>{for(let i=0;i<200;i++)Savas.guncelle(.05);return Object.values(Savas.kuleDurumu())}')
    ok(f'burç okçuları saldırana ok atıyor (atış {can[0]}, sur canı {can[1]}, kapı canı {can[2]})', can[0] > 0 and can[1] >= 1500 and can[2] >= 5000)
    q(KUR, [20, 30]); sure = q(OYNA, 8000)
    ok(f'zayıf kuşatan püskürtülüyor ve savaş sonuçlanıyor ({sure:.0f} sn)', q('window.r&&!window.r.kazandi'))
    q(KUR, [60, 15]); sure = q(OYNA, 8000)
    ok(f'ezici ordu yine de fethedebiliyor ({sure:.0f} sn)', q('window.r&&window.r.kazandi') and sure > 25)


calistir(test)
