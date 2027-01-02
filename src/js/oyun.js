
/* Krallık kuralları ve arayüz */
(()=>{
const $=s=>document.querySelector(s),C=Dunya.SEHIR,D=Dunya.DEVLET,B=G.BIRIM;
const kacis=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const AY=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
const YAPI={saray:['Saray',3,900,'Unvan ve itibar. 2. seviyede Yeniçeri Ocağı açılır.'],kisla:['Kışla',3,500,'Her ay daha çok asker yazılır.'],pazar:['Bedesten',3,600,'Gelir her seviyede %12 artar.'],sur:['Surlar',3,700,'Şehirlerin savunması güçlenir.'],tophane:['Tophane',1,1500,'Top dökülür. Tarihte ateşli silahlar 14. yüzyıl sonunda yayıldı.']};
let S=null,sec=null,sekme='harita',mod='menu';

/* ---------- yardımcılar ---------- */
const bos=()=>({azap:0,yaya:0,okcu:0,akinci:0,sipahi:0,yeniceri:0,top:0});
const sayi=a=>Object.keys(B).reduce((s,k)=>s+(a[k]||0),0);
const guc=a=>Object.keys(B).reduce((s,k)=>s+(a[k]||0)*B[k].guc,0);
const garnizon=(n,top=0)=>Object.assign(bos(),{azap:Math.round(n*.3),yaya:Math.round(n*.35),okcu:Math.round(n*.27),sipahi:Math.round(n*.08),top});
const BOY=[0,25,45,90,160,300];
const renk=o=>o==='ben'?S.renk:D[o][1];
const devAd=o=>o==='ben'?S.devlet:D[o][0];
const benimSehir=()=>S.sehir.map((s,i)=>i).filter(i=>S.sehir[i].o==='ben');
const toplamHakim=()=>S.sehir.filter(s=>s.o==='ben'||S.iliski[s.o]?.vasal).length;
const devletSehir=d=>S.sehir.filter(s=>s.o===d);
const devletGuc=d=>devletSehir(d).reduce((t,s)=>t+guc(s.g),0);
const benimGuc=()=>guc(S.ordu)+benimSehir().reduce((t,i)=>t+guc(S.sehir[i].g),0);
const mesafe=(a,b)=>Math.hypot((C[a][1]-C[b][1])*.77,C[a][2]-C[b][2]);
const yolAy=(a,b)=>{const m=mesafe(a,b);return Math.max(1,m<=10?Math.ceil(m/2.6):Math.min(18,4+Math.ceil((m-10)/6)))};
const yakinlik=d=>{let en=999;const b=benimSehir();for(let i=0;i<C.length;i++)if(S.sehir[i].o===d)for(const j of b)en=Math.min(en,mesafe(i,j));return en};
const unvan=()=>S.sehir[4].o==='ben'?'Padişah':toplamHakim()>=8?'Sultan':toplamHakim()>=4||S.yapi.saray>=2?'Emir':'Bey';
const pasa=id=>S.pasalar.find(p=>p.id===id);
const vezir=()=>pasa(S.vezir),serdar=()=>pasa(S.serdar);
const tarih=()=>AY[S.ay%12]+' '+(1300+(S.ay/12|0));
function kaydet(){let tamam=true;try{localStorage.setItem(KAYIT,JSON.stringify(S))}catch(e){tamam=false}$('#kayitHata').hidden=tamam}
const sehirKur=c=>({o:c[3],g:c[3]==='ben'?garnizon(20):garnizon(BOY[c[4]],c[4]===5?3:0),vali:null});
const iliskiKur=d=>({p:d==='biz'?-20:d==='germ'?-10:0,savas:false,ittifak:false,vasal:false});
/* ---------- kayıt sürümü: biçim değişince KAYIT_SURUM artır, GOC'a adım ekle ---------- */
const KAYIT='sancak-kayit',KAYIT_SURUM=3;
/* GOC[n]: sürüm n kaydını n+1 yapar */
const GOC={1:k=>{if(!k.kuyruk)k.kuyruk=[];if(!k.hazine)k.hazine={}},2:k=>{k.vergi=0;k.huzur=60;k.moral=50;k.bahsisAy=-9}};
const hamKayit=()=>{try{return localStorage.getItem(KAYIT)}catch(e){return null}};
function yedekle(ham,ek){try{localStorage.setItem(KAYIT+'-yedek-'+ek,ham)}catch(e){}}
/* bozuk ya da daha yeni sürümün kaydı null döner ve değiştirilmez */
function oku(){try{const ham=hamKayit(),k=JSON.parse(ham);if(!k||!k.sehir||!k.iliski||k.sehir.length>C.length)return null;
  let v=k.surum||1;if(v>KAYIT_SURUM)return null;
  if(v<KAYIT_SURUM)yedekle(ham,'v'+v);
  while(v<KAYIT_SURUM){GOC[v](k);k.surum=++v}
  for(let i=k.sehir.length;i<C.length;i++)k.sehir.push(sehirKur(C[i]));for(const d in D)if(!k.iliski[d])k.iliski[d]=iliskiKur(d);return k}catch(e){return null}}
function gunluk(t){S.gunluk.unshift(tarih()+': '+t);S.gunluk.length=Math.min(S.gunluk.length,30)}
function toast(t){const e=$('#toast');e.textContent=t;e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>e.hidden=true,3800)}

function pasaUret(){
  const on=['Köse','Kara','Sarı','Koca','Lala','Deli','Hoca','Çandarlı','Gazi','Evrenos','Timurtaş','Akça'],ad=['Hamza','İlyas','Mahmud','Yakub','Sinan','Halil','Davud','İshak','Umur','Saruca','Balaban','Turahan'];
  const r=()=>1+(Math.random()*5|0),p={id:S.sira++,ad:on[Math.random()*on.length|0]+' '+ad[Math.random()*ad.length|0]+' Paşa',savas:r(),idare:r(),dip:r(),isde:false};
  p.maas=(p.savas+p.idare+p.dip)*3;p.bedel=p.maas*12;return p;
}
function yeniOyun(ad,devlet,rnk){
  S={surum:KAYIT_SURUM,vergi:0,huzur:60,moral:50,bahsisAy:-9,hazine:{},ad,devlet,renk:rnk,ay:0,akce:1800,konum:0,av:-1,sira:1,vezir:null,serdar:null,pasalar:[],yapi:{saray:1,kisla:1,pazar:0,sur:0,tophane:0},gunluk:[],kuyruk:[],zafer:false,
    ordu:Object.assign(bos(),{azap:30,yaya:20,okcu:18,akinci:8,sipahi:4}),havuz:{azap:30,yaya:20,okcu:20,akinci:10,sipahi:5,yeniceri:6,top:1},
    sehir:C.map(sehirKur),iliski:{}};
  for(const d in D)S.iliski[d]=iliskiKur(d);
  for(let i=0;i<5;i++)S.pasalar.push(pasaUret());
  gunluk(ad+' Bey, Söğüt’te '+devlet+' sancağını dikti.');
}
/* ---------- yapay zekâ orduları: asker gerçek garnizonlardan çıkar, sağ kalanlar geri döner ---------- */
const TUR=['azap','yaya','okcu','akinci','sipahi','yeniceri'];
const azalt=(a,o)=>{const r=bos();for(const k in r)r[k]=Math.round((a[k]||0)*(1-o));return r};
/* hedefe en yakın 3 şehirden asker toplar; güç yetmezse hiçbir şehre dokunmaz */
function seferHazirla(d,h,tavan,enAzGuc){
  const pay=C.map((c,i)=>i).filter(i=>i!==h&&S.sehir[i].o===d&&mesafe(i,h)<4.5).sort((a,b)=>mesafe(a,h)-mesafe(b,h)).slice(0,3).map(i=>{
    const g=S.sehir[i].g,n=sayi(g)-(g.top||0),oran=n>10?Math.min(.6,(n-10)/n):0,r=bos();for(const t of TUR)r[t]=Math.floor((g[t]||0)*oran);return[i,r]});
  const toplam=pay.reduce((t,[,r])=>t+sayi(r),0);if(toplam<15)return null;
  const k=Math.min(1,tavan/toplam),ordu=bos();for(const[,r]of pay)for(const t of TUR){r[t]=Math.floor(r[t]*k);ordu[t]+=r[t]}
  if(guc(ordu)<enAzGuc)return null;
  for(const[i,r]of pay)for(const t of TUR)S.sehir[i].g[t]-=r[t];
  return{d,ordu,kaynak:pay.filter(([,r])=>sayi(r)).map(([i,r])=>[i,sayi(r)])};
}
function seferDon(q,kalan){
  if(!q.kaynak)return; /* eski kayıttaki sefer */
  const toplam=q.kaynak.reduce((t,[,n])=>t+n,0),yedek=S.sehir.findIndex(s=>s.o===q.d);
  for(const t of TUR){const hepsi=Math.round(kalan[t]||0);let elde=hepsi;
    q.kaynak.forEach(([i,n],j)=>{const pay=j===q.kaynak.length-1?elde:Math.min(elde,Math.round(hepsi*n/toplam));elde-=pay;const v=S.sehir[i].o===q.d?i:yedek;if(v>=0)S.sehir[v].g[t]=(S.sehir[v].g[t]||0)+pay})}
}
function seferIptal(d){S.kuyruk=S.kuyruk.filter(q=>{if(q.d!==d)return true;seferDon(q,q.ordu);return false})}
/* ---------- yönetim: vergi, halkın huzuru, askerin şevki ---------- */
const VERGI={'-1':['Hafif',.8,3],0:['Olağan',1,0],1:['Ağır',1.35,-5]}; /* ad, gelir çarpanı, aylık huzur */
const bahsisBedel=()=>Math.max(200,sayi(S.ordu)*3);
const moralEtki=()=>1+(S.moral-50)/250; /* 0,8 – 1,2 vuruş gücü */
function yonetimAyi(){
  /* olağan vergide huzur 60'a, şevk her zaman 50'ye yaklaşır */
  S.huzur=G.kis(S.huzur+(VERGI[S.vergi][2]||Math.sign(60-S.huzur)),0,100);
  S.moral+=Math.sign(50-S.moral)*Math.min(3,Math.abs(50-S.moral));
  if(S.huzur<20&&Math.random()<.15){const L=benimSehir(),i=L[Math.random()*L.length|0];if(i!==undefined){const g=S.sehir[i].g;for(const t of TUR)g[t]=Math.floor((g[t]||0)*.7);S.akce=Math.max(0,S.akce-200);gunluk(C[i][0]+' halkı ağır vergiye isyan etti!')}}
}
/* ---------- surlar: şehre göre seviye, kuşatma hasarı kalıcıdır ve aylarla onarılır ---------- */
const surSeviye=i=>Math.max(0,C[i][4]-3)+(G.Kale.belgeli(i)?1:0);
/* ---------- ekonomi ve ay ---------- */
function gelir(){
  let g=0;for(const i of benimSehir()){const v=pasa(S.sehir[i].vali);g+=(C[i][4]*150)*(v?1+v.idare*.08:1)}
  g+=150;g*=1+S.yapi.pazar*.12+(vezir()?vezir().idare*.05:0);
  g*=VERGI[S.vergi][1]*(S.huzur<30?.85:1);
  for(const d in D)if(S.iliski[d].vasal)g+=devletSehir(d).length*90;else if(S.iliski[d].ittifak)g+=40;
  return Math.round(g);
}
function gider(){let g=0;const a=[S.ordu,...benimSehir().map(i=>S.sehir[i].g)];a.forEach((o,n)=>{for(const k in B)g+=(o[k]||0)*B[k].maas*(n?.4:1)});
  for(const p of S.pasalar)if(p.isde)g+=p.maas;return Math.round(g)}
/* ---------- rakip devlet ekonomisi: asker parayla alınır, hazine yetmezse alınamaz ---------- */
const DEVLET_GELIR=75; /* şehir büyüklüğü başına aylık akçe */
const devletGelir=d=>C.reduce((t,c,i)=>t+(S.sehir[i].o===d?c[4]*DEVLET_GELIR:0),0);
function devletGider(d){let g=0;for(const a of[...devletSehir(d).map(s=>s.g),...S.kuyruk.filter(q=>q.d===d).map(q=>q.ordu)])for(const k in B)g+=(a[k]||0)*B[k].maas*.4;return Math.round(g)}
function devletEkonomisi(){
  for(const d in D){
    const sehirler=C.map((c,i)=>i).filter(i=>S.sehir[i].o===d);if(!sehirler.length)continue;
    const gelen=devletGelir(d);if(S.hazine[d]===undefined)S.hazine[d]=gelen*3;
    const harac=S.iliski[d].vasal?Math.min(sehirler.length*90,gelen/2):0,net=gelen-harac-devletGider(d);
    let akce=S.hazine[d]+net;
    if(akce<0){akce=0;for(const i of sehirler){const g=S.sehir[i].g;for(const t of TUR)g[t]=Math.floor((g[t]||0)*.9)}}
    else if(net>0){
      const alim=sehirler.flatMap(i=>{const g=S.sehir[i].g,tavan=garnizon(BOY[C[i][4]]*(1+S.ay/600));
        return['azap','yaya','okcu','sipahi'].map(t=>({g,t,n:Math.min(Math.ceil(tavan[t]*.04),Math.max(0,tavan[t]-g[t]))}))});
      for(let alindi=true;alindi;){alindi=false;for(const x of alim)if(x.n>0&&akce>=B[x.t].ucret){akce-=B[x.t].ucret;x.n--;x.g[x.t]++;alindi=true}}
    }
    S.hazine[d]=Math.round(akce);
  }
}
function ayGecir(){
  S.ay++;S.akce+=gelir()-gider();yonetimAyi();
  for(const s of S.sehir)if(s.hasar)s.hasar=Math.max(0,Math.round((s.hasar-.12)*100)/100);
  if(S.akce<0){for(const k in B)if(k!=='top')S.ordu[k]=Math.floor(S.ordu[k]*.9);S.akce=0;gunluk('Hazine boş! Ulufe alamayan askerlerin bir kısmı dağıldı.')}
  const k=S.yapi.kisla,artis={azap:8+k*6,yaya:4+k*4,okcu:4+k*4,akinci:2+k*2,sipahi:1+k,yeniceri:k,top:.25};
  for(const t in artis)S.havuz[t]=Math.min(artis[t]*5,S.havuz[t]+artis[t]);
  devletEkonomisi();
  if(S.ay%6===0){S.pasalar=S.pasalar.filter(p=>p.isde);while(S.pasalar.filter(p=>!p.isde).length<4)S.pasalar.push(pasaUret())}
  /* yapay zekâ devletleri */
  if(Math.random()<.1&&S.ay>6){const a=Math.random()*C.length|0,s=S.sehir[a];if(s.o!=='ben'){const h=C.map((c,i)=>i).filter(i=>S.sehir[i].o!==s.o&&S.sehir[i].o!=='ben'&&i!==4&&mesafe(a,i)<2.2)[0];
    if(h!==undefined&&!S.iliski[s.o].vasal&&!S.iliski[S.sehir[h].o].vasal){const hs=S.sehir[h],sefer=seferHazirla(s.o,h,1e9,guc(hs.g));
      if(sefer){const sa=guc(sefer.ordu)*(.85+Math.random()*.3),sd=guc(hs.g)*(.85+Math.random()*.3)*1.3;
        if(sa>sd){gunluk(devAd(s.o)+', '+C[h][0]+' şehrini '+devAd(hs.o)+' elinden aldı.');hs.o=s.o;hs.g=azalt(sefer.ordu,Math.min(.8,sd/sa*.6));hs.vali=null}
        else{hs.g=azalt(hs.g,Math.min(.8,sa/sd*.6));seferDon(sefer,azalt(sefer.ordu,.75));gunluk(devAd(s.o)+', '+C[h][0]+' önlerinden püskürtüldü.')}}}}}
  for(const d in D){const il=S.iliski[d];if(il.vasal||il.ittifak)continue;
    if(!il.savas&&S.ay>12&&il.p<-25&&Math.random()<.03&&yakinlik(d)<6){il.savas=true;gunluk(D[d][0]+' sana savaş ilan etti!')}
    if(il.savas&&S.ay>2&&!S.kuyruk.length&&Math.random()<.14){const kaynak=C.map((c,i)=>i).filter(i=>S.sehir[i].o===d);
      const hedefler=benimSehir().map(h=>[h,Math.min(99,...kaynak.map(a=>mesafe(a,h)))]).filter(x=>x[1]<4.5).sort((a,b)=>a[1]-b[1]);
      for(const[h]of hedefler){const savunma=guc(S.sehir[h].g)+(S.konum===h?guc(S.ordu):0),sefer=seferHazirla(d,h,45+S.ay*3,savunma*.6);
        if(sefer){S.kuyruk.push({h,d,ordu:sefer.ordu,kaynak:sefer.kaynak});gunluk(D[d][0]+' ordusu yürüyüşte: '+sefer.kaynak.map(([i])=>C[i][0]).join(', ')+' garnizonu seyreldi.');break}}}
  }
  if(!S.kuyruk.length&&Math.random()<.12)olay();
}
const OLAY=[
 ['Sadrazamlıktan arz','Ahi ocakları çarşıya vergi indirimi istiyor.',[['Kabul et (-200 akçe, asker artar)',()=>{S.akce=Math.max(0,S.akce-200);S.havuz.azap+=20;S.havuz.yaya+=12}],['Reddet (+150 akçe)',()=>S.akce+=150]]],
 ['Sınır boyundan haber','Akıncı beyleri sefer izni istiyor.',[['İzin ver (ganimet, komşular kızar)',()=>{S.akce+=350;for(const d in S.iliski)S.iliski[d].p-=4}],['Sabırlı olun (akıncı gücenir)',()=>S.ordu.akinci=Math.floor(S.ordu.akinci*.9)]]],
 ['Saraya gelen usta','Bir Macar döküm ustası kapında iş arıyor.',[['Hizmete al (-500 akçe, +1 top)',()=>{if(S.akce>=500){S.akce-=500;S.ordu.top++}else toast('Hazine yetmedi.')}],['Geri çevir',()=>{}]]],
 ['Bereketli hasat','Bu yıl ambarlar doldu taştı.',[['Şükredelim (+300 akçe)',()=>S.akce+=300]]]
];
function olay(){const o=OLAY[Math.random()*OLAY.length|0];modal(o[0],'<p>'+o[1]+'</p>',o[2].map(([t,f])=>[t,()=>{f();ciz()}]))}
function sonrakiIs(){
  if(!S)return;
  if(!benimSehir().length){modal('Devlet yıkıldı','<p>Elinde şehir kalmadı. '+kacis(S.devlet)+' tarihe karıştı.</p>',[['Yeni devlet kur',()=>{try{localStorage.removeItem('sancak-kayit')}catch(e){}anaMenu()}]]);return}
  if(!S.zafer&&S.sehir[4].o==='ben'&&toplamHakim()>=12){S.zafer=true;kaydet();modal('Cihan padişahı','<p>İstanbul elinde ve on iki şehir sancağına bağlı. '+kacis(S.ad)+' Han’ın devleti bir cihan devleti oldu. İstersen fethe devam et.</p>',[['Devam et',()=>{}]]);return}
  if(S.kuyruk.length){const q=S.kuyruk[0],s=S.sehir[q.h];if(s.o!=='ben'){S.kuyruk.shift();seferDon(q,q.ordu);return}
    const burada=S.konum===q.h,sav=topla(s.g,burada?S.ordu:bos());
    modal(C[q.h][0]+' kuşatma altında','<p>'+D[q.d][0]+' '+sayi(q.ordu)+' askerle saldırıyor. Savunmada '+sayi(sav)+' asker var'+(burada?' ve ordunun başındasın.':'.')+'</p>',[
      ['3B komuta et',()=>{S.kuyruk.shift();savas({benim:sav,dusman:q.ordu,d:q.d,kusatma:true,savunan:0,tohum:q.h,sehir:q.h},r=>savunmaSonu(q,burada,sav,r))}],
      ['Otomatik çöz',()=>{S.kuyruk.shift();const r=oto(sav,q.ordu,1.4+S.yapi.sur*.2,false);savunmaSonu(q,burada,sav,r);ciz();sonrakiIs()}]])}
}
const topla=(a,b)=>{const r=bos();for(const k in r)r[k]=(a[k]||0)+(b[k]||0);return r};
function savunmaSonu(q,burada,once,r){
  const s=S.sehir[q.h];
  s.hasar=r.surHasar!==undefined?r.surHasar:Math.min(1,(s.hasar||0)+.25);
  if(r.kazandi){const k=Object.assign(bos(),r.kalan);seferDon(q,r.dusmanKalan);
    if(burada){const oran={};for(const t in k){const o=once[t]?k[t]/once[t]:0;oran[t]=o;s.g[t]=Math.round(s.g[t]*o);S.ordu[t]=Math.round(S.ordu[t]*o)}}else s.g=k;
    S.akce+=200;gunluk(C[q.h][0]+' savunuldu, düşman püskürtüldü.')}
  else{s.o=q.d;s.g=Object.assign(bos(),r.dusmanKalan);s.vali=null;if(burada){S.ordu=Object.assign(bos(),{azap:8,okcu:5});const y=benimSehir()[0];if(y!==undefined){S.konum=y;Dunya.orduKoy(y)}}
    gunluk(C[q.h][0]+' düştü!')}
  kaydet();
}
function oto(ben,dusman,carpan,saldiran){
  const sb=guc(ben)*(1+(serdar()?serdar().savas*.06:0))*moralEtki()*(.85+Math.random()*.3)*(saldiran?1:carpan),sd=guc(dusman)*(.85+Math.random()*.3)*(saldiran?carpan:1);
  const kazandi=sb>sd,kay=kazandi?Math.min(.8,(sd/sb)*.6):.75;
  const az=(a,o)=>{const r=bos();for(const k in r)r[k]=Math.round((a[k]||0)*(1-o));return r};
  return{kazandi,kalan:az(ben,kazandi?kay:.7),dusmanKalan:az(dusman,kazandi?.85:Math.min(.8,(sb/sd)*.6))};
}
/* ---------- savaşa giriş ---------- */
function savas(c,bitince){
  mod='savas';document.body.classList.add('savasta');$('#yukle').hidden=false;
  setTimeout(()=>{Savas.baslat({benim:c.benim,dusman:c.dusman,benimRenk:S.renk,dusmanRenk:c.d?D[c.d][1]:'#3a3a3a',kusatma:c.kusatma,dusmanD:c.d,savunan:c.savunan,sur:c.savunan===0?S.yapi.sur+(c.sehir===undefined?0:surSeviye(c.sehir)):(c.sur||0),kale:c.sehir===undefined?null:G.Kale.stil(c.sehir),surHasar:c.sehir===undefined?0:S.sehir[c.sehir].hasar||0,serdar:serdar()?serdar().savas:0,moral:moralEtki(),tohum:c.tohum||1,
    bitince:r=>{const say=o=>sayi(o);setTimeout(()=>modal(r.kazandi?'Zafer!':'Bozgun','<p>Senden kalan: <b>'+say(r.kalan)+'</b> / '+say(c.benim)+'<br>Düşmandan kalan: <b>'+say(r.dusmanKalan)+'</b> / '+say(c.dusman)+(r.yarali?'<br>Savaşta yaralandın, hekimler seni kurtardı.':'')+'</p>',[['Haritaya dön',()=>{Savas.kapat();mod='harita';document.body.classList.remove('savasta');bitince(r);boyut();ciz();sonrakiIs()}]]),600)}});
    G.Post.uygula([Savas.sahne]);taktikPaneli(true);boyut();$('#yukle').hidden=true},60);
}
function fetih(i,r){
  const s=S.sehir[i],d=s.o;
  if(r.surHasar!==undefined)s.hasar=r.surHasar;
  if(r.kazandi){const k=Object.assign(bos(),r.kalan);s.o='ben';s.g=bos();for(const t of['azap','yaya','okcu']){const n=Math.round(k[t]*.25);s.g[t]=n;k[t]-=n}S.ordu=k;s.vali=null;
    const g=C[i][4]*350;S.akce+=g;gunluk(C[i][0]+' fethedildi! Ganimet '+g+' akçe.');
    if(!devletSehir(d).length){S.iliski[d].savas=false;gunluk(D[d][0]+' tarihe karıştı.')}
    for(const x in S.iliski)if(x!==d)S.iliski[x].p-=3}
  else{S.ordu=Object.assign(bos(),r.kalan);s.g=Object.assign(bos(),r.dusmanKalan);gunluk(C[i][0]+' kuşatması başarısız oldu.')}
  kaydet();
}
function kusat(i,otomatik){
  const s=S.sehir[i],il=S.iliski[s.o];
  if(sayi(S.ordu)-S.ordu.top<5)return toast('Kuşatma için en az 5 asker gerek.');
  if(!il.savas){il.savas=true;il.ittifak=false;il.p=Math.min(il.p,-50);gunluk(D[s.o][0]+' devletine savaş ilan ettin.')}
  const sav=Object.assign(bos(),s.g);
  if(otomatik){const h=s.hasar||0,r=oto(S.ordu,sav,(1.8+C[i][4]*.12)*(1-.3*h),true);r.surHasar=Math.min(1,h+.25);fetih(i,r);toast(r.kazandi?C[i][0]+' fethedildi!':'Kuşatma püskürtüldü.');ciz();sonrakiIs();return}
  savas({benim:Object.assign(bos(),S.ordu),dusman:sav,d:s.o,kusatma:true,savunan:1,sur:surSeviye(i),sehir:i,tohum:i},r=>fetih(i,r));
}
function eskiya(){
  if(S.av===S.ay)return toast('Bu ay çevredeki eşkıyayı zaten temizledin.');
  if(sayi(S.ordu)<5)return toast('Yanında yeterli asker yok.');
  S.av=S.ay;const n=Math.round(Math.max(18,sayi(S.ordu)*(.45+Math.random()*.25)));
  const d=Object.assign(bos(),{azap:Math.round(n*.55),okcu:Math.round(n*.25),akinci:Math.round(n*.2)});
  savas({benim:Object.assign(bos(),S.ordu),dusman:d,d:null,kusatma:false,tohum:S.ay%17+3},r=>{S.ordu=Object.assign(bos(),r.kalan);if(r.kazandi){const g=150+n*6;S.akce+=g;gunluk('Eşkıya dağıtıldı, '+g+' akçe ganimet.')}else gunluk('Eşkıya baskınında bozguna uğradın.');kaydet()});
}
function yuru(i){
  const ay=yolAy(S.konum,i);
  $('#panel').classList.add('kapali');boyut();
  Dunya.yuru(i,()=>{S.konum=i;for(let k=0;k<ay;k++)ayGecir();kaydet();$('#panel').classList.remove('kapali');toast(C[i][0]+' önlerindesin ('+ay+' ay).');ciz();sonrakiIs()});
}

/* ---------- arayüz ---------- */
function modal(baslik,icerik,dugmeler){
  const m=$('#modal');$('#mBaslik').textContent=baslik;$('#mIcerik').innerHTML=icerik;const d=$('#mDugme');d.innerHTML='';
  for(const[t,f]of dugmeler){const b=document.createElement('button');b.textContent=t;b.onclick=()=>{m.hidden=true;f()};d.appendChild(b)}
  m.hidden=false;
}
const dz=(ad,arg,t,pasif)=>'<button data-is="'+ad+'" data-a="'+arg+'"'+(pasif?' disabled':'')+'>'+t+'</button>';
const asker=a=>Object.keys(B).filter(k=>a[k]>0).map(k=>a[k]+' '+B[k].ad).join(', ')||'yok';
function panelHarita(){
  const i=sec??S.konum,s=S.sehir[i],c=C[i],il=S.iliski[s.o];
  let h='<h2><i style="background:'+renk(s.o)+'"></i>'+c[0]+'</h2><p>'+kacis(devAd(s.o))+(il?(il.vasal?' · vasalın':il.ittifak?' · müttefik':il.savas?' · savaşta':''):'')+'<br>Garnizon '+sayi(s.g)+' asker · büyüklük '+'●'.repeat(c[4])+'<br>Sur seviyesi '+surSeviye(i)+(s.hasar?' · hasar %'+Math.round(s.hasar*100):'')+'</p><div class="sira">';
  if(i!==S.konum)h+=dz('yuru',i,'Orduyla yürü ('+yolAy(S.konum,i)+' ay)');
  else if(s.o==='ben'){h+=dz('birak',i,'Garnizona asker bırak')+dz('al',i,'Garnizondan asker al')+dz('sekme','ordu','Asker topla')+dz('eskiya',i,'Eşkıya avla (3B)')}
  else{const dost=il.vasal||il.ittifak;h+=dz('kusat',i,'Kuşat (3B savaş)',dost)+dz('oto',i,'Otomatik kuşat',dost)+dz('eskiya',i,'Eşkıya avla (3B)')}
  h+='</div>';
  if(s.o==='ben'){const v=pasa(s.vali),bosta=S.pasalar.filter(p=>p.isde&&p.id!==S.vezir&&p.id!==S.serdar&&!S.sehir.some(x=>x.vali===p.id));
    h+='<p>Vali: '+(v?v.ad+' (idare '+v.idare+') '+dz('valial',i,'Görevden al'):'yok'+(bosta.length?'':' · Divandan paşa al'))+'</p>';
    if(!v&&bosta.length)h+='<div class="sira">'+bosta.map(p=>dz('vali',i+':'+p.id,p.ad+' (idare '+p.idare+')')).join('')+'</div>'}
  h+=G.Kale.bilgi(i,1300+(S.ay/12|0),kacis);
  h+='<h3>Vakayiname</h3><ul>'+S.gunluk.slice(0,6).map(g=>'<li>'+kacis(g)+'</li>').join('')+'</ul>';
  return h;
}
function panelOrdu(){
  const yerde=S.sehir[S.konum].o==='ben';
  let h='<h2>Ordu-yu Hümayun</h2><p>'+sayi(S.ordu)+' asker · aylık gelir '+gelir()+', gider '+gider()+' akçe'+(yerde?'':'<br>Asker yazmak için kendi şehrine dön.')+'</p><div class="birlikler">';
  for(const k in B){const b=B[k],kilit=(k==='yeniceri'&&S.yapi.saray<2)||(k==='top'&&!S.yapi.tophane),h2=Math.floor(S.havuz[k]),n=k==='top'?1:10,al=Math.min(n,h2);
    h+='<div class="satir"><div><b>'+b.ad+'</b> × '+S.ordu[k]+'<small><span class="aciklama">'+b.not+' · </span>hazır '+(kilit?0:h2)+'</small></div>'+dz('yaz',k,'+'+(al||n)+' · '+b.ucret*(al||n),!yerde||kilit||!al||S.akce<b.ucret*al)+'</div>'}
  return h+'</div>';
}
function panelDivan(){
  let h='<h2>Divan-ı Hümayun</h2><p>Sadrazam: <b>'+(vezir()?vezir().ad:'atanmadı')+'</b> (gelir ve diplomasi)<br>Serdar: <b>'+(serdar()?serdar().ad:'atanmadı')+'</b> (savaşta vuruş gücü)</p>';
  for(const p of S.pasalar){const gorev=p.id===S.vezir?'Sadrazam':p.id===S.serdar?'Serdar':S.sehir.some(x=>x.vali===p.id)?'Vali':'';
    h+='<div class="satir"><div><b>'+p.ad+'</b>'+(gorev?' · '+gorev:'')+'<small>savaş '+p.savas+' · idare '+p.idare+' · diplomasi '+p.dip+' · ulufe '+p.maas+'</small></div><div class="sira">'+
      (p.isde?dz('vezir',p.id,'Sadrazam yap',p.id===S.vezir)+dz('serdar',p.id,'Serdar yap',p.id===S.serdar):dz('tut',p.id,'Hizmete al · '+p.bedel,S.akce<p.bedel))+'</div></div>'}
  h+='<h3>İmar</h3>';
  for(const k in YAPI){const[ad,en,bedel,not]=YAPI[k],l=S.yapi[k],f=bedel*(l+1);h+='<div class="satir"><div><b>'+ad+'</b> '+l+'/'+en+'<small>'+not+'</small></div>'+dz('yap',k,l>=en?'Tamam':'Yap · '+f,l>=en||S.akce<f)+'</div>'}
  return h;
}
function panelDip(){
  let h='<h2>Devletler ve milletler</h2><p>Kudretin: '+Math.round(benimGuc())+'. Gücün karşı tarafın iki katını geçince vasallık isteyebilirsin.</p>';
  h+='<h3>Devlet yönetimi</h3><p>Halkın huzuru <b>'+Math.round(S.huzur)+'</b>/100 · askerin şevki <b>'+Math.round(S.moral)+'</b>/100 · aylık gelir '+gelir()+' akçe'+(S.huzur<30?'<br>Halk huzursuz: gelir düştü'+(S.huzur<20?', isyan çıkabilir.':'.'):'')+'</p>';
  h+='<div class="satir"><div><b>Vergi: '+VERGI[S.vergi][0]+'</b><small>Ağır vergi geliri artırır, huzuru düşürür. Hafif vergi tersini yapar.</small></div><div class="sira">'+[-1,0,1].map(v=>dz('vergi',v,VERGI[v][0],S.vergi===v)).join('')+'</div></div>';
  h+='<div class="satir"><div><b>Orduya bahşiş</b><small>Şevk +25, savaşta vuruş gücü artar. Üç ayda bir.</small></div>'+dz('bahsis','ordu','Dağıt · '+bahsisBedel(),S.akce<bahsisBedel()||S.ay-S.bahsisAy<3)+'</div>';
  h+='<div class="satir"><div><b>İmarette aş dağıt</b><small>Halkın huzuru +15.</small></div>'+dz('as','halk','Dağıt · 300',S.akce<300||S.huzur>=100)+'</div><h3>Elçilik</h3>';
  const yk={};for(const d in D)yk[d]=yakinlik(d);
  for(const d of Object.keys(D).sort((a,b)=>yk[a]-yk[b])){const il=S.iliski[d],n=devletSehir(d).length;if(!n)continue;
    h+='<div class="satir"><div><b><i style="background:'+D[d][1]+'"></i>'+D[d][0]+'</b><small>'+n+' şehir · kudret '+Math.round(devletGuc(d))+' · ilişki '+Math.round(il.p)+' · '+(il.vasal?'vasal':il.ittifak?'müttefik':il.savas?'savaşta':'barışta')+'</small></div><div class="sira">'+
      (il.vasal?'':il.savas?dz('baris',d,'Barış · 400',S.akce<400):dz('elci',d,'Hediye · 200',S.akce<200)+(il.ittifak?'':dz('ittifak',d,'İttifak',il.p<30))+dz('ilan',d,'Savaş aç'))+
      (il.vasal?'':dz('vasal',d,'Vasallık iste',benimGuc()<devletGuc(d)*2))+'</div></div>'}
  return h;
}
function heyetKur(){
  const L=[{renk:'#e9dfc4'}];
  const v=vezir(),s=serdar();L.push({baslik:'kavuk',renk:v?'#1f6a50':'#777777'},{baslik:'sarik',renk:s?'#8a2a22':'#777777'});
  S.pasalar.filter(p=>p.isde&&p!==v&&p!==s).slice(0,4).forEach((p,i)=>L.push({baslik:'kavuk',renk:['#2a4a8a','#8a6a20','#5a2a6a','#356a7a'][i]}));
  for(let i=0;i<2+S.yapi.saray*2;i++)L.push({baslik:S.yapi.saray>=2?'bork':'migfer',renk:S.renk,muhafiz:true});
  Dunya.heyet(L);
}
function ciz(){
  if(!S||mod==='menu')return;
  $('#unvan').textContent=S.ad+' '+unvan();$('#devletAd').textContent=S.devlet+' · '+tarih();
  $('#akce').textContent=Math.round(S.akce)+' akçe';$('#ordusay').textContent=sayi(S.ordu)+' asker · '+toplamHakim()+' şehir';
  $('#panel').dataset.s=sekme;$('#panel').innerHTML={harita:panelHarita,ordu:panelOrdu,divan:panelDivan,dip:panelDip}[sekme]();
  document.querySelectorAll('[data-sekme]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.sekme===sekme));
  Dunya.yilAyarla(1300+(S.ay/12|0));Dunya.renkle(S.sehir.map(s=>s.o),renk,S.renk);Dunya.sec(sec??S.konum);
  if(mod!=='savas'){mod=sekme==='divan'?'saray':'harita';if(mod==='saray')heyetKur();boyut()}
}
const IS={
  yuru:a=>yuru(+a),kusat:a=>kusat(+a),oto:a=>kusat(+a,true),eskiya:()=>eskiya(),sekme:a=>sekme=a,
  birak:a=>{const g=S.sehir[a].g;for(const k in B)if(k!=='top'){const n=Math.ceil(S.ordu[k]*.25);S.ordu[k]-=n;g[k]+=n}toast('Ordunun dörtte biri garnizona katıldı.')},
  al:a=>{const g=S.sehir[a].g;for(const k in B){const n=Math.ceil(g[k]*.5);g[k]-=n;S.ordu[k]+=n}toast('Garnizonun yarısı orduya katıldı.')},
  yaz:k=>{const n=Math.min(k==='top'?1:10,Math.floor(S.havuz[k])),f=n*B[k].ucret;if(n>0&&S.akce>=f){S.akce-=f;S.havuz[k]-=n;S.ordu[k]+=n}},
  tut:a=>{const p=pasa(+a);if(S.akce>=p.bedel){S.akce-=p.bedel;p.isde=true;gunluk(p.ad+' divana katıldı.')}},
  vezir:a=>{gorevden(+a);S.vezir=+a},serdar:a=>{gorevden(+a);S.serdar=+a},
  vali:a=>{const[i,p]=a.split(':').map(Number);S.sehir[i].vali=p},valial:a=>S.sehir[a].vali=null,
  yap:k=>{const f=YAPI[k][2]*(S.yapi[k]+1);if(S.akce>=f){S.akce-=f;S.yapi[k]++;gunluk(YAPI[k][0]+' inşa edildi.')}},
  vergi:v=>{S.vergi=+v;gunluk('Vergi düzeyi: '+VERGI[v][0]+'.')},
  bahsis:()=>{const f=bahsisBedel();if(S.akce<f||S.ay-S.bahsisAy<3)return;S.akce-=f;S.moral=Math.min(100,S.moral+25);S.bahsisAy=S.ay;gunluk('Orduya '+f+' akçe bahşiş dağıtıldı.')},
  as:()=>{if(S.akce<300)return;S.akce-=300;S.huzur=Math.min(100,S.huzur+15);gunluk('İmarette halka aş dağıtıldı.')},
  elci:d=>{S.akce-=200;const a=12+(vezir()?vezir().dip*3:0);S.iliski[d].p=Math.min(100,S.iliski[d].p+a);toast('Elçin hediyelerle döndü. İlişki +'+a)},
  ittifak:d=>{S.iliski[d].ittifak=true;gunluk(D[d][0]+' ile ittifak kuruldu.')},
  ilan:d=>{const il=S.iliski[d];il.savas=true;il.ittifak=false;il.p=Math.min(il.p,-50);gunluk(D[d][0]+' devletine savaş ilan ettin.')},
  baris:d=>{S.akce-=400;const il=S.iliski[d];il.savas=false;il.p=-10;seferIptal(d);gunluk(D[d][0]+' ile barış yapıldı.')},
  vasal:d=>{const il=S.iliski[d],o=benimGuc()/Math.max(1,devletGuc(d)),sans=G.kis((o-1.5)*.22+il.p/220+(vezir()?vezir().dip*.05:0),.05,.95);
    if(Math.random()<sans){il.vasal=true;il.savas=false;il.ittifak=false;seferIptal(d);gunluk(D[d][0]+' hâkimiyetini tanıdı, her ay haraç ödeyecek.');toast(D[d][0]+' artık vasalın!')}
    else{il.p-=15;toast('Elçin geri çevrildi.')}}
};
function gorevden(id){if(S.vezir===id)S.vezir=null;if(S.serdar===id)S.serdar=null;S.sehir.forEach(s=>{if(s.vali===id)s.vali=null})}
$('#panel').onclick=e=>{const b=e.target.closest('button');if(!b||Dunya.yuruyor)return;Savas.sesAc();IS[b.dataset.is](b.dataset.a);if(mod!=='savas'){kaydet();ciz()}};
$('#nav').onclick=e=>{const b=e.target.closest('button');if(!b||Dunya.yuruyor)return;
  if(b.id==='menuBtn')anaMenu();
  else if(b.id==='grafikBtn')return;
  else{const p=$('#panel');if(sekme===b.dataset.sekme)p.classList.toggle('kapali');else p.classList.remove('kapali');sekme=b.dataset.sekme;ciz()}};

function anaMenu(){
  const k=oku();mod='menu';document.body.classList.add('menude');
  $('#giris').hidden=false;$('#devam').hidden=!k;$('#kayitUyari').hidden=!!k||!hamKayit();
}
function gir(){$('#giris').hidden=true;document.body.classList.remove('menude');mod='harita';sekme='harita';sec=null;Dunya.orduKoy(S.konum);Dunya.odak(S.konum);ciz();sonrakiIs()}
$('#devam').onclick=()=>{yatayKilit();S=oku();gir()};
$('#yeniForm').onsubmit=e=>{e.preventDefault()};
$('#kurBtn').onclick=()=>{yatayKilit();const ham=hamKayit();if(ham&&!oku())yedekle(ham,'okunamayan');yeniOyun($('#fAd').value.trim()||'Osman',$('#fDevlet').value.trim()||'Osmanlı Beyliği',document.querySelector('[name=renk]:checked').value);kaydet();gir();
  modal('Beyliğin kuruldu','<p><b>Harita:</b> bir şehre dokun, ordunla yürü, kuşat.<br><b>Divan:</b> paşa tut, sadrazam ata, saray ve tophane yap.<br><b>Zaman:</b> haritada kendiliğinden akar; Ordu, Saray, Diplomasi ve pencereler açıkken durur.<br><b>Savaş:</b> sol çubukla atını sür, kılıçla vur, askerine emir ver.</p><p>Güçlenmek için önce eşkıya avla, asker topla, sonra İznik’e yürü.</p>',[['Başla',()=>{}]])};

/* ---------- zaman: haritada kendiliğinden akar; pencere, menü, divan, yürüyüş ve savaşta durur ---------- */
const AY_SURE=30000;let gecen=0,sonAn=performance.now();
const zamanDurdu=()=>!S||mod!=='harita'||Dunya.yuruyor||document.hidden||!$('#modal').hidden||!$('#giris').hidden||dikMi.matches||(sekme!=='harita'&&!$('#panel').classList.contains('kapali'));
function ayIlerle(){gecen=0;ayGecir();kaydet();ciz();toast(tarih()+' · hazine '+Math.round(S.akce));sonrakiIs()}
const Zaman=window.Zaman={ilerle:ayIlerle,SURE:AY_SURE,dur:!!window.ZAMAN_DUR};
setInterval(()=>{const an=performance.now(),dt=Math.min(500,an-sonAn);sonAn=an;const durdu=zamanDurdu();
  $('#ayCubuk').classList.toggle('durdu',durdu);if(durdu||Zaman.dur)return;
  gecen+=dt;$('#ayCubuk b').style.width=Math.min(100,gecen/Zaman.SURE*100)+'%';if(gecen>=Zaman.SURE)ayIlerle()},250);

/* ---------- grafik ayarları ---------- */
const GRAFIK={golge:'Güneş gölgeleri',ao:'Ambient occlusion',gi:'Global illumination (ekran uzayı)',sis:'Volumetrik sis',normal:'Normal mapping',puruz:'Roughness haritaları',kan:'Kan ve zemin izleri',oto:'Kasarsa otomatik hafiflet'};
const sahneler=()=>[Dunya.sahne,Dunya.saray,Savas.sahne];
function grafikUygula(){G.Post.uygula(sahneler());boyut()}
function grafikIcerik(){
  const a=G.Post.ayar,S_=G.Post.SEVIYE;
  return '<p>Oyun kasıyorsa <b>Düşük</b> seç. Yine kasıyorsa alttaki efektleri kapat.</p>'+Object.keys(S_).map(k=>'<label class="satir"><span>'+S_[k].ad+'</span><input type="radio" name="sv" data-sv="'+k+'"'+(a.seviye===k?' checked':'')+'></label>').join('')+
    '<h3>Gün vakti (sonraki savaşta)</h3>'+[['sabah','Sabah'],['ogle','Öğle'],['aksam','Akşam']].map(([k,ad])=>'<label class="satir"><span>'+ad+'</span><input type="radio" name="vk" data-vk="'+k+'"'+(a.vakit===k?' checked':'')+'></label>').join('')+
    '<h3>Efektler</h3>'+Object.keys(GRAFIK).map(k=>'<label class="satir"><span>'+GRAFIK[k]+'</span><input type="checkbox" data-g="'+k+'"'+(a[k]?' checked':'')+'></label>').join('');
}
function grafik(){modal('Grafik ayarları',grafikIcerik(),[['Tamam',()=>{}]])}
$('#mIcerik').onchange=e=>{const d=e.target.dataset;
  if(d.sv){G.Post.sec(d.sv);G.Post.ayar.oto=false;$('#mIcerik').innerHTML=grafikIcerik()}
  else if(d.vk)G.Post.ayar.vakit=d.vk;
  else if(d.g)G.Post.ayar[d.g]=e.target.checked;else return;
  G.Post.kaydet();grafikUygula()};
$('#grafikBtn').onclick=grafik;$('#grafikBtn2').onclick=grafik;
/* ---------- girdi ---------- */
const tuval=$('#tuval');const parmak=new Map();let suruk=0,aralik=0;
tuval.onpointerdown=e=>{tuval.setPointerCapture(e.pointerId);parmak.set(e.pointerId,{x:e.clientX,y:e.clientY});if(parmak.size===1)suruk=0;else{suruk=99;aralik=0}};
tuval.onpointermove=e=>{const p=parmak.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;suruk+=Math.abs(dx)+Math.abs(dy);
  if(mod==='savas')Savas.dondur(dx,dy);
  else if(mod==='harita'){if(parmak.size===2){const[a,b]=[...parmak.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(aralik)Dunya.yakinlas(aralik/d);aralik=d}else Dunya.kaydir(dx,dy)}};
const birak=e=>{if(!parmak.delete(e.pointerId))return;
  if(e.type==='pointerup'&&suruk<9&&mod==='harita'&&!Dunya.yuruyor){const r=tuval.getBoundingClientRect();let en=null,d=34;
    C.forEach((c,i)=>{const p=Dunya.ekran(i,r.width,r.height),q=Math.hypot(p.x-(e.clientX-r.left),p.y-20-(e.clientY-r.top));if(q<d){d=q;en=i}});
    if(en!==null)sehirSec(en)}
  if(e.type==='pointerup'&&suruk<9&&mod==='savas'&&e.pointerType==='mouse')Savas.saldir()};
tuval.onpointerup=tuval.onpointercancel=birak;
function sehirSec(i){if(Dunya.uzaklik>600){Dunya.odak(i);$('#dunyaBtn').textContent='Dünya'}sec=i;sekme='harita';$('#panel').classList.remove('kapali');ciz()}
tuval.addEventListener('wheel',e=>{e.preventDefault();if(mod==='harita')Dunya.yakinlas(e.deltaY>0?1.12:.89)},{passive:false});
addEventListener('keydown',e=>{if(mod!=='savas'||e.target.tagName==='INPUT')return;const k=e.key.length===1?e.key.toLowerCase():e.key;
  if(k===' '){e.preventDefault();Savas.saldir()}else if(k==='1')emir('hucum');else if(k==='2')emir('bekle');else if(k==='3')emir('takip');else{Savas.tus[k]=true;if(k.startsWith('Arrow'))e.preventDefault()}});
addEventListener('keyup',e=>{delete Savas.tus[e.key.length===1?e.key.toLowerCase():e.key]});
function emir(x){Savas.emirVer(x);taktikPaneli(false);document.querySelectorAll('[data-emir]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.emir===x))}
document.querySelectorAll('[data-emir]').forEach(b=>b.onclick=()=>emir(b.dataset.emir));
$('#dunyaBtn').onclick=()=>{if(Dunya.yuruyor)return;$('#dunyaBtn').textContent=Dunya.dunyaGorunum()?'Orduma dön':'Dünya';$('#panel').classList.toggle('kapali',$('#dunyaBtn').textContent!=='Dünya');ciz()};
$('#vurBtn').onpointerdown=e=>{e.preventDefault();Savas.saldir()};
function taktikPaneli(ac){
  const p=$('#taktik');p.hidden=!ac;$('#savasHud').classList.toggle('hazirlik',Savas.hazirlik);
  $('#taktikBtn').textContent=Savas.hazirlik?'Taktik':'Taktik: '+Savas.taktikAd;
  if(!ac)return;
  $('#taktikListe').innerHTML=Savas.liste().map(t=>'<button data-t="'+t.k+'" aria-pressed="'+t.secili+'"'+(t.pasif?' disabled':'')+'><b>'+t.ad+'</b><small>'+t.not+'</small></button>').join('');
  $('#baslaBtn').textContent=Savas.hazirlik?'Savaşı başlat':'Kapat';
}
$('#taktikListe').onclick=e=>{const b=e.target.closest('button');if(!b)return;Savas.sesAc();Savas.taktikSec(b.dataset.t);taktikPaneli(Savas.hazirlik)};
$('#baslaBtn').onclick=()=>{Savas.basla();taktikPaneli(false)};
$('#taktikBtn').onclick=()=>taktikPaneli($('#taktik').hidden||Savas.hazirlik);
$('#kusBtn').onclick=()=>Savas.kusbakisi();
$('#cekilBtn').onclick=()=>Savas.bitir(false);
const joy=$('#joy'),top_=joy.firstElementChild;let jid=null;
const jh=e=>{const r=joy.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/(r.width*.36),y=(e.clientY-r.top-r.height/2)/(r.height*.36),l=Math.hypot(x,y);if(l>1){x/=l;y/=l}Savas.joy.x=x;Savas.joy.y=y;top_.style.transform='translate('+x*34+'px,'+y*34+'px)'};
joy.onpointerdown=e=>{jid=e.pointerId;joy.setPointerCapture(jid);Savas.sesAc();jh(e)};
joy.onpointermove=e=>{if(e.pointerId===jid)jh(e)};
joy.onpointerup=joy.onpointercancel=()=>{jid=null;Savas.joy.x=Savas.joy.y=0;top_.style.transform=''};

/* ---------- çizim döngüsü ---------- */
/* yatay telefon: panel sağda, sahne panelin açık bıraktığı yere ortalanır */
const alcak=matchMedia('(orientation:landscape) and (max-height:540px)');
function boyut(){
  const w=tuval.clientWidth,h=tuval.clientHeight;if(!w||!h)return;G.renderer.setSize(w,h,false);
  for(const k of[Dunya.kam,Dunya.sKam,Savas.kam])if(k){k.aspect=w/h;k.updateProjectionMatrix()}
  const p=$('#panel'),acik=!p.classList.contains('kapali')&&p.offsetWidth>0,yan=acik&&alcak.matches&&mod!=='savas'?p.offsetWidth/2:0;
  for(const k of[Dunya.kam,Dunya.sKam])if(k){
    if(yan)k.setViewOffset(w,h,yan,0,w,h);
    else if(k===Dunya.sKam&&mod==='saray'&&w<760&&h>w&&acik)k.setViewOffset(w,h,0,h*.19,w,h); /* dikey: saray panelin üstünde kalsın */
    else k.clearViewOffset()}
}
/* ---------- yalnız yatay: dikey dokunmatik ekranda oyun durur, yön kilidi denenir ---------- */
const dikMi=matchMedia('(orientation:portrait) and (pointer:coarse)');
async function yatayKilit(){
  if(!matchMedia('(pointer:coarse)').matches)return true;
  try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen({navigationUI:'hide'})}catch(e){}
  try{await screen.orientation.lock('landscape');return true}catch(e){return false}
}
$('#kilitBtn').onclick=async()=>{$('#kilitNot').hidden=await yatayKilit()};
dikMi.addEventListener('change',()=>{if(!dikMi.matches)return boyut();
  parmak.clear();jid=null;Savas.joy.x=Savas.joy.y=0;top_.style.transform='';for(const k in Savas.tus)delete Savas.tus[k]});
addEventListener('resize',boyut);
const etiketler=C.map((c,i)=>{const b=document.createElement('button');b.textContent=c[0];b.onclick=()=>{if(!Dunya.yuruyor)sehirSec(i)};$('#etiketler').appendChild(b);return b});
let once=performance.now();
function dongu(an){
  requestAnimationFrame(dongu);if(dikMi.matches){once=an;return}if(an-once<15)return;const ham=(an-once)/1000,dt=Math.min(.05,ham);once=an;
  if(!document.hidden&&G.Post.izle(ham)){grafikUygula();toast('Akıcılık için grafik ayarı düşürüldü.')}
  if(mod==='savas'){if(Savas.acik){Savas.guncelle(dt);G.Post.ciz(Savas.sahne,Savas.kam,dt)}}
  else if(mod==='saray'){Dunya.sarayGuncelle(dt);G.Post.ciz(Dunya.saray,Dunya.sKam,dt)}
  else{Dunya.haritaGuncelle(dt);G.Post.ciz(Dunya.sahne,Dunya.kam,dt);
    const w=tuval.clientWidth,h=tuval.clientHeight,dolu=[];
    const sirali=C.map((c,i)=>i).sort((a,b)=>(S&&(b===(sec??S.konum))-(a===(sec??S.konum)))||C[b][4]-C[a][4]);
    const uzak=Dunya.uzaklik>600,gorulen=new Set();
    for(const i of sirali){const p=Dunya.ekran(i,w,h),e=etiketler[i];let gor=p.gor&&mod==='harita',ad=C[i][0],en=58;
      if(uzak&&S){const o=S.sehir[i].o;if(gorulen.has(o))gor=false;ad=devAd(o);en=40+ad.length*3.4;if(gor&&!dolu.some(q=>Math.abs(q.x-p.x)<(en+q.en)/2&&Math.abs(q.y-p.y)<20))gorulen.add(o)}
      p.en=en;if(e.textContent!==ad)e.textContent=ad;
      if(gor&&dolu.some(q=>Math.abs(q.x-p.x)<(en+q.en)/2&&Math.abs(q.y-p.y)<(uzak?20:22)))gor=false;
      e.hidden=!gor;if(gor){dolu.push(p);e.style.transform='translate('+p.x+'px,'+p.y+'px) translate(-50%,0)';if(S)e.style.borderColor=renk(S.sehir[i].o)}}}
  $('#etiketler').hidden=mod!=='harita';$('#dunyaBtn').hidden=mod!=='harita';
}
/* ---------- başlat ---------- */
function hata(t){$('#yukle').textContent=t;$('#yukle').hidden=false}
if(!window.THREE)return hata('3D kütüphanesi yüklenemedi. Bağlantını kontrol edip sayfayı yenile.');
try{G.renderer=new THREE.WebGLRenderer({canvas:tuval,antialias:true,powerPreference:'high-performance'})}catch(e){return hata('Bu cihazda WebGL açılamadı.')}
G.renderer.shadowMap.enabled=true;G.renderer.shadowMap.type=THREE.PCFSoftShadowMap;
setTimeout(()=>{
  G.malzemeler();Dunya.haritaKur();Dunya.sarayKur();G.Post.uygula([Dunya.sahne,Dunya.saray]);boyut();Dunya.odak(0);
  $('#yukle').hidden=true;anaMenu();requestAnimationFrame(dongu);
},80);
})();

