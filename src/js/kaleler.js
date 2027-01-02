/* Şehre özgü kale, sur ve köyler (ilk aşama: Anadolu ve Balkanlar).
   Kayıtlar kale_veri.js'ten gelir; 3B tasarımların hepsi temsilîdir. */
(()=>{
const V=G.KALE_VERI;
/* mimari aileler: taş rengi, kule kenar sayısı, çatı tipi ve rengi, tuğla şeridi, ev sıvası */
const AILE={
  bizans:{tas:'#c9b79c',kenar:4,cati:'mazgal',renk:'#9a4a32',serit:'#a4533a',ev:'#e3d3b5'},
  selcuk:{tas:'#cdb184',kenar:8,cati:'koni',renk:'#2f7f86',serit:null,ev:'#d9bf92'},
  bey:{tas:'#b4aa98',kenar:12,cati:'koni',renk:'#8c3b2a',serit:null,ev:'#d8c8a8'},
  balkan:{tas:'#a9a79e',kenar:6,cati:'koni',renk:'#4d3a2c',serit:null,ev:'#e6e0d2'}
};
const AD={bizans:'Bizans üslubu',selcuk:'Selçuklu üslubu',bey:'Anadolu beylik üslubu',balkan:'Balkan üslubu'};
/* şehir sırası SEHIR ile aynı */
const AILESI='bey bizans bizans bizans bizans bizans bizans bizans bey bey bey bey bey bey bey selcuk selcuk bey bizans selcuk selcuk selcuk balkan balkan balkan balkan balkan balkan bizans'.split(' ');
const TEPELI=[2,8,11,19,23,25,27,28]; /* yüksekte iç kalesi olan tasarımlar */
const pilot=i=>i<V.length;
const gorunen=(i,yil)=>pilot(i)?V[i].filter(k=>!k.yil||k.yil<=yil):[];
const belgeli=i=>pilot(i)&&V[i].some(k=>k.d==='b'||(k.yil&&k.yil<=1300&&k.tur!=='saray'));
const stil=i=>pilot(i)?AILE[AILESI[i]]:null;
const cizilecek=(i,yil)=>pilot(i)?V[i].filter(k=>k.d==='c'&&k.yil&&k.yil<=yil).slice(0,3):[];

/* yer(dx,dz): şehre göre zemin yüksekliği; su ise null */
function harita(i,buyukluk,yil,yer){
  const A=AILE[AILESI[i]],R=G.rng(i*131+7),L=[],p=G.p,B=G.box,C=(a,b,h,s)=>G.cyl(a,b,h,s);
  const r=.95+buyukluk*.14,ex=i===18?1.45:1,ez=i===18?.65:1; /* Sinop: dar berzah boyunca */
  const n=i===1?12:5+((i*3)%4),don=R()*6.3;
  const kose=[...Array(n)].map((_,k)=>{const a=don+k/n*Math.PI*2,u=r*(i===1?1:.82+R()*.36);return[Math.cos(a)*u*ex,Math.sin(a)*u*ez]});
  const h0=(x,z)=>Math.max(0,yer(x,z)??0);
  const kule=(x,z,k,boy)=>{const y=h0(x,z);L.push(p(C(k,k*1.12,boy,A.kenar),A.tas,x,y+boy/2,z,0,Math.PI/4));
    if(A.cati==='koni')L.push(p(G.cone(k*1.35,k*2,A.kenar),A.renk,x,y+boy+k,z,0,Math.PI/4));
    else for(let m=0;m<4;m++)L.push(p(B(k*.5,k*.5,k*.5),A.tas,x+Math.cos(m*1.571+.785)*k*.7,y+boy+k*.2,z+Math.sin(m*1.571+.785)*k*.7))};
  const sur=(olc,yuk,kalin)=>{for(let k=0;k<n;k++){const[a,b]=kose[k],[c,d]=kose[(k+1)%n],dx=(c-a)*olc,dz=(d-b)*olc,boy=Math.hypot(dx,dz),mx=(a+c)/2*olc,mz=(b+d)/2*olc,y=h0(mx,mz),aci=-Math.atan2(dz,dx);
      const kapi=i===1?k%3===0:k===0;
      L.push(p(B(boy,yuk,kalin),A.tas,mx,y+yuk/2,mz,0,aci));
      if(A.serit)L.push(p(B(boy*1.01,yuk*.14,kalin*1.1),A.serit,mx,y+yuk*.55,mz,0,aci));
      if(kapi)L.push(p(B(.2,yuk*.8,kalin*1.25),'#3a2616',mx,y+yuk*.4,mz,0,aci));
      for(let m=0,s=Math.floor(boy/.22);m<=s;m++){const t=(m+.5)/(s+1);L.push(p(B(.09,.1,kalin),A.tas,(a+(c-a)*t)*olc,y+yuk+.05,(b+(d-b)*t)*olc,0,aci))}
      kule(a*olc,b*olc,.13+buyukluk*.008,yuk*1.55+R()*.1)}};
  sur(1,.36+buyukluk*.035,.12);
  if(i===4)sur(1.22,.26,.1); /* İstanbul: çifte sur */
  /* iç kale */
  let ty=h0(0,0);
  if(TEPELI.includes(i)||i===15){L.push(p(C(r*.42,r*.62,.5,9),'#7d7458',0,ty+.25,0));ty+=.5}
  L.push(p(B(.5,.55+buyukluk*.06,.42),A.tas,0,ty+.28+buyukluk*.03,0,0,don));
  if(A.cati==='mazgal')L.push(p(new THREE.SphereGeometry(.22,12,6,0,7,0,Math.PI/2),A.renk,0,ty+.55+buyukluk*.06,0));
  else L.push(p(G.cone(.4,.38,A.kenar===4?4:8),A.renk,0,ty+.74+buyukluk*.06,0,0,don+.785));
  for(let k=0,m=A.kenar===4?2:1+i%3;k<m;k++){const a=don+1+k*2.3;kule(Math.cos(a)*.36,Math.sin(a)*.36,.1,ty-h0(0,0)+.75+buyukluk*.05)}
  const ev=(x,z,s,ry)=>{const y=h0(x,z),h=s*(.7+R()*.5);L.push(p(B(s,h,s*.8),A.ev,x,y+h/2,z,0,ry));L.push(p(G.cone(s*.75,s*.5,4),A.renk,x,y+h+s*.22,z,0,ry+.785))};
  for(let k=0;k<6+buyukluk*5;k++){const a=R()*6.3,u=.48+R()*(r*.78-.5);ev(Math.cos(a)*u*ex,Math.sin(a)*u*ez,.13+R()*.05,R()*3)}
  /* köyler: adsız ve temsilîdir; su üstüne kurulmaz */
  let koy=0;
  for(let d=0,a=R()*6.3;d<24&&koy<2+buyukluk%3+(i%2);d++,a+=2.4){const u=r*1.3+1.1+R()*1.3,x=Math.cos(a)*u,z=Math.sin(a)*u;
    if(yer(x,z)===null)continue;koy++;
    for(let k=0;k<3+(R()*4|0);k++){const ax=x+(R()-.5)*.8,az=z+(R()-.5)*.8;if(yer(ax,az)!==null)ev(ax,az,.12,R()*3)}
    const tx=x+.65,tz=z+.2;if(yer(tx,tz)!==null)L.push(p(B(.55,.03,.45),['#b99a45','#7c8f3e','#8a6a3c'][koy%3],tx,h0(tx,tz)+.03,tz,0,a))}
  /* kayıtlı yapılar: türüne göre ayrı biçim, konumu temsilîdir */
  cizilecek(i,yil).forEach((k,j)=>{let x,z;for(let d=0;d<8;d++){const a=don+2+j*2.1+d*.8;x=Math.cos(a)*(r*1.25+.55);z=Math.sin(a)*(r*1.25+.55);if(yer(x,z)!==null)break}
    const y=h0(x,z);
    if(k.tur==='kale'){L.push(p(B(.3,.7,.3),A.tas,x,y+.35,z));L.push(p(G.cone(.28,.3,4),A.renk,x,y+.85,z,0,.785))}
    else if(k.tur==='hisar'){for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])kule(x+a*.26,z+b*.26,.09,.48);for(const s of[-1,1]){L.push(p(B(.52,.28,.07),A.tas,x,y+.14,z+s*.26));L.push(p(B(.07,.28,.52),A.tas,x+s*.26,y+.14,z))}}
    else if(k.tur==='saray'){L.push(p(B(.9,.08,.55),'#d9d0bc',x,y+.04,z));for(let c=0;c<6;c++)L.push(p(C(.035,.035,.32,8),'#ece6d6',x-.35+c*.14,y+.24,z+.22));L.push(p(B(.85,.32,.32),'#e6dcc4',x,y+.24,z-.08));L.push(p(new THREE.SphereGeometry(.18,12,6,0,7,0,Math.PI/2),'#5f7f96',x,y+.4,z-.08))}
    else{for(let c=0;c<5;c++){const h=.1+R()*.35;L.push(p(C(.045,.05,h,7),'#b9b0a0',x-.3+c*.15,y+h/2,z+(c%2)*.18))}L.push(p(B(.45,.18,.08),'#a49a88',x,y+.09,z-.2,0,.2));L.push(p(C(.05,.05,.3,7),'#b9b0a0',x+.1,y+.05,z+.3,0,0,1.571))}
  });
  return G.merge(L);
}

const TURAD={kale:'Kale',hisar:'Hisar',saray:'Saray',harabe:'Harabe'};
const etiket=k=>k.d==='b'?'belgeli: 1300 dolaylarında vardı':k.d==='u'?'1300’deki durumu doğrulanamadı':!k.yil?'yapım yılı bilinmiyor':'yapım '+(k.yak?'yaklaşık ':'')+(k.yil<0?'MÖ '+-k.yil:k.yil)+(k.tur==='harabe'?' · bugün harabe':'');
/* bilgi paneli; kacis: metin kaçışlama */
function bilgi(i,yil,kacis){
  if(!pilot(i))return'';
  const L=gorunen(i,yil);
  return'<h3>Kale ve yapılar</h3>'+(L.length?'<ul>'+L.map(k=>'<li><b>'+kacis(k.ad)+'</b> · '+TURAD[k.tur]+'<br><small>'+etiket(k)+(k.not?'. '+kacis(k.not):'')+' · <a href="'+kacis(k.k)+'" target="_blank" rel="noopener" style="color:inherit">kaynak</a></small></li>').join('')+'</ul>':'<p>Bu şehir için doğrulanmış kayıt yok.</p>')+
    '<p><small>Haritadaki model ve köyler temsilîdir ('+AD[AILESI[i]]+'). Veri: CastleMap (CC0) ve belirtilen kaynaklar.</small></p>';
}
G.Kale={pilot,gorunen,cizilecek,belgeli,stil,harita,bilgi};
})();
