"""Şehre özgü kaleler: veri etiketleri, haritada ayrıntı/uzak gösterim, panel, kalıcı sur hasarı."""
from ortak import *


def test(b):
    o = Oyun(b, 844, 390); q = o.q
    taban = o.yeni()
    v = q('()=>({n:G.KALE_VERI.length,kaynaksiz:G.KALE_VERI.flat().filter(k=>!k.k).length,'
          'erken:G.KALE_VERI.map((_,i)=>G.Kale.gorunen(i,1300)).flat().filter(k=>k.yil>1300).length,'
          'istanbul:[G.Kale.gorunen(4,1300).length,G.Kale.gorunen(4,1600).length]})')
    ok(f'29 şehir, her kaydın kaynağı var {v}', v['n'] == 29 and v['kaynaksiz'] == 0)
    ok('1300’de sonradan yapılan yapı gösterilmiyor, zamanı gelince beliriyor', v['erken'] == 0 and v['istanbul'][1] > v['istanbul'][0])
    r = q('()=>{const yer=()=>0;return G.KALE_VERI.map((_,i)=>G.Kale.harita(i,3,1300,yer).attributes.position.count)}')
    ok(f'29 tasarımın geometrisi birbirinden farklı ({len(set(r))} farklı)', len(set(r)) >= 25)
    o.tik('[data-sekme=harita]', 300)
    metin = q("document.querySelector('#panel').innerText")
    ok('panelde yapı listesi, sur seviyesi ve temsilî uyarısı', all(x in metin for x in ['Kale ve yapılar', 'Sur seviyesi', 'temsilîdir']))
    q('()=>Dunya.yakinlas(.5)')
    o.g.wait_for_function('Dunya.detayVar(0)', timeout=SURE)
    ok('yaklaşınca ayrıntılı model kuruluyor', q('Dunya.detayVar(0)'))
    q('()=>Dunya.yakinlas(20)'); o.g.wait_for_function('!Dunya.detayVar(0)', timeout=SURE)
    ok('uzaklaşınca ayrıntı kapanıyor', not q('Dunya.detayVar(0)'))
    t = kopya(taban); t['sehir'][1]['hasar'] = .5
    o.yukle(t); o.ay(); ok('sur hasarı kayıtta kalıyor ve ayla onarılıyor', abs(o.kayit()['sehir'][1]['hasar'] - .38) < .001)
    s = q("""()=>{const g={azap:20,yaya:20,okcu:10};const yap=h=>{if(Savas.acik)Savas.kapat();
      Savas.baslat({benim:{...g},dusman:{...g},benimRenk:'#c1272d',dusmanRenk:'#2a4a8a',kusatma:true,savunan:1,sur:1,kale:G.Kale.stil(1),surHasar:h,serdar:0,tohum:1,bitince(){}});
      return Savas.kuleDurumu().sur};return[yap(0),yap(.5)]}""")
    ok(f'kuşatma sahnesi şehir stiliyle açılıyor {s}', s[0] > 0)


calistir(test)
