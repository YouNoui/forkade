// Real fixed-step portal gameplay, 600 frames at 30fps, no time acceleration.
// Usage: node tools/record_skyhop_portal.cjs STORE_DIRECTORY FFMPEG_EXECUTABLE
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{spawn}=require('node:child_process'),{once}=require('node:events'),{chromium}=require('playwright'),{fixture}=require('../tests/skyhop-portal-browser.cjs');
(async()=>{const out=path.resolve(process.argv[2]),ffmpeg=process.argv[3],f=await fixture(),browser=await chromium.launch({channel:'chromium'}),report=[];
 try{for(const [name,width,height]of [['landscape',1920,1080],['portrait',720,1080]]){
  const c=await browser.newContext({viewport:{width:name==='portrait'?390:1280,height:name==='portrait'?844:720}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{requestAnimationFrame=()=>0;cancelAnimationFrame=()=>{};localStorage.setItem('skyhop-lesson-gaps','1');});await p.goto(f.url);await p.locator('#gaps').click();
  await p.evaluate(async({width,height,cover})=>{Forkade.settings.mute=true;Forkade.sfx.muted=true;window.captureCanvas=document.createElement('canvas');captureCanvas.width=width;captureCanvas.height=height;window.coverImage=new Image();coverImage.src=cover;await coverImage.decode();},{width,height,cover:'data:image/png;base64,'+fs.readFileSync(path.join(out,'cover-'+name+'.png')).toString('base64')});
  const enc=spawn(ffmpeg,['-y','-loglevel','error','-f','image2pipe','-vcodec','mjpeg','-framerate','30','-i','pipe:0','-an','-c:v','libx264','-preset','fast','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart',path.join(out,'preview-'+name+'.mp4')],{stdio:['pipe','inherit','inherit']}),done=once(enc,'exit');let clears=0,echoFrames=0,rewindFrames=0;
  for(let n=0;n<600;n++){
   if(n%200===0)await p.evaluate(seed=>{const F=Forkade,g=F.current();g.reset();F.seed(seed);g.py=g.H-56;g.onGround=true;g.elapsed=15;g.addTimeGate();g.nextTimeGate=Infinity;window.phase=0;window.a=g.plats.find(x=>x.y===g.timeGate.aY);window.b=g.plats.find(x=>x.gateExit);window.nextIsland=null;},732+n/200);
   const frame=await p.evaluate(first=>{const F=Forkade,g=F.current(),I=F.Input,cv=document.getElementById('game'),ctx=cv.getContext('2d');let echo=false,rw=false;
    for(let j=0;j<2;j++){let x=phase>=3?b.x+b.w/2:a.x+a.w/2;
     if(g.timeGate.cleared){phase=4;if(g.onGround){const feet=g.py+16-g.cam;nextIsland=g.plats.filter(p=>p.y<feet-20&&feet-p.y<155&&p.life>0).sort((a,b)=>b.y-a.y)[0]||nextIsland;}if(nextIsland)x=nextIsland.x+nextIsland.w/2;}
     I.keys={Space:true,ArrowLeft:g.px>x+3,ArrowRight:g.px<x-3};I.pressed={};if(phase===0&&g.vy<0&&g.vy>=-55&&a.y-(g.py+16-g.cam)>130)phase=1;if(phase===1&&g.echoRewind?.duration>=.35)phase=2;I.keys.KeyR=phase===1;g.frame(ctx,1/60);if(phase===2&&g.echo&&((g.onGround&&Math.abs(g.py+16-g.cam-g.echo.y)<1)||(g.vy<-500&&g.py+16-g.cam<g.echo.y)))phase=3;echo||=!!g.echo;rw||=g.rewind.active;
    }
    const target=captureCanvas.getContext('2d'),w=captureCanvas.width,h=captureCanvas.height;
    if(first)target.drawImage(coverImage,0,0,w,h);else{
      target.fillStyle='#142635';target.fillRect(0,0,w,h);const k=Math.min(w/g.W,(h-112)/g.H),dw=g.W*k,dh=g.H*k;target.drawImage(cv,(w-dw)/2,112+(h-112-dh)/2,dw,dh);
      target.fillStyle='#0b0a10';target.fillRect(0,0,w,112);target.font='bold 32px Consolas,monospace';target.fillStyle='#f1f3ff';target.fillText('Sky Hop',24,42);target.fillStyle='#22e1ff';target.textAlign='right';target.fillText(g.score+' score',w-24,42);target.textAlign='left';target.font='24px Consolas,monospace';target.fillStyle='#c6b1ff';target.fillText(g.rewind.active?'Rewinding':g.echo?'Echo · '+g.echo.life.toFixed(1)+'s':'Time Gaps',24,86);target.fillStyle='#a07bff';target.fillRect(w-184,70,160*g.rewind.energy,8);
    }
    return {image:captureCanvas.toDataURL('image/jpeg',.92).split(',')[1],echo,rw,cleared:g.timeGate.cleared,state:g.state};
   },n===0);
   assert.equal(frame.state,'play');echoFrames+=frame.echo?1:0;rewindFrames+=frame.rw?1:0;if(n%200===199){assert.ok(frame.cleared);clears++;}if(!enc.stdin.write(Buffer.from(frame.image,'base64')))await once(enc.stdin,'drain');
  }
  enc.stdin.end();assert.equal((await done)[0],0);assert.deepEqual(errors,[]);assert.equal(clears,3);assert.ok(echoFrames&&rewindFrames);report.push({name,width,height,seconds:20,fps:30,frames:600,clearedGates:clears,echoFrames,rewindFrames,bytes:fs.statSync(path.join(out,'preview-'+name+'.mp4')).size,errors});await c.close();console.log('Recorded',name);
 }}finally{await browser.close();f.close();}fs.writeFileSync(path.join(out,'video-proof.json'),JSON.stringify(report,null,2));
})().catch(e=>{console.error(e);process.exitCode=1;});
