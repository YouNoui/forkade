/* Owner-only controls; no key in a URL, persistent storage, or an HTML attribute. */
(()=>{'use strict';const C=ForkadePromoCatalog,el=id=>document.getElementById(id);let rows=[];
  el('key').setAttribute('aria-label','Stats key');el('key').placeholder='Owner key';
  const visibility=document.createElement('button');visibility.type='button';visibility.className='btn';visibility.textContent='Show key';visibility.setAttribute('aria-pressed','false');el('key').after(visibility);visibility.onclick=()=>{const show=el('key').type==='password';el('key').type=show?'text':'password';visibility.textContent=show?'Hide key':'Show key';visibility.setAttribute('aria-pressed',String(show));};
  const warning=document.createElement('p');warning.id='key-warning';warning.style.color='var(--danger)';warning.setAttribute('role','status');el('key').closest('.row').after(warning);el('key').setAttribute('aria-describedby','key-warning');const checkKey=()=>{warning.textContent=el('key').value.length>0&&el('key').value.length<32?'This owner key is too short. Rotate it to at least 32 random characters in Vercel settings.':'';warning.hidden=!warning.textContent;};el('key').addEventListener('input',checkKey);checkKey();
  const coopPanel=document.createElement('section');coopPanel.innerHTML='<h2>Live co-op</h2><p>500 rooms and 5,000,000 messages per Singapore day. Disabling stops active rooms within one second of their next input; solo is unaffected.</p><button class="btn" id="coop-check">Check co-op</button><button class="btn" id="coop-toggle" hidden></button><p id="coop-admin-status" role="status"></p>';el('tab-stats').append(coopPanel);let coopEnabled=false;
  async function coopCall(enabled){const epoch=adminEpoch,b=el('coop-toggle');b.disabled=true;try{const r=await bounded('/api/coop',{method:enabled===undefined?'GET':'POST',headers:{'Content-Type':'application/json','X-Stats-Key':el('key').value.trim()},...(enabled===undefined?{}:{body:JSON.stringify({enabled})})}),j=await r.json();if(epoch!==adminEpoch)return;if(!r.ok)throw Error(j.error);coopEnabled=j.enabled;b.hidden=false;b.textContent=coopEnabled?'Disable co-op':'Enable co-op';el('coop-admin-status').textContent=(coopEnabled?'Enabled':'Resting')+' · '+j.rooms+' rooms · '+j.messages+' reserved messages today';}catch(e){el('coop-admin-status').textContent=e.message;}finally{b.disabled=false;}}
  el('coop-check').onclick=()=>coopCall();el('coop-toggle').onclick=()=>coopCall(!coopEnabled);
  const panel=el('tab-promo');panel.innerHTML=`<h2>Promo codes</h2><p class="dimtxt">Gifts for people you choose. No scores, badges or ranks change. Rewards stay on their device.</p>
  <form id="promo-create"><label for="new-code">Code</label><div class="row"><input id="new-code" required minlength="6" maxlength="16" pattern="[A-Za-z0-9]{6,16}" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="6–16 letters or numbers"><button class="btn" type="button" id="generate-code">Generate</button></div>
  <label>Cores <input id="reward-cores" type="number" min="0" max="100000" step="1" value="100" required></label><p class="dimtxt">0–100,000 cores per code. Add cosmetics below for a bundle.</p>
  <details><summary>Skins and Rumble parts</summary><fieldset id="reward-skins"><legend>Skins</legend></fieldset><fieldset id="reward-parts"><legend>Rumble parts</legend><p class="dimtxt">All 48 parts are already free. Gifts add them to the player's local gift collection; no existing choices become locked.</p></fieldset></details>
  <label>Max uses <select id="max-uses"><option value="1" selected>1</option><option value="10">10</option><option value="100">100</option><option value="0">Unlimited</option></select></label><p id="unlimited-warning" hidden style="color:var(--danger)" role="status">Unlimited: anyone with this code can claim it. Five claims per network per day still apply.</p>
  <label>Expiry (optional, Singapore time) <input id="code-expiry" type="datetime-local"></label><label>Private note <input id="code-note" maxlength="240" placeholder="Only you can see this"></label>
  <div class="sticky-save"><button class="btn btn-pop" id="promo-save">Save code</button></div></form><p id="promo-admin-msg" role="status" aria-live="polite"></p>
  <label>Search codes or notes <input id="promo-search" type="search" autocomplete="off"></label><div id="promo-list" aria-live="polite"></div>`;
  const usageWarning=()=>{const unlimited=el('max-uses').value==='0';el('unlimited-warning').hidden=!unlimited;el('max-uses').style.color=unlimited?'var(--danger)':'';};el('max-uses').onchange=usageWarning;el('promo-create').addEventListener('reset',()=>setTimeout(usageWarning,0));
  for(const [group,table]of [['skins',C.skins],['parts',C.parts]])for(const[id,name]of Object.entries(table)){const l=document.createElement('label'),i=document.createElement('input');i.type='checkbox';i.value=id;i.name=group;l.append(i,document.createTextNode(' '+name));el('reward-'+group).append(l);}
  const dialog=document.createElement('dialog');dialog.id='promo-delete';dialog.setAttribute('aria-labelledby','delete-title');dialog.innerHTML='<h2 id="delete-title">Delete code?</h2><p id="delete-copy"></p><p>Existing local rewards stay with players. This removes the code and its redemption hashes.</p><div class="actions"><button class="btn" id="delete-cancel">Cancel</button><button class="btn btn-danger" id="delete-confirm">Delete code</button><button class="btn" id="delete-close" aria-label="Close delete confirmation">×</button></div>';document.body.append(dialog);
  const status=t=>el('promo-admin-msg').textContent=t;
  async function call(data){const epoch=adminEpoch,r=await bounded('/api/promo',{method:'POST',headers:{'Content-Type':'application/json','X-Stats-Key':el('key').value.trim()},body:JSON.stringify(data)}),j=await r.json();if(epoch!==adminEpoch)throw Error('Admin locked.');if(!r.ok)throw Error(j.error||'Could not complete that action.');return j;}
  const date=t=>t?new Intl.DateTimeFormat('en-SG',{timeZone:'Asia/Singapore',dateStyle:'medium',timeStyle:'short'}).format(t)+' SGT':'No expiry';
  function paint(){const q=el('promo-search').value.trim().toLowerCase(),box=el('promo-list');box.replaceChildren();const visible=rows.filter(r=>(r.code+' '+r.note).toLowerCase().includes(q));if(!visible.length){box.textContent=rows.length?'No matching codes.':'No codes yet. Create your first gift above.';return;}
    for(const r of visible){const card=document.createElement('article');card.className='promo-row';const title=document.createElement('h3');title.textContent=r.code;card.append(title);const state=!r.enabled?'Disabled':r.expires&&r.expires<=Date.now()?'Expired':r.maxUses&&r.used>=r.maxUses?'Used up':'Enabled';
      for(const text of [C.describe(r.reward),`${r.used} / ${r.maxUses||'unlimited'} used · ${state}`,`Expiry: ${date(r.expires)}`,`Created: ${date(r.created)}`,r.note?'Private note: '+r.note:'No private note']){const p=document.createElement('p');p.textContent=text;card.append(p);}
      const actions=document.createElement('div');actions.className='actions';for(const[action,label]of [['copy','Copy code'],['share','Copy link'],['enable',r.enabled?'Disable':'Enable'],['delete','Delete']]){const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.action=action;b.dataset.code=r.code;b.className='btn'+(action==='delete'?' btn-danger':'');actions.append(b);}card.append(actions);box.append(card);
    }
  }
  async function list(){const epoch=adminEpoch;el('promo-list').setAttribute('aria-busy','true');status('Loading codes (up to 7 seconds)…');try{const j=await call({action:'list'});if(epoch!==adminEpoch)return;rows=j.items;paint();status('');}catch(e){if(epoch===adminEpoch)status(e.message);}finally{el('promo-list').removeAttribute('aria-busy');}}
  for(const b of document.querySelectorAll('[data-tab]'))b.onclick=()=>{for(const t of document.querySelectorAll('[data-tab]')){const active=t===b;t.setAttribute('aria-pressed',String(active));el('tab-'+t.dataset.tab).hidden=!active;}if(b.dataset.tab==='promo')list();};
  el('lock').onclick=()=>{adminEpoch++;el('key').value='';checkKey();el('key').type='password';visibility.textContent='Show key';visibility.setAttribute('aria-pressed','false');try{sessionStorage.removeItem('forkade-stats-key');}catch{}el('coop-admin-status').textContent='';el('coop-toggle').hidden=true;el('out').hidden=true;el('lock').hidden=true;el('go').textContent='Unlock';el('go').classList.add('btn-pop');rows=[];paint();el('promo-create').reset();for(const id of ['count-time','best-counts','period-counts','pending','mod','mod-history','forge-reports','chart','bars','tbody','ab-report'])el(id).replaceChildren();dialog.close();el('msg').textContent='Locked. Key removed from this tab.';el('key').focus();};
  el('generate-code').onclick=async e=>{const b=e.currentTarget;b.disabled=true;b.textContent='Generating…';status('Generating (up to 7 seconds)…');try{el('new-code').value=(await call({action:'generate'})).code;status('Code generated. Save it to activate.');}catch(e){status(e.message);}finally{b.disabled=false;b.textContent='Generate';}};
  el('new-code').oninput=()=>{el('new-code').value=el('new-code').value.toUpperCase();};
  el('promo-create').onsubmit=async e=>{e.preventDefault();const b=el('promo-save');b.disabled=true;b.textContent='Saving…';status('Saving (up to 7 seconds)…');const chosen=name=>[...panel.querySelectorAll('input[name="'+name+'"]:checked')].map(i=>i.value);
    try{const expiry=el('code-expiry').value;await call({action:'create',code:el('new-code').value,reward:{cores:Number(el('reward-cores').value),skins:chosen('skins'),parts:chosen('parts')},maxUses:Number(el('max-uses').value),expires:expiry?Date.parse(expiry+':00+08:00'):0,note:el('code-note').value});const code=el('new-code').value.toUpperCase();await list();el('promo-create').reset();status('✓ '+code+' saved. Copy a link below.');}catch(e){status(e.message);}finally{b.disabled=false;b.textContent='Save code';}};
  el('promo-search').oninput=paint;
  let deleting,deleteFocus;
  const close=()=>{dialog.close();deleteFocus?.focus();};el('delete-cancel').onclick=close;el('delete-close').onclick=close;dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();}};dialog.oncancel=()=>{deleteFocus?.focus();};
  el('delete-confirm').onclick=async e=>{const b=e.currentTarget;b.disabled=true;b.textContent='Deleting…';try{await call({action:'delete',code:deleting});close();await list();status('Code deleted. Existing rewards stay with players.');}catch(e){close();status(e.message);}finally{b.disabled=false;b.textContent='Delete code';}};
  el('promo-list').onclick=async e=>{const b=e.target.closest('button[data-action]');if(!b)return;const r=rows.find(r=>r.code===b.dataset.code);if(!r)return;
    if(b.dataset.action==='delete'){deleting=r.code;deleteFocus=b;el('delete-copy').textContent='Delete '+r.code+'? Players will no longer be able to redeem it.';dialog.showModal();el('delete-cancel').focus();return;}
    b.disabled=true;const label=b.textContent;b.textContent='Working…';try{if(b.dataset.action==='copy'||b.dataset.action==='share'){await navigator.clipboard.writeText(b.dataset.action==='copy'?r.code:'https://playforkade.com/?code='+r.code);b.textContent='✓ Copied';status('Copied. Share only with people you choose.');}else{await call({action:'enable',code:r.code,enabled:!r.enabled});await list();status(r.code+(r.enabled?' disabled.':' enabled.'));}}catch(e){status(e.message||'Copy failed. Select and copy the code above.');}finally{b.disabled=false;if(b.textContent==='Working…')b.textContent=label;}
  };
  // Sticky action leaves space for the on-screen keyboard.
  visualViewport?.addEventListener('resize',()=>{const keyboard=innerHeight-visualViewport.height>150;el('promo-save').parentElement.style.position=keyboard?'static':'';});
})();

function showOwnerCounts(counts) {
  const byId=id=>document.getElementById(id);
  byId('count-time').textContent='As of '+counts.asOf+' SGT · Usage counts enabled only (on by default)';
  function tile(icon,label,value,detail) {
    const card=document.createElement('div');
    card.className='card';
    for(const [tag,text] of [['i',icon],['b',value],['span',label],['small',detail]]){
      const field=document.createElement(tag);
      if(tag==='i'){
        const ns='http://www.w3.org/2000/svg';
        const svg=document.createElementNS(ns,'svg'), use=document.createElementNS(ns,'use');
        field.setAttribute('aria-hidden','true');
        svg.setAttribute('viewBox','0 0 24 24');
        use.setAttribute('href','#stat-'+icon);
        svg.append(use);
        field.append(svg);
      }else field.textContent=text;
      card.append(field);
      if(tag==='b'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
        const start=performance.now();
        requestAnimationFrame(function tick(now){
          const t=Math.max(0,Math.min(1,(now-start)/360));
          field.textContent=Math.round(t*value);
          if(t<1)requestAnimationFrame(tick);
        });
      }
    }
    return card;
  }
  byId('period-counts').replaceChildren(
    ...counts.visits.map((value,i)=>tile(['calendar','week','trend'][i],'Visits · '+['today','7 days','30 days'][i],value,'Anonymous visits including today, SGT.')),
    tile('flag','Reports waiting',counts.reports,'One per reported nickname awaiting review.')
  );
  byId('best-counts').replaceChildren(...counts.games.map(g=>tile('cup',g.game,g.bests,'Retained bests · all time')));
}
