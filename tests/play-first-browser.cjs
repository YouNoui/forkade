const assert=require('node:assert/strict'),{chromium,webkit}=require('playwright'),serve=require('./server.cjs'),artifact=require('./artifacts.cjs');
(async()=>{const f=serve();await new Promise(r=>f.app.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+f.app.address().port,b=await(process.env.WEBKIT?webkit:chromium).launch(process.env.WEBKIT?{}:{channel:'chromium'});try{
for(const bundle of ['web','dist'])for(const size of [{width:390,height:844},{width:844,height:390},{width:1280,height:844}]){
const c=await b.newContext({viewport:size,isMobile:size.width!==1280,hasTouch:size.width!==1280,reducedMotion:'reduce',serviceWorkers:'block',extraHTTPHeaders:{DNT:'1'}}),p=await c.newPage(),errors=[],requests=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});p.on('request',r=>{if(r.url().includes('/api/'))requests.push(r.url());});await p.clock.setFixedTime(new Date('2026-12-05T08:00:00Z'));const url=base+(bundle==='web'?'/':'/download/forkade.html');await p.goto(url);await p.waitForFunction(()=>Forkade.current()?.route?.game.t>0);
assert.equal(await p.evaluate(()=>Forkade.sfx._ac),null);assert.equal(await p.evaluate(()=>Forkade.settings.reduceMotion),true);assert.equal(await p.locator('#gift-open').count(),0);assert.deepEqual((await p.evaluate(require('./style.cjs'))).fail,[]);
assert.equal(await p.locator('#sr-menu').innerText(),'Menu');
assert.equal(await p.locator('.sr-controls [data-key="Space"]').evaluate(e=>e.offsetHeight),58);
await p.locator('#sr-menu').click();
assert.deepEqual(await p.locator('.menu-row').evaluateAll(rows=>rows.map(r=>r.getAttribute('aria-label'))),['Games','Rewards','Compete','Settings']);
for(const group of ['games','rewards','compete','settings']){
 const row=p.locator('[data-item="'+group+'"]');
 await row.click();
 assert.equal(await p.evaluate(()=>document.activeElement.id),'pf-more-close');
 await p.keyboard.press('Escape');
 assert.equal(await row.evaluate(el=>document.activeElement===el),true);
}
await p.locator('#pf-return').click();
await p.waitForFunction(()=>document.activeElement.id==='sr-menu');

assert.deepEqual(await p.locator('#skyhop-route button:visible').evaluateAll(bs=>bs.filter(b=>{const r=b.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return hit!==b&&!b.contains(hit);}).map(b=>b.id||b.textContent)),[],'all lesson controls are unobscured');await p.screenshot({path:artifact(`play-first/${process.env.WEBKIT?'webkit':'chromium'}-${bundle}-${size.width}-first.png`)});
// Actual rewind from the apex creates the landing step; jump onto it and clear B.
await p.evaluate(()=>{const g=Forkade.current(),route=g.route;route.paused=true;route.frame(0);window.routeFrame=route.frame.bind(route);route.frame=()=>{};route.paused=false;});
const cleared=await p.evaluate(()=>{const g=Forkade.current(),r=g.route,a=g.plats.find(p=>p.gateExit===false),b=g.plats.find(p=>p.gateExit);let phase=0,echo=false;for(let i=0;i<500;i++){const target=phase>=3?b.x+b.w/2:a.x+a.w/2;Forkade.Input.keys={Space:true,ArrowLeft:g.px>target+3,ArrowRight:g.px<target-3};if(!phase&&g.vy<0&&g.vy>=-55&&a.y-(g.py+16-g.cam)>130)phase=1;if(phase===1&&g.echoRewind?.duration>=.35)phase=2;Forkade.Input.keys.KeyR=phase===1;routeFrame(1/60);Forkade.Input.clearPressed();echo||=!!g.echo;if(phase===2&&g.echo&&((g.onGround&&Math.abs(g.py+16-g.cam-g.echo.y)<.01)||(g.vy<-500&&g.py+16-g.cam<g.echo.y)))phase=3;if(g.timeGate?.cleared)return echo;}return false;});assert.equal(cleared,true,'real rewind/echo lesson is completable');
await p.locator('#sr-next').click();await p.waitForFunction(()=>Forkade.current()?.route?.level===2);assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('forkade-skyhop-levels-v1')).done[0]),1);await p.evaluate(()=>{const g=Forkade.current(),r=g.route;for(let i=0;i<10;i++)r.frame(1/60);g.shield=0;g.py=g.H+200;r.frame(1/60);});await p.waitForFunction(()=>Forkade.current().route.finished);await p.keyboard.down('KeyR');await p.waitForFunction(()=>Forkade.current().state==='play');await p.keyboard.up('KeyR');assert.equal(await p.evaluate(()=>Forkade.current().rewind.frames.some(f=>f.game===null)),false);await p.locator('#sr-exit').click();await p.locator('#pf-home-back').click();await p.reload();assert.ok(await p.locator('#pf-continue').isVisible());assert.ok(await p.locator('#pf-continue').evaluate(e=>e.getBoundingClientRect().bottom<=innerHeight),'Continue is above the fold in both orientations');assert.equal(await p.locator('#stage').isVisible(),false);assert.match(await p.locator('#pf-position').innerText(),/Level 2/);await p.screenshot({path:artifact(`play-first/${process.env.WEBKIT?'webkit':'chromium'}-${bundle}-${size.width}-home.png`)});
await p.locator('#pf-more').click();assert.equal(await p.locator('#pf-home').evaluate(e=>e.inert),true);for(const id of ['games','rewards','compete','settings'])assert.equal(await p.locator('[data-item='+id+']').isVisible(),true);await p.locator('#pf-more-close').click();
if(bundle==='web'&&size.width===390){
  await p.evaluate(()=>{
    window.originalTop=Forkade.board.top;
    Forkade.board.top=async(game,period)=>{window.picked=[game,period];return {count:0,top:[]};};
  });
  await p.locator('#pf-more').click();
  await require('./navigation.cjs').item(p,'compete','ranks');
  const games=p.locator('#rgames');
  assert.equal(await games.evaluate(el=>el.tagName),'SELECT');
  assert.equal(await games.locator('option').count(),await p.evaluate(()=>Forkade.registry.length+7));
  await games.selectOption('rampage');
  assert.equal(await games.inputValue(),'rampage');
  await p.locator('#ranks [data-period="all"]').click();
  assert.equal(await p.locator('#ranks [aria-pressed=true]').getAttribute('data-period'),'all');
  assert.deepEqual(await p.evaluate(()=>window.picked),['rampage','all']);
  await p.locator('#close-ranks').click();
  await p.evaluate(()=>{Forkade.board.top=window.originalTop;delete window.originalTop;});
}
// Legacy save migration and Continue enter play directly, retaining all saved progress.
await p.evaluate(()=>{localStorage.setItem('forkade-demo-levels-v1',JSON.stringify({version:1,done:[1,2]}));localStorage.setItem('forkade-play-first-v1',JSON.stringify({version:1,seen:true,last:'demo'}));});await p.reload();await p.locator('#pf-continue').click();assert.equal(await p.evaluate(()=>Forkade.current().campaign.sim.level),3);await p.locator('#dc-exit').click();await p.locator('#pf-today').click();
const before=await p.evaluate(()=>[localStorage.getItem('forkade-demo-levels-v1'),localStorage.getItem('forkade-breaker-levels-v1'),localStorage.getItem('forkade-skyhop-levels-v1')]);
// Completion navigation uses actual controllers; physics solvability is covered by campaign solver suites.
for(let i=0;i<3;i++){await p.waitForFunction(()=>Forkade.current()?.campaign||Forkade.current()?.route);const id=await p.evaluate(()=>Forkade.current().id);if(id==='skyhop'){await p.evaluate(()=>{const g=Forkade.current();g.best=g.route.target;});await p.locator('#sr-next').click();}else{await p.evaluate(()=>{const c=Forkade.current().campaign;c.sim.phase='clear';c.sync();});await p.locator(id==='demo'?'#dc-fire':'#bc-launch').click();}}
await p.locator('#pf-recap').waitFor();assert.equal(await p.locator('#pf-recap li').count(),3);assert.equal(await p.locator('.pf-daily').isVisible(),false);assert.equal(await p.locator('.pf-feature').isVisible(),false);assert.deepEqual(await p.evaluate(()=>[localStorage.getItem('forkade-demo-levels-v1'),localStorage.getItem('forkade-breaker-levels-v1'),localStorage.getItem('forkade-skyhop-levels-v1')]),before);assert.deepEqual(requests,[],'new flows add no API calls');assert.deepEqual(errors,[]);await c.close();console.log('Play first',bundle,size.width,'passed');}
const c=await b.newContext({serviceWorkers:'block',reducedMotion:'reduce'}),p=await c.newPage();await p.clock.setFixedTime(new Date('2026-12-05T08:00:00Z'));await p.goto(base+'/?games=1');await p.evaluate(()=>{const g={px:280,py:820,cam:0,W:560,H:900,score:100,state:'play'},r=Forkade.playFirst.ghostStart(g);r.step(.1);g.py=750;r.step(.1);g.py=790;r.step(.1);r.finish();});await p.evaluate(()=>{const g={px:280,py:820,cam:0,W:560,H:900,score:500,state:'over'},r=Forkade.playFirst.ghostStart(g);for(let i=0;i<6000;i++)r.step(1/30);r.finish();g.score=700;g.state='play';g.py=700;r.step(.1);g.py=790;r.step(.1);r.finish();const saved=JSON.parse(localStorage.getItem('forkade-skyhop-ghost-v1'))[ForkadeDaily.date()];if(saved.score!==700||saved.points.length>5400||saved.points.at(-1)[0]<200)throw Error('long/rescued ghost incomplete');});await p.clock.setFixedTime(new Date('2026-12-06T08:00:00Z'));assert.equal(await p.evaluate(()=>Forkade.playFirst.ghostStart({}).past.points.at(-1)[2]),-110,'trace includes the backward movement of rewind');await p.clock.setFixedTime(new Date('2026-12-07T08:00:00Z'));assert.equal(await p.evaluate(()=>Forkade.playFirst.ghostStart({}).past),null,'older ghost is never invented for yesterday');await c.close();
// Deep links unlock the shared master from a trusted iframe gesture, never autoplay.
for(const url of [base+'/echo3d',base+'/download/forkade.html?game=echo3d']){const ac=await b.newContext({serviceWorkers:'block',reducedMotion:'reduce'}),ap=await ac.newPage();await ap.route('**/api/**',r=>r.fulfill({contentType:'application/json',body:'{}'}));await ap.goto(url);const frame=ap.frameLocator('#gframe');await frame.locator('canvas').waitFor();assert.equal(await ap.evaluate(()=>Forkade.sfx._ac),null);await frame.locator('canvas').click({position:{x:100,y:100}});assert.equal(await ap.evaluate(()=>Forkade.sfx._unlocked),true);if(await ap.evaluate(()=>!!(window.AudioContext||window.webkitAudioContext)))await ap.waitForFunction(()=>Forkade.sfx._ac?.state==='running');await ac.close();}
// A late 3D token must not load an old iframe into a newly continued 2D route.
const race=await b.newContext({serviceWorkers:'block',reducedMotion:'reduce'}),rp=await race.newPage();let release;const requested=new Promise(resolve=>{rp.route('**/api/leaderboard',r=>{release=()=>r.fulfill({contentType:'application/json',body:'{"token":"local-fixture","seed":1}'});resolve();});});await rp.goto(base+'/?games=1');await rp.evaluate(()=>open3D('echo3d'));await requested;await rp.evaluate(()=>{closeStage();Forkade.playFirst.start({game:'skyhop',level:2});});await release();await rp.waitForTimeout(250);assert.equal(await rp.locator('#gframe').getAttribute('src'),null);assert.equal(await rp.evaluate(()=>Forkade.current().id),'skyhop');await race.close();
const denied=await b.newContext({serviceWorkers:'block'});await denied.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw new DOMException('blocked','SecurityError');}});});const d=await denied.newPage(),errors=[];d.on('pageerror',e=>errors.push(e.message));await d.goto(base);await d.locator('#sr-skip').click();await d.waitForFunction(()=>Forkade.current()?.route?.level===2);await d.waitForTimeout(1200);assert.deepEqual(errors,[]);await denied.close();
}finally{await b.close();f.app.close();f.restore();}})().catch(e=>{console.error(e);process.exitCode=1;});
