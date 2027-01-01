#!/usr/bin/env python3
"""Savaş sahnesi performans ölçümü (SwiftShader: sayılar göreli karşılaştırma içindir).
Kullanım: python3 test/olcum.py [cikti.json]"""
import json, sys
from ortak import *

HAZIR = """()=>{let a=12345;Math.random=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=(t+Math.imul(t^t>>>7,61|t))^t;return((t^t>>>14)>>>0)/4294967296};
G.Post.ayar.oto=false;G.Post.sec('orta')}"""
if len(sys.argv) > 2:
    HAZIR = HAZIR.replace("sec('orta')", f"sec('{sys.argv[2]}')")
KUR = """k=>{if(Savas.acik)Savas.kapat();const o={azap:40,yaya:40,okcu:30,akinci:12,sipahi:12,yeniceri:16,top:4};
Savas.baslat({benim:{...o},dusman:{...o},benimRenk:'#c1272d',dusmanRenk:'#2a4a8a',kusatma:k,savunan:1,sur:1,serdar:0,tohum:4,bitince(){}});G.Post.uygula([Savas.sahne])}"""
OLC = """n=>{const r=G.renderer,gl=r.getContext(),px=new Uint8Array(4);r.info.autoReset=false;
const ciz=()=>{r.info.reset();G.Post.ciz(Savas.sahne,Savas.kam,.016);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)};
ciz();const T=[];for(let i=0;i<n;i++){const t=performance.now();Savas.guncelle(.016);ciz();T.push(performance.now()-t)}
T.sort((a,b)=>a-b);const s={ms:Math.round(T[n>>1]),cagri:r.info.render.calls,ucgen:r.info.render.triangles};r.info.autoReset=true;return s}"""


def test(b):
    o = Oyun(b, 844, 390); q = o.q
    o.yeni(); q(HAZIR)
    s = {}
    q(KUR, False); s['meydan_hazirlik'] = q(OLC, 15)
    q("()=>{Savas.basla();for(let i=0;i<20;i++)Savas.guncelle(.05)}"); s['meydan_takip'] = q(OLC, 15)
    q("()=>Savas.kusbakisi()"); q("()=>{for(let i=0;i<40;i++)Savas.guncelle(.016)}"); s['meydan_kusbakisi'] = q(OLC, 15)
    q(KUR, True); q("()=>{Savas.basla();for(let i=0;i<20;i++)Savas.guncelle(.05)}"); s['kusatma_takip'] = q(OLC, 15)
    q("()=>{for(let i=0;i<500;i++)Savas.guncelle(.05)}"); s['kusatma_25sn'] = q(OLC, 15)
    bellek = lambda: q("()=>({geo:G.renderer.info.memory.geometries,doku:G.renderer.info.memory.textures,js_mb:Math.round(performance.memory.usedJSHeapSize/1048576)})")
    for i in range(6):
        q(KUR, i % 2 == 0); q(OLC, 2)
        if i == 1: s['bellek_2_savas'] = bellek()
    s['bellek_6_savas'] = bellek()
    for k, v in s.items():
        print(k, v)
    if len(sys.argv) > 1:
        open(sys.argv[1], 'w').write(json.dumps(s))


calistir(test)
