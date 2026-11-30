const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),http=require('node:http'),{execFileSync}=require('node:child_process'),{chromium,webkit}=require('playwright'),artifact=require('./artifacts.cjs');
async function fixture(){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'skyhop-browser-'));execFileSync(process.platform==='win32'?'python':'python3',['-c','import zipfile,sys;zipfile.ZipFile(sys.argv[1]).extractall(sys.argv[2])','portal/crazygames-skyhop.zip',dir]);
 const server=http.createServer((req,res)=>{if(req.url==='/host.html'){res.setHeader('Content-Type','text/html');return res.end('<link rel="icon" href="data:,"><style>body{margin:0}iframe{width:100vw;height:100dvh;border:0}</style><iframe sandbox="allow-scripts allow-same-origin" src="/nested/game/index.html"></iframe>');}if(req.url!=='/nested/game/index.html'){res.writeHead(404);return res.end();}res.setHeader('Content-Type','text/html');res.end(fs.readFileSync(path.join(dir,'index.html')));});await new Promise(r=>server.listen(0,'127.0.0.1',r));return {url:'http://127.0.0.1:'+server.address().port+'/nested/game/index.html',close(){server.close();fs.rmSync(dir,{recursive:true,force:true});}};
}
async function bot(page){
 await page.evaluate(()=>{let phase=0;window.portalBot=setInterval(()=>{const g=Forkade.current();if(!g||g.state!=='play')return;const a=g.plats.find(p=>p.gateExit===false),b=g.plats.find(p=>p.gateExit===true);if(!a||!b)return;
  const target=phase>=3?b.x+b.w/2:a.x+a.w/2,I=Forkade.Input;I.hold('Space',true);I.hold('ArrowLeft',g.px>target+3);I.hold('ArrowRight',g.px<target-3);
  if(phase===0&&g.vy<0&&g.vy>=-65&&a.y-(g.py+16-g.cam)>130)phase=1;
  if(phase===1&&g.echoRewind?.duration>=.35)phase=2;I.hold('KeyR',phase===1);
  if(phase===2&&g.echo&&((g.onGround&&Math.abs(g.py+16-g.cam-g.echo.y)<1)||(g.vy<-500&&g.py+16-g.cam<g.echo.y)))phase=3;
  if(g.timeGate?.cleared){clearInterval(window.portalBot);I.release();}
 },8);});
}
module.exports={fixture,bot};
if(require.main===module)(async()=>{
 const f=await fixture(),browser=await(process.env.WEBKIT?webkit:chromium).launch(process.env.WEBKIT?{}:{channel:'chromium'}),reports=[];
 try{for(const [width,height]of [[390,844],[844,390],[1280,720]]){
  const c=await browser.newContext({viewport:{width,height},hasTouch:width!==1280,isMobile:width!==1280,serviceWorkers:'allow'}),p=await c.newPage(),errors=[],requests=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});p.on('request',r=>requests.push(r.url()));const t=Date.now();await p.goto(f.url);await p.locator('#gaps').waitFor();const readyMs=Date.now()-t;assert.equal(await p.title(),'Sky Hop');assert.ok(readyMs<5000);
  assert.equal(await p.locator('a[href],#open-forge,#open-ranks,#prize-machine').count(),0);assert.deepEqual(await p.evaluate(()=>Forkade.registry.map(g=>g.id)),['skyhop']);
  await p.screenshot({path:artifact(`skyhop-portal/${process.env.WEBKIT?'webkit':'chromium'}-${width}-start.png`)});
  assert.deepEqual((await p.evaluate(require('./style.cjs'))).fail,[],'start style');
  const clickAt=Date.now();await p.locator('#gaps').click();await p.waitForFunction(()=>Forkade.current()?.timeGate);const playableMs=readyMs+Date.now()-clickAt;assert.ok(playableMs<5000);assert.equal(await p.locator('#teach').isVisible(),true);
  assert.deepEqual((await p.evaluate(require('./style.cjs'))).fail,[],'play style');
  const press=async key=>{const b=await p.locator('[data-key="'+key+'"]').boundingBox();await p.mouse.move(b.x+b.width/2,b.y+b.height/2);await p.mouse.down();};
  const x=await p.evaluate(()=>Forkade.current().px);await press('ArrowRight');await p.waitForFunction(x=>Forkade.current().px>x+8,x);await p.mouse.up();await press('ArrowLeft');await p.waitForFunction(x=>Forkade.current().px<=x+3,x);await p.mouse.up();
  await press('Space');await p.waitForFunction(()=>Forkade.current().vy<0);await p.mouse.up();await p.waitForFunction(()=>Forkade.current().onGround);await press('KeyR');await p.waitForFunction(()=>Forkade.current().rewind.active);await p.mouse.up();await p.waitForFunction(()=>!Forkade.current().rewind.active);await p.locator('#game').focus();
  await p.waitForTimeout(100);await p.keyboard.down('r');await p.waitForTimeout(100);await p.keyboard.up('r');await p.waitForFunction(()=>!Forkade.current().rewind.active);assert.match(await p.locator('#teach-step').innerText(),/1/,'failed rewind returns to jump guidance');
  const geo=await p.evaluate(()=>{const canvas=document.getElementById('game').getBoundingClientRect();return [...document.querySelectorAll('button[data-key]')].map(b=>{const r=b.getBoundingClientRect();return {w:r.width,h:r.height,out:r.bottom<=canvas.top||r.top>=canvas.bottom||r.right<=canvas.left||r.left>=canvas.right};});});assert.ok(geo.every(r=>r.w>=44&&r.h>=44&&r.out),'controls outside canvas and >=44px '+JSON.stringify(geo));
  await bot(p);await p.waitForFunction(()=>Forkade.current()?.echo,{},{timeout:15000});await p.screenshot({path:artifact(`skyhop-portal/${process.env.WEBKIT?'webkit':'chromium'}-${width}-echo.png`)});await p.waitForFunction(()=>Forkade.current()?.timeGate?.cleared,{},{timeout:15000});assert.equal(await p.locator('#result-title').innerText(),'You made a way up');
  await p.screenshot({path:artifact(`skyhop-portal/${process.env.WEBKIT?'webkit':'chromium'}-${width}-lesson.png`)});
  await p.locator('#again').click();assert.equal(await p.locator('#teach').isVisible(),false);assert.equal(await p.evaluate(()=>Forkade.current().nextTimeGate),15);assert.equal(await p.evaluate(()=>Forkade.current().echo),null);
  await p.locator('#pause').click();const frozen=await p.evaluate(()=>Forkade.current().snapshot());await p.waitForTimeout(120);assert.deepEqual(await p.evaluate(()=>Forkade.current().snapshot()),frozen);await p.locator('#again').click();
  await p.keyboard.press('p');assert.equal(await p.locator('#result-title').innerText(),'Paused');await p.keyboard.press('p');assert.equal(await p.locator('#overlay').isVisible(),false);
  await p.keyboard.press('Escape');assert.ok(await p.evaluate(()=>!!Forkade.current()));await p.evaluate(()=>{const e=new KeyboardEvent('keydown',{key:'w',code:'KeyW',ctrlKey:true,cancelable:true});dispatchEvent(e);window.shortcutPrevented=e.defaultPrevented;});assert.equal(await p.evaluate(()=>window.shortcutPrevented),false);
  await p.locator('#mute').click();assert.equal(await p.evaluate(()=>Forkade.sfx.muted),true);assert.equal(await p.evaluate(()=>Forkade.sfx._master?.gain.value??0),0);
  assert.equal(await p.evaluate(()=>{const s=Forkade.sfx,ac=s._ac,master=s._master;let resumes=0;s._ac={state:'interrupted',resume(){resumes++;}};s._master={gain:{value:0}};s.ensure();s._ac=ac;s._master=master;return resumes;}),1,'iOS interrupted audio resumes on the next gesture');
  // A physical Q key labelled R by the user's layout must trigger rewind.
  await p.locator('#game').focus();await p.evaluate(()=>dispatchEvent(new KeyboardEvent('keydown',{key:'r',code:'KeyQ'})));assert.equal(await p.evaluate(()=>!!Forkade.Input.keys.KeyR),true);await p.evaluate(()=>dispatchEvent(new KeyboardEvent('keyup',{key:'r',code:'KeyQ'})));
  await p.evaluate(()=>{const g=Forkade.current();g.shield=0;g.py=g.H+60;g.vy=10;});await p.locator('#overlay').waitFor({state:'visible'});assert.equal(await p.locator('#result-title').innerText(),'Sky run complete');
  assert.equal(await p.locator('#pause').isVisible(),false,'no dead pause action on results');await p.screenshot({path:artifact(`skyhop-portal/${process.env.WEBKIT?'webkit':'chromium'}-${width}-over.png`)});
  assert.deepEqual((await p.evaluate(require('./style.cjs'))).fail,[],'game-over style');
  await p.locator('#menu').click();await p.locator('#classic').click();await p.locator('#skip').click();assert.equal(await p.evaluate(()=>Forkade.current().timeGaps),false);
  await p.locator('#pause').click();await p.locator('#menu').click();await p.reload();assert.equal(await p.locator('#mute').innerText(),'Unmute');await p.locator('#gaps').click();assert.equal(await p.locator('#teach').isVisible(),false,'lesson completion persists');
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.deepEqual(await p.evaluate(()=>navigator.serviceWorker.getRegistrations().then(x=>x.map(r=>r.scope))),[]);assert.ok(requests.every(u=>u===f.url));assert.deepEqual(errors,[]);reports.push({width,height,readyMs,playableMs,errors,requests:requests.length});await c.close();console.log('Sky Hop portal',width,'passed',readyMs+'ms ready, '+playableMs+'ms playable');
 }
 // Sandbox embedding uses the actual nested bundle path, not a privileged top-level shell.
 console.log('Sky Hop portal sandbox embedding');
 {const c=await browser.newContext({viewport:{width:1280,height:720}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});await p.goto(new URL('/host.html',f.url).href);const game=p.frameLocator('iframe');await game.locator('#classic').click();await game.locator('#skip').click();await game.locator('#pause').click();assert.equal(await game.locator('#result-title').innerText(),'Paused');await game.locator('#again').click();assert.deepEqual(errors,[]);await c.close();}
 // Refresh rate changes the number of draws, never the 60 Hz simulation timestep.
 console.log('Sky Hop portal refresh-rate independence');
 for(const hz of [60,144,165]){const c=await browser.newContext(),p=await c.newPage();await c.addInitScript(()=>{requestAnimationFrame=cb=>{window.nextFrame=cb;return 1;};cancelAnimationFrame=()=>{};});await p.goto(f.url);const result=await p.evaluate(hz=>{document.getElementById('classic').click();document.getElementById('skip').click();const g=Forkade.current(),dts=[];g.frame=(ctx,dt)=>{dts.push(dt);};const start=performance.now();window.nextFrame(start);dts.length=0;for(let i=1;i<=hz*2;i++)window.nextFrame(start+i*1000/hz);return dts;},hz);assert.ok(result.length>=119&&result.length<=121,hz+" Hz: "+result.length+" ticks");assert.ok(result.every(dt=>dt===1/60));await c.close();}
 // An expired echo must return the lesson to jump guidance, with no dead end.
 console.log('Sky Hop portal echo-expiry recovery');
 {const c=await browser.newContext({viewport:{width:390,height:844}}),p=await c.newPage();await p.goto(f.url);await p.locator('#gaps').click();await bot(p);await p.waitForFunction(()=>!!Forkade.current().echo);await p.evaluate(()=>{clearInterval(window.portalBot);Forkade.Input.release();});await p.waitForFunction(()=>!Forkade.current().echo,null,{timeout:7000});assert.match(await p.locator('#teach-step').innerText(),/1/);await c.close();}
 // Storage denial and reduced motion cannot stop either mode or mute.
 console.log('Sky Hop portal denied storage');
 const c=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});await c.addInitScript(()=>{Storage.prototype.getItem=Storage.prototype.setItem=()=>{throw Error('Denied');};});const p=await c.newPage();await p.goto(f.url);await p.locator('#gaps').click();assert.equal(await p.evaluate(()=>Forkade.settings.reduceMotion),true);await p.locator('#skip').click();await p.locator('#mute').click();await p.locator('#pause').click();await p.locator('#menu').click();await p.locator('#classic').click();await p.locator('#skip').click();await c.close();
 }finally{await browser.close();f.close();}fs.writeFileSync(artifact(`skyhop-portal/report${process.env.WEBKIT?'-webkit':''}.json`),JSON.stringify(reports,null,2));
})().catch(e=>{console.error(e);process.exitCode=1;});
