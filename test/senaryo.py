"""Testlerde kullanılan hazır oyun durumları."""
from ortak import kopya


def hazir(taban, guclu):
    s = kopya(taban)
    s.update(ay=20, kuyruk=[], hazine={c['o']: 10**9 for c in s['sehir']})
    s['iliski']['biz']['savas'] = True
    for c in s['sehir']:
        for k in c['g']:
            if c['o'] == 'biz' and k != 'top':
                c['g'][k] = 500  # sınırın üstünde: aylık alım olmaz
            if c['o'] == 'ben':
                c['g'][k] = guclu
    for k in s['ordu']:
        s['ordu'][k] = guclu
    return s
