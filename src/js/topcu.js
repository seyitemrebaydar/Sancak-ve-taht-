/* Düşman topları (devletin kültürüne göre) ve her topun iki topçusu */
(()=>{
const AH='#8a6038',KOYU='#5a3c24',DEMIR='#8d9298',KARA='#3b3d40',TUNC='#c08a48',SARI='#e0b860',LAKE='#8e2f24';
const C=(a,b,h,s=16)=>G.cyl(a,b,h,s),B=G.box,T=(r,t)=>new THREE.TorusGeometry(r,t,8,24),p=G.p,Y=Math.PI/2;
const namlu=(renk,r0,r1,z0,z1)=>p(C(r1,r0,z1-z0),renk,0,0,(z0+z1)/2,Y);
const cember=(renk,r,z,t=.05)=>p(T(r,t),renk,0,0,z);
const agiz=(r,z)=>p(new THREE.CircleGeometry(r,18),'#050505',0,0,z);
const egri=(renk,nok)=>{const g=new THREE.LatheGeometry(nok.map(([r,y])=>new THREE.Vector2(r,y)),24);g.rotateX(Y);return p(g,renk)};
const teker=(L,x,y,r)=>{L.push(p(T(r,.09),KARA,x,y,0,0,Y),p(C(.16,.16,.34,10),KOYU,x,y,0,0,0,Y));for(let i=0;i<4;i++)L.push(p(B(.1,r*2,.1),AH,x,y,0,i*Math.PI/4))};
/* yuk: namlu ekseninin yüksekliği, agiz: namlu ağzının z konumu */
const TASARIM={
  cemberli:{ad:'Çemberli demir bombard',mat:'demirVC',yuk:.95,agiz:2,baslik:'migfer',
    namlu:()=>[namlu(DEMIR,.5,.5,-1.5,2),namlu(KARA,.32,.32,-2.35,-1.5),...[-1.45,-1,-.55,-.1,.35,.8,1.25,1.7,1.97].map(z=>cember(KARA,.52,z,.07)),agiz(.38,2.01)],
    kundak:()=>[p(B(1.25,.34,5),AH,0,.22,-.3),p(B(.18,.4,4.6),KOYU,.6,.55,-.2),p(B(.18,.4,4.6),KOYU,-.6,.55,-.2),p(B(1.5,1.1,.3),KOYU,0,.7,-2.6),p(B(1.5,.2,.3),KOYU,0,.45,1.5)]},
  vazo:{ad:'Vazo biçimli tunç top',mat:'tuncVC',yuk:1.35,agiz:1.7,baslik:'migfer',
    namlu:()=>[egri(TUNC,[[.001,-1.5],[.35,-1.42],[.68,-1],[.7,-.55],[.5,0],[.32,.55],[.3,1.35],[.46,1.62],[.46,1.7],[.24,1.7]]),cember(SARI,.62,-.45),cember(SARI,.33,.9),agiz(.24,1.7)],
    kundak:()=>{const L=[p(B(1.3,.22,3.2),AH,0,.72,-.1),p(B(.9,.2,.5),KOYU,0,.9,-.9),p(B(.9,.2,.4),KOYU,0,.95,.5)];for(const x of[-.55,.55])for(const z of[-1.4,1.2])L.push(p(B(.2,1,.2),KOYU,x,.35,z,z>0?-.18:.18,0,x>0?.14:-.14));return L}},
  midfa:{ad:'Midfa (geniş ağızlı tunç top)',mat:'tuncVC',yuk:1.15,agiz:1.35,baslik:'sarik',
    namlu:()=>[egri(TUNC,[[.001,-1.35],[.45,-1.3],[.56,-1],[.46,-.7],[.54,.2],[.6,.9],[.86,1.3],[.84,1.36],[.5,1.34]]),cember(SARI,.52,-.65),cember(SARI,.57,.25,.035),cember(SARI,.62,.8),cember(SARI,.86,1.3),agiz(.5,1.345)],
    kundak:()=>[p(B(1.5,.4,3),KOYU,0,.22,-.2),p(B(1.1,.4,1.1),AH,0,.6,.2),p(B(1.1,.25,.8),AH,0,.55,-1),p(B(.2,.9,.9),AH,.7,.75,.2),p(B(.2,.9,.9),AH,-.7,.75,.2),p(T(.58,.04),'#c8b088',0,1.15,.25)]},
  araba:{ad:'İki tekerlekli uzun top',mat:'tuncVC',yuk:1.3,agiz:2.35,baslik:'kalpak',
    namlu:()=>[namlu(TUNC,.38,.27,-1.4,2.35),p(G.sph(.4,14,10),TUNC,0,0,-1.4),p(G.sph(.14,8,6),TUNC,0,0,-1.85),cember(SARI,.39,-1.1),cember(SARI,.34,.3,.035),cember(SARI,.31,2.28,.07),agiz(.19,2.36)],
    kundak:()=>{const L=[p(C(.09,.09,2.1,8),KARA,0,.8,0,0,0,Y),p(B(.18,.3,3.4),AH,.36,.8,-1,-.22),p(B(.18,.3,3.4),AH,-.36,.8,-1,-.22),p(B(.9,.2,.5),KOYU,0,.96,0),p(B(.9,.18,.3),KOYU,0,.45,-2.5)];for(const x of[-.88,.88])teker(L,x,.8,.72);return L}},
  asya:{ad:'Boğumlu döküm top (Doğu Asya)',mat:'demirVC',yuk:1.15,agiz:1.9,baslik:'kulah',
    namlu:()=>[namlu(KARA,.26,.23,-1.7,1.9),p(G.sph(.42,14,10),KARA,0,0,-.9),...[-1.65,-1.35,-.45,0,.45,.9,1.35,1.86].map(z=>cember(DEMIR,.28,z,.055)),agiz(.16,1.91)],
    kundak:()=>{const L=[p(B(.9,.25,3.4),LAKE,0,.72,0),p(B(1.1,.12,.25),SARI,0,.9,-1.4),p(B(1.1,.12,.25),SARI,0,.9,.8)];for(const x of[-.5,.5])for(const z of[-1.4,1.3])L.push(p(B(.22,.75,.22),LAKE,x,.32,z,0,0,x>0?.2:-.2));return L}}
};
const KULTUR={
  cemberli:'roma venedik ceneviz papa napoli fransa ingiltere iskocya danimarka isvec kastilya aragon portekiz leh litvan macar',
  vazo:'biz bulg sirp atin rus',
  midfa:'memluk merini zeyyani hafsi nasri mali kilve habes',
  araba:'germ kara kare saru aydn teke cand ilha altin cagatay delhi',
  asya:'yuan gorye japon khmer maja'
};
const TOPSUZ=['aztek','inka']; /* barut silahı kullanmamış devletler */
G.topTuru=d=>TOPSUZ.includes(d)?null:Object.keys(KULTUR).find(k=>KULTUR[k].split(' ').includes(d))||'araba';
G.TOP_TASARIM=TASARIM;

/* sahneye özel: geometri ve doku savaş sonunda sahneSil ile bırakılır */
function dusmanTopu(gr,tur,renk){
  const t=TASARIM[tur],n=new THREE.Group();n.position.y=t.yuk;gr.add(n);
  const m=G.M[t.mat].clone();m.side=THREE.DoubleSide;
  G.mesh(G.merge(t.namlu()),m,0,0,0,n);
  G.mesh(G.merge(t.kundak()),G.M.ahsapVC,0,0,0,gr);
  /* flama ayrı: ahşap dokusu devlet rengini karartmasın */
  G.mesh(G.merge([p(C(.04,.04,2.6,6),KOYU,-1.15,1.3,-2),p(B(.8,.5,.05),renk,-.73,2.3,-2)]),G.vmat(.8),0,0,0,gr);
  return n;
}
/* topu kurar; dönen nesne: namlu, ölçüler, iki topçu ve alet takımı */
G.topKur=(gr,takim,devlet,renk,renkHex)=>{
  const tur=takim===0?'sahin':G.topTuru(devlet),t=TASARIM[tur];
  let n,yuk=1.62,ag=2,baslik='bork';
  if(tur==='sahin'){G.sahinTopu(gr);n=gr.children[0]}else{n=dusmanTopu(gr,tur,renkHex);yuk=t.yuk;ag=t.agiz;baslik=t.baslik}
  const vm=G.vmat(.75),parca=L=>G.mesh(G.merge(L),vm,0,0,0,gr);
  /* cubuk: sünger/tokmak sopası (yerel +z ucu arkada tutulur), fitil: ateşleme sopası */
  const cubuk=parca([p(C(.035,.035,2.2,6),'#b08a5a',0,0,.3,Y),p(C(.17,.17,.34,10),'#d8cdb4',0,0,-.9,Y)]);
  const gulle=parca([p(G.sph(.27,10,8),'#2a2c30')]);
  const fitil=parca([p(C(.03,.03,1.5,6),'#6b4a2a',0,0,0,Y),p(G.sph(.09,6,5),'#ff8a2a',0,0,.78)]);
  const yigin=[];for(const[x,y,z]of[[0,0,0],[.5,0,0],[.25,0,.44],[.25,.4,.15]])yigin.push(p(G.sph(.27,10,8),'#2a2c30',1.9+x,.27+y,-1.4+z));
  parca([...yigin,p(C(.3,.24,.5,10),KOYU,-1.9,.25,.4),p(C(.27,.27,.02,10),'#caa24a',-1.9,.5,.4)]); /* gülle yığını ve yağ kovası */
  const ekip=[0,1].map(i=>({tip:'azap',takim,x:gr.position.x+(i?1.7:-1.7),y:gr.position.y,z:gr.position.z,h:gr.rotation.y,renk,baslik,silah:null,kalkan:false,atli:false,olcek:1,yuru:0,faz:i*2,vur:0,dus:0,topcu:true}));
  return{tur,gr,namluGr:n,yuk,agiz:ag,ekip,cubuk,gulle,fitil};
};
/* doldurma döngüsü; gecen: son atıştan beri saniye (atış 7,5 sn'de bir) */
G.TOP_SURE=7.5;
G.topAsama=g=>g<1.2?'tepme':g<3?'yaglama':g<4.6?'gulle':g<6.2?'sikistirma':'atesleme';
G.topCanlandir=(top,dt,calisiyor,yer,zaman)=>{
  const{gr,ekip,cubuk,gulle,fitil,yuk,agiz:a}=top;
  const g=calisiyor?Math.max(0,G.TOP_SURE-top.dolum):-1,asama=g<0?'bekle':G.topAsama(g);
  top.asama=asama;
  top.namluGr.position.z=asama==='tepme'?-.55*Math.max(0,1-g/1.2):0;
  /* yerel hedefler: [x,z,baktığı x,z] */
  const H={bekle:[[-1.5,.6,0,3],[1.5,-.8,0,3]],tepme:[[-1.8,a-.4,0,a],[1.9,-.5,0,0]],
    yaglama:[[-.75,a+1.3,0,a],[1.7,-1.2,2.1,-1.2]],gulle:[[-1.6,a+.9,0,a],g<3.3?[1.7,-1,2.1,-1.2]:[.7,a+.75,0,a]],
    sikistirma:[[-.75,a+1.3,0,a],[1.7,.2,0,a]],atesleme:[[-2.4,-.7,0,a],[1,-2.1,0,-1.4]]}[asama];
  const c=Math.cos(gr.rotation.y),s=Math.sin(gr.rotation.y);
  ekip.forEach((e,i)=>{const[x,z,bx,bz]=H[i],tx=gr.position.x+x*c+z*s,tz=gr.position.z-x*s+z*c,dx=tx-e.x,dz=tz-e.z,d=Math.hypot(dx,dz);
    let h;if(d>.15){const ad=Math.min(d,3.6*dt);e.x+=dx/d*ad;e.z+=dz/d*ad;e.faz+=ad*3.2;e.yuru=1;h=Math.atan2(dx,dz)}
    else{e.yuru=0;h=Math.atan2(gr.position.x+bx*c+bz*s-e.x,gr.position.z-bx*s+bz*c-e.z)}
    let f=h-e.h;e.h+=Math.atan2(Math.sin(f),Math.cos(f))*Math.min(1,dt*10);e.y=yer(e.x,e.z);
    const is=(i===0&&(asama==='yaglama'||asama==='sikistirma'))||(i===1&&(asama==='gulle'||asama==='atesleme'));
    e.vur=is?.22+.2*Math.abs(Math.sin(zaman*(asama==='sikistirma'?5:8))):0});
  const surter=asama==='yaglama'||asama==='sikistirma';
  if(surter){cubuk.position.set(0,yuk,a+.7+Math.sin(zaman*(asama==='yaglama'?8:5))*.55);cubuk.rotation.set(0,0,0)}
  else{cubuk.position.set(-1.35,.12,a-.5);cubuk.rotation.set(0,.15,0)}
  /* gülle: yığından topçunun ellerine, sonra namlu ağzından içeri */
  gulle.visible=asama==='gulle';
  if(gulle.visible){const e=ekip[1],dx=e.x-gr.position.x,dz=e.z-gr.position.z,ex=dx*c-dz*s,ez=dx*s+dz*c;
    if(g<3.3)gulle.position.set(ex,.6+G.kis((g-3)/.3,0,1)*.65,ez); /* yığından kaldırır, taşır, namluya sürer */
    else{const k=G.kis((g-4.25)/.35,0,1);gulle.position.set((ex-.3)*(1-k),1.25+(yuk-1.25)*k,(ez-.15)*(1-k)+(a-.15)*k)}}
  if(asama==='atesleme'){const k=G.kis((g-6.7)/.6,0,1);fitil.position.set(.6-.4*k,yuk+.75-.2*k,-1.75);fitil.rotation.set(.35,-.7,0)}
  else{fitil.position.set(1.45,.1,-2.1);fitil.rotation.set(0,.4,0)}
};
})();
