#!/usr/bin/env python3
"""Işık ve gölge: ayarlar, gün vakti, gölge odağı, eski kayıtlı ayar."""
import base64
from ortak import *

KUR = """()=>{if(Savas.acik)Savas.kapat();const o={azap:12,okcu:8,sipahi:6,yeniceri:6,top:2};
Savas.baslat({benim:{...o},dusman:{...o},benimRenk:'#c1272d',dusmanRenk:'#2a4a8a',kusatma:false,savunan:1,sur:0,serdar:0,tohum:4,bitince(){}});G.Post.uygula([Savas.sahne])}"""
DURUM = """()=>{const l=Savas.sahne.userData.gunes;return{golge:G.renderer.shadowMap.enabled&&l.castShadow,boy:l.shadow.mapSize.x,renk:l.color.getHex(),yon:Savas.sahne.userData.gunesYon.toArray()}}"""


def test(b):
    eski = """localStorage.setItem('sancak-grafik3',JSON.stringify({seviye:'orta',oto:false,ao:true,gi:true,sis:true}))"""
    o = Oyun(b, 844, 390, betik=eski); q = o.q
    o.yeni()
    a = q("()=>({g:G.Post.ayar.golge,v:G.Post.ayar.vakit})")
    ok(f'eski kayıtlı ayar: gölge seviyeden gelir, vakit öğle {a}', a == {'g': True, 'v': 'ogle'})

    q("()=>G.Post.sec('dusuk')"); q(KUR)
    d = q(DURUM); ok(f'düşük kalitede gölge varsayılan kapalı {d["golge"]}', not d['golge'])
    q("()=>{G.Post.ayar.golge=true;G.Post.uygula([Savas.sahne])}")
    d = q(DURUM); ok(f'düşük kalitede gölge açılabiliyor ({d["boy"]} piksel)', d['golge'] and d['boy'] == 512)

    q("()=>{G.Post.sec('orta');G.Post.ayar.golge=false;G.Post.uygula([Savas.sahne])}")
    d = q(DURUM); ok('orta kalitede gölge kapatılabiliyor', not d['golge'])
    q("()=>{G.Post.ayar.golge=true}")

    resim = {}
    for v in ['ogle', 'sabah', 'aksam']:
        q(f"()=>{{G.Post.ayar.vakit='{v}'}}"); q(KUR)
        q("()=>{Savas.basla();for(let i=0;i<40;i++)Savas.guncelle(.05)}")
        resim[v] = q(DURUM)
        u = q("()=>{G.Post.ciz(Savas.sahne,Savas.kam,.016);return G.renderer.domElement.toDataURL()}")
        (KOK / 'test' / 'ekran').mkdir(exist_ok=True)
        (KOK / 'test' / 'ekran' / f'vakit_{v}.png').write_bytes(base64.b64decode(u.split(',')[1]))
    ok('gün vakti güneş yönünü ve rengini değiştirir', len({(r['renk'], tuple(r['yon'])) for r in resim.values()}) == 3)

    # gölge odağı: ışık ile hedef arası sabit, hedef gölge pikseli adımında
    r = q('''()=>{const s=Savas.sahne,l=s.userData.gunes,y=s.userData.gunesYon.clone().normalize();
      const x=new THREE.Vector3().crossVectors(new THREE.Vector3(0,1,0),y).normalize(),c=l.shadow.camera,a=(c.right-c.left)/l.shadow.mapSize.x;
      const n=l.target.position.dot(x)/a,f=l.position.clone().sub(l.target.position).distanceTo(s.userData.gunesYon);return{artik:Math.abs(n-Math.round(n)),fark:f}}''')
    ok(f'gölge alanı piksel adımıyla kayıyor {r}', r['artik'] < 1e-6 and r['fark'] < 1e-6)

    q("()=>document.querySelector('#grafikBtn').onclick()")
    t = q("()=>document.querySelector('#mIcerik').innerText")
    ok('grafik menüsünde gölge ve gün vakti var', 'Güneş gölgeleri' in t and 'Akşam' in t)


calistir(test)
