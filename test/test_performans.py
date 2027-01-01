"""Nesne havuzu, bellek bırakma ve seed tabanlı arazi."""
from ortak import *

KUR = """([kusatma,tohum])=>{if(Savas.acik)Savas.kapat();const o={azap:20,yaya:20,okcu:30,akinci:8,sipahi:8,yeniceri:8,top:3};
Savas.baslat({benim:{...o},dusman:{...o},benimRenk:'#c1272d',dusmanRenk:'#2a4a8a',kusatma,savunan:1,sur:0,serdar:0,tohum,bitince(){}});
G.Post.uygula([Savas.sahne]);G.Post.ciz(Savas.sahne,Savas.kam,.016)}"""
IZ = """()=>{let h=0,n=0;Savas.sahne.traverse(m=>{if(m.isInstancedMesh&&m.userData.tam!==undefined){n+=m.userData.tam;const a=m.instanceMatrix.array;for(let i=0;i<m.userData.tam*16;i+=13)h=(h*31+Math.round(a[i]*100))|0}});return[h,n]}"""
OYNA = "n=>{if(Savas.hazirlik)Savas.basla();for(let i=0;i<n;i++)Savas.guncelle(.05);G.Post.ciz(Savas.sahne,Savas.kam,.016)}"


def test(b):
    o = Oyun(b, 844, 390); q = o.q
    o.yeni(); q('()=>{G.Post.ayar.oto=false;G.Post.sec("orta")}')
    q(KUR, [False, 4]); a = q(IZ); q(KUR, [False, 4]); a2 = q(IZ); q(KUR, [False, 9]); c = q(IZ)
    ok(f'aynı tohum aynı araziyi verir ({a[1]} öğe)', a == a2 and a[1] > 1000)
    ok('farklı tohum farklı arazi verir', a[0] != c[0])
    say = lambda: q('()=>({...G.renderer.info.memory})')
    ol = []
    for i in range(6):
        q(KUR, [i % 2 == 1, 4]); q(OYNA, 200); ol.append(say())
    ok(f'savaşlar arasında doku sızıntısı yok {[m["textures"] for m in ol]}', ol[5]['textures'] <= ol[1]['textures'] + 1)
    ok(f'savaşlar arasında geometri sızıntısı yok {[m["geometries"] for m in ol]}', ol[5]['geometries'] <= ol[1]['geometries'] + 6)
    q(KUR, [True, 4]); q(OYNA, 900)
    n = q("()=>{let n=0;Savas.sahne.children.forEach(m=>{if(m.isMesh&&!m.isInstancedMesh&&m.geometry.type==='BoxGeometry')n++});return n}")
    ok(f'kuşatmada enkaz havuzu sınırlı ({n} parça)', 0 <= n <= 120)


calistir(test)
