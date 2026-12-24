/* Play first: local navigation, playlist and genuine yesterday ghost. */
(()=>{'use strict';const F=Forkade,M=ForkadePlayModel,D=ForkadeDaily,$=id=>document.getElementById(id),KEY='forkade-play-first-v1',GHOST='forkade-skyhop-ghost-v1',memory={};
 const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key)||'null')??fallback;}catch(_){return memory[key]??fallback;}},write=(key,value)=>{memory[key]=value;try{localStorage.setItem(key,JSON.stringify(value));}catch(_){}};
 const names={skyhop:'Sky Hop',demo:'Demolition Chain',breaker:'Pulse Breaker'},stored=read(KEY,{}),state={version:1,seen:stored?.version===1&&stored.seen===true,last:stored?.version===1?stored.last:null};let session=null,changing=false,queued=[];
 const saves=()=>({skyhop:read('forkade-skyhop-levels-v1',{}),demo:read('forkade-demo-levels-v1',{}),breaker:read('forkade-breaker-levels-v1',{})});
 const home=document.createElement('main');home.id='pf-home';home.innerHTML=`<header class="pf-top"><strong>FORKADE</strong><button class="btn btn-sm" id="pf-all">${ArcadeText.t('home.all')}</button><button class="btn btn-sm" id="pf-more">${ArcadeText.t('home.menu')}</button></header><section class="pf-feature"><p id="pf-position"></p><h1 id="pf-title"></h1><canvas id="pf-preview" width="560" height="400" aria-label="${ArcadeText.t('home.preview')}"></canvas><p id="pf-goal"></p><button class="btn btn-pop" id="pf-continue">${ArcadeText.t('home.resume')}</button></section><section class="pf-locked" id="pf-locked" hidden><h2>${ArcadeText.t('home.more')}</h2><p>${ArcadeText.t('home.unlock')}</p><p>${ArcadeText.t('home.job')}</p><a class="btn" href="https://www.marblepot.com/" rel="noopener">${ArcadeText.t('home.about')}</a></section><section class="pf-daily"><div><h2>${ArcadeText.t('home.three')}</h2><p id="pf-today-description"></p></div><button class="btn" id="pf-today">${ArcadeText.t('home.play')}</button></section><section id="pf-recap" hidden><h2>${ArcadeText.t('home.done')}</h2><ol id="pf-recap-list"></ol><p>${ArcadeText.t('home.saved')}</p><button class="btn" id="pf-recap-close">${ArcadeText.t('home.back')}</button></section>`;document.body.prepend(home);
 const more=document.createElement('div');more.id='pf-more-menu';more.className='modal';more.hidden=true;more.innerHTML=`<section class="sheet"><button class="x btn" id="pf-more-close" aria-label="${ArcadeText.t('menu.close')}"></button><h2>${ArcadeText.t('home.menu')}</h2><p id="pf-cores"></p><div id="pf-more-items"></div><div data-world-row=""></div><a class="btn" href="fair.html">${ArcadeText.t('menu.fair')}</a><button class="btn btn-pop" id="pf-return"></button></section>`;document.body.append(more);
 const galleryNav=document.createElement('nav');galleryNav.className='pf-top pf-gallery-nav';galleryNav.innerHTML=`<button class="btn btn-sm" id="pf-home-back">${ArcadeText.t('home.resume')}</button><strong>${ArcadeText.t('home.all')}</strong><button class="btn btn-sm" id="pf-gallery-more">${ArcadeText.t('home.menu')}</button>`;document.querySelector('.wrap').prepend(galleryNav);
 const notice=document.createElement('div');notice.id='pf-toast';notice.hidden=true;notice.setAttribute('role','status');home.before($('toasts'),notice);
 function notify(text){queued.push(text);flush();}
 // Streaks and gifts share one live region. Preserve the scroll offset when the dock closes.
 function flush(){
   if(document.body.classList.contains('playing')||!queued.length||!notice.hidden)return;
   const y=window.scrollY;
   notice.textContent=queued.shift();notice.hidden=false;
   if(y)(home.hidden?document.querySelector('.wrap'):home).scrollTop=y;
   setTimeout(()=>{
     const panel=home.hidden?document.querySelector('.wrap'):home,offset=panel.scrollTop;
     notice.hidden=true;
     flush();
     if(notice.hidden&&offset&&!document.body.classList.contains('playing'))window.scrollTo(0,offset);
   },2600);
 }
 const seen=()=>{state.seen=true;state.version=1;write(KEY,state);};
 function preview(choice){const c=$('pf-preview').getContext('2d');c.fillStyle='#102d38';c.fillRect(0,0,560,400);c.strokeStyle='rgba(34,225,255,.15)';for(let y=0;y<400;y+=40){c.beginPath();c.moveTo(0,y);c.lineTo(560,y);c.stroke();}if(choice.game==='demo'){const s=ForkadeDemoLevels.create(choice.level);for(let i=0;i<s.grid.length;i++)if(s.grid[i]){c.fillStyle=s.grid[i]===2?'#f1f3ff':'#22e1ff';c.fillRect(120+i%8*40,20+(i/8|0)*40,36,36);}c.strokeStyle='#ffd84d';c.setLineDash([8,8]);c.beginPath();c.moveTo(80,260);c.lineTo(480,260);c.stroke();c.setLineDash([]);}else if(choice.game==='breaker'){const s=ForkadeBreakerLevels.create(choice.level);for(const b of s.bricks){c.fillStyle=b.blast?'#ffd84d':b.hp>1?'#f1f3ff':'#22e1ff';c.fillRect(b.x+40,b.y+24,b.w-2,b.h-2);}c.fillStyle='#22e1ff';c.fillRect(220,344,120,12);c.fillStyle='#fff';c.beginPath();c.arc(280,280,7,0,7);c.fill();}else{c.fillStyle='#22e1ff';c.fillRect(70,320,160,10);c.fillRect(340,100,150,10);c.strokeStyle='#f1f3ff';c.setLineDash([8,8]);c.beginPath();c.moveTo(220,220);c.lineTo(310,220);c.stroke();c.setLineDash([]);c.globalAlpha=.45;F.drawEcho(c,265,194,28,'#22e1ff',1,0);c.globalAlpha=1;F.drawEcho(c,140,290,28,'#22e1ff',1,0);}}
 function paint(){const G=window.ForkadeGameTime,locked=!!G?.locked();let choice=M.resume(state.last,saves());if(G&&!G.open(choice.game))choice=M.next('skyhop',saves());$('pf-locked').hidden=!locked;if(!session&&$('pf-recap').hidden)document.querySelector('.pf-daily').hidden=locked;$('pf-position').textContent=ArcadeText.t(locked?'home.free':choice.game==='breaker'?'home.wall':'home.level',{game:names[choice.game],n:choice.level});$('pf-title').textContent=choice.game==='skyhop'?ArcadeText.t('home.up'):choice.game==='demo'?ArcadeText.t('home.line'):ArcadeText.t('home.clear');$('pf-goal').textContent=choice.game==='skyhop'?ArcadeText.t('home.jump'):choice.game==='demo'?ArcadeText.t('home.charge'):ArcadeText.t('home.steer');preview(choice);$('pf-continue').onclick=()=>start(choice);const p=M.playlist(D.date());$('pf-today-description').textContent=p.stages.map(x=>names[x.game]).join(' · ');}
 function showHome(){if(changing)return;session=null;$('pf-recap').hidden=true;document.querySelector('.pf-feature').hidden=false;document.querySelector('.pf-daily').hidden=false;document.body.classList.remove('pf-gallery');home.hidden=false;paint();flush();}
 function allGames(){session=null;seen();if(F.current())F.stop();document.body.classList.add('pf-gallery');home.hidden=true;document.querySelectorAll('#grid .card').forEach(c=>c.hidden=false);$('pf-home-back').focus();F.showLauncherCores($('w-cores'),n=>ArcadeText.cores('count',n));flush();}
 // Read the old tab before the Rankings click handler updates aria-pressed.
 const periods=$('ranks')?.querySelector('.rtabs');
 periods?.addEventListener('click',event=>{
   const next=event.target.closest('[data-period]'),old=periods.querySelector('.on');
   if(!next||!old||old===next)return;
   old.classList.remove('travel');
   if(F.settings.reduceMotion||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   next.style.setProperty('--travel',old.offsetLeft-next.offsetLeft+'px');
   next.classList.add('travel');
 },true);
 const icon=F.glassIcon;
 $('pf-more-close').innerHTML=icon('X');
 for(const id of ['pf-more','pf-gallery-more','pf-all'])$(id).insertAdjacentHTML('afterbegin',icon(id==='pf-all'?'LayoutGrid':'Menu'));
 const sheet=more.querySelector('.sheet'),items=$('pf-more-items'),back=$('pf-more-close'),title=sheet.querySelector('h2');
 const t=(key,args)=>ArcadeText.t('menu.'+key,args);
 // Keep the original controls and their existing handlers as action targets.
 const sources=document.createElement('div');
 sources.hidden=true;
 sources.append(document.querySelector('.wallet .settings-button'),$('open-ranks'),$('daily-challenge'),$('open-locker'),$('open-forge'),$('daily-claim'),$('install'),more.querySelector('[data-world-row]'));
 more.append(sources);
 sheet.querySelector('a').remove();
 sheet.insertBefore($('dlbox'),$('pf-return'));
 title.id='pf-menu-title';
 sheet.setAttribute('role','dialog');
 sheet.setAttribute('aria-modal','true');
 sheet.setAttribute('aria-labelledby',title.id);
 const stageMenu=document.createElement('button');
 stageMenu.className='btn btn-sm';stageMenu.id='pf-stage-menu';
 stageMenu.innerHTML=icon('Menu');stageMenu.setAttribute('aria-label',ArcadeText.t('home.menu'));
 function placeMenu(){
  const stage=$('stage');
  const bar=stage.classList.contains('d3')?stage:stage.querySelector('.dc-top,.bc-top')||stage.querySelector('.stagebar');
  if(bar&&stageMenu.parentNode!==bar)bar.append(stageMenu);
 }
 placeMenu();
 new MutationObserver(placeMenu).observe($('stage'),{childList:true,attributes:true,attributeFilter:['class']});
 const paths={
  star:'M12 2l3 6.5 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',
  prize:'M3 8h18v4H3z M5 12v9h14v-9M12 8v13M12 8C2 8 6-3 12 8c6-11 10 0 0 0',
  badge:'M8 14 6 22l6-3 6 3-2-8 M19 9a7 7 0 1 1-14 0 7 7 0 0 1 14 0',
  add:'M5 12h14M12 5v14',sound:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14',
  person:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21v-2q0-5 8-5t8 5v2',
  globe:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2q-8 10 0 20 8-10 0-20',
  download:'M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5',shield:'M12 2l9 4v5q0 7-9 11-9-4-9-11V6zM8 11l3 3 5-5',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  users:'M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M2 21v-2q0-5 7-5t7 5v2M17 4q6 3 0 7m1 4q4 1 4 6'
 };
 const glyph=k=>paths[k]?'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[k]+'"/></svg>':icon(k);
 $('dlbox').querySelector('.dlfile').insertAdjacentHTML('afterbegin',glyph('download'));
 let page='main',opener,pausedGame,clock;
 function row(key,label,detail,mark,action){
  const link=typeof action==='string',el=document.createElement(link?'a':'button');
  el.className='btn menu-row';el.dataset.item=key;
  el.setAttribute('aria-label',label);
  el.innerHTML=glyph(mark)+'<span><b></b><small></small></span>'+icon('ChevronRight');
  el.querySelector('b').textContent=label;
  el.querySelector('small').textContent=detail;
  if(link)el.href=action;else el.onclick=action;
  items.append(el);return el;
 }
 function tick(){
  if(page!=='main'||more.hidden)return;
  const seconds=Math.max(0,Math.floor((D.challenge().next-Date.now())/1000));
  const time=[Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
  items.querySelector('[data-item=compete] small').textContent=t('nextIn',{time});
 }
 function leave(){
  more.hidden=true;clearInterval(clock);
  if(pausedGame&&pausedGame===F.current()&&pausedGame.state==='pause')pausedGame.state='play';
  pausedGame=null;
  if($('stage').classList.contains('d3'))$('gframe').contentWindow?.postMessage({t:'forkade-pause',paused:false},'*');
  opener?.focus({preventScroll:true});
 }
 function run(id){leave();$(id).click();}
 function view(next,focus){
  page=next;items.replaceChildren();sheet.scrollTop=0;$('dlbox').hidden=true;
  back.innerHTML=icon(page==='main'?'X':ArcadeText.dir==='rtl'?'ArrowRight':'ArrowLeft');
  back.setAttribute('aria-label',t(page==='main'?'close':'back'));
  sheet.classList.toggle('subpage',page!=='main');
  title.textContent=page==='main'?ArcadeText.t('home.menu'):t(page);
  $('pf-cores').hidden=page!=='main';
  const group=(id,desc,mark)=>row(id,t(id),t(desc),mark,()=>view(id));
  if(page==='main'){
   group('games','pick','LayoutGrid');group('rewards','rewardList','star');
   group('compete','challenges','Swords');group('settings','settingList','Settings');tick();
  }else if(page==='games'){
   row('all',ArcadeText.t('home.all'),t('pick'),'LayoutGrid',()=>{leave();if($('stage').classList.contains('d3'))ForkadeStage.close();allGames();});
  }else if(page==='rewards'){
   row('locker',t('locker'),t('looks'),'LockKeyhole',()=>run('open-locker'));
   for(const [key,hint,mark,id] of [['machine','luck','prize','prize-machine'],['badges','earned','badge','badges']])
    row(key,t(key),t(hint),mark,()=>{run('open-locker');$(id).scrollIntoView({block:'start'});});
   if(!$('daily-claim').hidden)row('claim',t('claim'),'','Trophy',()=>run('daily-claim'));
  }else if(page==='compete'){
   row('ranks',t('ranks'),t('weekly'),'Trophy',()=>run('open-ranks'));
   row('daily',t('challenges'),t('daily'),'Swords',()=>run('daily-challenge'));
   row('forge',t('create'),t('friend'),'add',()=>run('open-forge'));
  }else if(page==='settings'){
   row('sound',t('sound'),t('mute'),'sound',()=>{leave();F.openSettings();});
   row('nick',ArcadeText.t('settings.nick'),t('shown'),'person',()=>{leave();F.openSettings();$('playername').focus();});
   const picker=sources.querySelector('.wl-launch');
   row('lang',ArcadeText.t('picker.title'),picker?.querySelector('small')?.textContent||'','globe',()=>{
    picker?.click();
    document.querySelector('dialog[open]')?.addEventListener('close',()=>items.querySelector('[data-item=lang]')?.focus(),{once:true});
   });
   row('install',t('install'),'','download',()=>{$('install').click();$('dlbox').scrollIntoView({block:'nearest'});});
   row('rules',t('policies'),'','shield',()=>view('policies'));
  }else{
   row('fair',t('fair'),'','shield','fair.html');
   row('terms',ArcadeText.t('gallery.terms'),'','book','terms.html');
   row('privacy',ArcadeText.t('gallery.data'),'','LockKeyhole','privacy.html');
   row('guidelines',ArcadeText.t('gallery.rules'),'','users','guidelines.html');
  }
  (items.querySelector('[data-item="'+focus+'"]')||back).focus({preventScroll:true});
 }
 function controls(){return [...sheet.querySelectorAll('button,a[href]')].filter(el=>el.getClientRects().length&&!el.disabled);}
 function move(delta){
  const list=controls(),i=list.indexOf(document.activeElement);
  list[(i+delta+list.length)%list.length]?.focus();
 }
 function controller(){
  if(more.hidden)return;
  if(document.querySelector('dialog[open]')){requestAnimationFrame(controller);return;}
  const pad=Array.from(navigator.getGamepads?.()||[]).find(Boolean);
  const down=n=>pad?.buttons[n]?.pressed;
  const cmd=down(1)?'back':down(0)?'select':down(12)||pad?.axes[1]<-.6?'up':down(13)||pad?.axes[1]>.6?'down':'';
  if(cmd&&cmd!==lastPad){
   if(cmd==='back')back.click();
   else if(cmd==='select'&&sheet.contains(document.activeElement))document.activeElement.click();
   else if(cmd==='up'||cmd==='down')move(cmd==='up'?-1:1);
  }
  lastPad=cmd;requestAnimationFrame(controller);
 }
 let lastPad='';
 function openMore(event){
  if(!more.hidden)return;
  opener=event.currentTarget;
  const game=F.current();
  if(game?.state==='play'&&!$('skyhop-route')){pausedGame=game;game.state='pause';}
  if($('stage').classList.contains('d3'))$('gframe').contentWindow?.postMessage({t:'forkade-pause',paused:true},'*');
  F.Input.release();more.hidden=false;
  F.showLauncherCores($('pf-cores'),n=>ArcadeText.cores('saved',n));
  $('pf-return').innerHTML=icon('Play')+t('game');
  view('main');clock=setInterval(tick,1000);requestAnimationFrame(controller);
 }
 $('pf-all').onclick=allGames;$('pf-more').onclick=$('pf-gallery-more').onclick=stageMenu.onclick=openMore;
 $('pf-home-back').onclick=showHome;$('pf-return').onclick=leave;
 back.onclick=()=>page==='main'?leave():page==='policies'?view('settings','rules'):view('main',page);
 more.onclick=e=>{if(e.target===more)leave();};
 more.addEventListener('keydown',e=>{
  e.stopPropagation();
  if(!e.defaultPrevented&&['ArrowUp','ArrowDown','Tab'].includes(e.key)){
   e.preventDefault();move(e.key==='ArrowUp'||e.shiftKey?-1:1);
  }
 });
 $('more-games').hidden=true;document.querySelectorAll('#grid .card').forEach(c=>c.hidden=false);const rumble=document.querySelector('.rumble-hero');if(rumble){$('grid').prepend(rumble);rumble.querySelector('h3').textContent='Echo Rumble';rumble.querySelector('.desc').textContent=ArcadeText.t('menu.rumble');}
 function start(choice,playlist=false){changing=true;try{F.stop(true);home.hidden=true;document.body.classList.remove('pf-gallery');seen();if(!playlist){session=null;state.last=choice.game;write(KEY,state);}const seed='forkade-route-v1:'+choice.game+':'+choice.level;runGame(choice.game,{playFirst:true,seed,demoLevels:choice.game==='demo',breakerLevels:choice.game==='breaker',skyhopRoute:choice.game==='skyhop'?{level:choice.level,onComplete:playlist?advance:null}:undefined});const g=F.current();if(g.campaign){const c=g.campaign;if(playlist){c.commit=()=>{};c.map=()=>F.stop();c.root.addEventListener('click',e=>{const id=e.target.closest('button')?.id;if([choice.game==='demo'?'dc-fire':'bc-launch',choice.game==='demo'?'dc-map-back':'bc-map-back'].includes(id)&&c.sim.phase==='clear'){e.preventDefault();e.stopImmediatePropagation();advance();}},true);}c.start(choice.level);}}finally{changing=false;}}
 function advance(){if(!session)return;session.results.push({game:session.stages[session.index].game,level:session.stages[session.index].level,seconds:Math.round(session.seconds||0)});session.index++;if(session.index<3){session.seconds=0;start(session.stages[session.index],true);}else{const recap=session;changing=true;F.stop();changing=false;showHome();$('pf-recap-list').replaceChildren(...recap.results.map(x=>{const li=document.createElement('li');li.textContent=ArcadeText.t('home.recap',{game:names[x.game],n:x.level,seconds:x.seconds});return li;}));$('pf-recap').hidden=false;document.querySelector('.pf-feature').hidden=true;document.querySelector('.pf-daily').hidden=true;$('pf-recap-close').focus();}}
 $('pf-today').onclick=()=>{const p=M.playlist(D.date());session={...p,index:0,results:[],seconds:0};start(p.stages[0],true);};$('pf-recap-close').onclick=()=>{$('pf-recap').hidden=true;document.querySelector('.pf-feature').hidden=false;document.querySelector('.pf-daily').hidden=false;showHome();};
 function ghostStart(g,lesson=false){const date=D.date(),previous=D.date(Date.now()-86400000),saved=read(GHOST,{}),past=M.yesterday(saved[previous],previous),points=[];let elapsed=0,next=0,interval=1/30,index=0;const step=dt=>{elapsed+=dt;if(!lesson&&elapsed<=86400&&elapsed>=next){if(points.length>=M.MAX_TRACE){points.splice(0,points.length,...points.filter((_,i)=>i%2===0));interval*=2;}next=elapsed+interval;points.push([Math.round(elapsed*1000)/1000,Math.max(0,Math.min(1,g.px/g.W)),Math.round((g.py-g.cam-g.H)*100)/100,g.state==='over'?1:0]);}};return {past,step,finish(){if(lesson||elapsed>86400||points.length<2)return;const score=Number(g.score)||0,current=M.trace(read(GHOST,{})[date]);if(!current||score>current.score){const last=[Math.round(elapsed*1000)/1000,Math.max(0,Math.min(1,g.px/g.W)),Math.round((g.py-g.cam-g.H)*100)/100,g.state==='over'?1:0],trace=points.map(p=>p.slice());if(last[0]>trace.at(-1)[0]){if(trace.length===M.MAX_TRACE)trace.splice(trace.length-2,1);trace.push(last);}const record={version:1,date,score,points:trace};if(M.trace(record)){const next={};if(past)next[previous]=past;next[date]=record;write(GHOST,next);}}},draw(c){if(!past)return;while(index+1<past.points.length&&past.points[index+1][0]<=elapsed)index++;const p=past.points[index];if(elapsed>past.points.at(-1)[0])return;const x=p[1]*g.W,y=p[2]+g.H+g.cam;c.save();c.globalAlpha=.45;F.drawEcho(c,x,y,20,'#f1f3ff',1,0);c.globalAlpha=1;c.strokeStyle='#fff';c.setLineDash([5,5]);c.strokeRect(x-22,y-26,44,52);c.setLineDash([]);F.text(c,'YESTERDAY',x,y-44,{size:16,align:'center',glow:false});c.restore();}};}
 const originalPlay=F.play;F.play=function(id,options={}){const r=originalPlay(id,options),g=F.current();if(g.campaign){const c=g.campaign,originalFrame=c.frame.bind(c);c.frame=dt=>{if(session&&!c.paused&&c.sim&&!['clear','fail'].includes(c.sim.phase))session.seconds+=Math.min(dt,.05);originalFrame(dt);};const originalStart=c.start.bind(c);c.start=(...args)=>{if(!session){state.last=id;seen();}return originalStart(...args);};}else if(id==='skyhop'&&!options.skyhopRoute){const original=g.frame.bind(g);let ghost=ghostStart(g);g.frame=(ctx,dt)=>{const before=g.state;original(ctx,dt);if(before==='play'){ghost.step(dt);ghost.draw(ctx);}if(g.state==='over'&&before!=='over')ghost.finish();if(g.state==='play'&&before==='over')ghost=ghostStart(g);};}return r;};
 F.playFirst={repaint:()=>{if(!home.hidden)paint();},tick:dt=>{if(session)session.seconds+=dt;},start,allGames,home:showHome,seen,notify,ghostStart,playlist:()=>session};
 new MutationObserver(()=>{if(!document.body.classList.contains('playing')&&!changing){if(!document.body.classList.contains('pf-gallery')&&home.hidden)showHome();else flush();}}).observe($('stage'),{attributes:true,attributeFilter:['class']});
 document.body.classList.add('play-first');paint();addEventListener('storage',paint);addEventListener('visibilitychange',()=>{if(!document.hidden)paint();});
 const q=new URLSearchParams(location.search),path=location.pathname.replace(/^\/+|\/+$/g,'');const root=!path||path==='index.html'||/download\/forkade\.html$/.test(path)||location.protocol==='file:';const direct=q.has('game')||q.has('g')||q.has('daily')||q.has('friend')||q.has('code')||[...q.keys()].some(k=>F.registry.some(g=>g.id===k)||['rumble','echo3d','rampage'].includes(k));
 if(root&&!direct){if(q.has('games'))allGames();else if(!state.seen&&F.rewards.tried()===0&&!M.progress(saves().demo)&&!M.progress(saves().breaker))start({game:'skyhop',level:1});else showHome();}else{home.hidden=true;document.body.classList.add('pf-gallery');}
})();
