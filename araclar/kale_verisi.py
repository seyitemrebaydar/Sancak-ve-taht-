#!/usr/bin/env python3
"""src/js/kale_veri.js üretir: CastleMap (CC0) kayıtları + elle doğrulanmış ekler. İlk aşama: Anadolu ve Balkanlar.
   python3 araclar/kale_verisi.py <castlemap-dataset/castles.csv>
"""
import csv, json, math, pathlib, re, sys

KOK = pathlib.Path(__file__).resolve().parent.parent
js = (KOK / 'src/js/dunya.js').read_text(encoding='utf-8')
blok = js[js.index('const SEHIR=['):js.index('Object.assign(DEVLET')]
SEHIR = [(a, float(b), float(c)) for a, b, c in re.findall(r"\['([^']+)',\s*(-?[\d.]+),\s*(-?[\d.]+),", blok)]
PILOT = 29  # Söğüt ... Atina

# [ad, tür, not, kaynak, durum]  b: kaynağa göre 1300 dolaylarında var · u: var, ama 1300'deki hâli doğrulanamadı
EK = {
 'İznik': [['İznik surları', 'hisar', 'Antik surlar; kent 1331’e kadar Bizans’taydı', 'https://en.wikipedia.org/wiki/%C4%B0znik', 'b']],
 'Bursa': [['Bursa Hisarı', 'kale', 'Yapımı MÖ 2. yüzyıl; Bizans döneminde onarıldı', 'https://www.gotobursa.com.tr/en/mekan/bursa-fortress-175/', 'b']],
 'İzmit': [['Nikomedia tahkimatı', 'hisar', '1304’te kuşatılan tahkimli Bizans kenti', 'https://www.thebyzantinelegacy.com/nicomedia', 'b']],
 'Gelibolu': [['Gelibolu Kalesi', 'kale', '1354 depreminden önce de vardı', 'https://castles.nl/gelibolu-castle', 'b']],
 'Edirne': [['Edirne surları', 'hisar', '10. yüzyıl yazıtlı kule günümüze ulaştı', 'https://www.thebyzantinelegacy.com/edirne', 'b']],
 'Kütahya': [['Kütahya Kalesi', 'kale', 'Bizans yapısı; Germiyanoğulları kullandı', 'https://islamansiklopedisi.org.tr/kutahya', 'b']],
 'Denizli': [['Denizli Kalesi', 'kale', '13. yüzyıl başında yapıldı', 'https://denizli.ktb.gov.tr/EN-251296/historical.html', 'b']],
 'Manisa': [['Manisa Kalesi (Sandıkkale)', 'kale', 'Saruhanoğulları 1313’te onarıp kullandı', 'https://islamansiklopedisi.org.tr/manisa', 'b']],
 'Antalya': [['Antalya surları', 'hisar', 'Helenistik–Selçuklu dönemlerinden izler taşır', 'https://en.wikipedia.org/wiki/Kalei%C3%A7i', 'b']],
 'Konya': [['Konya surları', 'hisar', '1220’lerde I. Alâeddin Keykubad yaptırdı; bugün yok', 'https://en.wikipedia.org/wiki/Konya_citadel', 'b']],
 'Kastamonu': [['Kastamonu Kalesi', 'kale', 'Bizans yapısı; Candaroğulları onardı', 'https://en.wikipedia.org/wiki/Kastamonu_Castle', 'b']],
 'Sivas': [['Sivas Kalesi', 'kale', 'Eski kale; Timur döneminde yıkıldı', 'https://hurriyetdailynews.com/castle-restoration-in-turkeys-heartland-sheds-light-on-history-169494', 'b']],
 'Üsküp': [['Üsküp Kalesi', 'kale', '6. yüzyılda yapıldı, 10–11. yüzyılda büyütüldü', 'https://en.wikipedia.org/wiki/Skopje_Fortress', 'b']],
 'Sofya': [['Serdika surları', 'hisar', '6. yüzyılda güçlendirildi; 1300’deki durumu doğrulanamadı', 'https://www.thebyzantinelegacy.com/sofia', 'u']],
}
TUR = {'castle': 'kale', 'fortress': 'hisar', 'palace': 'saray', 'ruin': 'harabe'}

def km(a, b, c, d):
    return math.hypot((a - c) * 111 * math.cos(math.radians((b + d) / 2)), (b - d) * 111)

L = list(csv.DictReader(open(sys.argv[1], encoding='utf-8')))
veri = []
for ad, lon, lat in SEHIR[:PILOT]:
    yakin = [x for x in L if abs(float(x['lat']) - lat) < .3 and km(lon, lat, float(x['lon']), float(x['lat'])) <= 15]
    yakin.sort(key=lambda x: int(x['fame_rank'] or 10**6))
    # 1300 öncesi önce; sonra ileride belirecekler ve yılı bilinmeyenler
    sira = lambda g: [x for x in yakin if g(int(x['year']) if x['year'] else None)]
    sec = sira(lambda y: y is not None and y <= 1300)[:4] + sira(lambda y: y is not None and 1300 < y <= 1600)[:3] + sira(lambda y: y is None)[:1]
    kayit = [{'ad': e[0], 'tur': e[1], 'not': e[2], 'k': e[3], 'd': e[4]} for e in EK.get(ad, [])]
    for x in sec:
        kayit.append({'ad': x['name'], 'tur': TUR[x['category']], 'yil': int(x['year']) if x['year'] else None,
                      'yak': x['year_approx'] == '1', 'k': x['url'], 'd': 'c'})
    veri.append(kayit)
(KOK / 'src/js/kale_veri.js').write_text(
    '/* araclar/kale_verisi.py üretti. Veri: CastleMap (CC0) ve kayıtlardaki kaynaklar. */\nG.KALE_VERI=' +
    json.dumps(veri, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')
print(len(veri), 'şehir,', sum(map(len, veri)), 'kayıt,', sum(1 for v in veri if not v), 'kayıtsız:',
      [SEHIR[i][0] for i, v in enumerate(veri) if not v])
