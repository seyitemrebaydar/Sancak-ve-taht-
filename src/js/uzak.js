/* Uzak görseller (impostor): askerler ve ağaçlar savaş başında bir atlasa çizilir; uzakta tek dörtgen olarak gösterilir. */
(()=>{
const ACI=8,POZ=4,EGIM=[.35,.95],HG=64,HY=80,SUTUN=24,GEN=3.2,YUK=4,MERKEZ=1.8;
const ortak=()=>new Set(Object.values(G.M));
function atlas(adet,hg,hy,sutun){
  const w=sutun*hg,h=Math.ceil(adet/sutun)*hy,rt=new THREE.WebGLRenderTarget(w,h,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});
  rt.texture.encoding=THREE.sRGBEncoding;rt.scissorTest=true;
  return{rt,boy:new THREE.Vector2(hg/w,hy/h),uv:i=>[(i%sutun)*hg/w,(i/sutun|0)*hy/h],
    sec(i){const x=(i%sutun)*hg,y=(i/sutun|0)*hy;rt.viewport.set(x,y,hg,hy);rt.scissor.set(x,y,hg,hy);G.renderer.setRenderTarget(rt)}};
}
/* ana sahneyle aynı ışıkta geçici çizim sahnesi */
function studyo(ana){
  const s=new THREE.Scene(),g=ana.userData.gunes;s.environment=ana.environment;
  ana.children.forEach(c=>c.isHemisphereLight&&s.add(c.clone()));
  const l=new THREE.DirectionalLight(g.color,g.intensity);l.position.copy(ana.userData.gunesYon);s.add(l);return s;
}
function cizim(f){
  const R=G.renderer,renk=R.getClearColor(new THREE.Color()),a=R.getClearAlpha();R.setClearColor(0,0);
  try{f(R)}finally{R.setClearColor(renk,a);R.setRenderTarget(null)}
}
/* kameraya dönük dörtgen kümesi; her örneğin atlas hücresi aHucre özniteliğinde */
function kartlar(sahne,at,cap){
  const geo=new THREE.PlaneGeometry(1,1),hucre=new THREE.InstancedBufferAttribute(new Float32Array(cap*2),2);
  hucre.setUsage(THREE.DynamicDrawUsage);geo.setAttribute('aHucre',hucre);
  const mat=new THREE.MeshBasicMaterial({map:at.rt.texture,alphaTest:.5,toneMapped:false});
  mat.onBeforeCompile=s=>{s.uniforms.boy={value:at.boy};
    s.vertexShader='attribute vec2 aHucre;uniform vec2 boy;\n'+s.vertexShader
      .replace('#include <uv_vertex>','vUv=aHucre+uv*boy;')
      .replace('#include <project_vertex>','vec4 mvPosition=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);mvPosition.xy+=position.xy*vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));gl_Position=projectionMatrix*mvPosition;')};
  mat.customProgramCacheKey=()=>'kart';
  const m=new THREE.InstancedMesh(geo,mat,cap);m.frustumCulled=false;m.count=0;sahne.add(m);
  const o=new THREE.Matrix4();
  return{m,koy(n,x,y,z,w,h,i){o.makeScale(w,h,1).setPosition(x,y,z);m.setMatrixAt(n,o);const[u,v]=at.uv(i);hucre.setXY(n,u,v)},
    bitir(n){m.count=n;m.instanceMatrix.needsUpdate=true;hucre.needsUpdate=true}};
}

G.UzakAsker=class{
  constructor(sahne,askerler){
    const tur=new Map();for(const a of askerler)if(!a.kahraman){const k=a.takim+a.tip;if(!tur.has(k))tur.set(k,a)}
    this.blok=new Map([...tur.keys()].map((k,i)=>[k,i]));
    const HUCRE=ACI*POZ*EGIM.length;this.at=atlas(Math.max(1,tur.size)*HUCRE,HG,HY,SUTUN);
    this.kart=kartlar(sahne,this.at,askerler.length);this.n=0;
    const s=studyo(sahne),kit=new G.Kit(s,1),kam=new THREE.OrthographicCamera(-GEN/2,GEN/2,YUK/2,-YUK/2,.1,40);
    cizim(R=>{let b=0;for(const a of tur.values()){
      EGIM.forEach((e,ei)=>{kam.position.set(0,MERKEZ+Math.sin(e)*15,Math.cos(e)*15);kam.lookAt(0,MERKEZ,0);
        for(let p=0;p<POZ;p++)for(let r=0;r<ACI;r++){
          kit.ciz([Object.assign({},a,{x:0,y:0,z:0,h:r*Math.PI*2/ACI,olcek:1,dus:0,yuru:p===1||p===2?1:0,faz:p===2?-1.5:1.5,vur:p===3?.6:0})]);
          this.at.sec(b*HUCRE+ei*POZ*ACI+p*ACI+r);R.render(s,kam)}});
      b++}});
    const o=ortak();s.traverse(m=>{m.geometry&&m.geometry.dispose();m.isInstancedMesh&&m.dispose();for(const x of[].concat(m.material||[]))if(!o.has(x))x.dispose()});
  }
  sifirla(){this.n=0}
  ekle(u,kam){
    const k=this.blok.get(u.takim+u.tip);if(k===undefined)return false;
    const dx=kam.position.x-u.x,dz=kam.position.z-u.z,yatay=Math.hypot(dx,dz);
    const r=((Math.round(((u.h||0)-Math.atan2(dx,dz))/(Math.PI*2/ACI))%ACI)+ACI)%ACI;
    const p=u.vur>.35?3:u.yuru>.2?1+((u.faz/Math.PI|0)&1):0;
    const e=Math.atan2(kam.position.y-u.y-MERKEZ,yatay)>.65?1:0,o=u.olcek||1;
    this.kart.koy(this.n++,u.x,u.y+MERKEZ*o,u.z,GEN*o,YUK*o,((k*EGIM.length+e)*POZ+p)*ACI+r);return true;
  }
  bitir(){this.kart.bitir(this.n)}
  sil(){this.at.rt.dispose()}
};

/* ağaçlar: her tür tek hücre; parça uzaktaysa dörtgen kümesi gösterilir */
G.UzakAgac=class{
  constructor(sahne,turler){
    this.sahne=sahne;this.at=atlas(turler.length,128,160,turler.length);this.tur=new Map();
    const s=studyo(sahne),EG=.4;
    cizim(R=>turler.forEach(([geo,mat],i)=>{
      geo.computeBoundingBox();const b=geo.boundingBox,g=Math.max(-b.min.x,b.max.x,-b.min.z,b.max.z),h=b.max.y;
      const yg=g*1.05,yy=(h*Math.cos(EG)+2*g*Math.sin(EG))*.52,kam=new THREE.OrthographicCamera(-yg,yg,yy,-yy,.1,80),m=new THREE.Mesh(geo,mat);
      kam.position.set(0,h/2+Math.sin(EG)*30,Math.cos(EG)*30);kam.lookAt(0,h/2,0);s.add(m);this.at.sec(i);R.render(s,kam);s.remove(m);geo.dispose(); /* parçalar aynı veriyi kullanır; asıl geometri bırakılır */
      this.tur.set(geo,{i,w:yg*2,h:yy*2,merkez:h/2})}));
  }
  parca(geo,L){
    const t=this.tur.get(geo),k=kartlar(this.sahne,this.at,L.length);
    L.forEach((p,n)=>k.koy(n,p.x,p.y+t.merkez*p.s,p.z,t.w*p.s,t.h*p.s,t.i));k.bitir(L.length);return k.m;
  }
  sil(){this.at.rt.dispose()}
};
})();
