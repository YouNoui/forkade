(function(){
  'use strict';
  const NE=Forkade,$=id=>document.getElementById(id),cv=$('game');let mode=false,lesson=false,phase=0,paused=false,finished=false,forceLesson=false,lessonSeen=new Set();
  function remembered(key){try{return localStorage.getItem(key)==='1';}catch(_){return lessonSeen.has(key);}}
  function remember(){const key='skyhop-lesson-'+(mode?'gaps':'classic');lessonSeen.add(key);try{localStorage.setItem(key,'1');}catch(_){}}
  function setText(id,text){$(id).textContent=text;}
  function fit(){const g=NE.current();if(!g)return;const r=$('field').getBoundingClientRect(),scale=Math.min(r.width/g.W,r.height/g.H);cv.style.width=g.W*scale+'px';cv.style.height=g.H*scale+'px';}
  new ResizeObserver(fit).observe($('field'));
  function art(ctx,w,h,title=false){
    ctx.save();ctx.scale(w/800,h/800);const bg=ctx.createLinearGradient(0,0,0,800);bg.addColorStop(0,'#102d43');bg.addColorStop(1,'#0b0a10');ctx.fillStyle=bg;ctx.fillRect(0,0,800,800);
    ctx.fillStyle='#1b4254';for(const [x,y,r]of [[80,150,100],[650,170,140],[450,610,180]]){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}
    ctx.strokeStyle='rgba(34,225,255,.15)';ctx.lineWidth=1;for(let y=40;y<800;y+=56){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(800,y-120);ctx.stroke();}
    const island=(x,y,w)=>{ctx.fillStyle='#142635';ctx.strokeStyle='#22e1ff';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+w,y);ctx.lineTo(x+w-36,y+48);ctx.lineTo(x+36,y+48);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#f1f3ff';ctx.fillRect(x,y,w,6);};
    island(60,630,240);island(490,260,240);
    ctx.save();ctx.strokeStyle='#a07bff';ctx.lineWidth=5;ctx.setLineDash([14,10]);ctx.beginPath();ctx.moveTo(260,455);ctx.lineTo(450,455);ctx.stroke();ctx.restore();
    ctx.save();ctx.globalAlpha=.48;NE.drawEcho(ctx,355,398,56,'#a07bff',1,0);ctx.restore();NE.drawEcho(ctx,565,170,64,NE.palette.cyan,1,0);
    ctx.save();ctx.strokeStyle='#f1f3ff';ctx.globalAlpha=.55;ctx.setLineDash([7,14]);ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(180,590);ctx.quadraticCurveTo(180,315,345,345);ctx.moveTo(380,400);ctx.quadraticCurveTo(440,175,510,170);ctx.stroke();ctx.restore();
    ctx.fillStyle='#ffd84d';for(const [x,y]of [[665,180],[230,540],[460,300]]){ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI/4);ctx.fillRect(-10,-10,20,20);ctx.restore();}
    if(!title){NE.text(ctx,'ECHO',355,477,{size:42,align:'center',color:'#c6b1ff',glow:false});}
    ctx.restore();
  }
  window.SkyHopArt=art;art($('art').getContext('2d'),800,800);
  NE.boot(cv);
  function bests(){setText('bests','Local best · Classic '+NE.scores.get('skyhop')+' · Time Gaps '+NE.scores.get('skyhop-time-gaps'));}
  function sound(){setText('mute',NE.sfx.muted?'Unmute':'Mute');$('mute').setAttribute('aria-pressed',String(NE.sfx.muted));}
  $('mute').onclick=()=>{NE.sfx.toggleMute();sound();};sound();
  $('reduce').checked=!!NE.settings.reduceMotion;$('reduce').onchange=()=>{NE.settings.reduceMotion=$('reduce').checked;NE.settings.save();};
  function teach(step,text){setText('teach-step',step);setText('instruction',text);}
  function overlay(title,detail,action){NE.Input.release();$('controls').inert=true;$('overlay').hidden=false;setText('result-title',title);setText('result-detail',detail);setText('result-mode',(mode?'Time Gaps':'Classic')+(lesson?' · practice':''));setText('again',action);$('again').focus({preventScroll:true});}
  function pause(on){const g=NE.current();if(!g||finished)return;paused=on;NE.Input.release();if(on){setText('result-score','');overlay('Paused','Take your time. Your run stays here.','Resume');}else{$('overlay').hidden=true;$('controls').inert=false;cv.focus({preventScroll:true});}setText('pause',on?'Resume':'Pause');}
  $('pause').onclick=()=>pause(!paused);
  addEventListener('keydown',e=>{if(e.key.toLowerCase()==='p'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat&&!$('stage').hidden){e.preventDefault();pause(!paused);}});
  addEventListener('blur',()=>{if(!$('stage').hidden)pause(true);});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&!$('stage').hidden)pause(true);});
  function home(){NE.stop(true);NE.Input.release();$('stage').hidden=true;$('home').hidden=false;$('pause').hidden=true;paused=false;finished=false;bests();$('gaps').focus({preventScroll:true});}
  $('menu').onclick=home;
  $('classic').onclick=()=>start(false,forceLesson||!remembered('skyhop-lesson-classic'));
  $('gaps').onclick=()=>start(true,forceLesson||!remembered('skyhop-lesson-gaps'));
  $('how').onclick=()=>{forceLesson=true;setText('bests','Choose either mode to replay its short lesson.');$('gaps').focus({preventScroll:true});};
  $('skip').onclick=()=>{remember();start(mode,false);};
  function start(gaps,practice){
    mode=gaps;lesson=practice;forceLesson=false;phase=0;paused=false;finished=false;
    $('home').hidden=true;$('stage').hidden=false;$('overlay').hidden=true;$('controls').inert=false;$('pause').hidden=false;$('teach').hidden=!lesson;setText('pause','Pause');
    NE.Input.release();NE.skyhopTimeGaps.set(mode);NE.play('skyhop',lesson?{seed:'skyhop-lesson'}:{});
    const g=NE.current();g.skyTip=false;g.echoHint=false;g.assisted=lesson;
    // A separate, unscored practice scene. Normal reset, RNG and gate timing stay untouched.
    if(lesson&&mode){const a={x:g.W/2-70,y:g.H-80,w:140,h:18,kind:0,home:g.W/2-70,life:1};g.plats=[a];g.orbs=[];g.py=a.y-16;g.onGround=true;g.addTimeGate();g.echoHint=false;}
    const origin=g.px,renderFrame=g.frame.bind(g);
    g.frame=(ctx,dt)=>{
      if(NE.Input.pressed.KeyP){delete NE.Input.pressed.KeyP;pause(!paused);}
      if(paused||finished)return;
      g.skyTip=false;g.echoHint=false;renderFrame(ctx,dt);
      setText('hud-score',g.score+' score');setText('hud-height',Math.floor(g.best/10)+'m · Sky '+(g.stage+1));setText('hud-sparks','◆ '+g.sparks+'/'+g.goal+' sparks');$('rewind-meter').value=g.rewind.energy;
      setText('echo-status',g.rewind.active?'Rewinding':g.echo?'Echo · '+g.echo.life.toFixed(1)+'s':g.stage===0?'Moving islands at 35s':g.stage===1?'Crumble islands at 70s':'Moving + crumble islands');
      if(lesson){
        if(mode){
          phase=g.rewind.active?1:g.echo?2:0;
          if(g.echo&&g.onGround&&Math.abs(g.py+16-g.cam-g.echo.y)<1)phase=3;
          if(g.timeGate?.cleared){remember();finished=true;$('pause').hidden=true;$('teach').hidden=true;setText('result-score','Gap crossed');overlay('You made a way up','Your echo is a step. Now take it into a full run.','Start Time Gaps');return;}
          if(!phase)teach('1 · Jump','Hold Jump / Space. At the top, hold Rewind / R.');
          else if(phase===1)teach('2 · Rewind','Release Rewind near island A. Your echo stays.');
          else teach('3 · Climb','Hold Jump again. Land on the dashed echo, then steer to B.');
        }else{
          if(Math.abs(g.px-origin)>24)phase=1;
          if(phase&&g.vy<0){remember();$('teach').hidden=true;lesson=false;g.assisted=false;}
          else teach(phase?'2 · Jump':'1 · Steer',phase?'Hold Jump / Space for height. Rewind / R undoes a fall.':'Use ← → to move. Then hold Jump / Space.');
        }
      }
      if(g.state==='over'){
        finished=true;$('pause').hidden=true;$('teach').hidden=true;setText('result-score',lesson?'Try the echo again':g.score+' score');
        overlay(lesson?'A second chance':'Sky run complete',lesson?'Jump, rewind at the top, then jump onto your echo.':Math.floor(g.best/10)+'m climbed · '+g.sparks+' sparks · Best '+NE.scores.get(g.scoreId||'skyhop'),lesson?'Try lesson again':'Play again');
      }
    };
    if(lesson)teach(mode?'1 · Jump':'1 · Steer',mode?'Hold Jump / Space. At the top, hold Rewind / R.':'Use ← → to move. Then hold Jump / Space.');
    setText('status',(mode?'Time Gaps':'Classic')+' · ← → steer · Space / ↑ jump · R / Shift rewind · P pause');
    fit();cv.focus({preventScroll:true});
  }
  $('again').onclick=()=>{if(paused)pause(false);else if(lesson&&!NE.current()?.timeGate?.cleared)start(mode,true);else start(mode,false);};
  for(const b of document.querySelectorAll('[data-key]')){
    const held=new Set();b.addEventListener('pointerdown',e=>{e.preventDefault();if(paused||finished)return;held.add(e.pointerId);b.setPointerCapture(e.pointerId);NE.sfx.ensure();NE.Input.hold(b.dataset.key,true);});
    const release=e=>{held.delete(e.pointerId);if(!held.size)NE.Input.hold(b.dataset.key,false);};for(const name of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(name,release);
    b.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.ctrlKey&&!e.metaKey){e.preventDefault();NE.Input.hold(b.dataset.key,true);}});
    b.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();NE.Input.hold(b.dataset.key,false);}});
    b.addEventListener('blur',()=>NE.Input.hold(b.dataset.key,false));
  }
  bests();
})();
