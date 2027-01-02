
/* 3B sefer haritası ve saray */
const Dunya=(()=>{
const DEVLET={
  biz:['Bizans İmparatorluğu','#7d3f98'],germ:['Germiyanoğulları','#b8860b'],kara:['Karamanoğulları','#2f8a57'],kare:['Karesioğulları','#d2691e'],
  saru:['Saruhanoğulları','#a89a60'],aydn:['Aydınoğulları','#2a7fd0'],cand:['Candaroğulları','#8b5a2b'],ilha:['İlhanlılar','#6b7b8c'],
  teke:['Hamidoğulları','#1f9e97'],bulg:['Bulgar Çarlığı','#5f9e3a'],sirp:['Sırp Krallığı','#a3243b'],atin:['Atina Dükalığı','#d4a017']
};
/* ad, boylam, enlem, devlet, büyüklük — yeni şehirler hep sona eklenir (eski kayıtlar için) */
const SEHIR=[
 ['Söğüt',30.18,40.02,'ben',1],['İznik',29.72,40.43,'biz',2],['Bursa',29.06,40.19,'biz',3],['İzmit',29.92,40.77,'biz',2],['İstanbul',28.96,41.02,'biz',5],
 ['Gelibolu',26.66,40.43,'biz',2],['Edirne',26.56,41.68,'biz',3],['Selanik',22.94,40.66,'biz',4],['Kütahya',29.98,39.42,'germ',3],['Denizli',29.08,37.78,'germ',2],
 ['Balıkesir',27.88,39.65,'kare',2],['Manisa',27.43,38.62,'saru',2],['Aydın',27.85,37.85,'aydn',2],['Antalya',30.70,36.92,'teke',2],['Isparta',30.55,37.76,'teke',2],
 ['Konya',32.48,37.87,'kara',4],['Karaman',33.22,37.18,'kara',2],['Kastamonu',33.78,41.38,'cand',3],['Sinop',35.12,41.98,'cand',2],['Ankara',32.85,39.93,'ilha',3],
 ['Kayseri',35.48,38.73,'ilha',3],['Sivas',37.0,39.75,'ilha',3],['Sofya',23.32,42.70,'bulg',3],['Tırnova',25.64,43.08,'bulg',3],['Varna',27.85,43.2,'bulg',2],
 ['Üsküp',21.43,42.0,'sirp',3],['Niş',21.9,43.32,'sirp',2],['Belgrad',20.46,44.78,'sirp',3],['Atina',23.73,37.99,'atin',2],
 ['Kahire',31.24,30.04,'memluk',5],['Şam',36.3,33.5,'memluk',4],['İskenderiye',29.9,31.1,'memluk',3],['Halep',37.16,36.2,'memluk',3],['Kudüs',35.22,31.78,'memluk',3],['Mekke',39.83,21.42,'memluk',3],
 ['Tebriz',46.3,38.08,'ilha',4],['Bağdat',44.36,33.31,'ilha',4],['İsfahan',51.67,32.65,'ilha',3],
 ['Saray',46.4,48.6,'altin',4],['Kefe',35.38,45.03,'altin',2],['Kiev',30.52,50.45,'altin',2],['Moskova',37.62,55.75,'rus',3],['Novgorod',31.27,58.52,'rus',3],
 ['Vilnius',25.28,54.69,'litvan',3],['Krakov',19.94,50.06,'leh',3],['Budin',19.04,47.5,'macar',4],
 ['Viyana',16.37,48.2,'roma',4],['Prag',14.42,50.09,'roma',3],['Köln',6.96,50.94,'roma',3],['Venedik',12.33,45.44,'venedik',4],['Kandiye',25.13,35.3,'venedik',2],
 ['Cenova',8.93,44.41,'ceneviz',3],['Roma',12.5,41.9,'papa',4],['Napoli',14.27,40.85,'napoli',3],['Paris',2.35,48.86,'fransa',5],['Marsilya',5.37,43.3,'fransa',3],
 ['Londra',-.12,51.5,'ingiltere',4],['Edinburgh',-3.19,55.9,'iskocya',2],['Kopenhag',12.57,55.68,'danimarka',2],['Stokholm',18.0,59.33,'isvec',2],['Oslo',10.75,59.95,'isvec',2],
 ['Toledo',-4.02,39.86,'kastilya',4],['Barselona',2.17,41.39,'aragon',3],['Lizbon',-9.1,38.72,'portekiz',3],['Gırnata',-3.6,37.18,'nasri',3],
 ['Fes',-5.0,34.03,'merini',3],['Tlemsen',-1.31,34.88,'zeyyani',2],['Tunus',10.18,36.8,'hafsi',3],['Timbuktu',-3.0,16.77,'mali',3],['Lalibela',39.04,12.03,'habes',2],['Kilve',39.5,-8.96,'kilve',2],
 ['Delhi',77.21,28.61,'delhi',5],['Semerkant',66.96,39.65,'cagatay',4],['Kaşgar',75.99,39.47,'cagatay',2],
 ['Hanbalık',116.4,39.9,'yuan',5],['Hangzhou',120.1,30.27,'yuan',4],['Karakurum',102.8,47.2,'yuan',2],['Gaegyeong',126.55,37.97,'gorye',3],['Kyoto',135.77,35.01,'japon',3],
 ['Angkor',103.87,13.41,'khmer',3],['Trowulan',112.38,-7.56,'maja',3],['Culhuacan',-99.1,19.33,'aztek',2],['Cuzco',-71.97,-13.52,'inka',2]
];
Object.assign(DEVLET,{
  memluk:['Memlük Sultanlığı','#e0c020'],altin:['Altın Orda','#c8922a'],rus:['Moskova Knezliği','#7a2f2f'],litvan:['Litvanya Dükalığı','#8c4a5a'],leh:['Lehistan','#d84a6a'],
  macar:['Macaristan Krallığı','#2f9a5f'],roma:['Kutsal Roma İmparatorluğu','#e8b84a'],venedik:['Venedik Cumhuriyeti','#b03a2a'],ceneviz:['Ceneviz','#e05a4a'],papa:['Papalık','#f0e6b0'],
  napoli:['Napoli Krallığı','#5a8ad0'],fransa:['Fransa Krallığı','#2a50c0'],ingiltere:['İngiltere Krallığı','#c04060'],iskocya:['İskoçya','#3a6ab0'],danimarka:['Danimarka','#d03040'],
  isvec:['İsveç ve Norveç','#3a80c0'],kastilya:['Kastilya','#d0702a'],aragon:['Aragon','#e0a030'],portekiz:['Portekiz','#207a50'],nasri:['Gırnata Emirliği','#a02a50'],
  merini:['Merînîler','#2a9a80'],zeyyani:['Zeyyânîler','#6a8a40'],hafsi:['Hafsîler','#b06040'],mali:['Mali İmparatorluğu','#d8a020'],habes:['Habeşistan','#4a9a3a'],
  kilve:['Kilve Sultanlığı','#30a0b0'],delhi:['Delhi Sultanlığı','#2f7a3a'],cagatay:['Çağatay Hanlığı','#8a70b0'],yuan:['Yuan (Moğol Çin)','#c8b030'],gorye:['Goryeo (Kore)','#5070a0'],
  japon:['Japonya','#d84040'],khmer:['Khmer İmparatorluğu','#b07a30'],maja:['Majapahit','#c05080'],aztek:['Meksika Vadisi','#30a070'],inka:['Cuzco Krallığı','#d06020']
});
const xz=(lon,lat)=>[(lon-28.5)*10,-(lat-40.5)*13];
const lonlat=(x,z)=>[x/10+28.5,40.5-z/13];

/* ---------- kara maskesi ---------- */
function coz(m){const h=atob(m.rle),K=new Uint8Array(m.w*m.h);let i=0,p=0;
  for(let y=0;y<m.h;y++){let x=0,v=0;while(x<m.w){let n=0,k=0,c;do{c=h.charCodeAt(i++);n|=(c&127)<<k;k+=7}while(c&128);if(v)K.fill(1,p+x,p+x+n);x+=n;v^=1}p+=m.w}
  m.K=K;return m}
let MD=null,MY=null;
function ornek(m,lon,lat){const fx=(lon-m.lon0)/m.res-.5,fy=(m.lat1-lat)/m.res-.5,i=Math.floor(fx),j=Math.floor(fy),a=fx-i,b=fy-j;
  const v=(x,y)=>m.K[G.kis(y,0,m.h-1)*m.w+G.kis(x,0,m.w-1)];
  return(v(i,j)*(1-a)+v(i+1,j)*a)*(1-b)+(v(i,j+1)*(1-a)+v(i+1,j+1)*a)*b}
function kara(lon,lat){
  const yakin=lon>19&&lon<38&&lat>35.3&&lat<45.7,m=yakin?MY:MD,r=m.res*.6;
  return(ornek(m,lon-r,lat)+ornek(m,lon+r,lat)+ornek(m,lon,lat-r)+ornek(m,lon,lat+r))/4;
}
/* dağ sıraları: boylam1, enlem1, boylam2, enlem2, genişlik, güç */
const DAG=[[29,37.3,36,37.2,.55,1],[31,41,37,40.6,.45,.8],[22.5,42.8,27,42.7,.45,.8],[23.6,41.7,25.8,41.6,.45,.7],[20.5,42.5,21.5,39,.6,.9],[33,38.2,37,39,.9,.45],[29.1,40.08,29.4,39.95,.25,.7],[20,44,23,43.3,.7,.55],[34.5,37.6,37,38.5,.6,.8],
 [6,45,15,47,1.2,1],[-1.5,43,3,42.5,.6,.8],[-9,31,8,35.5,1,.8],[7,60,18,68,1.5,.8],[19,49.3,26,45.5,.8,.7],[38,44,48,41,.7,1],[45,37,56,28,1.3,.9],[48,37.5,56,36.5,.6,.8],[59,51,60,67,1,.7],
 [66,35,75,36.5,1.5,1.1],[74,34.5,95,28,1.7,1.5],[80,33,98,33,4,.9],[70,41,90,43,1.5,1.1],[85,50,100,46,2,.8],[-135,60,-105,36,3.5,1],[-108,30,-97,17,1.5,.8],[-77,8,-78,-2,1.3,1],[-78,-2,-70,-18,1.8,1.3],[-68,-18,-72,-52,1.2,1.1],
 [-84,34,-70,46,1.2,.5],[37,12,34,-8,1.5,.7],[38,12,39,8,2,.9],[28,-31,31,-26,1.2,.7],[131,33,141,41,.8,.6],[146,-37,145,-18,1.2,.5]];
function dagGucu(lon,lat){let m=0;for(const[a,b,c,d,w,k]of DAG){if(lon<Math.min(a,c)-w*3||lon>Math.max(a,c)+w*3)continue;const dx=c-a,dy=d-b,t=G.kis(((lon-a)*dx+(lat-b)*dy)/(dx*dx+dy*dy),0,1),q=Math.hypot(lon-a-dx*t,lat-b-dy*t);m=Math.max(m,k*Math.exp(-q*q/(w*w)))}return m}
let merkez=null;
function yukseklik(x,z){
  if(!MD)return 0;
  const[lon0,lat0]=lonlat(x,z),lon=lon0+(G.fbm(x*.3,z*.3,3)-.45)*.16,lat=lat0+(G.fbm(x*.3+40,z*.3,3)-.45)*.13,m=kara(lon,lat);
  let d=1e9;for(const c of merkez){const u=Math.abs(x-c[0]),v=Math.abs(z-c[1]);if(u<6&&v<6)d=Math.min(d,Math.hypot(u,v))}
  if(m<=.5&&d>1.4)return -1.6+m*2.6;
  const duz=G.kis((d-1.6)/3,.08,1);
  let h=.35+G.fbm(x*.09,z*.09,4)*1.3*duz+G.ridged(x*.11,z*.11,6)*(dagGucu(lon,lat)*7.5+.5)*duz;
  if(d<3)h=Math.max(.45,h);
  return d<=1.4?h:.12+h*G.kis((m-.5)*2.4,0,1);
}

/* ---------- iklim renkleri ---------- */
const COL=[[10,23,28,9],[-5,24,14,8],[46,22,11,9],[56,32,7,5],[62,42,12,5],[102,42,14,4],[83,39,8,3],[71,27,4,3],[133,-25,18,9],[21,-23,7,6],[-70,-23,2.5,8],[-113,33,7,5],[-69,-45,4,8]];
let RK=null;
function renkYaz(k,x,z,h,ny){
  if(!RK){RK={};for(const[a,c]of Object.entries({kum:'#cbb685',ot:'#72883e',kuru:'#b09c5c',orman:'#4b6531',kaya:'#86725c',kar:'#f0f0f4',col:'#d2b070',yagmur:'#2f5a2a',tayga:'#3d5236',tundra:'#8a8a6a'}))RK[a]=G.lin(c)}
  const[lon,lat]=lonlat(x,z),g=(G.fbm(x*.02,z*.02,3)-.45)*8,al=Math.abs(lat);
  k.copy(RK.ot).lerp(RK.kuru,G.kis((G.fbm(x*.07+5,z*.07,3)-.4)*3+(x>8&&z>2&&lat>35?.45:0)+(al>24&&al<34?.3:0),0,1));
  k.lerp(RK.orman,G.kis((G.fbm(x*.12,z*.12+7,3)-.5)*5,0,.8));
  k.lerp(RK.yagmur,G.kis((13-al+g)/5,0,.9));
  k.lerp(RK.tayga,G.kis((lat+g-52)/5,0,.85));
  let c=0;for(const[a,b,rx,ry]of COL){const q=Math.hypot((lon-a)/rx,(lat-b)/ry)+g*.03;c=Math.max(c,G.kis((1.15-q)*3,0,1))}
  k.lerp(RK.col,c);
  k.lerp(RK.tundra,G.kis((lat+g-64)/4,0,1));
  k.lerp(RK.kaya,G.kis(Math.max((h-2.2)/1.5,(.8-ny)*4),0,1));
  k.lerp(RK.kar,Math.max(G.kis((h-4.6)/.9,0,1),G.kis((al+g-71)/3,0,1),lat>61&&lon>-55&&lon<-20?1:0));
  k.lerp(RK.kum,G.kis((.42-h)*5,0,1));
  return k;
}
/* ---------- zemin parçaları ---------- */
const X0=-92,X1=92,Z0=-62,Z1=62,IC=(x,z,p)=>x>X0+p&&x<X1-p&&z>Z0+p&&z<Z1-p;
function zeminGeo(x0,z0,en,boy,nx,nz,dunya){
  const g=new THREE.PlaneGeometry(en,boy,nx,nz);g.rotateX(-Math.PI/2);g.translate(x0+en/2,0,z0+boy/2);
  const p=g.attributes.position,n_=p.count,H=new Float32Array(n_),uv=g.attributes.uv;
  for(let i=0;i<n_;i++){const x=p.getX(i),z=p.getZ(i);let h=yukseklik(x,z);H[i]=h;
    if(dunya){if(IC(x,z,0))h-=1;uv.setXY(i,x/6,-z/6)}
    p.setY(i,h)}
  g.computeVertexNormals();
  const n=g.attributes.normal,col=new Float32Array(n_*3),k=new THREE.Color();
  for(let i=0;i<n_;i++){renkYaz(k,p.getX(i),p.getZ(i),H[i],n.getY(i));col.set([k.r,k.g,k.b],i*3)}
  g.setAttribute('color',new THREE.BufferAttribute(col,3));
  if(dunya){ /* tamamen ayrıntılı bölgede ya da denizde kalan üçgenleri at */
    const I=g.index.array,Y=[],pay=en/nx*1.01;
    for(let i=0;i<I.length;i+=3){const a=I[i],b=I[i+1],c=I[i+2];
      if(H[a]<0&&H[b]<0&&H[c]<0)continue;
      if([a,b,c].every(v=>IC(p.getX(v),p.getZ(v),pay)))continue;
      Y.push(a,b,c)}
    if(!Y.length){g.dispose();return null}
    g.setIndex(Y)}
  g.computeBoundingSphere();return g;
}
const PEN=20,PBOY=17;let parcalar=[],dunyaM=null,agacG=null;
function dunyaKur(){
  dunyaM=G.M.haritaZemin.clone();for(const k of['map','normalMap','roughnessMap']){dunyaM[k]=G.M.haritaZemin[k].clone();dunyaM[k].repeat.set(1,1);dunyaM[k].needsUpdate=true}
  for(let lon=-180;lon<180;lon+=PEN)for(let lat=-58;lat<78;lat+=PBOY){
    const[x0]=xz(lon,0),[,z0]=xz(0,lat+PBOY),en=PEN*10,boy=PBOY*13;
    let var_=false;for(let a=0;a<=PEN&&!var_;a+=.5)for(let b=0;b<=PBOY;b+=.5)if(ornek(MD,lon+a,lat+b)>.5){var_=true;break}
    if(!var_)continue;
    const uzakG=zeminGeo(x0,z0,en,boy,16,14,true);if(!uzakG)continue;
    const uzak=new THREE.Mesh(uzakG,dunyaM);uzak.receiveShadow=true;sahne.add(uzak);
    parcalar.push({x0,z0,en,boy,uzak,yakin:null});
  }
}
function yakinKur(q){
  const gr=new THREE.Group();sahne.add(gr);q.yakin=gr;
  const g=zeminGeo(q.x0,q.z0,q.en,q.boy,80,88,true);
  if(g){const m=new THREE.Mesh(g,dunyaM);m.receiveShadow=true;gr.add(m)}
  const R=G.rng(((q.x0+3000)*7+(q.z0+2000))|0||5),L=[];
  for(let d=0;d<2500&&L.length<420;d++){const x=q.x0+R()*q.en,z=q.z0+R()*q.boy;if(IC(x,z,0)||G.fbm(x*.05,z*.05+7,3)<.5)continue;
    const h=yukseklik(x,z);if(h<.55||h>3)continue;const[lon,lat]=lonlat(x,z);if(COL.some(([a,b,rx,ry])=>Math.hypot((lon-a)/rx,(lat-b)/ry)<1.1)||Math.abs(lat)>66)continue;
    L.push({x,y:h-.05,z,s:.25+R()*.2,r:R()*6})}
  const n=L.length>>1;
  for(const[t,l]of[['cam',L.slice(0,n)],['mese',L.slice(n)]]){const m=G.serp(gr,agacG[t],agacG.m,l,false);m.count=Math.round(l.length*G.Post.Q.bitki)}
  if(G.Post.ayar)for(const m of gr.children)if(m.material)m.material.needsUpdate=true;
}

let suN,sahne,kam,su,kit,duman,bayrak=[],halka=[],evler=[],direk=[],detay=[],yil=1300,detayM=null,ordu={x:0,z:0,h:0,yur:0,faz:0},secim,hedef={x:14,z:2,d:62},benimRenk='#b3261e';
function sehirGeo(b){
  const R=G.rng(b*97+3),L=[],tas='#cfc3a8',r=.55+b*.14;
  for(let i=0;i<10;i++){const a=i/10*Math.PI*2;L.push(G.p(G.box(r*.66,.35+b*.04,.14),tas,Math.cos(a)*r,.18,Math.sin(a)*r,0,-a+Math.PI/2));
    if(i%2===0){L.push(G.p(G.cyl(.14,.16,.65+b*.05,8),tas,Math.cos(a+.3)*r,.33,Math.sin(a+.3)*r));L.push(G.p(G.cone(.19,.25,8),'#9a3d2c',Math.cos(a+.3)*r,.78+b*.03,Math.sin(a+.3)*r))}}
  for(let i=0;i<4+b*5;i++){const a=R()*6.3,d=Math.sqrt(R())*r*.78,x=Math.cos(a)*d,z=Math.sin(a)*d,h=.16+R()*.2;L.push(G.p(G.box(.22,h,.22),'#e8dcc2',x,h/2,z,0,a));L.push(G.p(G.cone(.2,.16,4),'#b4503a',x,h+.08,z,0,a+.785))}
  L.push(G.p(G.cyl(.3,.32,.45,14),tas,0,.25,0));L.push(G.p(new THREE.SphereGeometry(.32,14,8,0,7,0,Math.PI/2),'#6a7c93',0,.47,0));
  if(b>2){L.push(G.p(G.cyl(.06,.08,1.4,8),'#e8e0cc',.48,.7,.1));L.push(G.p(G.cone(.09,.3,8),'#5a6c83',.48,1.55,.1))}
  return G.merge(L);
}
function haritaKur(){
  sahne=G.sahne({ust:'#3d6cb0',ufuk:'#aebfd0',alt:'#5a4c38',guc:2.3,golge:45,ortam:{duz:[150,430],yog:.055,taban:.2,dusus:1.1,uzak:260,gunes:.4,ao:1.1}});
  kam=new THREE.PerspectiveCamera(45,1,1,900);
  MD=coz(G.KARA.dunya);MY=coz(G.KARA.yakin);merkez=SEHIR.map(s=>xz(s[1],s[2]));
  const orta=new THREE.Mesh(zeminGeo(X0,Z0,X1-X0,Z1-Z0,229,149,false),G.M.haritaZemin);orta.receiveShadow=true;sahne.add(orta);
  const v=G.ruzgarli(G.vmat(.95),.012);agacG={m:v,cam:G.agac('cam',3,true),mese:G.agac('mese',7,true),cali:G.agac('cali',11,true)};
  dunyaKur();
  const wn=G.pbr({s:3,tekrar:730,h:(x,y,g)=>g,c:()=>[255,255,255],r:()=>.2}).normalMap;
  su=new THREE.Mesh(new THREE.PlaneGeometry(14000,11000),new THREE.MeshStandardMaterial({color:G.lin('#1c5a78'),roughness:.16,metalness:.25,normalMap:wn,normalScale:new THREE.Vector2(.7,.7),envMapIntensity:1.1}));
  suN=wn;su.rotation.x=-Math.PI/2;su.position.set(-285,0,390);su.receiveShadow=true;sahne.add(su);
  const R=G.rng(77),agaclar=[[],[],[]];
  for(let d=0,n=0;d<60000&&n<2600;d++){const x=X0+R()*184,z=Z0+R()*124;if(G.fbm(x*.12,z*.12+7,3)<.5)continue;const h=yukseklik(x,z);if(h<.55||h>3)continue;
    if(merkez.some(c=>Math.abs(x-c[0])<2&&Math.abs(z-c[1])<2))continue;
    agaclar[h>1.6?0:1+(R()*2|0)].push({x,y:h-.03,z,s:.17+R()*.14,r:R()*6});n++}
  ['cam','mese','cali'].forEach((t,i)=>G.serp(sahne,agacG[t],v,agaclar[i],false));
  const sm=G.vmat(.8),geo={},dg=G.cyl(.035,.035,2.4,6),hg={};
  SEHIR.forEach((s,i)=>{const[x,z]=merkez[i],y=yukseklik(x,z),b=s[4];
    const m=G.mesh(geo[b]||(geo[b]=sehirGeo(b)),sm,x,y-.05,z,sahne);m.scale.setScalar(1.15);evler.push(m);
    const fm=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.8,side:THREE.DoubleSide});
    direk.push(G.mesh(dg,G.M.ahsap,x-.7,y+1.2,z,sahne));bayrak.push(G.mesh(new THREE.PlaneGeometry(.9,.55,6,1),fm,x-.23,y+2.1,z,sahne));
    const h=new THREE.Mesh(hg[b]||(hg[b]=new THREE.TorusGeometry(1.25+b*.14,.11,6,28)),new THREE.MeshBasicMaterial({color:0xffffff}));h.rotation.x=Math.PI/2;h.position.set(x,y+.1,z);sahne.add(h);halka.push(h)});
  secim=new THREE.Mesh(new THREE.TorusGeometry(2.4,.12,6,48),new THREE.MeshBasicMaterial({color:0xffe28a}));secim.rotation.x=Math.PI/2;sahne.add(secim);secim.visible=false;
  duman=new G.Parcacik(sahne,500,false);kit=new G.Kit(sahne,8);
}
function detayKur(i){
  const[x,z]=merkez[i],y=yukseklik(x,z);
  const geo=G.Kale.harita(i,SEHIR[i][4],yil,(dx,dz)=>{const h=yukseklik(x+dx,z+dz);return h<.15?null:h-y});
  detay[i]=G.mesh(geo,detayM||(detayM=G.vmat(.85)),x,y-.05,z,sahne);
}
/* yıl ilerledikçe yapımı tamamlanan kayıtlar haritada belirir */
function yilAyarla(y){
  if(y===yil)return;
  detay.forEach((m,i)=>{if(m&&G.Kale.cizilecek(i,y).length!==G.Kale.cizilecek(i,yil).length){sahne.remove(m);m.geometry.dispose();detay[i]=null}});
  yil=y;
}
function renkle(sahipler,renkOf,ben){
  benimRenk=ben;
  sahipler.forEach((o,i)=>{const c=G.lin(renkOf(o));bayrak[i].material.color.copy(c);halka[i].material.color.copy(c)});
}
function orduKoy(i){const[x,z]=sehirXZ(i);ordu.x=x+2;ordu.z=z+1.2}
function sehirXZ(i){return xz(SEHIR[i][1],SEHIR[i][2])}
let yuruyus=null,eski=null;
function yuru(i,bitince){const[x,z]=sehirXZ(i);if(hedef.d>200){hedef.d=62;eski=null}
  yuruyus={ax:ordu.x,az:ordu.z,bx:x+2,bz:z+1.2,t:0,sure:G.kis(Math.hypot(x+2-ordu.x,z+1.2-ordu.z)/40,.9,5),bitince};hedef.x=ordu.x;hedef.z=ordu.z}
let zaman=0,duT=0;
function haritaGuncelle(dt){
  zaman+=dt;G.zaman.value=zaman;
  suN.offset.set(zaman*.06,zaman*.04);
  const d=hedef.d,uzakta=d>260;
  /* şehir ayrıntıları da aynı kural: yakında, karede en çok bir kurulum */
  /* yaklaşınca ayrıntılı parçalar kurulur (karede en çok bir tane) */
  let kurdu=false;
  for(const q of parcalar){
    const u=Math.max(q.x0-hedef.x,0,hedef.x-q.x0-q.en),w=Math.max(q.z0-hedef.z,0,hedef.z-q.z0-q.boy),yakin=d<200&&Math.hypot(u,w)<d*.9+25;
    if(yakin&&!q.yakin&&!kurdu){yakinKur(q);kurdu=true}
    q.uzak.visible=!(yakin&&q.yakin);if(q.yakin)q.yakin.visible=yakin}
  const k=G.kis(d/150,1,34);
  for(let i=0;i<halka.length;i++){const g=Math.abs(halka[i].position.x-hedef.x)<d*1.3+40&&!uzakta;
    const yakin=g&&d<110&&G.Kale.pilot(i)&&Math.hypot(halka[i].position.x-hedef.x,halka[i].position.z-hedef.z)<d*1.1+20;
    if(yakin&&!detay[i]&&!kurdu){detayKur(i);kurdu=true}
    const ayrinti=!!(yakin&&detay[i]);if(detay[i])detay[i].visible=ayrinti;
    evler[i].visible=g&&!ayrinti;direk[i].visible=bayrak[i].visible=g;const o=ayrinti?k*1.5:k;halka[i].scale.set(o,o,uzakta?3:1);halka[i].visible=g||uzakta;
    if(g){const p=bayrak[i].geometry.attributes.position;for(let j=0;j<p.count;j++){const x=p.getX(j)+.45;p.setZ(j,Math.sin(x*6-zaman*5+i)*.12*x)}p.needsUpdate=true}}
  if(yuruyus){const y=yuruyus;y.t+=dt/y.sure;const t=Math.min(1,y.t);ordu.x=y.ax+(y.bx-y.ax)*t;ordu.z=y.az+(y.bz-y.az)*t;ordu.h=Math.atan2(y.bx-y.ax,y.bz-y.az);ordu.yur=1;ordu.faz+=dt*11;
    if(Math.random()<dt*25)duman.at({x:ordu.x+(Math.random()-.5),y:Math.max(.1,yukseklik(ordu.x,ordu.z))+.2,z:ordu.z+(Math.random()-.5),vy:.4,omur:1.3,b0:.4,b1:1.6,r:.75,g:.66,b:.5,a:.55});
    hedef.x=ordu.x;hedef.z=ordu.z;
    if(t>=1){yuruyus=null;ordu.yur=0;y.bitince&&y.bitince()}}
  duT-=dt;if(duT<=0&&!uzakta){duT=.25;const i=(Math.random()*SEHIR.length)|0,[x,z]=merkez[i];if(evler[i].visible)duman.at({x:x+Math.random()-.5,y:yukseklik(x,z)+.6,z:z+Math.random()-.5,vy:.5,omur:4,b0:.3,b1:1.5,r:.85,g:.83,b:.8,a:.4,sur:.2})}
  const y=Math.max(0,yukseklik(ordu.x,ordu.z)),c=Math.cos(ordu.h),s=Math.sin(ordu.h),renk=G.lin(benimRenk),b=G.kis(d/70,1,40);
  kit.ciz([[0,.5,'sorguc','mizrak'],[-.8,-.6,'kalpak','kilic'],[.8,-.6,'sarik','mizrak']].map(([dx,dz,ba,sl],i)=>({x:ordu.x+(dx*c+dz*s)*b,y,z:ordu.z+(-dx*s+dz*c)*b,h:ordu.h,atli:true,baslik:ba,silah:sl,renk,yuru:ordu.yur,faz:ordu.faz+i,olcek:(i?.62:.78)*b})));
  duman.adim(dt);
  const dik=.82+G.kis((d-200)/900,0,1)*.68;kam.position.set(hedef.x,d*Math.sin(dik),hedef.z+d*Math.cos(dik));kam.lookAt(hedef.x,0,hedef.z);
  kam.near=Math.max(1,d*.03);kam.far=d*3+600;kam.updateProjectionMatrix();
  const o=sahne.userData.ortam;o.yog=.055*Math.min(1,(70/d)**3);o.uzak=Math.max(260,d*2);
  if(sahne.fog){sahne.fog.near=Math.max(150,d*1.8);sahne.fog.far=Math.max(430,d*4)}
  const l=sahne.userData.gunes;l.position.set(hedef.x-50,55,hedef.z+25);l.target.position.set(hedef.x,0,hedef.z);
}
function sinirla(){hedef.x=G.kis(hedef.x,-2000,1450);hedef.z=G.kis(hedef.z,-450,1200)}
function kaydir(dx,dy){const k=hedef.d*.83/innerHeight;hedef.x-=dx*k;hedef.z-=dy*k*(hedef.d>500?1:1.3);sinirla()}
function yakinlas(f){hedef.d=G.kis(hedef.d*f,18,6500)}
/* bütün dünya görünümü ile orduya dönüş arasında geçiş */
function dunyaGorunum(){
  if(hedef.d>600){Object.assign(hedef,eski||{x:ordu.x,z:ordu.z,d:62});eski=null;return false}
  eski=Object.assign({},hedef);const gen=kam.aspect;
  Object.assign(hedef,{x:gen<1?-40:-285,z:gen<1?120:330,d:G.kis(2600/Math.max(gen,.45)**.9,1800,6500)});return true}
function sec(i){if(i===null){secim.visible=false;return}const[x,z]=sehirXZ(i);secim.visible=true;secim.position.set(x,yukseklik(x,z)+.15,z);secim.scale.setScalar(G.kis(hedef.d/90,1,25))}
const v=new THREE.Vector3();
function ekran(i,w,h){const[x,z]=merkez[i];v.set(x,Math.max(0,evler[i].position.y)+.2,z+1.3*G.kis(hedef.d/150,1,34)).project(kam);return{x:(v.x+1)*w/2,y:(1-v.y)*h/2,gor:v.z<1&&Math.abs(v.x)<1.05&&Math.abs(v.y)<1.05}}
function odak(i){const[x,z]=sehirXZ(i);if(hedef.d>600){hedef.d=62;eski=null}hedef.x=x;hedef.z=z+hedef.d*.12}

/* ---------- Saray ---------- */
let saray,sKam,sKit,sAtes,sHeyet=[],isiklar=[],sT=0;
function sarayKur(){
  saray=G.sahne({ust:'#6a5a80',ufuk:'#2a1a14',alt:'#1a100c',hemi:.3,guc:.7,gunes:0xbfd0ff,golge:22,ortam:{yog:.028,dusus:.08,uzak:45,gunes:.9,ortam:.35,ao:1}});
  sKam=new THREE.PerspectiveCamera(52,1,.5,200);
  const M=G.M,kopya=(m,a,b)=>{const c=m.clone();for(const k of['map','normalMap','roughnessMap']){c[k]=m[k].clone();c[k].repeat.set(a,b);c[k].needsUpdate=true}return c};
  const zemin=G.mesh(new THREE.PlaneGeometry(26,36),kopya(M.mermer,5,7),0,0,0,saray);zemin.rotation.x=-Math.PI/2;
  const hali=G.mesh(new THREE.PlaneGeometry(4.6,24),kopya(M.hali,1,6),0,.02,2,saray);hali.rotation.x=-Math.PI/2;
  const cini=kopya(M.cini,10,4),tas=kopya(M.tas,4,2);
  G.mesh(G.box(26,10,.5),cini,0,5,-12,saray);for(const s of[-1,1]){G.mesh(G.box(.5,10,36),kopya(M.cini,14,4),s*11,5,3,saray);
    for(let i=0;i<5;i++){const z=-9+i*5;G.mesh(G.cyl(.38,.42,6,20),M.mermer,s*6.6,3,z,saray);G.mesh(G.cyl(.62,.4,.55,20),M.altin,s*6.6,6.25,z,saray);G.mesh(G.cyl(.55,.65,.4,20),M.altin,s*6.6,.2,z,saray);
      if(i<4){const k=G.mesh(new THREE.TorusGeometry(2.5,.28,10,30,Math.PI),tas,s*6.6,6.4,z+2.5,saray);k.rotation.y=Math.PI/2}}}
  for(let i=-2;i<=2;i++){G.mesh(G.box(1.7,3.4,.1),new THREE.MeshBasicMaterial({color:0x9cc4ff}),i*4.4,5.4,-11.7,saray);const k=G.mesh(new THREE.TorusGeometry(.95,.16,8,24,Math.PI),M.altin,i*4.4,7.1,-11.6,saray)}
  for(let i=0;i<3;i++)G.mesh(G.box(8-i*1.2,.3,5-i),M.mermer,0,.15+i*.3,-8.6-i*.2,saray);
  G.mesh(G.box(2.6,.5,1.6),M.altin,0,1.35,-9.2,saray);G.mesh(G.box(2.6,3,.3),M.altin,0,2.9,-10.1,saray);
  G.mesh(G.box(2.2,.25,1.3),kopya(M.hali,1,1),0,1.7,-9.15,saray);for(const s of[-1,1]){G.mesh(G.box(.3,.9,1.6),M.altin,s*1.35,1.9,-9.2,saray);G.mesh(G.sph(.22,16,12),M.altin,s*1.3,4.5,-10.1,saray)}
  G.mesh(G.cone(2.2,.9,24),kopya(M.hali,3,1),0,6,-9.2,saray);G.mesh(G.sph(.3,16,12),M.altin,0,6.6,-9.2,saray);
  for(const[x,z]of[[-3.6,-7.4],[3.6,-7.4],[-4.4,1],[4.4,1]]){G.mesh(G.cyl(.08,.18,2.2,10),M.tunc,x,1.1,z,saray);G.mesh(G.cyl(.34,.12,.3,14),M.tunc,x,2.35,z,saray);
    const l=new THREE.PointLight(0xff9a3c,1.5,16,2);l.position.set(x,3,z);saray.add(l);isiklar.push(l)}
  saray.userData.ortam.isiklar=isiklar;
  sAtes=new G.Parcacik(saray,500,true);sKit=new G.Kit(saray,16);
}
/* heyet: [{baslik,renk}] ilk eleman hükümdar */
function heyet(L){
  sHeyet=L.map((p,i)=>{if(i===0)return{x:0,y:1.38,z:-8.9,h:0,kaftan:true,baslik:'kavuk',silah:null,renk:G.lin(p.renk),olcek:1.35};
    const s=i%2?-1:1,j=(i-1)>>1;return{x:s*(3.1+(j%2)*.3),y:0,z:-5.4+j*2.3,h:-s*1.25,kaftan:!p.muhafiz,baslik:p.baslik,silah:p.muhafiz?'mizrak':null,renk:G.lin(p.renk),olcek:1.22}});
}
function sarayGuncelle(dt){
  sT+=dt;
  for(const l of isiklar){l.intensity=1.35+Math.sin(sT*11+l.position.x)*.2+Math.random()*.2;
    if(Math.random()<dt*40)sAtes.at({x:l.position.x+(Math.random()-.5)*.25,y:2.5,z:l.position.z+(Math.random()-.5)*.25,vy:1+Math.random(),omur:.6,b0:.55,b1:.05,r:1,g:.45+Math.random()*.3,b:.1,a:.85,sur:.6});
    if(Math.random()<dt*5)sAtes.at({x:l.position.x,y:2.8,z:l.position.z,vx:(Math.random()-.5),vy:1.5,vz:(Math.random()-.5),omur:1.6,b0:.07,b1:.02,r:1,g:.7,b:.3,a:1,sur:.4})}
  sAtes.adim(dt);sKit.ciz(sHeyet);
  const dar=sKam.aspect<1;sKam.position.set(Math.sin(sT*.18)*1.4,dar?5.8:4.4,dar?11:6.5);sKam.lookAt(0,dar?1.3:1.9,-6);
  const l=saray.userData.gunes;l.position.set(8,18,10);l.target.position.set(0,0,-4);
}
return{yilAyarla,detayVar:i=>!!detay[i]&&detay[i].visible,DEVLET,SEHIR,dunyaGorunum,get uzaklik(){return hedef.d},haritaKur,haritaGuncelle,sarayKur,sarayGuncelle,heyet,renkle,orduKoy,yuru,kaydir,yakinlas,sec,ekran,odak,
  get yuruyor(){return!!yuruyus},get sahne(){return sahne},get kam(){return kam},get saray(){return saray},get sKam(){return sKam}};
})();

