
/* Son işlem: ambient occlusion, ekran uzayı global aydınlatma, hacimsel sis, ton eşleme */
G.Post=(()=>{
  const SEVIYE={
    dusuk:{ad:'Düşük (en hızlı)',olcek:1,golge:0,asker:60,bitki:.65,parca:.8,ao:true,gi:true,sis:true,bol:2,N:6,adim:8},
    orta:{ad:'Orta',olcek:1.15,golge:1024,asker:90,bitki:.85,parca:.9,ao:true,gi:true,sis:true,bol:1,N:8,adim:12},
    yuksek:{ad:'Yüksek (güçlü cihaz)',olcek:1.5,golge:2048,asker:130,bitki:1,parca:1,ao:true,gi:true,sis:true,bol:1,N:14,adim:22}};
  const ilk=matchMedia('(pointer:coarse)').matches?'dusuk':'orta';
  const ayar={seviye:ilk,oto:true,ao:SEVIYE[ilk].ao,gi:SEVIYE[ilk].gi,sis:SEVIYE[ilk].sis,normal:true,puruz:true,kan:true,vakit:'ogle'};
  try{Object.assign(ayar,JSON.parse(localStorage.getItem('sancak-grafik3'))||{})}catch(e){}
  if(!SEVIYE[ayar.seviye])ayar.seviye=ilk;
  if(typeof ayar.kan!=='boolean')ayar.kan=true;
  if(typeof ayar.golge!=='boolean')ayar.golge=SEVIYE[ayar.seviye].golge>0;
  let dinamik=1;
  const q_=()=>SEVIYE[ayar.seviye];
  const dogrudan=()=>!(ayar.ao||ayar.gi||ayar.sis);
  function sec(sv){ayar.seviye=sv;const s=SEVIYE[sv];ayar.ao=s.ao;ayar.gi=s.gi;ayar.sis=s.sis;ayar.golge=s.golge>0}
  /* seçili seviyeyi sahnelere uygular */
  function uygula(sahneler){
    const R=G.renderer,Q=q_(),d=dogrudan(),gb=ayar.golge?Q.golge||512:0;
    R.setPixelRatio(Math.min(devicePixelRatio||1,Q.olcek)*dinamik);
    R.toneMapping=d?THREE.ACESFilmicToneMapping:THREE.NoToneMapping;R.outputEncoding=d?THREE.sRGBEncoding:THREE.LinearEncoding;
    R.shadowMap.enabled=gb>0;
    for(const s of sahneler){if(!s)continue;const o=s.userData.ortam,l=s.userData.gunes;
      s.background=d?o.ham:o.lin;s.fog=d&&o.duz?new THREE.Fog(o.ham,o.duz[0],o.duz[1]):null;
      l.castShadow=gb>0;if(gb&&l.shadow.mapSize.x!==gb){l.shadow.mapSize.set(gb,gb);l.shadow.map&&l.shadow.map.dispose();l.shadow.map=null}
      (o.isiklar||[]).forEach((p,i)=>p.visible=i<2||ayar.seviye!=='dusuk');
      s.traverse(m=>{if(m.userData.tam!==undefined)m.count=Math.round(m.userData.tam*Q.bitki);
        if(m.material){m.material.needsUpdate=true;const u=m.material.uniforms;if(u&&u.us)u.us.value=d?1:2.2}})}
    malzeme(sahneler);
  }
  /* kare hızı düşükse kademe kademe hafiflet */
  let sure=0,kare=0,bekle=4;
  function izle(sn){
    if(!ayar.oto||sn>.5)return false;
    if(bekle>0){bekle-=sn;return false}
    sure+=sn;kare++;if(sure<3)return false;
    const fps=kare/sure;sure=kare=0;if(fps>=24)return false;
    bekle=3;
    if(ayar.seviye==='yuksek')sec('orta');
    else if(ayar.seviye==='orta')sec('dusuk');
    else if(ayar.golge)ayar.golge=false;
    else if(dinamik>.65)dinamik=Math.max(.65,dinamik-.15);
    else if(!dogrudan())ayar.ao=ayar.gi=ayar.sis=false;
    else return false;
    return true;
  }
  let rt,rtAO,rtSis,quad,qs,qc,mAO,mSis,mSon,boyutu=new THREE.Vector2(),zaman=0;
  const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const ORTAK=`varying vec2 v;uniform sampler2D tD;uniform mat4 invP;
    vec3 konum(vec2 q){vec4 p=invP*vec4(q*2.-1.,texture2D(tD,q).x*2.-1.,1.);return p.xyz/p.w;}
    float karma(vec2 p){return fract(52.98*fract(dot(p,vec2(.0671,.00584))));}`;
  const mat=(fs,u)=>new THREE.ShaderMaterial({defines:{N:8},vertexShader:VS,fragmentShader:fs,uniforms:u,depthTest:false,depthWrite:false});
  const u=v=>({value:v});
  function kur(){
    qs=new THREE.Scene();qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2));quad.frustumCulled=false;qs.add(quad);
    mAO=mat(ORTAK+`uniform sampler2D tC;uniform vec2 res;uniform float yaricap,olcekY;
    void main(){
      if(texture2D(tD,v).x>=.99999){gl_FragColor=vec4(0.,0.,0.,1.);return;}
      vec3 p=konum(v);vec2 px=1./res;
      vec3 a=konum(v+vec2(px.x,0.))-p,b=p-konum(v-vec2(px.x,0.)),c=konum(v+vec2(0.,px.y))-p,d=p-konum(v-vec2(0.,px.y));
      vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
      float r=min(yaricap*olcekY*.5/-p.z,.14),aci=karma(gl_FragCoord.xy)*6.283,ort=0.;vec3 gi=vec3(0.);
      for(int i=0;i<N;i++){float k=(float(i)+.6)/float(N),t=aci+float(i)*2.399;
        vec2 q=v+vec2(cos(t)*res.y/res.x,sin(t))*r*k;vec3 s=konum(q)-p;float l=length(s)+1e-4;
        float w=max(dot(n,s/l)-.1,0.)*(1.-smoothstep(yaricap*.7,yaricap*2.,l));
        ort+=w;gi+=min(texture2D(tC,q).rgb,vec3(3.))*w;}
      gl_FragColor=vec4(gi/float(N),clamp(1.-ort/float(N)*2.5,0.,1.));}`,
      {tD:u(null),tC:u(null),invP:u(new THREE.Matrix4()),res:u(new THREE.Vector2()),yaricap:u(2),olcekY:u(1)});
    mSis=mat(ORTAK+`uniform sampler2D tS;uniform mat4 kamD,golgeM;uniform vec3 kamP,gunesY,gunesR,ortamR,lp[4],lr[4];
    uniform float yog,taban,dusus,uzak,zaman,golgeVar;
    float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
    float gur(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
                 mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
    float ac(vec4 c){return dot(c,(255./256.)/vec4(256.*256.*256.,256.*256.,256.,1.));}
    void main(){
      vec3 w=(kamD*vec4(konum(v),1.)).xyz,yon=w-kamP;float L=min(length(yon),uzak);yon=normalize(yon);
      float adim=L/float(N),t=adim*karma(gl_FragCoord.xy),T=1.,g=.6,cs=dot(yon,gunesY);
      float faz=(1.-g*g)/pow(1.+g*g-2.*g*cs,1.5)*.25;vec3 S=vec3(0.);
      for(int i=0;i<N;i++){vec3 p=kamP+yon*t;
        float d=yog*exp(-max(p.y-taban,0.)*dusus)*(.3+1.4*gur(p*.09+vec3(zaman*.12,0.,zaman*.05)));
        float isik=1.;
        if(golgeVar>.5){vec4 s=golgeM*vec4(p,1.);s.xyz/=s.w;
          if(s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.&&s.z<1.)isik=step(s.z-.003,ac(texture2D(tS,s.xy)));}
        vec3 Li=ortamR+gunesR*faz*isik;
        for(int j=0;j<4;j++){vec3 q=lp[j]-p;Li+=lr[j]/(1.+dot(q,q)*.7);}
        float e=exp(-d*adim);S+=T*(1.-e)*Li;T*=e;t+=adim;}
      gl_FragColor=vec4(S,T);}`,
      {tD:u(null),tS:u(null),invP:u(new THREE.Matrix4()),kamD:u(new THREE.Matrix4()),golgeM:u(new THREE.Matrix4()),kamP:u(new THREE.Vector3()),gunesY:u(new THREE.Vector3()),gunesR:u(new THREE.Vector3()),ortamR:u(new THREE.Vector3()),
       lp:u([0,1,2,3].map(()=>new THREE.Vector3())),lr:u([0,1,2,3].map(()=>new THREE.Vector3())),yog:u(.01),taban:u(0),dusus:u(.1),uzak:u(200),zaman:u(0),golgeVar:u(0)});
    mSon=mat(ORTAK+`uniform sampler2D tC,tAO,tSis;uniform vec2 res,yres;uniform float aoVar,giVar,sisVar;
    float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}
    void main(){
      vec2 px=1./res;vec3 c=texture2D(tC,v).rgb;
      /* kenar yumuşatma */
      vec3 k=texture2D(tC,v+vec2(px.x,0.)).rgb,l=texture2D(tC,v-vec2(px.x,0.)).rgb,m=texture2D(tC,v+vec2(0.,px.y)).rgb,n=texture2D(tC,v-vec2(0.,px.y)).rgb;
      float mn=min(lum(c),min(min(lum(k),lum(l)),min(lum(m),lum(n)))),mx=max(lum(c),max(max(lum(k),lum(l)),max(lum(m),lum(n))));
      c=mix(c,(k+l+m+n)*.25,clamp((mx-mn)/(mx+.15)-.15,0.,.55));
      /* derinliğe duyarlı bulanıklaştırma */
      float z=konum(v).z,top=0.;vec4 ao=vec4(0.),sis=vec4(0.);vec2 hp=1./yres;
      for(int i=0;i<2;i++)for(int j=0;j<2;j++){vec2 q=v+(vec2(float(i),float(j))-.5)*hp*1.5;
        float w=exp(-abs(konum(q).z-z)/(abs(z)*.025+.05))+1e-4;ao+=texture2D(tAO,q)*w;sis+=texture2D(tSis,q)*w;top+=w;}
      ao/=top;sis/=top;
      if(aoVar>.5)c*=mix(1.,ao.a,1.);
      if(giVar>.5)c+=ao.rgb*min(c/(lum(c)+.2),vec3(1.6))*1.2;
      if(sisVar>.5)c=c*sis.a+sis.rgb;
      c*=.92;c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);
      c=pow(c,vec3(1./2.2));c*=1.-.22*pow(length(v-.5)*1.3,3.);
      gl_FragColor=vec4(c+(karma(gl_FragCoord.xy)-.5)/255.,1.);}`,
      {tD:u(null),tC:u(null),tAO:u(null),tSis:u(null),invP:u(new THREE.Matrix4()),res:u(new THREE.Vector2()),yres:u(new THREE.Vector2()),aoVar:u(1),giVar:u(1),sisVar:u(1)});
  }
  function hedefler(w,h){
    for(const t of[rt,rtAO,rtSis])t&&t.dispose();
    const tip=G.renderer.capabilities.isWebGL2?THREE.HalfFloatType:THREE.UnsignedByteType;
    const o={type:tip,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter};
    rt=new THREE.WebGLRenderTarget(w,h,o);rt.depthTexture=new THREE.DepthTexture(w,h,THREE.UnsignedIntType);
    const yo=Object.assign({depthBuffer:false},o);
    const b=q_().bol;rtAO=new THREE.WebGLRenderTarget(w>>b,h>>b,yo);rtSis=new THREE.WebGLRenderTarget(w>>b,h>>b,yo);
  }
  function gec(m,hedef){quad.material=m;G.renderer.setRenderTarget(hedef);G.renderer.render(qs,qc)}
  const v3=new THREE.Vector3();
  function ciz(sahne,kam,dt){
    const R=G.renderer;
    if(dogrudan()){R.setRenderTarget(null);R.render(sahne,kam);return}
    if(!quad)kur();
    const s=R.getDrawingBufferSize(v3);const w=s.x|0,h=s.y|0;
    const Q=q_(),b=Q.bol;
    for(const[m,n]of[[mAO,Q.N],[mSis,Q.adim]])if(m.defines.N!==n){m.defines.N=n;m.needsUpdate=true}
    if(!rt||w!==boyutu.x||h!==boyutu.y||rtAO.width!==w>>b){boyutu.set(w,h);hedefler(w,h)}
    zaman+=dt||.016;
    R.setRenderTarget(rt);R.render(sahne,kam);
    const o=sahne.userData.ortam,inv=kam.projectionMatrixInverse;
    if(ayar.ao||ayar.gi){const q=mAO.uniforms;q.tD.value=rt.depthTexture;q.tC.value=rt.texture;q.invP.value.copy(inv);q.res.value.set(w>>b,h>>b);q.yaricap.value=o.ao;q.olcekY.value=kam.projectionMatrix.elements[5];gec(mAO,rtAO)}
    if(ayar.sis){const q=mSis.uniforms,l=sahne.userData.gunes;
      q.tD.value=rt.depthTexture;q.invP.value.copy(inv);q.kamD.value.copy(kam.matrixWorld);kam.getWorldPosition(q.kamP.value);
      q.gunesY.value.subVectors(l.position,l.target.position).normalize();q.gunesR.value.set(l.color.r,l.color.g,l.color.b).multiplyScalar(l.intensity*o.gunes);
      q.ortamR.value.set(o.renk.r,o.renk.g,o.renk.b);
      q.yog.value=o.yog;q.taban.value=o.taban;q.dusus.value=o.dusus;q.uzak.value=o.uzak;q.zaman.value=zaman;
      q.golgeVar.value=l.castShadow&&l.shadow.map?1:0;if(l.shadow.map){q.tS.value=l.shadow.map.texture;q.golgeM.value.copy(l.shadow.matrix)}
      const L=o.isiklar||[];for(let i=0;i<4;i++){const p=L[i];if(p){q.lp.value[i].copy(p.position);q.lr.value[i].set(p.color.r,p.color.g,p.color.b).multiplyScalar(p.intensity*.9)}else q.lr.value[i].set(0,0,0)}
      gec(mSis,rtSis)}
    const q=mSon.uniforms;q.tD.value=rt.depthTexture;q.tC.value=rt.texture;q.tAO.value=rtAO.texture;q.tSis.value=rtSis.texture;q.invP.value.copy(inv);q.res.value.set(w,h);q.yres.value.set(w>>b,h>>b);
    q.aoVar.value=ayar.ao?1:0;q.giVar.value=ayar.gi?1:0;q.sisVar.value=ayar.sis?1:0;
    gec(mSon,null);
  }
  /* normal ve pürüzlülük haritalarını aç/kapat */
  const yedek=new WeakMap();
  function malzeme(sahneler){
    for(const s of sahneler)s&&s.traverse(o=>{const m=o.material;if(!m||!m.isMeshStandardMaterial)return;
      if(!yedek.has(m))yedek.set(m,[m.normalMap,m.roughnessMap,m.roughness]);const[n,r,k]=yedek.get(m);
      const yn=ayar.normal?n:null,yr=ayar.puruz?r:null;
      if(m.normalMap!==yn||m.roughnessMap!==yr){m.normalMap=yn;m.roughnessMap=yr;m.roughness=!ayar.puruz&&r?.8:k;m.needsUpdate=true}});
  }
  function kaydet(){try{localStorage.setItem('sancak-grafik3',JSON.stringify(ayar))}catch(e){}}
  return{ayar,SEVIYE,sec,uygula,izle,ciz,kaydet,get Q(){return q_()}};
})();

