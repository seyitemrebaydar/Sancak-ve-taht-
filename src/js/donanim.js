/* Askerî tasarım parçaları: yeniçeri, sipahi, akıncı donanımı ve şahin topu. Koordinatlar asker modeliyle aynı: y yukarı, +z ön. */
(()=>{
const p=G.p,B=G.box,C=G.cyl,K=G.cone,S=G.sph,M4=G.merge;
const ALTIN='#e2b340',CELIK='#9aa2ad',KOYU='#5d646e',DERI='#5a3620',AHSAP='#6b4526',SIYAH='#17100c';
/* çevresi açık, elips kesitli halka/kabuk */
const kabuk=(renk,y,h,ra,rb=ra,zx=.68,bas=0,yay=Math.PI*2)=>p(new THREE.CylinderGeometry(ra,rb,h,16,1,true,bas,yay),renk,0,y,0,0,0,0,1,1,zx);
const EK={
  yk:()=>M4([kabuk('#ffffff',.63,.56,.232,.34,.8),kabuk('#ffffff',.33,.06,.34,.35,.8)]),
  yk_sirma:()=>{const L=[kabuk(ALTIN,.36,.07,.338,.346,.81),kabuk(ALTIN,1.41,.07,.115,.16,.75),kabuk(ALTIN,.9,.09,.238,.238,.8),
    p(C(.07,.07,.03,14),ALTIN,0,.9,.2,Math.PI/2),p(C(.032,.032,.045,10),'#fff0b0',0,.9,.205,Math.PI/2),
    p(B(.04,.4,.02),ALTIN,0,1.17,.195),p(B(.035,.5,.02),ALTIN,0,.62,.245,-.17)];
    for(const s of[-1,1])for(let i=0;i<3;i++)L.push(p(B(.11,.022,.02),ALTIN,s*.08,1.08+i*.09,.19,0,0,s*.25));return M4(L)},
  h_yeniceri:()=>M4([p(C(.168,.165,.08,16),ALTIN,0,1.69,0),p(C(.17,.155,.34,16),'#f1ede2',0,1.9,0),p(S(.17,16,10),'#f1ede2',0,2.06,-.015,0,0,0,1,.75,1),
    p(B(.25,.62,.07),'#e9e4d6',0,1.72,-.23,.16),p(C(.06,.085,.17,10),'#b3171d',0,2.23,0),p(S(.035,8,6),ALTIN,0,2.33,0),
    p(B(.07,.24,.035),ALTIN,0,1.86,.168),p(S(.028,8,6),'#b3171d',0,1.88,.19)]),
  biyik:()=>M4([-1,1].flatMap(s=>[p(C(.028,.02,.1,8),SIYAH,s*.05,1.515,.16,0,0,s*1.35),p(K(.018,.075,7),SIYAH,s*.115,1.497,.135,0,0,-s*2.1)])),
  tufek:()=>M4([p(C(.022,.024,1.15,8),KOYU,.17,1.52,-.25,0,0,-.42),p(B(.07,.5,.075),AHSAP,-.18,.75,-.25,0,0,-.42),
    p(B(.055,.55,.06),AHSAP,.04,1.22,-.245,0,0,-.42),...[.15,.35].map(x=>p(C(.033,.033,.03,8),ALTIN,x,1.48+(x-.15)*2.1,-.25,0,0,-.42))]),
  zirh:()=>{const L=[];for(let i=0;i<6;i++){const y=.99+i*.07;L.push(kabuk(i%2?CELIK:KOYU,y,.072,.262+Math.sin(i*.6)*.045,.272+Math.sin(i*.6)*.045))}
    for(let i=0;i<14;i++){const a=i/14*Math.PI*2;L.push(p(B(.11,.25,.025),i%2?CELIK:KOYU,Math.sin(a)*.27,.75,Math.cos(a)*.215,0,a,0))}
    for(const s of[-1,1])L.push(p(S(.14,12,8),CELIK,s*.31,1.31,0,0,0,0,1,.75,1),p(C(.145,.145,.025,12),ALTIN,s*.31,1.27,0));
    L.push(p(C(.085,.085,.03,16),ALTIN,0,1.17,.225,Math.PI/2),kabuk(ALTIN,.91,.06,.268,.268,.76));return M4(L)},
  h_sipahi:()=>M4([p(C(.178,.182,.06,16),ALTIN,0,1.65,0),p(C(.1,.172,.18,16),CELIK,0,1.77,0),p(K(.1,.2,16),CELIK,0,1.96,0),
    p(C(.012,.012,.16,6),ALTIN,0,2.1,0),p(K(.028,.1,8),CELIK,0,2.22,0),
    kabuk(KOYU,1.5,.26,.172,.215,.95,Math.PI*.35,Math.PI*1.3),
    p(new THREE.CylinderGeometry(.178,.15,.2,14,1,true,-1,2),KOYU,0,1.53,0),p(B(.028,.13,.03),CELIK,0,1.55,.178),
    ...[-1,1].flatMap(s=>[p(B(.065,.022,.012),SIYAH,s*.055,1.592,.172,0,s*.3,0),p(B(.085,.018,.012),ALTIN,s*.055,1.622,.172,0,s*.3,s*.12),
      p(C(.016,.008,.1,6),ALTIN,s*.048,1.49,.165,0,0,s*1.2)])]),
  at_zirh:()=>{const L=[p(B(.17,.46,.05),'#c3cad3',0,1.985,1.375,-.93),p(B(.05,.48,.03),ALTIN,0,2.005,1.4,-.93),p(K(.04,.14,8),ALTIN,0,2.12,1.28,.6),p(S(.06,10,8),ALTIN,0,2.04,1.3,0,0,0,1,1,.4)];
    for(const s of[-1,1])L.push(p(B(.035,.34,.2),KOYU,s*.125,1.93,1.24,-.9));
    /* boyun zırhı: boyun eksenine dizili halkalar */
    [[1.40,.66,.275],[1.50,.76,.245],[1.60,.855,.22],[1.70,.925,.195],[1.80,.985,.175],[1.89,1.045,.157]].forEach(([y,z,r],i)=>
      L.push(p(new THREE.CylinderGeometry(r-.012,r+.008,.13,16,1,true),i%2?CELIK:'#c3cad3',0,y,z,i<3?.77:.55,0,0,.82,1,1),
        p(new THREE.TorusGeometry(r+.006,.009,5,18),ALTIN,0,y-.05,z-(i<3?.048:.03),(i<3?.77:.55)+Math.PI/2,0,0,.82,1,1)));
    /* göğüslük ve sağrı: ata oturan eğri levhalar */
    const levha=(renk,y,h,ra,rb,z,bas,yay)=>p(new THREE.CylinderGeometry(ra,rb,h,18,1,true,bas,yay),renk,0,y,z);
    L.push(levha(CELIK,1.22,.14,.36,.375,.56,-1.25,2.5),levha(KOYU,1.09,.13,.375,.36,.56,-1.25,2.5),levha(ALTIN,1.01,.035,.365,.362,.56,-1.25,2.5),levha(ALTIN,1.3,.03,.35,.352,.56,-1.25,2.5));
    for(let i=0;i<3;i++)L.push(p(new THREE.CylinderGeometry(.425,.425,.13,16,1,true,Math.PI*.5,Math.PI),i%2?CELIK:KOYU,0,1.18,-.53-i*.13,-Math.PI/2));
    L.push(p(S(.34,14,8),KOYU,0,1.33,-.68,0,0,0,1.08,.82,1));return M4(L)},
  semer:()=>M4([p(new THREE.CylinderGeometry(.43,.43,.16,16,1,true,Math.PI*.55,Math.PI*.9),'#ffffff',0,1.17,-.52,-Math.PI/2),
    p(B(.22,.3,.03),'#ffffff',0,1.22,-1.0,.25)]),
  deri:()=>{const L=[];for(let i=0;i<4;i++)L.push(kabuk(i%2?'#6b4127':DERI,1.0+i*.095,.1,.262+Math.sin(i*.8)*.04,.27+Math.sin(i*.8)*.04));
    for(const s of[-1,1])L.push(p(S(.125,10,7),DERI,s*.3,1.31,0,0,0,0,1,.65,1),p(B(.055,.56,.02),'#2e1c10',0,1.16,s*.2,0,0,s*.7));
    for(let i=0;i<8;i++){const a=i/8*Math.PI*2+.39;L.push(p(S(.022,6,5),CELIK,Math.sin(a)*.29,1.12,Math.cos(a)*.2))}
    L.push(kabuk('#2e1c10',.9,.08,.258,.258,.78),p(B(.09,.07,.02),CELIK,0,.9,.205));return M4(L)},
  sadak:()=>{const L=[p(C(.085,.06,.62,10),DERI,.16,1.22,-.27,0,0,-.35),kabuk('#2e1c10',1.2,.05,.275,.275,.76)];
    for(let i=0;i<6;i++){const x=.25+(i%3)*.05,y=1.62+(i>2?.04:0),z=-.27-(i>2?.045:0);L.push(p(C(.009,.009,.34,4),'#c9b48a',x,y,z,0,0,-.35),p(B(.05,.11,.008),'#e8e4da',x+.05,y+.14,z,0,0,-.35))}
    L.push(p(new THREE.TorusGeometry(.5,.022,6,18,2.1),'#3a2414',-.02,1.25,-.3,0,0,2.1),p(C(.004,.004,.87,4),'#d8d0b8',-.24,1.35,-.3,0,0,.62));return M4(L)},
  /* ---- şahin topu ---- */
  top_namlu:()=>{const V=(r,y)=>new THREE.Vector2(r,y),
    g=new THREE.LatheGeometry([V(.001,-2.05),V(.2,-2.0),V(.16,-1.86),V(.5,-1.8),V(.72,-1.66),V(.72,-1.5),V(.63,-1.42),V(.6,-.2),V(.62,0),V(.57,1.3),V(.6,1.5),V(.76,1.62),V(.78,1.98),V(.6,2.02),V(.43,1.98),V(.4,.6),V(.001,.55)],28);
    return g.rotateX(Math.PI/2)},
  top_bant:()=>M4([[-1.62,.73],[-1.42,.65],[-.78,.628],[.78,.605],[1.3,.592],[1.64,.778],[1.96,.795]].map(([z,r])=>p(new THREE.TorusGeometry(r,.032,8,28),ALTIN,0,0,z))),
  top_kundak:()=>{const L=[];for(const s of[-1,1]){L.push(p(B(.26,.42,3.5),AHSAP,s*.66,.82,-.1),p(B(.28,.1,3.52),'#3d3a38',s*.66,1.04,-.1));
      for(const z of[-1.15,1.0])L.push(p(B(.28,.5,.4),AHSAP,s*.66,1.2,z))}
    for(const z of[-1.6,-.4,.8,1.5])L.push(p(B(1.6,.2,.24),AHSAP,0,.68,z));return M4(L)},
  top_teker:()=>{const L=[p(new THREE.TorusGeometry(.56,.075,8,24),'#4a4643',0,0,0,0,Math.PI/2),p(new THREE.TorusGeometry(.47,.05,6,24),AHSAP,0,0,0,0,Math.PI/2),
      p(C(.14,.14,.3,10),AHSAP,0,0,0,0,0,Math.PI/2),p(C(.06,.06,.36,8),'#6b655e',0,0,0,0,0,Math.PI/2)];
    for(let i=0;i<5;i++)L.push(p(B(.09,.98,.075),AHSAP,0,0,0,i*Math.PI/5));
    const g=M4(L),T=[];for(const x of[-.95,.95])for(const z of[-1.15,.95])T.push({geo:g,m:new THREE.Matrix4().makeTranslation(x,.63,z)});
    /* tepe renkleri korunarak dört tekerlek tek geometri */
    const P=[],N=[],U=[],R=[];for(const q of T){const k=q.geo.clone().applyMatrix4(q.m);P.push(...k.attributes.position.array);N.push(...k.attributes.normal.array);U.push(...k.attributes.uv.array);R.push(...k.attributes.color.array);k.dispose()}
    const o=new THREE.BufferGeometry();for(const[a,d,n]of[['position',P,3],['normal',N,3],['uv',U,2],['color',R,3]])o.setAttribute(a,new THREE.Float32BufferAttribute(d,n));g.dispose();return o}
};
const asil=G.model,onbellek={};
G.model=ad=>EK[ad]?(onbellek[ad]||(onbellek[ad]=EK[ad]())):asil(ad);

/* altın Arapça yazı: namlunun iki yanını saran kabuk; doku ve malzemeler bir kez üretilir */
let yazi=null,tunc=null;
function yaziMalzemesi(){
  if(yazi)return yazi;
  const cv=document.createElement('canvas');cv.width=256;cv.height=768;const x=cv.getContext('2d');
  x.translate(128,384);x.rotate(Math.PI/2);x.direction='rtl';x.textAlign='center';x.textBaseline='middle';
  x.strokeStyle='#e2b340';x.lineWidth=7;x.strokeRect(-350,-100,700,200);
  x.font='bold 150px serif';x.fillStyle='#ffd978';x.shadowColor='#6a4208';x.shadowBlur=8;x.fillText('الله أكبر',0,6);
  const tx=new THREE.CanvasTexture(cv);tx.encoding=THREE.sRGBEncoding;tx.anisotropy=4;
  yazi=new THREE.MeshStandardMaterial({map:tx,transparent:true,alphaTest:.25,metalness:.6,roughness:.35,emissive:0x4a3008,emissiveMap:tx,polygonOffset:true,polygonOffsetFactor:-2});
  yazi.userData.kalici=true;return yazi;
}
/* yerel eksen: namlu +z yönünde, ağız z=+2 */
G.sahinTopu=gr=>{
  if(!tunc){tunc=G.M.tunc.clone();tunc.color.setRGB(.34,.27,.18);tunc.side=THREE.DoubleSide;tunc.userData.kalici=true}
  const namlu=new THREE.Group();namlu.position.set(0,1.62,0);gr.add(namlu);
  G.mesh(G.model('top_namlu'),tunc,0,0,0,namlu);G.mesh(G.model('top_bant'),G.M.altin,0,0,0,namlu);
  for(const a of[Math.PI/2,-Math.PI/2]){ /* sağ ve sol yüz */
    const g=new THREE.CylinderGeometry(.628,.628,1.5,20,1,true,a-.6,1.2);g.rotateX(a>0?Math.PI/2:-Math.PI/2);
    G.mesh(g,yaziMalzemesi(),0,0,0,namlu).castShadow=false;
  }
  G.mesh(G.model('top_kundak'),G.M.ahsapVC,0,0,0,gr);G.mesh(G.model('top_teker'),G.M.ahsapVC,0,0,0,gr);
};
})();
