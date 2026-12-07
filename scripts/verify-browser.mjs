import { chromium } from '@playwright/test';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
const out = 'output/verification';
await mkdir(out,{recursive:true});
const browser = await chromium.launch({channel:'msedge',headless:true});
const context = await browser.newContext(); // Fresh, anonymous context; no signed-in service account.
const results=[];
for (const width of [1440,375]) {
 for (const [name,url] of [['source','https://greedyadventures.com/'],['local','http://127.0.0.1:3000']]) {
  const page=await context.newPage();await page.setViewportSize({width,height:900});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url,{waitUntil:'networkidle',timeout:60000});
  await page.evaluate(async()=>{document.querySelectorAll('img').forEach(i=>i.loading='eager');await Promise.all([...document.images].map(i=>i.decode().catch(()=>null)));});
  await page.evaluate(async()=>{await document.fonts.ready;for(let y=0;y<document.body.scrollHeight;y+=700){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,80));}window.scrollTo(0,0);});
  await page.screenshot({path:`${out}/${name}-${width}.png`,fullPage:true});
  const metrics=await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,font:getComputedStyle(document.body).fontFamily,headingFont:getComputedStyle(document.querySelector('h1')).fontFamily,headingSize:getComputedStyle(document.querySelector('h1')).fontSize,brokenImages:[...document.images].filter(i=>!i.complete||!i.naturalWidth).map(i=>i.currentSrc),links:[...document.querySelectorAll('a')].filter(a=>a.getAttribute('href')==='#').length}));
  if(name==='local'){
   await page.keyboard.press('Tab');metrics.firstFocus=await page.locator(':focus').textContent();
   await page.getByRole('link',{name:'Destinations',exact:true}).first().click();
   metrics.destinationNavigation=await page.evaluate(()=>location.hash==='#destinations');
   const video=page.locator('video').first();
   try{await video.evaluate(v=>v.play());await page.waitForTimeout(1500);metrics.video=await video.evaluate(v=>({readyState:v.readyState,currentTime:v.currentTime,error:v.error?.message||null,src:v.currentSrc}));await video.evaluate(v=>v.pause());}catch(e){metrics.videoError=String(e);}
  }
  results.push({name,width,metrics,errors});await page.close();
 }
}
await writeFile(`${out}/browser-results.json`,JSON.stringify(results,null,2));
const catalog=JSON.parse(await readFile('data/greedy-adventures.json','utf8'));
const played=results.find(r=>r.name==='local'&&r.metrics.video?.currentTime>0)?.metrics.video?.src;
if(played){catalog.media.find(m=>m.url===played).playbackVerified=true;await writeFile('data/greedy-adventures.json',JSON.stringify(catalog,null,2)+'\n');}
await browser.close();
console.log(JSON.stringify(results,null,2));
if(results.some(r=>r.name==='local'&&(r.metrics.scrollWidth>r.width||r.errors.length||r.metrics.brokenImages.length)))process.exitCode=1;
