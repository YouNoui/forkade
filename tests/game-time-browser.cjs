/* Marblepot game time: Sky Hop free, other games only during a live Marblepot timer.
   A fake Marblepot runs on another loopback origin with the real CORS contract. */
const assert=require('node:assert/strict'),{chromium,webkit}=require('playwright'),serve=require('./server.cjs'),artifact=require('./artifacts.cjs');
const PASS='fkp1.'+'A'.repeat(40)+'_test-pass';
(async()=>{
 // The fake Marblepot answers on the same loopback origin so the production CSP (applied by
 // tests/server.cjs) stays enforced; the real CSP must still allow www.marblepot.com.
 const site=serve(),handle=site.app.listeners('request')[0];site.app.removeAllListeners('request');
 const mp={reply:{status:200,body:{version:1,active:true,remainingSeconds:600}},seen:[],down:false};
 site.app.on('request',(q,res)=>{if(!q.url.startsWith('/__marblepot'))return handle(q,res);
  if(mp.down){q.socket.destroy();return;}
  let body='';q.on('data',d=>body+=d);q.on('end',()=>{mp.seen.push({body,cookie:q.headers.cookie||'',referer:q.headers.referer||''});res.writeHead(mp.reply.status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(mp.reply.body));});});
 await new Promise(r=>site.app.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+site.app.address().port,endpoint=base+'/__marblepot/api/forkade/v1/session';
 const csp=JSON.parse(require('node:fs').readFileSync(require('node:path').join(__dirname,'..','vercel.json'),'utf8')).headers.flatMap(h=>h.headers).filter(h=>/content-security/i.test(h.key));
 assert.ok(csp.length&&csp.every(h=>/connect-src[^;]*https:\/\/www\.marblepot\.com/.test(h.value)),'CSP allows only the Marblepot www origin');
 const b=await(process.env.WEBKIT?webkit:chromium).launch(process.env.WEBKIT?{}:{channel:'chromium'});
 try{for(const size of [{width:390,height:844},{width:1280,height:844}]){
  const mobile=size.width<800,tag=(process.env.WEBKIT?'webkit':'chromium')+'-'+size.width;
  const c=await b.newContext({viewport:size,isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce',serviceWorkers:'block'});
  await c.addInitScript(e=>{try{localStorage.setItem('forkade-gate-dev',e);localStorage.setItem('forkade-play-first-v1',JSON.stringify({version:1,seen:true,last:'demo'}));}catch(_){}},endpoint);
  const p=await c.newPage(),errors=[],sent=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|ERR_EMPTY_RESPONSE|net::/.test(m.text()))errors.push(m.text());});
  p.on('request',r=>{if((r.postData()||'').includes('fkp1.')||r.url().includes('fkp1.'))sent.push(r.url());});
  mp.seen.length=0;mp.down=false;mp.reply={status:200,body:{version:1,active:true,remainingSeconds:600}};
  // 1. No pass: Sky Hop is the free Continue, everything else asks for Marblepot time.
  await p.goto(base+'/');await p.locator('#pf-home').waitFor();
  assert.equal(await p.evaluate(()=>ForkadeGameTime.locked()),true);
  assert.equal(await p.locator('#pf-locked').isVisible(),true);assert.equal(await p.locator('.pf-daily').isVisible(),false);
  assert.match(await p.locator('#pf-position').textContent(),/^Sky Hop · Free for everyone/);
  await p.screenshot({path:artifact(`game-time/${tag}-home-locked.png`)});
  await p.locator('#pf-all').click();await p.locator('.card[data-game="demo"]').click();
  await p.locator('#gt-locked').waitFor();assert.equal(await p.evaluate(()=>document.body.classList.contains('playing')),false,'locked game never starts');
  await p.screenshot({path:artifact(`game-time/${tag}-locked-ask.png`)});
  await p.locator('#gt-locked-close').click();await p.locator('.card[data-game="echo3d"]').click();await p.locator('#gt-locked').waitFor();assert.equal(await p.evaluate(()=>document.body.classList.contains('d3')||document.body.classList.contains('playing')),false,'3D games are gated too');
  await p.locator('#gt-locked-sky').click();await p.waitForFunction(()=>Forkade.current()?.id==='skyhop');
  assert.equal(mp.seen.length,0,'no pass, no request to Marblepot');
  // 2. Opened from Marblepot: pass leaves the address bar, unlocks all games.
  await p.goto('about:blank');await p.goto(base+'/#mp='+PASS);await p.locator('#gt-unlocked').waitFor();
  assert.equal(await p.evaluate(()=>location.hash),'');assert.equal(await p.locator('#gt-unlocked-time').textContent(),'10:00');
  assert.equal(await p.evaluate(()=>Object.keys(localStorage).some(k=>(localStorage.getItem(k)||'').includes('fkp1.'))),false,'pass never in localStorage');
  await p.screenshot({path:artifact(`game-time/${tag}-unlocked.png`)});
  assert.deepEqual(JSON.parse(mp.seen[0].body),{pass:PASS});assert.equal(mp.seen[0].cookie,'');assert.equal(mp.seen[0].referer,'','no referrer');
  await p.locator('#gt-continue').click();assert.equal(await p.locator('#pf-locked').isVisible(),false);assert.equal(await p.locator('.pf-daily').isVisible(),true);
  assert.equal(await p.locator('#pb-post').evaluate(e=>getComputedStyle(e).display),'none','no ranking post during a Marblepot session');
  await p.locator('#pf-continue').click();await p.waitForFunction(()=>Forkade.current()?.id==='demo');
  // 3. Parent stops the timer: next check locks and leaves the game.
  mp.reply={status:200,body:{version:1,active:false}};await p.evaluate(()=>ForkadeGameTime.check());
  await p.locator('#gt-timeup').waitFor();assert.equal(await p.evaluate(()=>document.body.classList.contains('playing')),false);assert.equal(await p.evaluate(()=>ForkadeGameTime.locked()),true);
  assert.equal(await p.evaluate(()=>sessionStorage.getItem('forkade-mp-pass')),null);
  await p.screenshot({path:artifact(`game-time/${tag}-timeup.png`)});
  assert.equal(await p.locator('#gt-back-mp').getAttribute('href'),'https://www.marblepot.com/');
  await p.locator('#gt-skyhop').click();await p.waitForFunction(()=>Forkade.current()?.id==='skyhop');
  // 4. One-minute warning, then local lock at zero even with Marblepot unreachable.
  mp.reply={status:200,body:{version:1,active:true,remainingSeconds:62}};await p.goto('about:blank');await p.goto(base+'/#mp='+PASS);await p.locator('#gt-unlocked').waitFor();await p.locator('#gt-all').click();
  await p.evaluate(()=>Forkade.playFirst.start({game:'breaker',level:1}));await p.locator('#gt-warn').waitFor({timeout:8000});assert.equal(await p.locator('#gt-pill').isVisible(),false,'one notice at a time');
  await p.screenshot({path:artifact(`game-time/${tag}-warning.png`)});
  await p.locator('#gt-pill').waitFor({timeout:12000});assert.match(await p.locator('#gt-pill').textContent(),/^0:\d\d left$/);
  assert.deepEqual(await p.locator('button:visible').evaluateAll(bs=>bs.filter(b=>{const r=b.getBoundingClientRect(),q=document.getElementById('gt-pill').getBoundingClientRect();return b.id!=='gt-pill'&&r.width&&r.left<q.right&&r.right>q.left&&r.top<q.bottom&&r.bottom>q.top;}).map(b=>b.id||b.textContent)),[],'countdown never covers a game control');
  await p.screenshot({path:artifact(`game-time/${tag}-countdown.png`)});
  mp.down=true;await p.evaluate(()=>ForkadeGameTime.check());assert.equal(await p.evaluate(()=>ForkadeGameTime.locked()),false,'offline keeps the local countdown');
  mp.reply={status:503,body:{error:'unavailable'}};mp.down=false;await p.evaluate(()=>ForkadeGameTime.check());assert.equal(await p.evaluate(()=>ForkadeGameTime.locked()),false,'503 keeps the countdown');
  mp.reply={status:200,body:{version:1,active:true,remainingSeconds:2}};await p.evaluate(()=>ForkadeGameTime.check());mp.down=true;
  await p.locator('#gt-timeup').waitFor({timeout:6000});assert.equal(await p.evaluate(()=>document.body.classList.contains('playing')),false,'locks at zero offline');
  // 5. Forged or wrong-origin answers lock; malformed hashes are ignored.
  mp.down=false;mp.reply={status:403,body:{}};await p.goto('about:blank');await p.goto(base+'/#mp='+PASS);await p.waitForFunction(()=>!sessionStorage.getItem('forkade-mp-pass'));assert.equal(await p.evaluate(()=>ForkadeGameTime.locked()),true);
  const before=mp.seen.length;await p.goto(base+'/#mp=not-a-pass');await p.locator('#pf-home').waitFor();assert.equal(mp.seen.length,before,'malformed pass is never sent');assert.equal(await p.evaluate(()=>location.hash),'');
  assert.ok(sent.every(u=>u===endpoint),'pass goes only to Marblepot');
  assert.deepEqual(errors,[]);await c.close();console.log('Game time',size.width,'passed');}
  // 6. Without the gate (portal, local copies, other hosts) every game stays open and Marblepot is never called.
  const c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'}),p=await c.newPage();const n=mp.seen.length;
  await p.goto(base+'/#mp='+PASS);await p.waitForFunction(()=>window.ForkadeGameTime&&Forkade.playFirst);assert.equal(await p.evaluate(()=>ForkadeGameTime.enabled),false);
  await p.evaluate(()=>Forkade.playFirst.start({game:'demo',level:1}));await p.waitForFunction(()=>Forkade.current()?.id==='demo');assert.equal(mp.seen.length,n);await c.close();console.log('Game time off-site passed');
 }finally{await b.close();site.app.close?.();site.restore?.();}
})().catch(e=>{console.error(e);process.exit(1);});
