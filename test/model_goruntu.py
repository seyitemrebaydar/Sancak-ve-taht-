#!/usr/bin/env python3
"""Dört tasarımı yakından çizip test/ekran/modeller.png dosyasına kaydeder (göz kontrolü)."""
from ortak import *

CIZ = """()=>{Savas.baslat({benim:{azap:0,yaya:0,okcu:0,akinci:1,sipahi:1,yeniceri:1,top:1},dusman:{azap:1},benimRenk:'#c1272d',dusmanRenk:'#2a4a8a',kusatma:false,tohum:4,bitince(){}});
G.Post.ayar.oto=false;G.Post.sec('yuksek');G.Post.uygula([Savas.sahne]);
const s=G.sahne({ust:'#7fa0c8',ufuk:'#d9c3a4',alt:'#6b5a44',guc:2.2,golge:12,ortam:{yog:0}});s.userData.gunes.position.set(12,30,35);const k=new G.Kit(s,8);
const a=(tip,x,h)=>{const B=G.BIRIM[tip];return{tip,takim:0,x,y:0,z:0,h,B,renk:G.lin('#c1272d'),baslik:B.baslik,silah:B.silah,kalkan:B.kalkan,atli:B.atli,kalkanRenk:G.lin('#c1272d'),olcek:1}};
k.ciz([a('yeniceri',-4.6,.35),a('sipahi',-2.2,.9),a('akinci',.6,.9)]);
const t=new THREE.Group();t.position.set(4.6,0,0);t.rotation.y=-1.05;s.add(t);G.sahinTopu(t);
const yer=new THREE.Mesh(new THREE.PlaneGeometry(60,60).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:G.lin('#8a8466')}));yer.receiveShadow=true;s.add(yer);s.add(new THREE.AmbientLight(0xffffff,.35));
const c=new THREE.PerspectiveCamera(24,1600/700,.1,100);c.position.set(0,3.2,14.5);c.lookAt(0,1.35,0);
G.renderer.setSize(1600,700,false);G.renderer.setRenderTarget(null);G.renderer.render(s,c);return G.renderer.domElement.toDataURL()}"""


def test(b):
    import base64
    o = Oyun(b, 844, 390)
    o.yeni()
    u = o.q(CIZ)
    (KOK / 'test/ekran').mkdir(exist_ok=True)
    (KOK / 'test/ekran/modeller.png').write_bytes(base64.b64decode(u.split(',')[1]))
    ok('model görüntüsü üretildi', len(u) > 20000)


calistir(test)
