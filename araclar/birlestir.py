#!/usr/bin/env python3
"""src/ parçalarından index.html üretir.
   python3 araclar/birlestir.py          yalnızca karşılaştırır, hiçbir şey yazmaz
   python3 araclar/birlestir.py --yaz    index.html dosyasını üretir
"""
import hashlib, pathlib, re, sys

kok = pathlib.Path(__file__).resolve().parent.parent
src = kok / 'src'
cikti = re.sub(rb'\{\{dosya:([\w./-]+)\}\}',
               lambda m: (src / m[1].decode()).read_bytes(),
               (src / 'sablon.html').read_bytes())
hedef = kok / 'index.html'
if '--yaz' in sys.argv:
    hedef.write_bytes(cikti)
    print('yazıldı:', hashlib.sha256(cikti).hexdigest())
elif hedef.read_bytes() == cikti:
    print('AYNI:', hashlib.sha256(cikti).hexdigest())
else:
    sys.exit('FARKLI: src/ ile index.html uyuşmuyor')
