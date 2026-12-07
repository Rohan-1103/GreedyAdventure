from bs4 import BeautifulSoup
from pathlib import Path
from urllib.parse import urljoin,urlparse,parse_qs
import json,re
base='https://greedyadventures.com/'
def soup(p): return BeautifulSoup(Path(p).read_text(encoding='utf-8'),'html.parser')
def text(x): return x.get_text(' ',strip=True) if x else None
def image(x):
 if not x:return None
 u=x.get('src','');return parse_qs(urlparse(u).query).get('url',[urljoin(base,u)])[0]
def source(url):return {'sourceUrl':url,'verifiedAt':'2026-12-07'}
s=soup('tmp/source.html');d={'schemaVersion':1,**source(base),'hero':{'title':text(s.select_one('.hero h1')),'subtitle':text(s.select_one('.hero-sub')),'imageUrl':image(s.select_one('.hero-bg')),'alt':s.select_one('.hero-bg')['alt']},'logoUrl':image(s.select_one('.brand img')),'destinations':[],'experiences':[],'packages':[],'guides':[],'faqs':[],'policies':[],'media':[],'valueProps':[],'contact':{'url':base+'#contact','phone':None,'email':None,'whatsapp':None,'note':'Use the original site callback dialog; no verified direct number captured.',**source(base)}}
for a in s.select('a.place'):
 specs=a.select('.place-spec dd');d['destinations'].append({'id':a['href'].split('/')[-1],'name':text(a.select_one('.place-name')),'imageUrl':image(a.select_one('img')),'alt':a.select_one('img').get('alt',''),'altitudeDisplay':text(specs[0]) if specs else None,'startingPriceDisplay':text(specs[1]) if len(specs)>1 else None,**source(urljoin(base,a['href']))})
for a in s.select('a.course'):
 id=a['href'].split('/')[-1];d['experiences'].append({'id':id,'destinationId':a['href'].split('/')[2],'category':'course' if 'course' in id else 'tandem','title':text(a.select_one('h3')),'duration':text(a.select_one('.course-tag')),'priceDisplay':text(a.select_one('.course-price strong')),'imageUrl':image(a.select_one('img')),'alt':a.select_one('img').get('alt',''),'highlights':[text(x) for x in a.select('.course-meta .fit')],**source(urljoin(base,a['href']))})
for p in Path('tmp').glob('page-*.url'):
 url=p.read_text();t=soup(p.with_suffix('.html'));exp=next((e for e in d['experiences'] if e['sourceUrl']==url),None)
 if exp:
  # Duration appears as a badge on the homepage; detail-page metadata is retained too.
  exp['detailMetadata']=text(t.select_one('.exp-meta'))
  for b in t.select('.pkg-body'):
   article=b.parent;price=text(article.select_one('.pkg-price strong'));title=text(b.select_one('h3'));curr='THB' if price and '฿' in price else 'INR' if price and '₹' in price else 'AED' if price and 'AED' in price else 'USD' if price and '$' in price else None
   d['packages'].append({'id':exp['id']+'-'+re.sub('[^a-z0-9]+','-',title.lower()).strip('-'),'experienceId':exp['id'],'destinationId':exp['destinationId'],'title':title,'priceDisplay':price,'priceAmount':float(re.sub('[^0-9.]','',price)) if price else None,'currency':curr,'inclusions':[text(x) for x in b.select('li')],'description':text(b.select_one('.pkg-description')),'imageUrl':image(article.select_one('img')),'altitudeFt':None,'freefallSeconds':None,**source(url)})
  for detail in t.select('details'):
   summary=detail.select_one('summary')
   if summary:d['faqs'].append({'experienceId':exp['id'],'question':text(summary),'answer':text(detail).removeprefix(text(summary)).strip(),**source(url)})
  for v in t.select('video'):
   src=v.get('src') or (v.select_one('source') or {}).get('src')
   if src and urljoin(base,src) not in [m['url'] for m in d['media']]:d['media'].append({'experienceId':exp['id'],'type':'video','url':urljoin(base,src),'poster':urljoin(base,v['poster']) if v.get('poster') else None,'playbackVerified':False,**source(url)})
 if any(x in url for x in ['/cancellations','/privacy','/terms']):d['policies'].append({'title':text(t.select_one('h1')),'text':text(t.select_one('main')),**source(url)})
for a in s.select('.story-link'):d['guides'].append({'title':text(a.select_one('h3')),'imageUrl':image(a.select_one('img')),'alt':a.select_one('img').get('alt',''),**source(urljoin(base,a['href']))})
for x in s.select('.why-card'):d['valueProps'].append({'title':text(x.select_one('h3')),'description':text(x.select_one('p')),**source(base)})
flight=''.join(json.loads(x.get_text()[x.get_text().index('['):-1])[1] for x in s.select('script') if x.get_text().startswith('self.__next_f.push([1,'))
m=re.search(r'"reels":(\[.*?\])}',flight)
if m:
 for r in json.loads(m[1]):d['media'].append({'type':'video','url':urljoin(base,r['video']),'poster':urljoin(base,r['poster']),'title':r['title'],'caption':r['caption'],'country':r['country']['name'],'playbackVerified':False,**source(base)})
Path('data/greedy-adventures.json').write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print({k:len(d[k]) for k in ['destinations','experiences','packages','guides','faqs','media']})

