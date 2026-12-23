/* Launcher enhancements. Classic script: also inlined into the offline distribution. */
(function () {
  const F = Forkade, S = F.settings, D = ForkadeDaily;
  const bonusLeft=document.createElement('p');bonusLeft.id='bonus-left';bonusLeft.className='hint';document.querySelector('.wallet').appendChild(bonusLeft);
  function paintBonus(){const left=F.bonus.left();bonusLeft.hidden=left>=10;bonusLeft.textContent=ArcadeText.t('locker.bonus',{n:left});}
  F.rewards.listeners.push(paintBonus);paintBonus();setInterval(paintBonus,1000);
  let gifting=false,giftNext=0;
  async function autoGift(){if(gifting||document.hidden||Date.now()<giftNext||!F.gifts.ready())return;try{localStorage.getItem('forkade-gifts');}catch(_){return;}gifting=true;try{
    const claim=()=>F.gifts.claim(),result=navigator.locks?await navigator.locks.request('forkade-gift',claim):claim();
    if(result){giftNext=result.next;if(F.gifts.state().count!==result.count)return;F.playFirst?.notify(ArcadeText.cores('gift',result.amount));refreshRewards();}
  }finally{gifting=false;}}
  setTimeout(autoGift,0);setInterval(autoGift,1000);addEventListener('storage',autoGift);document.addEventListener('visibilitychange',autoGift);
  const machine=document.createElement('section');machine.id='prize-machine';machine.className='gift-card';
  const rewardText=(key,args)=>ArcadeText.t('locker.'+key,args);
  machine.innerHTML='<h3><arcade-label msg="menu.machine"></arcade-label></h3><p id="machine-odds"></p><button class="btn btn-pop" id="machine-spin"></button><button class="btn" id="machine-reroll" hidden></button><p id="machine-hint"></p><p id="machine-result" role="status"></p><a href="fair.html#chances"><arcade-label msg="locker.rules"></arcade-label></a>';
  machine.querySelector('#machine-spin').textContent=rewardText('spin',{cost:F.machine.rules.cost});
  machine.querySelector('#machine-reroll').textContent=rewardText('retry',{cost:F.machine.rules.rerollCost});
  document.getElementById('skins').before(machine);
  let revealing=false;
  function paintMachine(){const M=F.machine,st=M.state(),complete=F.rewards.owned().length===F.rewards.SKINS.length;
    machine.querySelector('#machine-odds').textContent=complete?rewardText('complete'):rewardText('odds',{chance:M.chance()});
    const spin=machine.querySelector('#machine-spin'),reroll=machine.querySelector('#machine-reroll');
    spin.disabled=revealing||complete||F.rewards.cores()<M.rules.cost;reroll.hidden=!st.last?.duplicate||complete;
    reroll.disabled=revealing||F.rewards.cores()<M.rules.rerollCost;
    machine.querySelector('#machine-hint').textContent=complete?rewardText('all')
      :st.last?.duplicate?rewardText('guarantee',{chance:st.rerolls===M.rules.guarantee?100:st.chance})
      :F.rewards.cores()<M.rules.cost?rewardText('need',{n:M.rules.cost-F.rewards.cores()})
      :rewardText('refund',{refund:M.rules.refund});
    if(!revealing){
      const last=st.last;
      const known=last&&F.rewards.SKINS.some(s=>s.id===last.skin);
      machine.querySelector('#machine-result').textContent=known
        ?rewardText(last.duplicate?'duplicate':'new',{name:rewardText(last.skin),refund:last.refund??M.rules.refund}):'';
    }
  }
  async function spinMachine(reroll){if(revealing)return;revealing=true;paintMachine();machine.querySelector('#machine-result').textContent=rewardText('opening');
    const act=()=>F.machine.spin(reroll);let result;try{result=navigator.locks?await navigator.locks.request('forkade-machine',act):act();
      if(!F.settings.reduceMotion)await new Promise(r=>setTimeout(r,1000));
    }finally{revealing=false;paintMachine();refreshRewards();}if(result)UI.burst(machine);}
  machine.querySelector('#machine-spin').onclick=()=>spinMachine(false);machine.querySelector('#machine-reroll').onclick=()=>spinMachine(true);
  F.rewards.listeners.push(paintMachine);paintMachine();addEventListener('storage',paintMachine);
  const settings = document.createElement('div'); settings.className = 'modal'; settings.id = 'settings'; settings.hidden = true;
  settings.innerHTML = `<section class="sheet" role="dialog" aria-modal="true" aria-labelledby="settings-title">
    <button class="x btn" id="close-settings" aria-label="${ArcadeText.t('settings.close')}">×</button><h2 id="settings-title">${ArcadeText.t('menu.settings')}</h2><div data-world-row=""></div>
    <p class="hint">${ArcadeText.t('settings.privacy')}</p>
    <label class="nick">${ArcadeText.t('settings.nick')} <input id="playername" maxlength="14" placeholder="ECHO" autocomplete="nickname" spellcheck="false"></label>
    <label><input type="checkbox" data-setting="vibration"> ${ArcadeText.t('settings.vibrate')}</label>
    <label><input type="checkbox" data-setting="mute"> ${ArcadeText.t('settings.mute')}</label>
    <label>${ArcadeText.t('settings.volume')} <input aria-label="${ArcadeText.t('settings.volume')}" type="range" min="0" max="1" step="0.05" data-setting="volume"></label>
    <label><input type="checkbox" data-setting="reduceMotion"> ${ArcadeText.t('settings.reduce')}</label>
    <label><input type="checkbox" data-setting="colourBlind"> ${ArcadeText.t('settings.symbols')} ● ■ ▲ ◆ ★ +</label>
    <label><input type="checkbox" data-setting="analytics"> ${ArcadeText.t('settings.analytics')}</label>
    <p class="hint">${ArcadeText.t('settings.data')}</p>
  </section>`;
  document.body.appendChild(settings);
  const settingHelp={vibration:ArcadeText.t('settings.vibrateHelp'),mute:ArcadeText.t('settings.muteHelp'),volume:ArcadeText.t('settings.volumeHelp'),reduceMotion:ArcadeText.t('settings.reduceHelp'),colourBlind:ArcadeText.t('settings.symbolsHelp'),analytics:ArcadeText.t('settings.analyticsHelp')};
  for(const el of settings.querySelectorAll('[data-setting]')){const help=document.createElement('small');help.className='setting-help';help.textContent=settingHelp[el.dataset.setting];el.closest('label').after(help);}
  const nickHelp=document.createElement('p');nickHelp.className='hint';nickHelp.textContent=ArcadeText.t('settings.nickHelp');settings.querySelector('.nick').after(nickHelp);
  const resetSettings=document.createElement('button');resetSettings.className='btn';resetSettings.textContent=ArcadeText.t('settings.reset');resetSettings.onclick=()=>{S.motionOverride=false;Object.assign(S,{mute:false,volume:.6,reduceMotion:matchMedia('(prefers-reduced-motion: reduce)').matches,colourBlind:false,vibration:true,analytics:true});S.save();showSettings();toast(ArcadeText.t('settings.resetDone'));};settings.querySelector('.sheet').appendChild(resetSettings);
  const defaults={mute:false,volume:.6,reduceMotion:matchMedia('(prefers-reduced-motion: reduce)').matches,colourBlind:false,vibration:true,analytics:true};
  function markSettings(){for(const el of settings.querySelectorAll('[data-setting]')){const label=el.closest('label');label.dataset.changed=String(S[el.dataset.setting]!==defaults[el.dataset.setting]);}}
  addEventListener('forkade-settings',markSettings);markSettings();
  const assistRow=document.createElement('div');assistRow.innerHTML=`<h3> ${ArcadeText.t('settings.assist')} </h3><label> ${ArcadeText.t('settings.game')} <select id="assist-game"></select></label><label><input type="checkbox" id="assist-toggle"> ${ArcadeText.t('settings.next')} </label><p class="hint" id="assist-description"></p><p class="hint"> ${ArcadeText.t('settings.limits')} </p><span id="assist-saved" role="status"></span>`;
  settings.querySelector('.sheet').appendChild(assistRow);
  const assistSelect=assistRow.querySelector('select'),assistToggle=assistRow.querySelector('input');
  for(const [id,knob] of Object.entries(F.assistMode.rules)){const o=document.createElement('option');o.value=id;o.textContent=GAME_NAMES()[id]||id;assistSelect.appendChild(o);}
  const effectFor=id=>ArcadeText.t('settings.'+({skyhop:'short',match:'moves',demo:'charge'}[id] || 'slow'));
  function paintAssist(){assistToggle.checked=F.assistMode.preference(assistSelect.value);document.getElementById('assist-description').textContent=effectFor(assistSelect.value);}
  assistSelect.onchange=paintAssist;assistToggle.onchange=()=>{F.assistMode.set(assistSelect.value,assistToggle.checked);document.getElementById('assist-saved').textContent=ArcadeText.t('settings.saved');};paintAssist();
  const timeGapsRow=document.createElement('div');
  timeGapsRow.innerHTML=`<h3> ${ArcadeText.t('settings.sky')} </h3><label><input type="checkbox" id="skyhop-time-gaps" aria-describedby="skyhop-time-gaps-help"> ${ArcadeText.t('settings.gaps')} </label><p class="hint" id="skyhop-time-gaps-help"> ${ArcadeText.t('settings.how')} </p><span id="skyhop-time-gaps-saved" role="status"></span>`;
  settings.querySelector('.sheet').appendChild(timeGapsRow);
  const timeGapsToggle=timeGapsRow.querySelector('input');
  timeGapsToggle.checked=F.skyhopTimeGaps.preference();
  timeGapsToggle.onchange=()=>{F.skyhopTimeGaps.set(timeGapsToggle.checked);document.getElementById('skyhop-time-gaps-saved').textContent=ArcadeText.t('settings.later');};
  const skyhopStart=document.createElement('div');skyhopStart.className='modal';skyhopStart.id='skyhop-start';skyhopStart.hidden=true;
  skyhopStart.innerHTML='<section class="sheet" role="dialog" aria-modal="true" aria-labelledby="skyhop-start-title"><button class="x btn">×</button><h2 id="skyhop-start-title">Sky Hop</h2><p><arcade-label msg="sky.lesson"></arcade-label></p><label><input type="checkbox" id="skyhop-start-time-gaps" aria-describedby="skyhop-start-help"> <arcade-label msg="settings.gaps"></arcade-label></label><p class="hint" id="skyhop-start-help"><arcade-label msg="settings.how"></arcade-label></p><p class="hint"><arcade-label msg="assist.fixed"></arcade-label></p><p class="hint" id="skyhop-start-saved" role="status"></p><button class="btn btn-pop" id="skyhop-start-play"><arcade-label msg="gallery.play"></arcade-label></button></section>';skyhopStart.querySelector('.x').setAttribute('aria-label',ArcadeText.t('picker.close'));document.body.appendChild(skyhopStart);
  const startToggle=skyhopStart.querySelector('input'),startPlay=skyhopStart.querySelector('#skyhop-start-play');let startAction,startFocus,startPaused;
  function closeSkyHopStart(){skyhopStart.hidden=true;startAction=null;if(startPaused?.state==='pause')startPaused.state='play';startPaused=null;startFocus?.focus();}
  F.showSkyHopStart=play=>{if(!settings.hidden)closeSettings();if(!skyhopStart.hidden){startAction=play;return;}startAction=play;startFocus=document.activeElement;startPaused=F.current()?.state==='play'?F.current():null;if(startPaused)startPaused.state='pause';startToggle.checked=F.skyhopTimeGaps.preference();document.getElementById('skyhop-start-saved').textContent='';skyhopStart.hidden=false;startPlay.focus();};
  startToggle.onchange=()=>{F.skyhopTimeGaps.set(startToggle.checked);timeGapsToggle.checked=startToggle.checked;document.getElementById('skyhop-start-saved').textContent=ArcadeText.t('assist.saved');};
  startPlay.onclick=()=>{const play=startAction;closeSkyHopStart();play?.();};skyhopStart.querySelector('.x').onclick=closeSkyHopStart;skyhopStart.onclick=e=>{if(e.target===skyhopStart)closeSkyHopStart();};
  skyhopStart.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')closeSkyHopStart();if(e.key==='Tab'){const all=[...skyhopStart.querySelectorAll('button,input')],first=all[0],last=all.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}};
  const offer=document.createElement('div');offer.className='modal';offer.id='assist-offer';offer.hidden=true;
  offer.innerHTML='<section class="sheet" role="dialog" aria-modal="true" aria-labelledby="assist-title"><button class="x btn">×</button><h2 id="assist-title"><arcade-label msg="assist.offer"></arcade-label></h2><p id="assist-offer-text"></p><p><arcade-label msg="settings.limits"></arcade-label></p><button class="btn btn-pop" id="assist-yes"><arcade-label msg="assist.yes"></arcade-label></button> <button class="btn btn-link" id="assist-no"><arcade-label msg="assist.no"></arcade-label></button></section>';offer.querySelector('.x').setAttribute('aria-label',ArcadeText.t('picker.close'));document.body.appendChild(offer);
  let offeredId,offerFocus;
  const closeOffer=()=>{offer.hidden=true;offerFocus?.focus();};offer.querySelector('.x').onclick=closeOffer;offer.querySelector('#assist-no').onclick=closeOffer;
  offer.querySelector('#assist-yes').onclick=()=>{F.assistMode.set(offeredId,true);paintAssist();closeOffer();toast(ArcadeText.t('assist.enabled',{game:GAME_NAMES()[offeredId]||offeredId}));};
  offer.onclick=e=>{if(e.target===offer)closeOffer();};offer.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')closeOffer();if(e.key==='Tab'){const all=[...offer.querySelectorAll('button')],first=all[0],last=all.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}};
  addEventListener('forkade-assist-offer',e=>{setTimeout(()=>{if(document.querySelector('.modal:not([hidden])'))return;offeredId=e.detail.id;offerFocus=document.activeElement;document.getElementById('assist-offer-text').textContent=ArcadeText.t('assist.effect',{game:GAME_NAMES()[offeredId]||offeredId,effect:effectFor(offeredId)});offer.hidden=false;offer.querySelector('#assist-no').focus();},350);});
  let resume = false, previousFocus;
  function showSettings() {
    previousFocus = document.activeElement; const game = F.current(); resume = game?.state === 'play';
    if (resume) game.state = 'pause';
    gframe.contentWindow?.postMessage({ t:'forkade-pause', paused:true }, '*');
    try { gframe.contentWindow?.EchoRumble?.setSettingsPaused(true); } catch (_) {}
    settings.querySelectorAll('[data-setting]').forEach(el => el.type === 'range' ? el.value = S[el.dataset.setting] : el.checked = !!S[el.dataset.setting]);
    timeGapsToggle.checked=F.skyhopTimeGaps.preference();
    settings.hidden = false; document.getElementById('close-settings').focus();
  }
  function closeSettings() {
    settings.hidden = true; if (resume && F.current()?.state === 'pause') F.current().state = 'play';
    gframe.contentWindow?.postMessage({ t:'forkade-pause', paused:false }, '*');
    try { gframe.contentWindow?.EchoRumble?.setSettingsPaused(false); } catch (_) {}
    previousFocus?.focus();
  }
  F.openSettings = showSettings; // same-origin offline 3D pages (WebKit WindowProxy identity differs).
  // nickname: prefilled, autosaved, shown only when you Post a score
  const nick = document.getElementById('playername');
  try { nick.value = localStorage.getItem('neon-player') || ''; } catch (_) {}
  nick.addEventListener('input', () => { try { localStorage.setItem('neon-player', nick.value.trim() || 'ECHO'); } catch (_) {}
    const label = nick.closest('label'); let tick = label.querySelector('.saved');
    if (!tick) { tick = document.createElement('span'); tick.className = 'saved'; tick.setAttribute('role', 'status'); label.appendChild(tick); }
    tick.textContent = '✓ '+ArcadeText.t('picker.saved'); tick.classList.add('on'); clearTimeout(tick._t); tick._t = setTimeout(() => tick.classList.remove('on'), 1600); });
  document.getElementById('close-settings').onclick = closeSettings;
  settings.addEventListener('click', e => { if (e.target === settings) closeSettings(); });
  settings.addEventListener('keydown', e => {
    e.stopPropagation(); if (e.key === 'Escape') closeSettings();
    if (e.key === 'Tab') { const controls = [...settings.querySelectorAll('button,input,select')], first=controls[0], last=controls.at(-1);
      if (e.shiftKey && document.activeElement===first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement===last) { e.preventDefault(); first.focus(); } }
  });
  settings.addEventListener('input', e => { const key = e.target.dataset.setting; if (!key) return;
    S[key] = e.target.type === 'range' ? +e.target.value : e.target.checked;if(key==='reduceMotion')S.motionOverride=true; S.save(); F.sfx.ensure(); paintMute();
    // say it's saved, right where the change happened
    const label = e.target.closest('label'); let tick = label.querySelector('.saved');
    if (!tick) { tick = document.createElement('span'); tick.className = 'saved'; tick.setAttribute('role', 'status'); label.appendChild(tick); }
    tick.textContent = '✓ '+ArcadeText.t('picker.saved'); tick.classList.add('on'); clearTimeout(tick._t); tick._t = setTimeout(() => tick.classList.remove('on'), 1600);
  });
  for (const parent of [document.querySelector('.wallet .wbtns') || document.querySelector('.wallet'), document.querySelector('.stagebar')]) {
    const btn = document.createElement('button'); btn.className = 'btn btn-sm mute settings-button'; btn.innerHTML = '<svg class="ui-icon" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="3"/><path d="M10 1v3m0 12v3M1 10h3m12 0h3M4 4l2 2m8 8 2 2M4 16l2-2m8-8 2-2"/></svg><arcade-label msg="menu.settings"></arcade-label>'; btn.onclick = showSettings; parent.appendChild(btn);
  }
  window.addEventListener('message', e => { if (e.source===gframe.contentWindow && e.data?.t==='forkade-settings-open') showSettings(); });
  const share = document.createElement('button'); share.id='pb-share'; share.className='btn'; share.textContent=ArcadeText.t('daily.share'); document.getElementById('pb-post').after(share);
  const again = document.createElement('button'); again.id='pb-again'; again.className='btn btn-link'; again.textContent='↻ '+ArcadeText.t('daily.again');
  again.onclick = () => { const L = F.board.last; if (L) requestGame(L.id); }; share.after(again);
  share.onclick = async () => {
    const L = F.board.last; if (!L) return;
    const name = GAME_NAMES()[L.id] || L.id, url = 'https://playforkade.com/' + L.id;
    const text = `I scored ${L.score} in ${name} on FORKADE — beat me 👉 ${url}`;
    try { if (navigator.share) await navigator.share({ title: name + ' on FORKADE', text });
      else { await navigator.clipboard.writeText(text); toast(ArcadeText.t('arcade.copied')); }
    } catch (e) { if (e.name !== 'AbortError') toast(ArcadeText.t('arcade.copy',{url})); }
  };
  const dailyCard = document.createElement('button'); dailyCard.className='btn card card-btn daily'; dailyCard.id='daily-challenge'; dailyCard.style.setProperty('--c','var(--brand)');
  grid.prepend(dailyCard);
  const claim = document.createElement('button'); claim.className='btn'; claim.id='daily-claim'; claim.textContent=ArcadeText.t('menu.claim'); dailyCard.after(claim);
  // only players who have posted can be in a top 10: hide the button for everyone else
  try { if (!localStorage.getItem('forkade-pid')) claim.hidden = true; } catch (_) {}
  // first visit: the Start here card comes before everything else
  { const start = grid.querySelector('.card.start'); if (start) grid.prepend(start); }
  const dailyText=(key,args)=>ArcadeText.t('daily.'+key,args);
  const clockDigits=new Intl.NumberFormat(ArcadeText.lang,{minimumIntegerDigits:2,numberingSystem:'latn'});
  function dailyPaint() {
    const d = D.challenge(), seconds = Math.max(0, Math.floor((d.next-Date.now())/1000));
    const countdown = [Math.floor(seconds/3600), Math.floor(seconds/60)%60, seconds%60].map(x=>clockDigits.format(x)).join(':');
    const next=dailyText('next',{game:GAME_NAMES()[d.game],time:countdown});
    if (dailyCard.classList.contains('menu-row')) {
      dailyCard.querySelector('small').textContent = next;
      return;
    }
    dailyCard.innerHTML = '<h3 class="name"></h3><div></div><p class="desc"></p><span class="play dplay"></span> <span class="dnext"></span>';
    dailyCard.querySelector('h3').textContent=dailyText('title');
    dailyCard.querySelector('.desc').textContent=ArcadeText.t('menu.rules');
    dailyCard.querySelector('.play').textContent='▶ '+ArcadeText.t('menu.daily');
    dailyCard.querySelector('.dnext').textContent=next;
  }
  dailyPaint(); setInterval(dailyPaint,1000);
  dailyCard.onclick = () => { const d=D.challenge(); openGame(d.game, { seed:d.seed, daily:d.date }); };
  claim.onclick = async () => {
    const d=D.challenge(Date.now()-86400000), key='forkade-daily-top10:'+d.date;
    const date=new Intl.DateTimeFormat(ArcadeText.lang,{timeZone:'Asia/Singapore',numberingSystem:'latn',dateStyle:'medium'}).format(new Date(d.date+'T00:00:00+08:00'));
    UI.busy(claim, dailyText('busy'));
    try {
      if (localStorage.getItem(key)) return toast(dailyText('already',{date}));
      if (!localStorage.getItem('forkade-pid')) return toast(dailyText('first',{date}));
      const result=await F.board.top(d.game,'daily',d.date);
      if (!result.me || result.me.rank > 10) return toast(dailyText('miss',{date}));
      localStorage.setItem(key,'1'); F.rewards.add(75); refreshRewards(); toast(dailyText('win',{date})); UI.burst(claim);
    } catch(e) { toast(dailyText('error')); }
    finally { UI.reset(claim); }
  };
  const dailyTab = document.createElement('button'); dailyTab.dataset.period='daily'; dailyTab.textContent=ArcadeText.t('ranks.day'); document.querySelector('#ranks .rtabs.small').appendChild(dailyTab);
  const more=document.createElement('button');more.id='more-games';more.className='btn';more.textContent=ArcadeText.t('daily.more');grid.after(more);
  let expanded=false;try{expanded=localStorage.getItem('forkade-more-games')==='1';}catch(_){}
  const extra=[...grid.querySelectorAll('.card')].filter(c=>!c.classList.contains('daily')).slice(4);
  function paintMore(){extra.forEach(c=>c.hidden=!expanded);more.textContent=expanded?ArcadeText.t('arcade.less'):ArcadeText.t('arcade.more',{n:extra.length});more.setAttribute('aria-expanded',String(expanded));}
  more.onclick=()=>{expanded=!expanded;try{localStorage.setItem('forkade-more-games',expanded?'1':'0');}catch(_){}paintMore();};paintMore();
  const rumble=document.createElement('button');rumble.className='btn card card-btn rumble-hero';rumble.dataset.game='rumble';rumble.style.setProperty('--c','var(--brand)');
  rumble.innerHTML=`<span class="genre">Echo Rumble 2 (beta)</span><h3 class="name">Echo Rumble</h3><video id="rumble-loop" muted loop playsinline preload="none" poster="media/rumble-poster.jpg" aria-label="${ArcadeText.t('gallery.footage')}"></video><p class="desc">${ArcadeText.t('menu.rumble')}</p><span class="rumble-look"><b aria-hidden="true">••</b>${ArcadeText.t('gallery.hero')}</span>`;
  rumble.onclick=()=>open3D('rumble');document.getElementById('hero-sub').after(rumble);
  const loop=rumble.querySelector('video');let visible=true;
  function previewMotion(){loop.pause();} // The All games card uses its static preview; no home promo download.
  if('IntersectionObserver'in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;previewMotion();}).observe(loop);
  addEventListener('forkade-settings',previewMotion);document.addEventListener('visibilitychange',previewMotion);previewMotion();
  // Parsing must finish before a deep link reads the distribution's inline 3D pages.
  addEventListener('DOMContentLoaded', () => {
    const query = new URLSearchParams(location.search), path = location.pathname.replace(/^\/+|\/+$/g,'');
    const coop=path.match(/^r\/coop\/([A-HJ-NP-Z2-9]{6})$/);if(coop){window.ForkadeCoopCode=coop[1];open3D('rumble');return;}
    const id = query.get('game') || query.get('g') || (query.size===1 && ['echo3d','rampage','rumble',...F.registry.map(g=>g.id)].includes([...query.keys()][0]) ? [...query.keys()][0] : '') || path;
    if (query.has('daily')) { dailyCard.click(); return; }
    if (['echo3d','rampage','rumble'].includes(id)) open3D(id); else if (F.registry.some(g=>g.id===id)) requestGame(id);
  }, {once:true});
})();
