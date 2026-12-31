#!/usr/bin/env python3
"""Tüm testleri çalıştırır: python3 test/calistir.py"""
import subprocess, sys
from pathlib import Path

KLASOR = Path(__file__).resolve().parent
KOK = KLASOR.parent
kalan = []
c = subprocess.run([sys.executable, str(KOK / 'araclar/birlestir.py')], capture_output=True, text=True, cwd=KOK)
print(c.stdout.strip())
if not c.stdout.startswith('AYNI'):
    kalan.append('index.html src ile aynı değil (python3 araclar/birlestir.py --yaz)')
for t in sorted(KLASOR.glob('test_*.py')):
    print(f'--- {t.name}', flush=True)
    if subprocess.run([sys.executable, str(t)], cwd=KLASOR).returncode:
        kalan.append(t.name)
print('\nSONUC:', 'HEPSI GECTI' if not kalan else 'KALAN: ' + ', '.join(kalan))
sys.exit(1 if kalan else 0)
