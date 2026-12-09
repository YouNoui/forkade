/* Marblepot game time (revenue plan v2). Sky Hop stays free for everyone; the
   other games open only while a Marblepot "games" timer is running. The pass
   arrives in the URL fragment, is kept for this tab only (sessionStorage), and
   is sent nowhere but Marblepot's session endpoint. No cookies, no accounts.
   Active only on playforkade.com, or on localhost when a test sets
   localStorage "forkade-gate-dev" to a test endpoint URL. */
(()=>{'use strict';
 const FREE=['skyhop'],ENDPOINT='https://www.marblepot.com/api/forkade/v1/session',MARBLEPOT='https://www.marblepot.com/',KEY='forkade-mp-pass',POLL=30000,WARN=60,PASS=/^fkp1\.[A-Za-z0-9_-]{16,500}$/;
 const host=location.hostname,local=host==='localhost'||host==='127.0.0.1';
 let dev=null;if(local){try{dev=localStorage.getItem('forkade-gate-dev');}catch(_){}}
 const enabled=['playforkade.com','www.playforkade.com'].includes(host)||!!(dev&&/^https?:\/\//.test(dev));
 const endpoint=dev&&local?dev:ENDPOINT;
 let memo=null;const store={get(){try{return sessionStorage.getItem(KEY);}catch(_){return memo;}},set(v){memo=v;try{v?sessionStorage.setItem(KEY,v):sessionStorage.removeItem(KEY);}catch(_){}}};
 let pass=null,endsAt=0,active=false,warned=false,checking=null,current=null,announced=false,ended=false;
 const $=id=>document.getElementById(id),left=()=>Math.max(0,Math.ceil((endsAt-Date.now())/1000)),isActive=()=>active&&endsAt>Date.now();
 const mmss=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
 // 1. Take the pass out of the address bar at once.
 function take(){const m=/(?:^#|&)mp=([^&]+)/.exec(location.hash||'');if(!m)return false;let v='';try{v=decodeURIComponent(m[1]);}catch(_){}try{history.replaceState(null,'',location.pathname+location.search);}catch(_){}if(!PASS.test(v))return false;store.set(v);pass=v;announced=false;ended=false;return true;}
 take();pass=store.get();if(pass&&!PASS.test(pass)){store.set(null);pass=null;}
 // 2. Small, static UI: unlocked sheet, warning, lock screen, locked prompt.
 function el(tag,attrs,children){const e=document.createElement(tag);for(const [k,v]of Object.entries(attrs||{}))k==='text'?e.textContent=v:e.setAttribute(k,v);for(const c of children||[])e.append(c);return e;}
 function sheet(id,label,children){const s=el('div',{id,class:'gt-screen',role:'dialog','aria-modal':'true','aria-label':label});s.hidden=true;s.append(el('section',{class:'gt-panel'},children));document.body.append(s);return s;}
 const clock=()=>{const d=el('div',{class:'gt-clock','aria-hidden':'true'},[]),ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');for(const [k,v]of Object.entries({width:'44',height:'44',viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.8','stroke-linecap':'round'}))svg.setAttribute(k,v);const c=document.createElementNS(ns,'circle');c.setAttribute('cx','12');c.setAttribute('cy','12');c.setAttribute('r','9');const h=document.createElementNS(ns,'path');h.setAttribute('d','M12 7v5l3 2');svg.append(c,h);d.append(svg);return d;};
 let unlocked,timeUp,lockedAsk,pill,warn;
 function build(){
  unlocked=sheet('gt-unlocked','Game time from Marblepot',[el('p',{class:'gt-brand',text:'FORKADE'}),el('div',{class:'gt-card gt-center'},[el('p',{class:'gt-ok',text:'Game time from Marblepot'}),el('p',{class:'gt-big',id:'gt-unlocked-time',text:'10:00'}),el('p',{class:'gt-muted',text:'All 14 games are open until your time runs out. Your progress is saved.'})]),el('button',{class:'btn btn-pop',id:'gt-continue',type:'button',text:'Continue'}),el('button',{class:'btn',id:'gt-all',type:'button',text:'All games'}),el('p',{class:'gt-muted gt-foot',text:'Marblepot keeps the timer. If a parent stops game time, Forkade locks within 30 seconds.'})]);
  timeUp=sheet('gt-timeup','Your Marblepot time is up',[el('p',{class:'gt-brand',text:'FORKADE'}),clock(),el('h2',{class:'gt-title',text:'Your Marblepot time is up'}),el('p',{class:'gt-lead',text:'Nice playing. Your progress is saved.'}),el('div',{class:'gt-card'},[el('p',{class:'gt-strong',text:'Want more game time?'}),el('p',{class:'gt-muted',text:'Finish a job in Marblepot. Then tap Play Forkade on your Marblepot screen.'})]),el('a',{class:'btn btn-pop',id:'gt-back-mp',href:MARBLEPOT,rel:'noopener',text:'Back to Marblepot'}),el('button',{class:'btn',id:'gt-skyhop',type:'button',text:'Play Sky Hop (free)'})]);
  lockedAsk=sheet('gt-locked','Locked game',[el('div',{class:'gt-card'},[el('p',{class:'gt-strong',text:'13 more games with Marblepot'}),el('p',{class:'gt-muted',text:'Demolition Chain, Pulse Breaker, Echo Rumble, Today’s 3 and more open during Marblepot game time.'}),el('p',{class:'gt-muted',text:'Finish a job in Marblepot, then tap Play Forkade on your Marblepot screen.'})]),el('a',{class:'btn',href:MARBLEPOT,rel:'noopener',text:'What is Marblepot?'}),el('button',{class:'btn btn-pop',id:'gt-locked-sky',type:'button',text:'Play Sky Hop (free)'}),el('button',{class:'btn',id:'gt-locked-close',type:'button',text:'Not now'})]);
  pill=el('div',{id:'gt-pill',role:'timer','aria-live':'off'},[]);pill.hidden=true;document.body.append(pill);
  warn=el('div',{id:'gt-warn',role:'status'},[el('p',{class:'gt-strong',text:'One minute left'}),el('p',{class:'gt-muted',text:'Finish this level. Your progress is saved either way.'})]);warn.hidden=true;document.body.append(warn);
  const sky=()=>{hideAll();window.ForkadeStage?.close?.();setTimeout(()=>window.Forkade?.playFirst?.start({game:'skyhop',level:1}),0);};
  $('gt-continue').onclick=()=>{unlocked.hidden=true;window.Forkade?.playFirst?.home?.();};
  $('gt-all').onclick=()=>{unlocked.hidden=true;window.Forkade?.playFirst?.allGames?.();};
  $('gt-skyhop').onclick=sky;$('gt-locked-sky').onclick=sky;$('gt-locked-close').onclick=()=>{lockedAsk.hidden=true;};
  for(const s of [lockedAsk])s.addEventListener('click',e=>{if(e.target===s)s.hidden=true;});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!lockedAsk.hidden){lockedAsk.hidden=true;}});
 }
 function hideAll(){for(const s of [unlocked,timeUp,lockedAsk])if(s)s.hidden=true;}
 function paintLocks(){document.body.classList.toggle('gt-locked',enabled&&!isActive());document.body.classList.toggle('mp-session',enabled&&isActive());window.Forkade?.playFirst?.repaint?.();}
 // 3. Ask Marblepot. Unknown, stopped and expired passes all lock.
 async function check(){
  if(!enabled||!pass||checking)return checking;
  checking=(async()=>{try{
   const ctl=typeof AbortController==='function'?new AbortController():null,t=ctl&&setTimeout(()=>ctl.abort(),8000);
   const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({pass}),credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',mode:'cors',signal:ctl?.signal});
   if(t)clearTimeout(t);
   if(r.status===503||r.status>=500)return;
   if(r.status!==200)return end();
   const j=await r.json();
   if(j&&j.version===1&&j.active===true&&Number.isFinite(j.remainingSeconds)&&j.remainingSeconds>0){
    endsAt=Date.now()+Math.min(j.remainingSeconds,24*3600)*1000;const first=!active;active=true;ended=false;
    if(left()>WARN)warned=false;paintLocks();tick();
    if(first&&!announced){announced=true;if(!document.body.classList.contains('playing')){$('gt-unlocked-time').textContent=mmss(left());hideAll();unlocked.hidden=false;$('gt-continue').focus();}}
   }else end();
  }catch(_){/* offline or Marblepot unreachable: keep the local countdown */}finally{checking=null;}})();
  return checking;
 }
 // 4. Lock: locally at zero even offline, or when Marblepot says the timer stopped.
 function end(){
  const was=active||!!pass;active=false;endsAt=0;pass=null;store.set(null);pill.hidden=true;warn.hidden=true;paintLocks();
  if(!was||ended)return;ended=true;
  if(document.body.classList.contains('playing')&&current&&!FREE.includes(current))window.ForkadeStage?.close?.();
  hideAll();timeUp.hidden=false;$('gt-back-mp').focus();
 }
 function tick(){
  if(!active)return;const s=left();
  if(s<=0)return end();
  const playing=document.body.classList.contains('playing');
  if(s<=WARN&&!warned&&playing){warned=true;warn.hidden=false;setTimeout(()=>{warn.hidden=true;tick();},8000);}
  pill.textContent=mmss(s)+' left';pill.hidden=!playing||s>WARN||!warn.hidden;
 }
 // 5. The one door every game goes through.
 function open(id){return !enabled||FREE.includes(id)||isActive();}
 function allow(id){if(open(id)){current=id;return true;}hideAll();lockedAsk.hidden=false;$('gt-locked-sky').focus();return false;}
 window.ForkadeGameTime={enabled,FREE,open,allow,locked:()=>enabled&&!isActive(),remaining:()=>isActive()?left():0,check};
 function boot(){build();paintLocks();if(enabled){if(pass)check();setInterval(()=>{if(!document.hidden&&pass)check();},POLL);setInterval(tick,1000);addEventListener('visibilitychange',()=>{if(!document.hidden&&pass)check();});}if(enabled)addEventListener('hashchange',()=>{if(take())check();});}
 document.readyState==='loading'?document.addEventListener('DOMContentLoaded',boot,{once:true}):boot();
})();
