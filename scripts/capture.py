from bs4 import BeautifulSoup
from urllib.request import urlopen
from urllib.parse import urljoin
from pathlib import Path
import json
base='https://greedyadventures.com'
s=BeautifulSoup(Path('tmp/source.html').read_text(encoding='utf-8'),'html.parser')
for i,l in enumerate(s.select('link[rel=stylesheet]')): Path(f'tmp/source-{i}.css').write_bytes(urlopen(base+l['href']).read())
links={a.get('href') for a in s.select('a[href]') if a['href'].startswith(('/destinations/','/blog/','/contact','/cancellations','/privacy','/terms'))}
for i,url in enumerate(sorted(links)):
 try:
  html=urlopen(base+url).read(); Path(f'tmp/page-{i}.html').write_bytes(html)
  Path(f'tmp/page-{i}.url').write_text(base+url)
 except Exception as e: print(url,str(e))
print('pages',len(links))
