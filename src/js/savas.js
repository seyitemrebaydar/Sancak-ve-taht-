
/* 3B meydan savaşı ve kuşatma */
const Savas=(()=>{
const $=s=>document.querySelector(s);
let cizilecek=[],sahne,kam,kit,duman,ates,oklar,okMesh,gulleMesh,askerler=[],toplar=[],surlar=[],enkaz=[],kanIzleri=[],kahraman,cfg,bitti,sure,emir,kus,yaw,egim,kurulu=false,zeminMesh,bitki=[],sarsinti=0,olcek,bas,bitisBekle;
const SZ=22,SW=6,SH=5.5;
/* sur dayanıklılığı, siper koruması (ok, kılıç) ve burç okçuları */
const SUR_CAN=1500,KAPI_CAN=5200,SIPER=[.4,.65],KULE={menzil:48,bekle:1.4,vur:16};
let kuleler=[],kuleAtis=0;
let duvarZ=null,hazirlik=false,taktik='genel',hilal=false,hilalT=0,benimZ=46;
/* ---------- taktikler ---------- */
const TAKTIK={
  genel:{ad:'Genel hücum',not:'Herkes birden saldırır.'},
  savun:{ad:'Surda savun',not:'Askerler surun ardında bekler, okçular surdan atar.'},
  turan:{ad:'Turan taktiği (Hilal)',not:'Merkez sahte ric’at eder, süvari kanatlardan sarar. Kapanınca vuruşlar güçlenir.'},
  kalkan:{ad:'Kalkan duvarı',not:'Sık saf, yavaş ilerleyiş. Oka ve kılıca karşı dayanıklı.'},
  ok:{ad:'Ok yağmuru',not:'Okçular öne geçer: daha uzağa ve daha sık atar.'},
  suvari:{ad:'Süvari hücumu',not:'Atlılar kama düzeninde yarar. İlk çarpışma çok sert.'},
  huruc:{ad:'Huruç',not:'Kapıdan çıkıp kuşatanlara saldır.'}
};
const savunma=()=>duvarZ!==null&&cfg.savunan===0;
function liste(){
  const atli=askerler.filter(a=>a.takim===0&&a.atli&&!a.kahraman&&canli(a)).length,okcu=askerler.some(a=>a.takim===0&&a.B.menzil&&canli(a)),kalkanli=askerler.some(a=>a.takim===0&&a.kalkan&&!a.atli&&canli(a));
  const L=savunma()?['savun','ok','kalkan','huruc']:['genel','turan','kalkan','ok','suvari'];
  return L.map(k=>{let neden='';
    if((k==='turan'||k==='suvari')&&duvarZ!==null)neden='Yalnız meydan savaşında.';
    else if(k==='turan'&&atli<4)neden='En az 4 atlı gerek.';else if(k==='suvari'&&!atli)neden='Atlın yok.';
    else if(k==='ok'&&!okcu)neden='Okçun yok.';else if(k==='kalkan'&&!kalkanli)neden='Kalkanlı piyaden yok.';
    return{k,ad:TAKTIK[k].ad,not:neden||TAKTIK[k].not,pasif:!!neden,secili:k===taktik}});
}
/* seçilen taktiğe göre saf düzeni */
function dizil(){
  const z0=benimZ,sayac={};
  const diz=(grup,a,sutun,ax,az,z)=>{const i=sayac[grup]=(sayac[grup]||0)+1,j=i-1,s=j%sutun;a.ev={x:(s-(sutun-1)/2)*ax,z:z+(j/sutun|0)*az}};
  const kanat=(a,x,z)=>{const i=sayac.kanat=(sayac.kanat||0)+1,j=i-1,yan=j%2?1:-1,m=j>>1;a.ev={x:yan*(x+(m%5)*2.4),z:z+(m/5|0)*3.2};a.yan=yan};
  for(const a of askerler){if(a.takim!==0||a.kahraman||!canli(a))continue;
    const okcu=!!a.B.menzil;a.yem=false;
    if(taktik==='turan'){
      if(a.atli)kanat(a,34,z0-4);else if(okcu)diz('ok',a,18,1.9,2,z0+1);
      else if(a.tip==='azap'||((sayac.yem||0)<14)){a.yem=true;diz('yem',a,16,2,2,z0-11)}else diz('yedek',a,18,1.7,1.9,z0+9);
    }else if(taktik==='kalkan'){
      if(a.atli)kanat(a,24,z0+8);else if(okcu)diz('ok',a,18,1.7,1.8,z0+5);else diz('saf',a,18,1.12,1.2,z0-7);
    }else if(taktik==='ok'){
      if(a.atli)kanat(a,30,z0+4);else if(okcu)diz('ok',a,18,2,2.2,z0-7);else diz('saf',a,22,1.7,1.9,z0+2);
    }else if(taktik==='suvari'){
      if(a.atli){const i=sayac.kama=(sayac.kama||0)+1,sira=Math.floor(Math.sqrt(i-1)),s=i-1-sira*sira;a.ev={x:(s-sira)*2.3,z:z0-14+sira*3.4}}
      else if(okcu)diz('ok',a,18,1.8,2,z0+9);else diz('saf',a,22,1.7,1.9,z0+2);
    }else{
      if(a.atli)kanat(a,30,z0);else diz(okcu?'ok':a.tip==='azap'?'azap':'saf',a,24,1.7,1.9,z0+(okcu?10:a.tip==='azap'?5:0));
    }
    if(savunma()&&a.atli){a.ev.x=G.kis(a.ev.x,-26,26);a.ev.z=Math.max(a.ev.z,duvarZ+12)}
    if(hazirlik){a.x=a.ev.x;a.z=a.ev.z;a.y=yer(a.x,a.z);a.h=Math.PI}
  }
}
function taktikSec(k){
  taktik=k;hilal=false;hilalT=0;emir='taktik';dizil();
  document.querySelectorAll('[data-emir]').forEach(b=>b.setAttribute('aria-pressed','false'));
  if(!hazirlik){bildir(TAKTIK[k].ad+'!');gum(500,.5,.25)}
}
function basla(){if(!hazirlik)return;hazirlik=false;sure=0;sesAc();gum(300,1,.5);
  bildir(taktik==='turan'?'Yem hazır. Düşmanı içeri çek!':TAKTIK[taktik].ad+'!')}
/* taktikte birliğin davranışı: dön true = saldır, {x,z} = oraya git, false = safta kal */
function taktikKarar(a,h,d){
  if(taktik==='genel'||taktik==='huruc')return true;
  if(taktik==='savun')return d<6;
  if(taktik==='kalkan'){
    if(duvarZ!==null&&cfg.savunan===1)return true;
    if(a.atli)return d<16;
    if(!a.B.menzil&&d>5&&sure>4&&!savunma())return{x:a.ev.x,z:Math.max(-20,a.ev.z-(sure-4)*.9),dur:true};
    return d<5;
  }
  if(taktik==='ok')return duvarZ!==null&&cfg.savunan===1&&!a.B.menzil?sure>14:d<(a.atli?22:9);
  if(taktik==='suvari')return a.atli||sure>5||d<8;
  /* turan */
  if(hilal){
    if(a.atli&&hilalT<4.5)return{x:(a.yan||1)*22,z:G.kis(dusmanZ-8,-70,40)};
    return true;
  }
  if(a.yem)return d<2.6?true:d<20?{x:a.ev.x,z:a.ev.z+24}:false;
  return d<(a.atli?5:8);
}
let dusmanZ=-40;
const dere=x=>6+Math.sin(x*.045+cfg.tohum)*9;
const dereUzak=(x,z)=>duvarZ===null?Math.abs(z-dere(x)):1e9;
/* surun gerisindeki yerleşim: iç kale ve evler */
let yapilar=[];
const kaleZ=()=>duvarZ+(cfg.savunan===1?-36:46);
const yerlesimde=(x,z)=>duvarZ!==null&&Math.abs(x)<52&&Math.abs(z-kaleZ())<17;
function yer(x,z){
  const kenar=Math.max(0,(Math.abs(x)-55)/45,(Math.abs(z)-78)/45);
  let h=(G.fbm(x*.025+cfg.tohum,z*.025,4)-.47)*5;
  if(duvarZ!==null)h*=G.kis((Math.abs(z-duvarZ)-4)/22,0,1);
  h+=Math.min(kenar,1.2)*G.ridged(x*.022+cfg.tohum,z*.022,5)*54;
  if(duvarZ!==null)h*=G.kis(Math.max(Math.abs(x)-48,Math.abs(z-kaleZ())-14)/10,0,1);
  const d=dereUzak(x,z);
  if(d<9&&Math.abs(x)<75){const k=G.kis((d-2.5)/6.5,0,1);h=-.9+(Math.max(h,0)+.9)*k*k*(3-2*k)}
  return h;
}
function araziKur(){
  const g=new THREE.PlaneGeometry(360,360,150,150);g.rotateX(-Math.PI/2);
  const p=g.attributes.position,c=new Float32Array(p.count*3),ot=G.lin('#6e8438'),kuru=G.lin('#a59455'),toprak=G.lin('#8a6a48'),kaya=G.lin('#83796c'),kar=G.lin('#e8e8ee'),k=new THREE.Color();
  for(let i=0;i<p.count;i++)p.setY(i,yer(p.getX(i),p.getZ(i)));
  g.computeVertexNormals();const n=g.attributes.normal;
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),h=p.getY(i);
    k.copy(ot).lerp(kuru,G.kis((G.fbm(x*.05,z*.05,3)-.4)*3,0,1));
    k.lerp(toprak,G.kis((G.fbm(x*.09+9,z*.09,3)-.52)*5,0,1));
    const katman=.82+G.noise(h*.55,(x+z)*.02)*.36;
    k.lerp(kaya.clone().multiplyScalar(katman),G.kis(Math.max((.86-n.getY(i))*6,(h-10)/10),0,1));k.lerp(kar,G.kis((h-25+G.fbm(x*.1,z*.1,3)*10-5)/4,0,1)*G.kis((n.getY(i)-.35)*3,0,1));
    k.multiplyScalar(1-.45*G.kis((6-dereUzak(x,z))/3,0,1));
    c.set([k.r,k.g,k.b],i*3)}
  g.setAttribute('color',new THREE.BufferAttribute(c,3));
  zeminMesh=new THREE.Mesh(g,G.M.zemin);zeminMesh.receiveShadow=true;sahne.add(zeminMesh);
}
let parcalar=[],agacKart=null;
function parcaGuncelle(){
  for(const q of parcalar){const uzakta=Math.hypot(q.x-kam.position.x,q.z-kam.position.z)-q.r*.5>(q.uzakta?70:80);
    q.uzakta=uzakta;q.m.visible=!uzakta;q.kart.visible=uzakta;q.kart.count=q.m.count}
}
function bitkiKur(){
  const az=G.Post.ayar.seviye!=='yuksek',R=G.rng(31+cfg.tohum|0),v=G.ruzgarli(G.vmat(.9),.012),otM=G.ruzgarli(G.vmat(1),.22);
  const nokta=(s0,s1,kos,n,gx=260,gz=280)=>{const L=[];let d=0;while(L.length<n&&d++<n*12){const x=(R()-.5)*gx,z=(R()-.5)*gz;if(dereUzak(x,z)<5.5||yerlesimde(x,z)||!kos(x,z))continue;const h=yer(x,z);if(h>20)continue;L.push({x,y:h-.05,z,s:s0+R()*(s1-s0),r:R()*6.3})}return L};
  const disarda=(x,z)=>(Math.abs(x)>43||Math.abs(z)>72)&&G.fbm(x*.05,z*.05,3)>.42;
  const cam=G.agac('cam',3,az),mese=G.agac('mese',11,az),mese2=G.agac('mese',29,az),cali=G.agac('cali',7,az);
  agacKart=new G.UzakAgac(sahne,[[cam,v],[mese,v],[mese2,v],[cali,v]]);
  /* her katman karelere bölünür: görüş dışındaki kare çizilmez, uzaktaki ağaç karesi dörtgene döner */
  const ekle=(geo,mat,L,golge)=>{const kare=new Map();for(const p of L){const k=Math.floor(p.x/110)+'_'+Math.floor(p.z/110);if(!kare.has(k))kare.set(k,[]);kare.get(k).push(p)}
    geo.computeBoundingSphere();
    for(const P of kare.values()){
      const g=new THREE.BufferGeometry();for(const a in geo.attributes)g.setAttribute(a,geo.attributes[a]);g.setIndex(geo.index);
      const k=new THREE.Box3();for(const p of P)k.expandByPoint(new THREE.Vector3(p.x,p.y,p.z));
      const s=k.getBoundingSphere(new THREE.Sphere());s.radius+=(geo.boundingSphere.radius+geo.boundingSphere.center.length())*Math.max(...P.map(p=>p.s));g.boundingSphere=s;
      const m=G.serp(sahne,g,mat,P,golge);m.frustumCulled=true;bitki.push(m);
      if(agacKart.tur.has(geo)){const kart=agacKart.parca(geo,P);kart.geometry.boundingSphere=s.clone();kart.frustumCulled=true;parcalar.push({m,kart,x:s.center.x,z:s.center.z,r:s.radius})}}};
  ekle(cam,v,nokta(.9,1.9,disarda,290,220,240));
  ekle(mese,v,nokta(.8,1.4,disarda,120,200,230));
  ekle(mese2,v,nokta(.7,1.3,disarda,100,200,230));
  ekle(cali,v,nokta(.5,1.2,(x,z)=>Math.abs(x)>30||Math.abs(z)>62,280,180,200));
  ekle(G.ot(),otM,nokta(.8,1.6,(x,z)=>G.fbm(x*.07,z*.07,2)>.3,8500,130,170),false);
  for(const[renk,t]of[['#d2342a',0],['#f0c63a',17],['#eeeade',41]])ekle(G.cicek(renk),otM,nokta(.8,1.3,(x,z)=>G.fbm(x*.09+t,z*.09,2)>.56,330,120,160),false);
  const kayaG=new THREE.IcosahedronGeometry(1,1);
  ekle(kayaG,G.M.tas,nokta(.3,1.2,(x,z)=>Math.abs(x)>40||Math.abs(z)>68,110,200,220));
  /* kütükler ve devrik gövdeler: aynı tohum aynı yerleşimi verir */
  const agacM=G.vmat(.95),kutuk=G.merge([G.p(G.cyl(.34,.42,.6,8),'#5a4028',0,.3,0),G.p(G.cyl(.3,.3,.03,8),'#b08a5a',0,.615,0)]);
  const govde=G.merge([G.p(G.cyl(.26,.3,2.6,8),'#54391f',0,.22,0,0,0,Math.PI/2),G.p(G.cyl(.07,.1,.7,6),'#54391f',.4,.45,.12,.6)]);
  const kenarda=(x,z)=>Math.abs(x)>36||Math.abs(z)>66;
  ekle(kutuk,agacM,nokta(.7,1.3,kenarda,45,170,200));ekle(govde,agacM,nokta(.8,1.2,kenarda,22,170,200));
  if(duvarZ!==null)return;
  /* dere kıyısı: sazlar ve çakıllar */
  const kiyi=(n,d0,d1,s0,s1)=>Array.from({length:n},()=>{const x=(R()-.5)*130,z=dere(x)+(R()<.5?-1:1)*(d0+R()*(d1-d0));return{x,y:yer(x,z)-.08,z,s:s0+R()*(s1-s0),r:R()*6.3}});
  ekle(G.ot(1.9,['#6f8a3c','#b09a55','#849a46']),otM,kiyi(420,4,6.8,.8,1.4),false);
  ekle(kayaG,G.M.tas,kiyi(150,3.4,7,.15,.55));
}
function suKur(){
  if(duvarZ!==null)return;
  const g=new THREE.PlaneGeometry(140,13,90,1);g.rotateX(-Math.PI/2);
  const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)+dere(p.getX(i)));
  g.computeVertexNormals();const m=new THREE.Mesh(g,G.M.su);m.position.y=-.45;m.receiveShadow=true;sahne.add(m);
}
/* ordugâh ateşleri ve havadaki toz zerreleri */
let atesler=[];
function atesKur(){
  const L=duvarZ===null?[[-8,benimZ-17],[10,benimZ-31],[-19,-24],[11,-44],[-27,benimZ+8],[28,-52]]:[[-13,duvarZ+6],[17,duvarZ-8],[-26,duvarZ+15],[27,duvarZ+17]];
  atesler=L.map(([x,z])=>{const y=yer(x,z),gr=new THREE.Group();gr.position.set(x,y,z);sahne.add(gr);
    for(let i=0;i<3;i++){const m=G.mesh(G.cyl(.14,.17,1.9,6),G.M.ahsap,0,.22,0,gr);m.rotation.set(0,i*1.05,Math.PI/2-.12)}
    for(let i=0;i<7;i++){const a=i/7*6.3;G.mesh(new THREE.IcosahedronGeometry(.27,1),G.M.tas,Math.cos(a)*1.05,.1,Math.sin(a)*1.05,gr)}
    return{x,y,z}});
}
function cevre(dt){
  const R=()=>Math.random()-.5,olur=n=>Math.random()<dt*n;
  for(const f of atesler){
    for(let i=0;i<2;i++)if(olur(18))ates.at({x:f.x+R()*.8,y:f.y+.35,z:f.z+R()*.8,vx:R()*.5,vy:1.4+Math.random()*1.4,vz:R()*.5,omur:.55+Math.random()*.4,b0:2.3,b1:.35,r:1,g:.42+Math.random()*.2,b:.08,a:.8,sur:.3});
    if(olur(6))ates.at({x:f.x,y:f.y+1,z:f.z,vx:R()*2.4,vy:2.5+Math.random()*3,vz:R()*2.4,omur:1.6,b0:.16,b1:.06,r:1,g:.7,b:.25,a:1,sur:.4});
    if(olur(5))duman.at({x:f.x+R()*.5,y:f.y+1.5,z:f.z+R()*.5,vx:.4,vy:1.7+Math.random(),vz:R()*.3,omur:5,b0:.9,b1:5,r:.3,g:.28,b:.26,a:.5,sur:.18});
  }
  if(olur(20))ates.at({x:kahraman.x+R()*30,y:kahraman.y+.5+Math.random()*5,z:kahraman.z+R()*44-10,vx:.5+R(),vy:R()*.5,vz:R()*.6,omur:4,b0:.1,b1:.08,r:1,g:.88,b:.55,a:.65,sur:0});
  if(duvarZ===null){const s=G.zaman.value;for(const k of['map','normalMap','roughnessMap'])G.M.su[k].offset.set(s*.035,Math.sin(s*.4)*.03)}
}
function kaleTasi(){if(!cfg.kale)return G.M.tas;const m=G.M.tas.clone();m.color.copy(G.lin(cfg.kale.tas));return m}
function surKur(){
  const K=cfg.kale,tasM=kaleTasi(),ah=G.M.ahsap,catiM=new THREE.MeshStandardMaterial({color:G.lin(K?K.renk:'#8c3b2a'),roughness:.7}),kenar=K?K.kenar:12;
  for(let i=0;i<SZ;i++){
    const x=(i-(SZ-1)/2)*SW,kapi=i===11,gr=new THREE.Group();gr.position.set(x,0,duvarZ);sahne.add(gr);
    if(kapi){G.mesh(G.box(SW,SH*.72,.5),ah,0,SH*.36,0,gr);for(const s of[-1,1])G.mesh(G.box(SW,.22,.66),G.M.demir,0,SH*.36+s*1.2,0,gr);G.mesh(G.box(SW,SH*.3,2.2),tasM,0,SH*.9,0,gr)}
    else{G.mesh(G.box(SW,SH,2),tasM,0,SH/2,0,gr);for(let j=0;j<3;j++)G.mesh(G.box(1.1,1,2.1),tasM,-2+j*2,SH+.5,0,gr)}
    if(i%4===2){G.mesh(G.cyl(2.4,2.8,SH+3,kenar),tasM,-SW/2,(SH+3)/2,0,gr).rotation.y=Math.PI/4;
      if(!K||K.cati==='koni')G.mesh(G.cone(2.9,3,kenar),catiM,-SW/2,SH+4.5,0,gr).rotation.y=Math.PI/4;
      else for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])G.mesh(G.box(1,1,1),tasM,-SW/2+a*1.2,SH+3.4,b*1.2,gr)}
    if(K&&K.serit&&!kapi)G.mesh(G.box(SW,.5,2.08),new THREE.MeshStandardMaterial({color:G.lin(K.serit),roughness:.85}),0,SH*.55,0,gr)
    const can=Math.round((kapi?KAPI_CAN:SUR_CAN)*(1+(cfg.sur||0)*.35));
    if(i%4===2)kuleler.push({x:x-SW/2,i,dolum:1+kuleler.length*.3});
    const ilk=Math.round(can*(1-.6*(cfg.surHasar||0)));
    surlar.push({x,kapi,can:ilk,ilk,tam:can,gr,acik:false});
  }
}
/* taşlar ve renkli parçalar ayrı ayrı tek geometride birleşir: toplam iki çizim çağrısı */
function kaleKur(){
  const tas=[],renkli=[],Z=kaleZ(),on=cfg.savunan===1?1:-1; /* kapı sura bakar */
  const bayrak=cfg.savunan===1?cfg.dusmanRenk:cfg.benimRenk,kiremit=cfg.kale?cfg.kale.renk:'#8c3b2a',ahsap='#54391f',koyu='#241c16';
  const T=(g,x,y,z,ry=0)=>tas.push(G.p(g,'#ffffff',x,y,z,0,ry,0)),K=(g,renk,x,y,z,ry=0)=>renkli.push(G.p(g,renk,x,y,z,0,ry,0));
  const mazgal=(x0,z0,x1,z1,h)=>{const n=Math.floor(Math.hypot(x1-x0,z1-z0)/2);for(let i=0;i<=n;i++)T(G.box(.9,.8,.9),x0+(x1-x0)*i/n,h+.4,z0+(z1-z0)*i/n)};
  const kule=(x,z,r,h)=>{T(G.cyl(r,r*1.15,h,10),x,h/2,z);K(G.cone(r*1.3,r*1.4,10),kiremit,x,h+r*.7,z);
    K(G.cyl(.06,.06,2.4,5),ahsap,x,h+r*1.4+1,z);K(G.box(1.3,.8,.06),bayrak,x+.68,h+r*1.4+1.7,z)};
  /* iç kale: dört köşe kulesi, mazgallı duvarlar, kapı ve ana burç */
  const W=13,D=7,H=4.4,zOn=Z+on*D,zArka=Z-on*D;
  T(G.box(W*2,H,1.2),0,H/2,zArka);mazgal(-W,zArka,W,zArka,H);
  for(const s of[-1,1]){T(G.box(1.2,H,D*2),s*W,H/2,Z);mazgal(s*W,Z-D,s*W,Z+D,H);
    T(G.box(W-2,H,1.2),s*(W+2)/2,H/2,zOn);mazgal(s*2.6,zOn,s*W,zOn,H);
    kule(s*W,zOn,1.8,6.2);kule(s*W,zArka,1.8,6.2)}
  T(G.box(4,1.2,1.2),0,H-.6,zOn);K(G.box(4,H-1.2,.4),ahsap,0,(H-1.2)/2,zOn);
  const bz=Z-on*1.5;
  T(G.box(9,7.6,7),0,3.8,bz);for(const s of[-1,1]){mazgal(-4.5,bz+s*3.5,4.5,bz+s*3.5,7.6);mazgal(s*4.5,bz-3.5,s*4.5,bz+3.5,7.6)}
  kule(0,bz,2.2,10.5);
  K(G.box(1.8,2.8,.1),koyu,0,1.4,bz+on*3.55);
  for(const x of[-3,3])for(const y of[3,5.6])K(G.box(.7,1.1,.1),koyu,x,y,bz+on*3.55);
  yapilar=[];for(let x=-10;x<=10;x+=5)yapilar.push({x,z:Z,r:7.8});
  /* kale çevresinde evler; aynı tohum aynı şehri verir */
  const R=G.rng(57+cfg.tohum|0),sivalar=['#d8c8a8','#c9ad85','#e2d6c0','#b99a78'];
  for(const s of[-1,1])for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    const x=s*(20+i*10+(R()-.5)*3),z=Z+(j-1)*9.5+(R()-.5)*2,en=4+R()*2,boy=3.6+R()*1.4,y=2.4+R()*1.2,ry=(R()-.5)*.35;
    K(G.box(en,y,boy),sivalar[R()*sivalar.length|0],x,y/2,z,ry);
    const cati=G.cone(1,1.9,4);cati.rotateY(Math.PI/4);cati.scale(en*.82,1,boy*.82);
    K(cati,R()<.7?kiremit:'#6e4a34',x,y+.95,z,ry);
    K(G.box(1,1.6,.1),koyu,x+Math.sin(ry)*on*(boy/2+.03),.8,z+Math.cos(ry)*on*(boy/2+.03),ry);
    yapilar.push({x,z,r:Math.max(en,boy)*.55});
  }
  for(const[L,mat]of[[tas,kaleTasi()],[renkli,G.vmat(.85)]]){const m=G.mesh(G.merge(L),mat,0,0,0,sahne);m.name='yerlesim'}
}
function surVur(s,d){
  if(s.acik)return;s.can-=d;
  if(s.can<=0){s.acik=true;
    s.gr.children.slice().forEach(m=>{if(m.geometry.type==='BoxGeometry')s.gr.remove(m)});
    const R=Math.random;for(let i=0;i<18;i++){const m=enkazAl(s.kapi?G.M.ahsap:G.M.tas);m.scale.set(.55+R()*.65,.35+R()*.55,.55+R()*.65);m.position.set(s.x+(R()-.5)*SW,1+R()*3,duvarZ+(R()-.5)*3);m.rotation.set(R()*2,R()*3,R()*2);enkaz.push({m,vx:(R()-.5)*7,vy:2+R()*7,vz:(R()-.5)*7,wx:(R()-.5)*5,wy:(R()-.5)*5,wz:(R()-.5)*5,omur:12})}
    duman.patla(s.x,2,duvarZ,55,{yay:3,hiz:6,omur:3.5,b0:2,b1:9,r:.62,g:.55,b:.45,a:.85,sur:1.2});ates.patla(s.x,1.5,duvarZ,16,{yay:1,hiz:3,omur:.7,b0:1.4,b1:.1,r:1,g:.55,b:.18,a:.9,sur:1});sarsinti=.7;gum(160,1.2,.8);
    bildir(s.kapi?'Kapı kırıldı!':'Surda gedik açıldı!');
  }
}
/* ---------- ses ---------- */
let ses=null;
function sesAc(){try{if(!ses)ses=new(window.AudioContext||window.webkitAudioContext)();else if(ses.state==='suspended')ses.resume()}catch(e){}}
function gum(f,s,h){if(!ses)return;const n=ses.sampleRate*s,b=ses.createBuffer(1,n,ses.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);
  const k=ses.createBufferSource(),fl=ses.createBiquadFilter(),g=ses.createGain();k.buffer=b;fl.type='lowpass';fl.frequency.value=f;g.gain.value=h;k.connect(fl);fl.connect(g);g.connect(ses.destination);k.start()}
let bt=0;function bildir(t){const e=$('#bildiri');e.textContent=t;bt=2.8}

function asker(tip,takim,x,z,renk){
  const B=G.BIRIM[tip];
  return{tip,takim,x,z,y:yer(x,z),h:takim?0:Math.PI,can:B.can,tam:B.can,B,renk,baslik:B.baslik,silah:B.silah,kalkan:B.kalkan,atli:B.atli,kalkanRenk:renk,
    faz:Math.random()*6,yuru:0,vur:0,bekle:Math.random(),dus:0,olu:0,hedef:null,ara:Math.random()*.5,ev:{x,z},kacti:false,olcek:.97+Math.random()*.08};
}
/* ---------- nesne havuzları: ok/gülle, enkaz ve kan izi her seferinde yeniden yaratılmaz ---------- */
const okHavuz=[];let enkazHavuz=[],kanSira=0,birimKutu=null,kanGeo=null,kanMat=null;
function okSil(i){okHavuz.push(oklar[i]);oklar[i]=oklar[oklar.length-1];oklar.pop()}
function enkazAl(mat){
  let m=enkazHavuz.pop();
  if(!m){m=new THREE.Mesh(birimKutu||(birimKutu=new THREE.BoxGeometry(1,1,1)),mat);m.castShadow=m.receiveShadow=true;sahne.add(m)}
  m.material=mat;m.visible=true;return m;
}
function kanLekesi(x,z){
  if(!G.Post.ayar.kan)return;
  let m;
  if(kanIzleri.length<65){
    m=new THREE.Mesh(kanGeo||(kanGeo=new THREE.CircleGeometry(1,12)),kanMat||(kanMat=new THREE.MeshBasicMaterial({color:0x4b090d,transparent:true,opacity:.68,depthWrite:false,side:THREE.DoubleSide})));
    m.rotation.x=-Math.PI/2;sahne.add(m);kanIzleri.push(m);
  }else{m=kanIzleri[kanSira];kanSira=(kanSira+1)%65} /* en eski iz yeniden kullanılır */
  const r=.35+Math.random()*.45;m.position.set(x,yer(x,z)+.025,z);m.scale.set(r*(1+Math.random()),r*(.65+Math.random()*.6),1);
}
function baslat(c){
  cfg=c;bitti=false;sure=0;emir='bekle';kus=false;yaw=Math.PI;egim=.34;bitisBekle=0;bas=false;
  duvarZ=c.kusatma?(c.savunan===1?-24:26):null;
  hazirlik=true;hilal=false;hilalT=0;dusmanZ=-40;
  askerler=[];toplar=[];surlar=[];kuleler=[];kuleAtis=0;bitki=[];parcalar=[];oklar=[];enkaz=[];kanIzleri=[];enkazHavuz=[];kanSira=0;
  sahne=G.sahne(Object.assign({golge:55,ortam:{duz:[70,300],yog:.013,dusus:.22,uzak:230,ao:1.6}},VAKIT[G.Post.ayar.vakit]||VAKIT.ogle));
  kam=new THREE.PerspectiveCamera(58,1,.5,800);
  araziKur();bitkiKur();suKur();yapilar=[];if(duvarZ!==null){surKur();kaleKur()}
  duman=new G.Parcacik(sahne,1400,false);ates=new G.Parcacik(sahne,700,true);
  const toplam=a=>Object.keys(G.BIRIM).reduce((s,k)=>s+(k==='top'?0:a[k]||0),0);
  const sinir=G.Post.Q.asker;olcek=Math.max(1,toplam(c.benim)/sinir,toplam(c.dusman)/sinir);
  const renkler=[G.lin(c.benimRenk),G.lin(c.dusmanRenk)];
  [c.benim,c.dusman].forEach((ordu,t)=>{
    const yon=t?-1:1;let z0=t?-46:46;
    if(duvarZ!==null)z0=t===c.savunan?duvarZ+yon*9:(t?-30:36);
    const sira={yaya:0,yeniceri:0,azap:1,okcu:2,sipahi:0,akinci:0},dizi=[0,0,0];
    for(const tip of['yaya','yeniceri','azap','okcu','akinci','sipahi']){
      let n=ordu[tip]?Math.max(1,Math.round(ordu[tip]/olcek)):0;const B=G.BIRIM[tip];
      for(let i=0;i<n;i++){let x,z;
        if(B.atli){const yan=i%2?1:-1,j=i>>1;x=yan*(30+(j%5)*2.4);z=z0+yon*((j/5|0)*3.2)}
        else{const r=sira[tip],j=dizi[r]++;x=((j%24)-11.5)*1.7;z=z0+yon*(r*5+(j/24|0)*1.9)}
        const a=asker(tip,t,x,z,renkler[t]);a.gercek=ordu[tip]/n;askerler.push(a)}
    }
    for(let i=0;i<Math.min(ordu.top||0,8);i++){
      const x=(i%2?1:-1)*(5+(i>>1)*8),z=duvarZ!==null&&t===c.savunan?duvarZ+yon*14:z0+yon*14,y=yer(x,z),gr=new THREE.Group();
      gr.position.set(x,y,z);gr.rotation.y=t?0:Math.PI;sahne.add(gr);
      /* oyuncuda Şahin topu; düşmanda devletinin kendi topu (bazı devletlerde barut silahı yok) */
      if(t&&!G.topTuru(cfg.dusmanD))continue;
      toplar.push(Object.assign(G.topKur(gr,t,cfg.dusmanD,renkler[t],t?cfg.dusmanRenk:cfg.benimRenk),{takim:t,x,y,z,dolum:G.TOP_SURE-1.2+i*.8+(t?2:0),can:120}));
    }
  });
  const hz=duvarZ!==null?(c.savunan===0?duvarZ+6:42):52;
  kahraman=asker('sipahi',0,0,hz,renkler[0]);Object.assign(kahraman,{can:420,tam:420,vurus:38,baslik:'sorguc',silah:'kilic',kahraman:true,olcek:1.12,kalkanRenk:G.lin('#e2b340')});askerler.push(kahraman);
  kit=new G.Kit(sahne,askerler.length+4+toplar.length*2);cizilecek=askerler.concat(...toplar.map(t=>t.ekip));
  okMesh=new THREE.InstancedMesh(G.merge([G.p(G.cyl(.025,.025,1.1,4),'#c9b48a',0,0,0,Math.PI/2),G.p(G.cone(.07,.2,4),'#b8c0c8',0,0,.62,Math.PI/2),G.p(G.box(.18,.02,.22),'#eeeeee',0,0,-.48)]),G.vmat(.6),400);
  okMesh.count=0;okMesh.frustumCulled=false;sahne.add(okMesh);
  gulleMesh=new THREE.InstancedMesh(G.sph(.42,12,10),new THREE.MeshStandardMaterial({color:0x17191c,metalness:.72,roughness:.34}),80);gulleMesh.count=0;gulleMesh.frustumCulled=false;sahne.add(gulleMesh);
  atesKur();
  askerler.forEach(a=>a.y=yer(a.x,a.z));
  bas=[canSay(0),canSay(1)];
  benimZ=duvarZ!==null?(c.savunan===0?duvarZ+9:36):46;taktik=savunma()?'savun':'genel';emir='taktik';dizil();
  $('#savasHud').hidden=false;document.querySelectorAll('[data-emir]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.emir===emir));
  bt=0;$('#bildiri').textContent='';
  kit.sinir={dusuk:36,orta:45,yuksek:62}[G.Post.ayar.seviye]||45;
  kit.uzak=new G.UzakAsker(sahne,askerler);
  toplar.forEach(t=>G.topCanlandir(t,9,false,yer,0));kurulu=true;kamera(1);kit.ciz(cizilecek,kam);parcaGuncelle();
}
const canli=a=>!a.olu&&!a.kacti;
const canSay=t=>askerler.reduce((n,a)=>n+(a.takim===t&&canli(a)?1:0),0);
function hasar(a,d,kimden,okla){
  if(a.olu||hazirlik)return;
  if(a.takim===0&&taktik==='kalkan'&&a.kalkan&&!a.atli)d*=okla?.3:.7;
  /* surun hemen ardındaki savunan siperdedir */
  if(duvarZ!==null&&a.takim===cfg.savunan){const ic=(a.z-duvarZ)*(cfg.savunan===1?-1:1);if(ic>0&&ic<16)d*=SIPER[okla?0:1]}
  if(kimden===0&&hilal)d*=1.3;
  a.can-=d*(1-a.B.zirh)*(kimden===0?(1+(cfg.serdar||0)*.05)*(cfg.moral||1):1);
  if(a.can<=0){a.olu=.001;duman.patla(a.x,a.y+.3,a.z,5,{hiz:1.5,omur:1,b0:.6,b1:1.8,r:.55,g:.45,b:.32,a:.6,sur:1});if(G.Post.ayar.kan){duman.patla(a.x,a.y+.65,a.z,18,{yay:.35,hiz:3.8,omur:1.25,b0:.12,b1:.055,r:.48,g:.018,b:.035,a:.9,cek:7,sur:.25});kanLekesi(a.x,a.z)}}
}
/* ---------- geçit / hareket ---------- */
function segment(x){return surlar[G.kis(Math.round(x/SW+(SZ-1)/2),0,SZ-1)]}
function gecit(x){let en=null,d=1e9;for(const s of surlar)if(s.acik&&Math.abs(s.x-x)<d){d=Math.abs(s.x-x);en=s}return en}
function ilerle(a,tx,tz,dt,hizK=1){
  if(duvarZ!==null&&(a.z-duvarZ)*(tz-duvarZ)<0){
    const g=gecit(a.x),taraf=Math.sign(a.z-duvarZ);
    if(g){if(Math.abs(a.x-g.x)>2||Math.abs(a.z-duvarZ)>4){tx=g.x+G.kis(a.x-g.x,-1.5,1.5);tz=duvarZ+taraf*(Math.abs(a.x-g.x)>2?3.5:-3.5)}else{tx=a.x;tz=duvarZ-taraf*5}}
    else if(a.takim!==cfg.savunan){const k=surlar[11];tx=k.x+((a.faz*10)%5-2.5);tz=duvarZ+taraf*1.8}
    else{tx=a.x;tz=duvarZ+taraf*5}
  }
  const dx=tx-a.x,dz=tz-a.z,d=Math.hypot(dx,dz);
  if(d<.35){a.yuru=Math.max(0,a.yuru-dt*5);return}
  const v=a.B.hiz*hizK*(a.kahraman?1.25:1),ad=Math.min(d,v*dt);
  let nx=a.x+dx/d*ad,nz=a.z+dz/d*ad;
  if(duvarZ!==null){const taraf=Math.sign(a.z-duvarZ)||1;if((nz-duvarZ)*taraf<1.4){const s=segment(nx);if(!s.acik){nz=duvarZ+taraf*1.4}else if(Math.abs(nx-s.x)>2.4)nx=s.x+Math.sign(nx-s.x)*2.4}}
  for(const y of yapilar){const px=nx-y.x,pz=nz-y.z,u=Math.hypot(px,pz);if(u<y.r&&u>.01){nx=y.x+px/u*y.r;nz=y.z+pz/u*y.r}}
  a.x=G.kis(nx,-64,64);a.z=G.kis(nz,-86,86);
  let f=Math.atan2(dx,dz)-a.h;f=Math.atan2(Math.sin(f),Math.cos(f));a.h+=f*Math.min(1,dt*8);
  a.yuru=Math.min(1,a.yuru+dt*5);a.faz+=ad*(a.atli?1.5:3.2);
  if(a.atli&&Math.random()<dt*4)duman.at({x:a.x,y:a.y+.2,z:a.z,vy:.5,omur:1.4,b0:.6,b1:2.6,r:.68,g:.58,b:.42,a:.4});
  else if(!a.atli&&Math.random()<dt*.7)duman.at({x:a.x,y:a.y+.15,z:a.z,vy:.35,omur:1.3,b0:.5,b1:1.7,r:.68,g:.58,b:.42,a:.3});
}
function don(a,x,z){a.h=Math.atan2(x-a.x,z-a.z)}
function okAt(x,y,z,h,takim,vur,gulle){
  const dx=h.x-x,dz=h.z-z,d=Math.hypot(dx,dz),t=Math.max(.5,d/(gulle?48:30)),g=12;
  const sap=gulle?1.5:1.2+d*.035;
  oklar.push(Object.assign(okHavuz.pop()||{},{x,y,z,vx:(dx+(Math.random()-.5)*sap*2)/t,vz:(dz+(Math.random()-.5)*sap*2)/t,vy:((h.y+(gulle?2:1))-y)/t+g*t/2,takim,vur,gulle,omur:6,sap:0}));
}
function patlama(o){
  ates.patla(o.x,o.y+.5,o.z,28,{yay:1,hiz:9,omur:.5,b0:2.4,b1:.4,r:1,g:.55,b:.15,a:.9,sur:2});
  ates.patla(o.x,o.y+.5,o.z,24,{hiz:14,omur:1.1,b0:.25,b1:.1,r:1,g:.8,b:.35,a:1,cek:18,sur:.3});
  duman.patla(o.x,o.y+1,o.z,22,{yay:1.5,hiz:4,omur:3.2,b0:2,b1:7,r:.33,g:.3,b:.27,a:.75,sur:1.3,iy:1});
  duman.patla(o.x,o.y,o.z,16,{hiz:9,omur:1.6,b0:.5,b1:.4,r:.35,g:.27,b:.18,a:1,cek:20,sur:.1});
  for(const a of askerler)if(!a.olu&&a.takim!==o.takim){const d=Math.hypot(a.x-o.x,a.z-o.z);if(d<5&&Math.abs(a.y-o.y)<4)hasar(a,(a.kahraman?60:130)*(1-d/7),o.takim)}
  for(const t of toplar)if(t.takim!==o.takim&&t.can>0&&Math.hypot(t.x-o.x,t.z-o.z)<3){t.can-=70;if(t.can<=0){t.gr.rotation.z=.6;duman.patla(t.x,t.y+1,t.z,20,{hiz:3,omur:4,b0:2,b1:6,r:.15,g:.13,b:.12,a:.8,iy:2})}}
  sarsinti=Math.max(sarsinti,.35);gum(220,.9,.6);
}
const izgara=new Map(),anahtar=(x,z)=>((x+200)>>2)*1000+((z+200)>>2);
function komsu(x,z,f){const i=(x+200)>>2,j=(z+200)>>2;for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){const L=izgara.get(a*1000+b);if(L)for(const u of L)f(u)}}

const tus={},joy={x:0,y:0};
function guncelle(dt){
  if(!kurulu)return;
  if(hazirlik){G.zaman.value+=dt;cevre(dt);duman.adim(dt,yer);ates.adim(dt,yer);kamera(dt);kit.ciz(cizilecek,kam);parcaGuncelle();
    $('#say0').textContent=Math.round(canSay(0)*olcek);$('#say1').textContent=Math.round(canSay(1)*olcek);$('#cubuk0').style.width=$('#cubuk1').style.width=$('#kcan').style.width='100%';return}
  if(taktik==='turan'&&emir==='taktik'){
    let t=0,n=0;for(const a of askerler)if(a.takim===1&&canli(a)){t+=a.z;n++}if(n)dusmanZ=t/n;
    if(hilal)hilalT+=dt;else if(sure>24||(sure>6&&dusmanZ>benimZ-24)){hilal=true;hilalT=0;bildir('Hilal kapanıyor!');gum(420,1.2,.6)}
  }
  sure+=dt;G.zaman.value=sure;bt-=dt;if(bt<=0)$('#bildiri').textContent='';
  izgara.clear();for(const a of askerler)if(canli(a)){const k=anahtar(a.x,a.z);if(!izgara.has(k))izgara.set(k,[]);izgara.get(k).push(a)}
  const say=[canSay(0),canSay(1)];
  const kacis=[say[0]<bas[0]*.18,say[1]<bas[1]*(hilal?.32:.22)];
  for(const a of askerler){
    if(a.olu){a.olu+=dt;a.dus=Math.min(1,a.olu*2.5);a.yuru=0;a.vur=0;continue}
    if(a.kacti)continue;
    a.bekle-=dt;a.vur=Math.max(0,a.vur-dt*2.6);a.ara-=dt;
    if(a===kahraman&&!bitti){oyuncu(a,dt);a.y=yer(a.x,a.z);continue}
    if(kacis[a.takim]&&sure>10&&!bitti){ilerle(a,a.x,a.takim?-90:90,dt,1.1);if(Math.abs(a.z)>83)a.kacti=true;a.y=yer(a.x,a.z);continue}
    if(a.ara<=0){a.ara=.4+Math.random()*.3;let en=null,d=1e12;
      for(const b of askerler)if(b.takim!==a.takim&&canli(b)){let q=(b.x-a.x)**2+(b.z-a.z)**2;if(duvarZ!==null&&(b.z-duvarZ)*(a.z-duvarZ)<0)q=q*3+200;if(q<d){d=q;en=b}}
      a.hedef=en}
    const h=a.hedef&&canli(a.hedef)?a.hedef:null;
    const d=h?Math.hypot(h.x-a.x,h.z-a.z):1e9;
    const surda=duvarZ!==null&&h&&(h.z-duvarZ)*(a.z-duvarZ)<0;
    let saldir,git=null;
    if(a.takim===0){if(emir==='taktik'){const k=taktikKarar(a,h,d);if(k&&k.x!==undefined){git=k;saldir=false}else saldir=k}else saldir=emir==='hucum'}
    else if(cfg.savunan===1)saldir=surlar.some(s=>s.acik)&&sure>6&&d<30;
    else saldir=sure>(a.atli?11:5);
    const okY=a.takim===0&&taktik==='ok'&&a.B.menzil;
    if(git&&!git.dur){ilerle(a,git.x,git.z,dt,1.1)}
    else if(a.B.menzil&&h&&d<a.B.menzil*(okY?1.3:1)&&d>4){
      a.yuru=Math.max(0,a.yuru-dt*5);don(a,h.x,h.z);
      if(a.bekle<=0){a.bekle=(2.6+Math.random())*(okY?.65:1);a.vur=1;const siper=duvarZ!==null&&a.takim===cfg.savunan&&Math.abs(a.z-duvarZ)<14;okAt(a.x,a.y+(siper?SH:1.5),a.z,h,a.takim,a.B.vur*(okY?1.15:1))}
    }else if(h&&!surda&&d<(a.atli?2.5:1.8)){
      don(a,h.x,h.z);a.yuru=Math.max(0,a.yuru-dt*4);
      if(a.bekle<=0){a.bekle=1+Math.random()*.6;a.vur=1;let v=a.B.vur*(.7+Math.random()*.6);
        if(a.tip==='yaya'&&h.atli)v*=1.8;if(a.atli&&a.yuru>.4)v*=a.takim===0&&taktik==='suvari'?2.5:1.8;hasar(h,v,a.takim);
        if(Math.random()<.35)ates.patla((a.x+h.x)/2,a.y+1.3,(a.z+h.z)/2,3,{hiz:4,omur:.25,b0:.18,b1:.05,r:1,g:.85,b:.5,a:1,cek:12});}
    }else if(git){ilerle(a,git.x,git.z,dt,.6)}
    else if(h&&(saldir||d<(a.takim===0&&(emir==='takip'||emir==='taktik')?(a.yem&&!hilal?2.6:6):11)&&!surda)){
      ilerle(a,h.x,h.z,dt,a.takim===0&&taktik==='kalkan'&&a.kalkan&&!a.atli?.65:1);
    }else if(a.takim===0&&emir==='takip'){
      const i=askerler.indexOf(a);ilerle(a,kahraman.x+((i%11)-5)*1.6,kahraman.z+3+((i/11|0)%7)*1.6,dt);
    }else if(a.takim===0&&emir==='hucum'){ilerle(a,a.x,-70,dt)}
    else ilerle(a,a.ev.x,a.ev.z,dt);
    /* kapıya vur */
    if(duvarZ!==null&&a.takim!==cfg.savunan&&!a.B.menzil&&saldir){const k=surlar[11];if(!k.acik&&Math.abs(a.x-k.x)<3.5&&Math.abs(a.z-duvarZ)<2.4&&a.bekle<=0){a.bekle=1.1;a.vur=1;don(a,a.x,duvarZ);surVur(k,a.B.vur*1.3);
      duman.patla(a.x,a.y+1.5,duvarZ+Math.sign(a.z-duvarZ)*.5,3,{hiz:2,omur:.7,b0:.2,b1:.4,r:.5,g:.34,b:.18,a:.9,cek:9})}}
    /* itişme */
    komsu(a.x,a.z,b=>{if(b===a)return;const dx=a.x-b.x,dz=a.z-b.z,q=dx*dx+dz*dz,m=a.atli||b.atli?1.5:.95;if(q<m*m&&q>1e-4){const l=Math.sqrt(q),k=(m-l)/l*Math.min(1,dt*6)*.5;a.x+=dx*k;if(duvarZ===null||Math.abs(a.z-duvarZ)>2)a.z+=dz*k}});
    a.y=yer(a.x,a.z);
  }
  for(const t of toplar){
    if(t.can<=0){t.ekip.forEach(e=>{e.dus=Math.min(1,e.dus+dt*2.5);e.yuru=e.vur=0});t.gulle.visible=false;continue}t.dolum-=dt;G.topCanlandir(t,dt,!bitti&&!t.hedefsiz,yer,sure);
    /* fitil barut deliğine değince kıvılcım */
    if(t.asama==='atesleme'&&t.dolum<.8&&Math.random()<dt*30){const k=t.fitil.localToWorld(new THREE.Vector3(0,0,.78));ates.patla(k.x,k.y,k.z,4,{hiz:2.5,omur:.3,b0:.3,b1:.05,r:1,g:.8,b:.35,a:1,cek:9})}
    if(t.dolum<=0){
      let h=null;const kuran=duvarZ!==null&&t.takim!==cfg.savunan;
      if(kuran&&surlar.filter(s=>s.acik).length<4){let d=1e9;for(const s of surlar)if(!s.acik&&Math.abs(s.x-t.x)<d){d=Math.abs(s.x-t.x);h={x:s.x,z:duvarZ,y:1,sur:s}}}
      if(!h){const L=askerler.filter(a=>a.takim!==t.takim&&canli(a));if(L.length)h=L[(Math.random()*L.length)|0]}
      t.hedefsiz=!h;
      if(h){t.dolum=G.TOP_SURE;t.gr.rotation.y=Math.atan2(h.x-t.x,h.z-t.z);const sx=Math.sin(t.gr.rotation.y),sz=Math.cos(t.gr.rotation.y);
        const u=t.agiz+.2,y=t.y+t.yuk+.1;okAt(t.x+sx*u,y,t.z+sz*u,h,t.takim,0,true);
        ates.patla(t.x+sx*(u+.4),y,t.z+sz*(u+.4),20,{hiz:3,ix:sx*9,iz:sz*9,omur:.35,b0:2,b1:.5,r:1,g:.6,b:.2,a:1,sur:3});
        duman.patla(t.x+sx*(u+.8),y+.1,t.z+sz*(u+.8),30,{hiz:2,ix:sx*5,iz:sz*5,omur:3.5,b0:1.4,b1:5.5,r:.8,g:.77,b:.72,a:.7,sur:1.4});
        gum(120,1.4,.9);sarsinti=Math.max(sarsinti,.25)}
    }
  }
  /* burçlar dışarıdaki kuşatanlara ok atar; yanındaki sur yıkılan burç susar */
  if(!bitti)for(const k of kuleler){if(surlar[k.i].acik||(k.dolum-=dt)>0)continue;
    const dis=cfg.savunan===1?1:-1;let h=null,d=KULE.menzil;
    for(const a of askerler){if(a.takim===cfg.savunan||!canli(a)||(a.z-duvarZ)*dis<=0)continue;const u=Math.hypot(a.x-k.x,a.z-duvarZ);if(u<d){d=u;h=a}}
    k.dolum=h?KULE.bekle:.5;if(h)kuleAtis++,okAt(k.x,SH+3.6,duvarZ+dis*3,h,cfg.savunan,KULE.vur,false)}
  for(let i=enkaz.length-1;i>=0;i--){const e=enkaz[i];e.omur-=dt;e.vy-=18*dt;e.m.position.x+=e.vx*dt;e.m.position.y+=e.vy*dt;e.m.position.z+=e.vz*dt;e.m.rotation.x+=e.wx*dt;e.m.rotation.y+=e.wy*dt;e.m.rotation.z+=e.wz*dt;const gy=yer(e.m.position.x,e.m.position.z)+.18;if(e.m.position.y<gy){e.m.position.y=gy;e.vy=Math.max(0,-e.vy*.22);e.vx*=.72;e.vz*=.72;e.wx*=.5;e.wy*=.5;e.wz*=.5}if(e.omur<=0){e.m.visible=false;enkazHavuz.push(e.m);enkaz.splice(i,1)}}
  const o=new THREE.Object3D();let n=0,ng=0;
  for(let i=oklar.length-1;i>=0;i--){const k=oklar[i];
    if(k.sap>0){k.sap-=dt;if(k.sap<=0){okSil(i);continue}}
    else{const oz=k.z;k.vy-=12*dt;k.x+=k.vx*dt;k.y+=k.vy*dt;k.z+=k.vz*dt;k.omur-=dt;
      if(k.gulle){duman.at({x:k.x,y:k.y,z:k.z,omur:.8,b0:.7,b1:1.8,r:.5,g:.48,b:.45,a:.45});
        let carpti=k.y<=yer(k.x,k.z)+.4;
        if(duvarZ!==null&&(oz-duvarZ)*(k.z-duvarZ)<=0&&k.takim!==cfg.savunan){const s=segment(k.x);if(!s.acik&&k.y<SH+2){carpti=true;k.z=duvarZ;surVur(s,135)}}
        if(carpti||k.omur<0){patlama(k);okSil(i);continue}
      }else{
        let vurdu=false;if(k.vy<0)komsu(k.x,k.z,a=>{if(!vurdu&&a.takim!==k.takim&&!a.olu&&Math.hypot(a.x-k.x,a.z-k.z)<(a.atli?1.1:.75)&&k.y<a.y+(a.atli?2.6:1.9)&&k.y>a.y){vurdu=true;hasar(a,k.vur*(a.kalkan&&Math.random()<.4?.3:1),k.takim,true)}});
        if(vurdu){okSil(i);continue}
        if(k.y<=yer(k.x,k.z)){k.sap=5;}else if(k.omur<0){okSil(i);continue}
      }}
    if(!k.gulle&&n<400){o.position.set(k.x,k.y,k.z);o.lookAt(k.x+k.vx,k.y+k.vy,k.z+k.vz);o.scale.setScalar(1);o.updateMatrix();okMesh.setMatrixAt(n++,o.matrix)}
    else if(k.gulle&&ng<80){o.position.set(k.x,k.y,k.z);o.scale.setScalar(.85);o.updateMatrix();gulleMesh.setMatrixAt(ng++,o.matrix)}
  }
  okMesh.count=n;okMesh.instanceMatrix.needsUpdate=true;gulleMesh.count=ng;gulleMesh.instanceMatrix.needsUpdate=true;
  cevre(dt);
  duman.adim(dt,yer);ates.adim(dt,yer);
  kamera(dt);
  kit.ciz(askerler.filter(a=>!a.kacti&&a.olu<14).concat(...toplar.map(t=>t.ekip)),kam);parcaGuncelle();
  const s0=canSay(0),s1=canSay(1);
  $('#say0').textContent=Math.round(s0*olcek);$('#say1').textContent=Math.round(s1*olcek);
  $('#cubuk0').style.width=(100*s0/bas[0])+'%';$('#cubuk1').style.width=(100*s1/bas[1])+'%';
  $('#kcan').style.width=Math.max(0,100*kahraman.can/kahraman.tam)+'%';
  if(!bitti&&(s0===0||s1===0||(sure>10&&(kacis[0]||kacis[1])))){bitisBekle+=dt;if(bitisBekle>3)bitir(s1===0||kacis[1]&&!kacis[0])}
}
function oyuncu(a,dt){
  let ix=joy.x+(tus.d||tus.ArrowRight?1:0)-(tus.a||tus.ArrowLeft?1:0),iz=joy.y+(tus.s||tus.ArrowDown?1:0)-(tus.w||tus.ArrowUp?1:0);
  const l=Math.hypot(ix,iz);
  if(l>.15){ix/=Math.max(1,l);iz/=Math.max(1,l);
    const fx=Math.sin(yaw),fz=Math.cos(yaw),dx=fx*-iz-fz*ix,dz=fz*-iz+fx*ix;
    ilerle(a,a.x+dx*4,a.z+dz*4,dt,Math.min(1,l));
  }else a.yuru=Math.max(0,a.yuru-dt*4);
  a.can=Math.min(a.tam,a.can+dt*2);
}
function saldir(){
  if(!kurulu||hazirlik||bitti||!canli(kahraman)||kahraman.vur>.15)return;sesAc();
  const a=kahraman;a.vur=1;let n=0;
  for(const b of askerler){if(b.takim!==1||!canli(b))continue;const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);if(d>4)continue;
    let f=Math.atan2(dx,dz)-a.h;f=Math.atan2(Math.sin(f),Math.cos(f));if(Math.abs(f)>1.8&&d>2)continue;
    hasar(b,a.vurus*(a.yuru>.5?1.5:1),0);ates.patla(b.x,b.y+1.3,b.z,6,{hiz:5,omur:.3,b0:.22,b1:.05,r:1,g:.8,b:.4,a:1,cek:12});if(++n>=3)break}
  if(duvarZ!==null&&cfg.savunan===1){const k=surlar[11];if(!k.acik&&Math.abs(a.x-k.x)<4&&Math.abs(a.z-duvarZ)<3.5){surVur(k,45);n++}}
  gum(n?1800:600,.18,n?.35:.15);
}
/* gün vakti: ışık yönü ve rengi, gökyüzü */
const VAKIT={sabah:{ust:'#5f86bd',ufuk:'#e8c9b0',alt:'#6b5a44',gunes:0xffd0a0,guc:1.9,yon:[80,40,25]},
  ogle:{ust:'#4f7fc0',ufuk:'#d9c3a4',alt:'#6b5a44',guc:2.1},
  aksam:{ust:'#3f5a94',ufuk:'#e0a272',alt:'#5a4636',gunes:0xffa860,guc:2,yon:[-80,34,20]}};
/* gölge alanı bakılan yeri izler; gölge pikseli adımıyla kayar, böylece kenarlar titremez */
const gx=new THREE.Vector3(),gy=new THREE.Vector3(),gh=new THREE.Vector3(),DIK=new THREE.Vector3(0,1,0);
function golgeOdak(x,z){
  const l=sahne.userData.gunes,yon=sahne.userData.gunesYon,s=l.shadow.camera,adim=(s.right-s.left)/l.shadow.mapSize.x;
  gh.copy(yon).normalize();gx.crossVectors(DIK,gh).normalize();gy.crossVectors(gh,gx);
  const t=l.target.position.set(x,0,z),u=t.dot(gx),v=t.dot(gy);
  t.addScaledVector(gx,Math.round(u/adim)*adim-u).addScaledVector(gy,Math.round(v/adim)*adim-v);
  l.position.copy(t).add(yon);
}
function kamera(dt){
  const a=canli(kahraman)?kahraman:askerler.find(x=>x.takim===0&&canli(x))||kahraman;
  const gen=kam.aspect<1;
  let hx,hy,hz,tx,ty,tz;
  if(hazirlik){const d=gen?116:72;tx=gen?0:6;tz=benimZ-(gen?34:18);ty=0;hx=tx;hz=tz+d*.6;hy=d*.72}
  else if(kus){const d=gen?125:80;tx=a.x*.25;tz=a.z*.3;ty=0;hx=tx-Math.sin(yaw)*d*.55;hz=tz-Math.cos(yaw)*d*.55;hy=d*.8}
  else{const d=gen?15:12;tx=a.x+Math.sin(yaw)*6;tz=a.z+Math.cos(yaw)*6;ty=a.y+1.8;hx=a.x-Math.sin(yaw)*d*Math.cos(egim);hz=a.z-Math.cos(yaw)*d*Math.cos(egim);hy=a.y+2.5+d*Math.sin(egim);
    hy=Math.max(hy,yer(hx,hz)+2);
    if(duvarZ!==null&&(hz-duvarZ)*(a.z-duvarZ)<0)hy=Math.max(hy,SH+5)}
  const k=Math.min(1,dt*7);kam.position.x+=(hx-kam.position.x)*k;kam.position.y+=(hy-kam.position.y)*k;kam.position.z+=(hz-kam.position.z)*k;
  sarsinti=Math.max(0,sarsinti-dt);const s=sarsinti*sarsinti*.8;
  kam.lookAt(tx+(Math.random()-.5)*s,ty+(Math.random()-.5)*s,tz);
  if(hazirlik||kus)golgeOdak(tx,tz);else golgeOdak(a.x+Math.sin(yaw)*20,a.z+Math.cos(yaw)*20);
}
function bitir(kazandi){
  if(bitti)return;bitti=true;
  const kalan=[{},{}],ilk=[cfg.benim,cfg.dusman];
  for(const t of[0,1]){
    for(const a of askerler)if(a.takim===t&&!a.kahraman&&!a.olu)kalan[t][a.tip]=(kalan[t][a.tip]||0)+a.gercek*(a.kacti?.6:1);
    for(const k in kalan[t])kalan[t][k]=Math.min(ilk[t][k],Math.round(kalan[t][k]));
    kalan[t].top=toplar.filter(x=>x.takim===t&&x.can>0).length+Math.max(0,(ilk[t].top||0)-8);
  }
  if(!kazandi)kalan[0].top=0;
  const yikim=surlar.reduce((a,s)=>a+s.ilk-Math.max(0,s.can),0)/(KAPI_CAN+3*SUR_CAN);
  cfg.bitince({surHasar:surlar.length?Math.min(1,(cfg.surHasar||0)+yikim):undefined,kazandi,kalan:kalan[0],dusmanKalan:kalan[1],yarali:!canli(kahraman)});
}
/* sahneye özel geometri, malzeme, gölge ve gökyüzü dokusunu bırakır; ortak G.M malzemeleri kalır */
function sahneSil(){
  const ortak=new Set(Object.values(G.M));
  sahne.traverse(o=>{o.geometry&&o.geometry.dispose();o.isInstancedMesh&&o.dispose();
    for(const m of[].concat(o.material||[]))if(!ortak.has(m)&&!m.userData.kalici)m.dispose()});
  kanGeo=kanMat=birimKutu=null;
  const g=sahne.userData.gunes;if(g&&g.shadow.map){g.shadow.map.dispose();g.shadow.map=null}
  sahne.userData.cevre&&sahne.userData.cevre.dispose();
}
function kapat(){
  kurulu=false;$('#savasHud').hidden=true;for(const k in tus)delete tus[k];joy.x=joy.y=0;
  if(sahne){kit.uzak&&kit.uzak.sil();agacKart&&agacKart.sil();sahneSil()}sahne=null;parcalar=[];agacKart=null;oklar.length&&okHavuz.push(...oklar);oklar=[];enkaz=[];kanIzleri=[];enkazHavuz=[];askerler=[];toplar=[];cizilecek=[];
}
function dondur(dx,dy){yaw-=dx*.006;egim=G.kis(egim+dy*.004,.08,1.1)}
function emirVer(e){if(hazirlik)basla();emir=e;sesAc();if(e==='bekle')askerler.forEach(a=>{if(a.takim===0){a.ev.x=a.x;a.ev.z=a.z}});bildir({hucum:'HÜCUM!',bekle:'Yerinizde durun!',takip:'Beni takip edin!'}[e]);gum(500,.5,.25)}
return{baslat,guncelle,kapat,liste,taktikSec,basla,get hazirlik(){return hazirlik},get taktikAd(){return{genel:'Hücum',savun:'Savun',turan:'Turan',kalkan:'Kalkan',ok:'Ok',suvari:'Süvari',huruc:'Huruç'}[taktik]},get hilal(){return hilal},saldir,dondur,emirVer,bitir,sesAc,tus,joy,
  kuleDurumu:()=>({atis:kuleAtis,sur:surlar[0]?.tam,kapi:surlar[11]?.tam}),kusbakisi:()=>kus=!kus,get sahne(){return sahne},get kam(){return kam},get acik(){return kurulu}};
})();

