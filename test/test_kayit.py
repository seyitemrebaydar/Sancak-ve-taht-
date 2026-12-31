"""Kayıt sürümleme: eski kayıt dönüşür, yedeklenir; okunamayan kayıt kaybolmaz."""
import json
from ortak import *

ESKI = (KOK / 'test/veri/kayit_v1.json').read_text(encoding='utf-8')


def test(b):
    o = Oyun(b); q = o.q
    al = lambda k: q('k=>localStorage.getItem(k)', k)
    ok('yeni oyun sürüm 2 ve hazine ile başlar', (s := o.yeni())['surum'] == 2 and s['hazine'] == {})
    eski = json.loads(ESKI)
    ok('örnek kayıt gerçekten eski biçim', 'surum' not in eski)
    o.yukle(ESKI)
    ok('eski kayıt açılıyor', q("document.querySelector('#giris').hidden"))
    ok('eski kayıt aynen yedeklendi', al('sancak-kayit-yedek-v1') == ESKI)
    o.ay(); s = o.kayit()
    ok('dönüşen kayıt sürüm 2, ilerleme korundu', s['surum'] == 2 and s['ad'] == eski['ad'] and s['ay'] == eski['ay'] + 1 and s['ordu'] == eski['ordu'])
    ileri = dict(s, surum=99)
    for ad, ham in [('daha yeni sürüm', json.dumps(ileri)), ('bozuk', '{bozuk')]:
        q("s=>{localStorage.setItem('sancak-kayit',s);localStorage.removeItem('sancak-kayit-yedek-okunamayan')}", ham)
        o.g.reload(); o.hazir()
        ok(f'{ad} kayıt: devam gizli, uyarı görünür, kayıt duruyor',
           q("document.querySelector('#devam').hidden && !document.querySelector('#kayitUyari').hidden") and al('sancak-kayit') == ham)
        o.yeni()
        ok(f'{ad} kayıt: yeni oyundan önce yedeklendi', al('sancak-kayit-yedek-okunamayan') == ham)
    q("()=>{window.yaz0=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw new Error('dolu')}}")
    o.ay()
    ok('kayıt yazılamayınca uyarı görünür', not q("document.querySelector('#kayitHata').hidden"))
    q("()=>{Storage.prototype.setItem=window.yaz0}"); o.ay()
    ok('yazma düzelince uyarı kalkar', q("document.querySelector('#kayitHata').hidden"))


calistir(test)
