#!/usr/bin/env python3
"""check_sources.py sumber.json — validasi daftar sumber untuk slide "Sumber" di akhir video.

Format sumber.json:  [ {"title":"...", "by":"penulis/lembaga", "pub":"penerbit/jurnal", "year":2012, "url":"https://..."}, ... ]
- Wajib: title + by. Disarankan: year, pub, url atau doi.
- DITOLAK: Wikipedia & turunannya, portal berita/media, blog, forum, media sosial, situs agregator/edukasi populer.
- DITERIMA: jurnal & DOI, lembaga pemerintah/resmi, universitas, museum/arsip, organisasi internasional, buku (penerbit jelas).
Keluar dengan kode 1 kalau ada sumber yang ditolak.
"""
import json, re, sys
from urllib.parse import urlparse

BLOCK = [r'wikipedia\.org', r'wikiwand', r'wikimedia', r'wiki\.', r'fandom\.com',
  # portal berita & media (Indonesia + internasional)
  r'detik\.com', r'kompas\.(com|id)', r'tribunnews', r'liputan6', r'okezone', r'sindonews', r'cnnindonesia', r'cnbcindonesia', r'kumparan', r'tirto\.id',
  r'tempo\.co', r'republika', r'antaranews', r'suara\.com', r'idntimes', r'merdeka\.com', r'viva\.co\.id', r'jpnn', r'inews', r'medcom', r'beritasatu',
  r'katadata', r'goodnewsfromindonesia', r'historia\.id', r'mojok\.co', r'kompasiana', r'brilio', r'grid\.id', r'intisari', r'jawapos', r'pikiran-rakyat',
  r'bbc\.(com|co\.uk)', r'cnn\.com', r'reuters', r'apnews', r'nytimes', r'theguardian', r'washingtonpost', r'aljazeera', r'foxnews', r'nbcnews', r'cbsnews',
  r'abcnews', r'newsweek', r'time\.com', r'forbes', r'businessinsider', r'huffpost', r'dailymail', r'independent\.co\.uk', r'telegraph', r'scmp', r'straitstimes',
  r'thejakartapost', r'iflscience', r'livescience', r'sciencealert', r'artnet', r'newser', r'ancient-origins', r'timeshighereducation', r'vice\.com',
  # blog, forum, sosmed, agregator
  r'blogspot', r'wordpress\.com', r'medium\.com', r'quora', r'reddit', r'brainly', r'facebook', r'instagram', r'tiktok', r'youtube', r'twitter', r'x\.com',
  r'ruangguru', r'zenius', r'gramedia\.com/literasi', r'kumparan', r'idntimes', r'kaskus']

def check(items):
    bad, warn = [], []
    for i, s in enumerate(items, 1):
        if not s.get('title') or not s.get('by'): bad.append(f'#{i}: wajib ada "title" dan "by"'); continue
        url = (s.get('url') or '').lower(); host = urlparse(url).netloc if url else ''
        text = ' '.join(str(v) for v in s.values()).lower()
        for b in BLOCK:
            if re.search(b, host or text):
                bad.append(f'#{i} "{s["title"]}": sumber ditolak ({b.replace(chr(92), "")}) — Wikipedia/portal berita/blog/sosmed tidak boleh'); break
        if not url and not s.get('doi') and not s.get('pub'): warn.append(f'#{i} "{s["title"]}": tambahkan url, doi, atau penerbit supaya bisa dicek')
    return bad, warn

if __name__ == '__main__':
    data = json.load(open(sys.argv[1] if len(sys.argv) > 1 else 'sumber.json', encoding='utf-8'))
    bad, warn = check(data)
    for w in warn: print('! ' + w)
    for b in bad: print('✗ ' + b)
    if bad: sys.exit(1)
    print(f'OK {len(data)} sumber lolos cek')
