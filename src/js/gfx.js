
/* Grafik motoru: gürültü, PBR dokular, parçacıklar, prosedürel bitkiler, asker modelleri */
const G={};
G.rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
G.kis=(v,a,b)=>v<a?a:v>b?b:v;
const hash=(x,y)=>{let h=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263))|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
G.noise=(x,y,p)=>{const x0=Math.floor(x),y0=Math.floor(y);let tx=x-x0,ty=y-y0;tx=tx*tx*(3-2*tx);ty=ty*ty*(3-2*ty);
  const h=p?(i,j)=>hash(((i%p)+p)%p,((j%p)+p)%p):hash;
  return(h(x0,y0)*(1-tx)+h(x0+1,y0)*tx)*(1-ty)+(h(x0,y0+1)*(1-tx)+h(x0+1,y0+1)*tx)*ty};
G.fbm=(x,y,o=4)=>{let s=0,a=.5,f=1;for(let i=0;i<o;i++){s+=G.noise(x*f,y*f)*a;f*=2.03;a*=.5}return s};
/* Ridged multifractal: keskin sırtlı dağlar */
G.ridged=(x,y,o=5)=>{let s=0,a=.55,f=1,w=1;for(let i=0;i<o;i++){let n=1-Math.abs(G.noise(x*f+i*17.3,y*f+i*9.1)*2-1);n*=n*w;w=G.kis(n*2,0,1);s+=n*a;f*=2.1;a*=.5}return s};

G.lin=c=>new THREE.Color(c).convertSRGBToLinear();

/* ---------- PBR doku üretici: renk + normal + pürüzlülük ---------- */
G.pbr=(o)=>{
  const n=256,h=new Float32Array(n*n);
  const t=(x,y)=>G.noise(x/n*6,y/n*6,6)*.55+G.noise(x/n*20,y/n*20,20)*.3+G.noise(x/n*64,y/n*64,64)*.15;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)h[y*n+x]=o.h(x,y,t(x,y),G.noise(x/n*64,y/n*64,64));
  const cv=()=>{const c=document.createElement('canvas');c.width=c.height=n;return c};
  const c=[cv(),cv(),cv()],d=c.map(k=>k.getContext('2d').createImageData(n,n));
  const at=(x,y)=>h[((y+n)%n)*n+((x+n)%n)];
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=(y*n+x)*4,v=at(x,y),g=t((x+91)%n,(y+37)%n),col=o.c(v,g,x,y),r=o.r?o.r(v,g,x,y):.85;
    const nx=-(at(x+1,y)-at(x-1,y))*o.s,ny=-(at(x,y-1)-at(x,y+1))*o.s,l=Math.hypot(nx,ny,1);
    d[0].data.set([col[0],col[1],col[2],255],i);
    d[1].data.set([(nx/l*.5+.5)*255,(ny/l*.5+.5)*255,(1/l*.5+.5)*255,255],i);
    d[2].data.set([r*255,r*255,r*255,255],i);
  }
  const tx=c.map((k,i)=>{k.getContext('2d').putImageData(d[i],0,0);const x=new THREE.CanvasTexture(k);x.wrapS=x.wrapT=THREE.RepeatWrapping;x.anisotropy=4;if(o.tekrar)x.repeat.set(o.tekrar,o.tekrar);return x});
  tx[0].encoding=THREE.sRGBEncoding;
  return new THREE.MeshStandardMaterial({map:tx[0],normalMap:tx[1],roughnessMap:tx[2],roughness:1,metalness:o.metal||0,vertexColors:!!o.vc,envMapIntensity:o.env??.6});
};
G.malzemeler=()=>{
  const s=(a,f)=>[a[0]*f,a[1]*f,a[2]*f],M=G.M={};
  M.tas=G.pbr({s:6,h:(x,y,g,i)=>{const row=Math.floor(y/64),xx=(x+(row%2)*64)%128;const k=Math.min(xx,127-xx,y%64,63-y%64)+(g-.5)*14;return G.kis((k-2)/9,0,1)*.6+g*.5-(i>.8?(i-.8):0)},
    c:(v,g)=>s([190,174,146],.45+v*.55+(g-.5)*.3),r:v=>.95-v*.2});
  M.ahsap=G.pbr({s:4,h:(x,y,g,i)=>(x%64<4?0:1)*(.6+.18*Math.sin((x%64)*.45+g*14)+i*.12),c:(v,g)=>s([140,96,58],.4+v*.6+(g-.5)*.3),r:()=>.75});
  M.zemin=G.pbr({s:4,tekrar:40,vc:true,env:.25,h:(x,y,g,i)=>g*.8+(i>.68?(i-.68)*1.5:0),c:(v,g)=>s([205,205,200],.7+v*.3+(g-.5)*.3),r:v=>1-v*.12});
  M.haritaZemin=M.zemin.clone();M.haritaZemin.map=M.zemin.map.clone();M.haritaZemin.normalMap=M.zemin.normalMap.clone();M.haritaZemin.roughnessMap=M.zemin.roughnessMap.clone();
  for(const k of['map','normalMap','roughnessMap']){M.haritaZemin[k].repeat.set(30,20);M.haritaZemin[k].needsUpdate=true}
  M.demir=G.pbr({s:2,metal:.9,env:1,h:(x,y,g)=>g,c:(v,g)=>s([190,194,200],.8+g*.25),r:(v,g)=>.22+g*.3});
  M.tunc=G.pbr({s:3,metal:.85,env:1,h:(x,y,g,i)=>(y%64<9?.8:.3)+i*.12+g*.15,c:(v,g)=>s([190,140,75],.75+v*.3+g*.1),r:(v,g)=>.28+g*.3});
  M.altin=new THREE.MeshStandardMaterial({color:G.lin(0xe2b340),metalness:1,roughness:.28,normalMap:M.demir.normalMap});
  M.demirVC=M.demir.clone();M.demirVC.vertexColors=true;
  M.tuncVC=M.tunc.clone();M.tuncVC.vertexColors=true;M.ahsapVC=M.ahsap.clone();M.ahsapVC.vertexColors=true;
  /* dere suyu: düşük pürüzlülük, göğü yansıtır */
  M.su=G.pbr({s:2.2,metal:.15,env:.45,h:(x,y,g)=>g,c:()=>[28,104,138],r:()=>.1});
  M.su.transparent=true;M.su.opacity=.9;
  for(const k of['map','normalMap','roughnessMap'])M.su[k].repeat.set(26,2.4);
  M.cini=G.pbr({s:3,env:.9,h:(x,y)=>{const k=Math.min(x%64,63-x%64,y%64,63-y%64);return G.kis(k/5,0,1)},
    c:(v,g,x,y)=>{const u=x%64-32,w=y%64-32,d=Math.hypot(u,w),a=Math.atan2(w,u),p=14+7*Math.cos(a*8);
      let c=[232,236,230];if(d<p)c=[28,72,150];if(d<p-7)c=[62,168,170];if(d<5)c=[190,56,40];if(Math.abs(u)+Math.abs(w)>52)c=[62,168,170];return s(c,.9+g*.15)},r:v=>v>.8?.18:.8});
  M.mermer=G.pbr({s:2,env:.9,h:(x,y)=>G.kis(Math.min(x%128,127-x%128,y%128,127-y%128)/3,0,1),
    c:(v,g,x,y)=>{const d=((Math.floor(x/128)+Math.floor(y/128))%2)?[212,206,196]:[128,70,62];const dm=Math.abs(Math.sin(x*.05+y*.02+g*14));return s(d,.82+.18*dm+(v-1)*.3)},r:()=>.16});
  M.hali=G.pbr({s:5,env:.2,h:(x,y,g,i)=>i,c:(v,g,x,y)=>{const b=x<26||x>229;const m=(Math.abs(x%64-32)+Math.abs(y%64-32))<18;return s(b?[212,172,80]:m?[30,60,110]:[150,30,34],.8+v*.3)},r:()=>.95});
  M.kumas=G.pbr({s:3,env:.3,vc:true,h:(x,y,g,i)=>(((x>>2)+(y>>2))%2)*.5+i*.4,c:(v,g)=>s([235,235,235],.85+g*.2),r:()=>.9});
};

/* ---------- Geometri birleştirme (tepe rengiyle) ---------- */
G.p=(geo,renk,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>({geo,renk,m:new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(sx,sy,sz))});
G.merge=list=>{
  const P=[],N=[],U=[],C=[];
  for(const q of list){const g=q.geo.index?q.geo.toNonIndexed():q.geo.clone();g.applyMatrix4(q.m);
    const c=G.lin(q.renk),p=g.attributes.position.array,n=g.attributes.normal.array,u=g.attributes.uv.array;
    for(let i=0;i<p.length;i++){P.push(p[i]);N.push(n[i])}for(let i=0;i<u.length;i++)U.push(u[i]);
    for(let i=0;i<p.length/3;i++)C.push(c.r,c.g,c.b);g.dispose()}
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
  return g;
};
G.box=(a,b,c)=>new THREE.BoxGeometry(a,b,c);
G.cyl=(a,b,h,s=8)=>new THREE.CylinderGeometry(a,b,h,s);
G.cone=(r,h,s=8)=>new THREE.ConeGeometry(r,h,s);
G.sph=(r,a=8,b=6)=>new THREE.SphereGeometry(r,a,b);
G.mesh=(geo,mat,x,y,z,ana)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;ana&&ana.add(m);return m};
G.vmat=(r=.85,m=0)=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:r,metalness:m,envMapIntensity:.5});

/* ---------- Gökyüzü ve ortam ışığı ---------- */
G.gok=(ust,ufuk,alt)=>{
  const s=new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.SphereGeometry(100,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,
    uniforms:{a:{value:G.lin(ust)},b:{value:G.lin(ufuk)},c:{value:G.lin(alt)}},
    vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform vec3 a,b,c;varying vec3 p;void main(){float h=normalize(p).y;vec3 k=h>0.?mix(b,a,pow(h,.55)):mix(b,c,min(-h*4.,1.));gl_FragColor=vec4(k,1.);\n#include <encodings_fragment>\n}'})));
  const uretec=new THREE.PMREMGenerator(G.renderer),hedef=uretec.fromScene(s);uretec.dispose();
  s.traverse(o=>{o.geometry&&o.geometry.dispose();o.material&&o.material.dispose()});return hedef;
};
G.sahne=(o)=>{
  const s=new THREE.Scene();s.userData.cevre=G.gok(o.ust,o.ufuk,o.alt);s.environment=s.userData.cevre.texture;s.background=G.lin(o.ufuk);
  /* hacimsel sis ve AO ayarları */
  s.userData.ortam=Object.assign({yog:.008,taban:0,dusus:.1,uzak:240,gunes:.55,ao:1.6},o.ortam,{lin:G.lin(o.ufuk),ham:new THREE.Color(o.ufuk),renk:G.lin(o.ufuk).multiplyScalar(o.ortam&&o.ortam.ortam!==undefined?o.ortam.ortam:.55)});
  s.add(new THREE.HemisphereLight(o.ust,0x3a2e20,o.hemi??.35));
  const l=new THREE.DirectionalLight(o.gunes??0xffe0b0,o.guc??2);l.castShadow=true;l.shadow.mapSize.set(2048,2048);l.shadow.bias=-.0006;l.shadow.normalBias=.05;
  const k=o.golge||60;Object.assign(l.shadow.camera,{left:-k,right:k,top:k,bottom:-k,near:1,far:300});
  s.userData.gunesYon=new THREE.Vector3(...(o.yon||[55,70,25]));l.position.copy(s.userData.gunesYon);
  s.add(l,l.target);s.userData.gunes=l;return s;
};

/* ---------- Parçacık simülasyonu ---------- */
const PARCA={x:0,y:0,z:0,vx:0,vy:0,vz:0,omur:1,b0:1,b1:2,r:1,g:1,b:1,a:.8,cek:0,sur:.5,t:0};
G.Parcacik=class{
  constructor(scene,max,katki){
    this.max=max;this.d=[];this.bos=[];this.tmp={};this.g=new THREE.BufferGeometry();
    for(const[k,n]of[['position',3],['renk',3],['boy',1],['alfa',1]]){const a=new THREE.BufferAttribute(new Float32Array(max*n),n);a.setUsage(THREE.DynamicDrawUsage);this.g.setAttribute(k,a)}
    this.m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:katki?THREE.AdditiveBlending:THREE.NormalBlending,uniforms:{olcek:{value:500},us:{value:2.2}},
      vertexShader:'attribute vec3 renk;attribute float boy,alfa;uniform float olcek;varying vec3 r;varying float a;void main(){r=renk;a=alfa;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=min(boy*olcek/-mv.z,220.);gl_Position=projectionMatrix*mv;}',
      fragmentShader:'uniform float us;varying vec3 r;varying float a;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}void main(){vec2 q=gl_PointCoord-.5;float d=length(q);if(d>.5)discard;vec2 c=gl_PointCoord*5.;vec2 i=floor(c),f=fract(c);float n=mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);gl_FragColor=vec4(pow(r*(.85+.3*n),vec3(us)),a*smoothstep(.5,.08,d)*(.65+.5*n));}'});
    const p=new THREE.Points(this.g,this.m);p.frustumCulled=false;scene.add(p);
  }
  /* parçacık nesneleri yeniden kullanılır */
  at(o){if(Math.random()>G.Post.Q.parca)return;const q=this.d.length>=this.max?this.d.shift():this.bos.pop()||{};this.d.push(Object.assign(q,PARCA,o))}
  patla(x,y,z,n,o){for(let i=0;i<n;i++){const r=()=>Math.random()*2-1,t=Object.assign(this.tmp,PARCA,o);
    t.x=x+r()*(o.yay||.5);t.y=y+r()*(o.yay||.5)*.5;t.z=z+r()*(o.yay||.5);t.vx=r()*o.hiz+(o.ix||0);t.vy=Math.random()*o.hiz+(o.iy||0);t.vz=r()*o.hiz+(o.iz||0);
    t.omur=o.omur*(.6+Math.random()*.8);this.at(t)}}
  adim(dt,yer){
    const A=this.g.attributes;let n=0;
    for(const p of this.d){p.t+=dt;if(p.t>=p.omur){this.bos.push(p);continue}
      const s=Math.max(0,1-p.sur*dt);p.vx=p.vx*s+.35*dt*p.sur;p.vz*=s;p.vy=p.vy*s-p.cek*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
      if(yer&&p.cek>0){const h=yer(p.x,p.z);if(p.y<h){p.y=h;p.vy*=-.35;p.vx*=.6;p.vz*=.6}}
      const k=p.t/p.omur;const i=n*3,P=A.position.array,C=A.renk.array;P[i]=p.x;P[i+1]=p.y;P[i+2]=p.z;C[i]=p.r;C[i+1]=p.g;C[i+2]=p.b;A.boy.array[n]=p.b0+(p.b1-p.b0)*k;A.alfa.array[n]=p.a*Math.min(1,k*8)*(1-k);this.d[n++]=p}
    this.d.length=n;this.g.setDrawRange(0,n);for(const k in A)A[k].needsUpdate=true;
    this.m.uniforms.olcek.value=G.renderer.domElement.height*1.05;
  }
  sil(){this.d.length=0;this.g.setDrawRange(0,0)}
};

/* ---------- Prosedürel bitki örtüsü ---------- */
G.zaman={value:0};
G.ruzgarli=(m,guc)=>{m.onBeforeCompile=s=>{s.uniforms.uT=G.zaman;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',
  '#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat w=sin(uT*1.6+instanceMatrix[3][0]*.21+instanceMatrix[3][2]*.17)+.4*sin(uT*3.7+instanceMatrix[3][0]);transformed.x+=w*max(position.y,0.)*'+guc.toFixed(3)+';\n#endif')};
  m.customProgramCacheKey=()=>'ruzgar'+guc;return m};
/* Blender'da üretilen modeller (modeller.js) */
G.model=ad=>{
  const m=G.MODEL[ad],coz=(T,t)=>{const h=atob(t),u=new Uint8Array(h.length);for(let i=0;i<h.length;i++)u[i]=h.charCodeAt(i);return new T(u.buffer)};
  const p=coz(Int16Array,m.p),n=coz(Int8Array,m.n),c=coz(Uint8Array,m.c),adet=p.length/3;
  const P=new Float32Array(p.length),N=new Float32Array(p.length),C=new Float32Array(p.length),U=new Float32Array(adet*2);
  for(let i=0;i<p.length;i++){P[i]=p[i]/4096;N[i]=n[i]/127;const v=c[i]/255;C[i]=v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)}
  for(let i=0;i<adet;i++){U[i*2]=(P[i*3]+P[i*3+2])*1.5;U[i*2+1]=P[i*3+1]*1.5}
  const g=new THREE.BufferGeometry();
  for(const[k,d,s]of[['position',P,3],['normal',N,3],['color',C,3],['uv',U,2]])g.setAttribute(k,new THREE.BufferAttribute(d,s));
  g.setIndex(new THREE.BufferAttribute(coz(Uint16Array,m.i),1));return g;
};
G.agac=(tur,tohum,az)=>G.model((tur==='mese'&&tohum===29?'mese2':tur)+(az?'_az':''));
/* çim: ince yapraklar (iki yüzü de yukarı bakan normalle aydınlanır) */
const yaprakGeo=(w,ux,h,uz)=>{const g=new THREE.BufferGeometry(),a=[-w,0,0],b=[w,0,0],c=[ux,h,uz];
  g.setAttribute('position',new THREE.Float32BufferAttribute([...a,...b,...c,...b,...a,...c],3));
  g.setAttribute('normal',new THREE.Float32BufferAttribute(Array(6).fill([0,1,0]).flat(),3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,.5,1,1,0,0,0,.5,1],2));return g};
G.ot=(boy=1,renkler=['#66802f','#7a9239','#8f8f45'])=>{const L=[],R=G.rng(5);for(let i=0;i<8;i++){const h=(.18+R()*.34)*boy;
  L.push(G.p(yaprakGeo(.038,(R()-.5)*.3,h,(R()-.5)*.3),renkler[i%renkler.length],(R()-.5)*.6,0,(R()-.5)*.6,0,R()*6.3,0))}return G.merge(L)};
G.cicek=renk=>{const L=[],R=G.rng(9);for(let i=0;i<4;i++){const h=.3+R()*.25,x=(R()-.5)*.7,z=(R()-.5)*.7;
  L.push(G.p(yaprakGeo(.015,0,h,0),'#6d8a3a',x,0,z,0,R()*6,0),G.p(new THREE.OctahedronGeometry(.075),renk,x,h,z,0,0,0,1,.6,1))}return G.merge(L)};
/* yerler: [{x,y,z,s,r}] */
G.serp=(scene,geo,mat,yerler,golge=true)=>{
  const m=new THREE.InstancedMesh(geo,mat,Math.max(1,yerler.length)),o=new THREE.Object3D();
  yerler.forEach((p,i)=>{o.position.set(p.x,p.y,p.z);o.rotation.set(0,p.r||0,0);o.scale.setScalar(p.s);o.updateMatrix();m.setMatrixAt(i,o.matrix)});
  m.count=m.userData.tam=yerler.length;m.castShadow=golge;m.receiveShadow=true;m.frustumCulled=false;scene.add(m);return m;
};

/* ---------- Asker modelleri (instancing) ---------- */
const DESEN={yeniceri:G.lin('#a01c1c'),sipahi:G.lin('#23603a'),akinci:G.lin('#6a4226')};
G.Kit=class{
  constructor(scene,cap){
    const M=G.M,kumas=M.kumas,v=G.vmat(.8),metal=M.demirVC;
    const az=cap>20&&G.Post.ayar.seviye!=='yuksek',kumas2=M.kumas.clone();kumas2.side=THREE.DoubleSide;
    this.m={};
    const yap=(ad,mat,boya,kat=1)=>{const g=G.model(az&&G.MODEL[ad+'_az']?ad+'_az':ad),m=new THREE.InstancedMesh(g,mat,cap*kat);m.castShadow=true;m.frustumCulled=false;m.userData={boya,n:0};
      if(boya){const c=new THREE.Color(1,1,1);for(let i=0;i<cap*kat;i++)m.setColorAt(i,c)}m.count=0;scene.add(m);this.m[ad]=m};
    /* boya=true olan parçalar birliğin rengini alır */
    for(const ad of['govde','kol','kaftan'])yap(ad,kumas,true);
    yap('kalkan',v.clone(),true); /* renkli ve renksiz parçalar aynı malzemeyi paylaşamaz */
    for(const ad of['ten','mizrak','yay','h_bork','h_kulah','h_sarik','h_kalpak','h_kavuk','at'])yap(ad,v,false);
    for(const ad of['kilic','h_migfer','h_sorguc'])yap(ad,metal,false);
    yap('bacak',v,false,2);yap('atbacak',v,false,4);
    /* tasarım donanımı (donanim.js) */
    for(const ad of['yk','semer'])yap(ad,kumas2,true);
    for(const ad of['yk_sirma','h_yeniceri','biyik','tufek','deri','sadak'])yap(ad,v,false);
    const levha=metal.clone();levha.side=THREE.DoubleSide;levha.color.setRGB(1.35,1.35,1.4);
    for(const ad of['zirh','h_sipahi','at_zirh'])yap(ad,levha,false);
    const iz=new THREE.InstancedMesh(new THREE.CircleGeometry(.55,8).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.32,depthWrite:false}),cap);
    iz.frustumCulled=false;iz.userData={n:0};iz.count=0;scene.add(iz);this.m.iz=iz;
    this.a=new THREE.Matrix4();this.b=new THREE.Matrix4();this.c=new THREE.Matrix4();
    this.q=new THREE.Quaternion();this.e=new THREE.Euler(0,0,0,'YXZ');this.v=new THREE.Vector3();this.s=new THREE.Vector3();
  }
  ekle(ad,mx,renk){const m=this.m[ad],n=m.userData.n;if(n>=m.instanceMatrix.count)return;m.setMatrixAt(n,mx);if(m.userData.boya)m.setColorAt(n,renk);m.userData.n++}
  yerel(ust,x,y,z,rx=0,rz=0){this.e.set(rx,0,rz);this.q.setFromEuler(this.e);this.b.compose(this.v.set(x,y,z),this.q,this.s.set(1,1,1));return this.c.multiplyMatrices(ust,this.b)}
  /* kam verilirse: görüş dışındakiler çizilmez, uzaktakiler tek dörtgen olur */
  ciz(liste,kam){
    for(const k in this.m)this.m[k].userData.n=0;
    const uzak=kam&&this.uzak,sinir=this.sinir||45;let F=null;
    if(kam){kam.updateMatrixWorld();F=this.F||(this.F=new THREE.Frustum());F.setFromProjectionMatrix(this.c.multiplyMatrices(kam.projectionMatrix,kam.matrixWorldInverse))}
    this.cizilen=0;if(uzak)uzak.sifirla();
    const beyaz=new THREE.Color(.75,.7,.6),ust=new THREE.Matrix4();
    const kure=this.kure||(this.kure=new THREE.Sphere(new THREE.Vector3(),5));
    for(const u of liste){
      if(F){kure.center.set(u.x,u.y+1.5,u.z);if(!F.intersectsSphere(kure))continue; /* pay: gölgesi görünenler kalsın */
        if(uzak&&!u.olu&&!u.kahraman&&!u.topcu){const d=Math.hypot(u.x-kam.position.x,u.y-kam.position.y,u.z-kam.position.z);
          u.uzakta=u.uzakta?d>sinir-3:d>sinir+3; /* eşikte gidip gelmesin */
          if(u.uzakta&&uzak.ekle(u,kam)){this.b.makeScale(u.atli?1.2:1,1,u.atli?2:1).setPosition(u.x,u.y+.07,u.z);this.ekle('iz',this.b);continue}}}
      this.cizilen++;
      this.e.set(-(u.dus||0)*1.5,u.h||0,0);this.q.setFromEuler(this.e);const o=u.olcek||1;
      if(!G.Post.Q.golge&&!u.dus){this.b.makeScale(u.atli?o*1.2:o,1,u.atli?o*2:o).setPosition(u.x,u.y+.07,u.z);this.ekle('iz',this.b)}
      this.a.compose(this.v.set(u.x,u.y,u.z),this.q,this.s.set(o,o,o));
      const yur=u.yuru||0,faz=u.faz||0;ust.copy(this.a);
      if(u.atli){this.ekle('at',this.a);
        for(let i=0;i<4;i++)this.ekle('atbacak',this.yerel(this.a,i%2?.24:-.24,1.05,i<2?.55:-.55,Math.sin(faz+(i<2?0:Math.PI)+(i%2)*.7)*.7*yur));
        ust.copy(this.yerel(this.a,0,.82+Math.abs(Math.sin(faz))*.09*yur,-.05))}
      /* oyuncunun askeri tasarım renginde; düşman kendi devlet renginde kalır */
      const tip=u.tip,renk=u.takim===0&&DESEN[tip]||u.renk;
      this.ekle('govde',ust,renk);this.ekle('ten',ust);
      if(tip==='yeniceri'){this.ekle('h_yeniceri',ust);this.ekle('yk',ust,renk);for(const a of['yk_sirma','biyik','tufek'])this.ekle(a,ust)}
      else{this.ekle(tip==='sipahi'&&!u.kahraman?'h_sipahi':'h_'+u.baslik,ust);
        if(tip==='sipahi'){this.ekle('zirh',ust);this.ekle('at_zirh',this.a);this.ekle('semer',this.a,u.renk)}
        else if(tip==='akinci'){this.ekle('deri',ust);this.ekle('sadak',ust);this.ekle('semer',this.a,u.renk)}}
      if(u.kaftan)this.ekle('kaftan',ust,u.renk);
      else for(const s of[-1,1])this.ekle('bacak',this.yerel(ust,s*(u.atli?.34:.13),.76,u.atli?.08:0,u.atli?-.45:Math.sin(faz)*.75*yur*s,u.atli?s*.3:0));
      const vur=u.vur>0?Math.sin(u.vur*Math.PI):0;
      const kol=this.yerel(ust,-.34,1.34,0,u.silah==='yay'?-1.35-vur*.15:-.15-vur*2.1+Math.sin(faz)*.25*yur);
      this.ekle('kol',kol,renk);if(u.silah)this.ekle(u.silah,kol);
      if(u.kalkan)this.ekle('kalkan',ust,u.kalkanRenk||beyaz);
    }
    for(const k in this.m){const m=this.m[k];m.count=m.userData.n;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
    if(uzak)uzak.bitir();
  }
};
G.BIRIM={
  azap:{ad:'Azap',can:45,vur:9,zirh:0,hiz:3.8,baslik:'kulah',silah:'kilic',kalkan:true,ucret:10,maas:1,guc:1,not:'Ucuz hafif piyade'},
  yaya:{ad:'Yaya',can:65,vur:11,zirh:.25,hiz:3,baslik:'migfer',silah:'mizrak',kalkan:true,ucret:20,maas:2,guc:1.6,not:'Mızraklı, süvariye karşı güçlü'},
  okcu:{ad:'Okçu',can:38,vur:11,zirh:0,hiz:3.3,baslik:'sarik',silah:'yay',menzil:46,ucret:22,maas:2,guc:1.5,not:'Uzaktan ok atar'},
  akinci:{ad:'Akıncı',can:60,vur:13,zirh:.1,hiz:8.5,baslik:'kalpak',silah:'kilic',atli:true,ucret:35,maas:3,guc:2,not:'Çok hızlı hafif süvari'},
  sipahi:{ad:'Sipahi',can:100,vur:20,zirh:.4,hiz:7,baslik:'sorguc',silah:'mizrak',atli:true,kalkan:true,ucret:90,maas:6,guc:3.5,not:'Ağır süvari'},
  yeniceri:{ad:'Yeniçeri',can:95,vur:18,zirh:.3,hiz:3.5,baslik:'bork',silah:'kilic',kalkan:true,ucret:100,maas:7,guc:3.3,not:'Seçkin kapıkulu. Saray 2 gerekir'},
  top:{ad:'Top',can:120,vur:0,zirh:0,hiz:0,baslik:'sarik',silah:null,ucret:600,maas:25,guc:9,not:'Sur yıkar. Tophane gerekir'}
};

