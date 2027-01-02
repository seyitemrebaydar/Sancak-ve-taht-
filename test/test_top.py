"""Toplar: oyuncuda Şahin, düşmanda kültüre göre model; iki topçu ve doldurma döngüsü."""
from ortak import *

KUR = """d=>{if(Savas.acik)Savas.kapat();const o={azap:6,okcu:4,top:2};
Savas.baslat({benim:{...o},dusman:{...o},benimRenk:'#c1272d',dusmanRenk:'#2a4a8a',dusmanD:d,kusatma:false,savunan:1,sur:0,serdar:0,tohum:4,bitince(){}});
document.querySelector('#modal').hidden=true}"""


def test(b):
    o = Oyun(b); q = o.q
    o.yeni()
    r = q("()=>Object.keys(Dunya.DEVLET).map(d=>[d,G.topTuru(d)])")
    ok('hiçbir düşman devlette Şahin topu yok', all(t != 'sahin' for d, t in r))
    ok(f'beş farklı düşman topu {sorted({t for d, t in r if t})}', len({t for d, t in r if t}) == 5)
    # oyun içindeki topları yakalamak için topKur sarmalanır
    q("()=>{const a=G.topKur;G.topKur=(...x)=>{const t=a(...x);(window.T=window.T||[]).push(t);return t}}")
    q("()=>{window.T=[]}"); q(KUR, 'germ')
    t = q("()=>T.map(t=>[t.tur,t.ekip.length])")
    ok(f'oyuncu Şahin, düşman kendi topu, her topta iki topçu {t}', t == [['sahin', 2], ['sahin', 2], ['araba', 2], ['araba', 2]])
    q('Savas.basla()')
    g = q("()=>{const s=new Set();for(let i=0;i<400;i++){Savas.guncelle(.05);s.add(T[0].asama)}return[...s]}")
    ok(f'doldurma aşamaları sırayla oynuyor {g}', {'tepme', 'yaglama', 'gulle', 'sikistirma', 'atesleme'} <= set(g))
    q("()=>{const c=G.Kit.prototype.ciz;G.Kit.prototype.ciz=function(l,k){if(k)window.cizilenTopcu=l.filter(a=>a.topcu).length;return c.call(this,l,k)}}")
    q('()=>Savas.guncelle(.05)')
    ok('topçular savaş sırasında da çiziliyor', q('window.cizilenTopcu') == 8)
    q("()=>{window.T=[]}"); q(KUR, 'germ'); q('Savas.basla()')
    ilk = q("()=>{const s=[];let n=0,o=T[0].dolum;while(n++<600){Savas.guncelle(.05);if(T[0].dolum>o)break;o=T[0].dolum;if(s.at(-1)!==T[0].asama)s.push(T[0].asama)}return s}")
    ok(f'ilk atıştan önce de tam doldurma yapılıyor {ilk}', ilk == ['yaglama', 'gulle', 'sikistirma', 'atesleme'])
    q("()=>{window.T=[]}"); q(KUR.replace('dusman:{...o}', 'dusman:{}'), 'germ'); q('Savas.basla()')
    s = q("()=>{T[0].dolum=.01;Savas.guncelle(.05);Savas.guncelle(.05);return T[0].asama}")
    ok(f'hedef kalmayınca topçular beklemeye geçiyor ({s})', s == 'bekle')
    q("()=>{window.T=[]}"); q(KUR, 'aztek')
    ok('barutsuz devlette düşman topu yok', q("()=>T.map(t=>t.tur)") == ['sahin', 'sahin'])


calistir(test)
