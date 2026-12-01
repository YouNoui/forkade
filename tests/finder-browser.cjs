// Exercise all real finder routes, then all 14 game images in its result template.
// Six images are preview fixtures, not new finder recommendations. No API writes.
// The downloaded HTML has relative OG paths (not embedded); supply unchanged images
// at that path for this layout test. Offline image packaging is outside this fix.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium,webkit}=require('playwright'),serve=require('./server.cjs');
const out=require('./artifacts.cjs')('finder/');fs.mkdirSync(out,{recursive:true});
const ids=['skyhop','swarm','striker','breaker','trail','prism','drift','glass','match','demo','wrecker','echo3d','rampage','rumble'];
function overlaps(){const image=document.querySelector('#f-img').getBoundingClientRect(),hits=[];
 for(const e of document.querySelector('#finder').querySelectorAll('*')){if(e.closest('[hidden]'))continue;const s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden')continue;
 for(const n of e.childNodes){if(n.nodeType!==3||!n.textContent.trim())continue;const r=document.createRange();r.selectNodeContents(n);for(const t of r.getClientRects())if(t.left<image.right&&t.right>image.left&&t.top<image.bottom&&t.bottom>image.top)hits.push(n.textContent.trim());}}
 return hits;}
(async()=>{const f=serve();await new Promise(r=>f.app.listen(0,'127.0.0.1',r));const browser=await(process.env.WEBKIT?webkit:chromium).launch(process.env.WEBKIT?{}:{channel:'chromium'}),results=[];
 try{for(const surface of ['/','/download/forkade.html'])for(const width of [390,1280]){const c=await browser.newContext({viewport:{width,height:844},hasTouch:width===390,serviceWorkers:'block',reducedMotion:'reduce',extraHTTPHeaders:{DNT:'1'}}),p=await c.newPage(),errors=[];
 try{p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});await p.route('**/api/**',r=>r.fulfill({contentType:'application/json',body:'{"rows":[],"entries":[]}'}));
 if(surface!=='/')await p.route('**/download/og/*.png',r=>r.fulfill({path:path.resolve(__dirname,'../web/og',path.basename(new URL(r.request().url()).pathname)),contentType:'image/png'}));
 await p.goto('http://127.0.0.1:'+f.app.address().port+surface);await p.waitForFunction(()=>window.Forkade);assert.equal(await p.locator('#f-name').count(),0);
 const routes={jump:['skyhop','echo3d'],shoot:['swarm','striker'],smash:['glass','rampage'],think:['match','demo']};let first=true;
 for(const [kind,games] of Object.entries(routes))for(const [i,len] of ['quick','long'].entries()){
 if(!first)await p.locator('#f-done [data-step="1"]').click();first=false;await p.locator('#f-q [data-k="'+kind+'"]').click();await p.locator('#f-q [data-k="'+len+'"]').click();
 assert.equal(await p.locator('#f-step').textContent(),'Your game');assert.ok((await p.locator('#f-img').getAttribute('src')).endsWith('/'+games[i]+'.png'));assert.match(await p.locator('#f-play').textContent(),/Play .+/);await p.locator('#f-img').evaluate(i=>i.decode());assert.deepEqual(await p.evaluate(overlaps),[]);}
 const dir=surface==='/'?'web':'dist',engine=process.env.WEBKIT?'webkit':'chromium';
 for(const id of ids){await p.locator('#f-img').evaluate(async(i,id)=>{i.src='/og/'+id+'.png';await i.decode();},id);assert.deepEqual(await p.evaluate(overlaps),[],id+' image must have no text overlay');assert.equal(await p.locator('#f-pic').innerText(),'');await p.locator('#finder').screenshot({path:path.join(out,engine+'-'+dir+'-'+width+'-'+id+'.png')});}
 assert.deepEqual(errors,[]);results.push({surface,width,routes:8,images:ids.length,errors});
 }finally{await c.close();}}}finally{await browser.close();f.app.close();f.restore();}
 fs.writeFileSync(path.join(out,(process.env.WEBKIT?'webkit':'chromium')+'.json'),JSON.stringify(results,null,2));console.log('Finder:',JSON.stringify(results));
})().catch(e=>{console.error(e);process.exitCode=1;});
