# Testler

Kurulum (bir kez): `pip install playwright && playwright install chromium`, sonra `cd test && npm install`.

Çalıştırma: `python3 test/calistir.py`

Kod `src/` içinde değiştirilir, `python3 araclar/birlestir.py --yaz` ile `index.html` üretilir, sonra testler çalıştırılır.

Testler yazılım tabanlı (SwiftShader) Chromium'da koşar. Gerçek telefondaki akıcılık, dokunma hissi ve yön kilidi burada ölçülemez.
