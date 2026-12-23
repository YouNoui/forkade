/* Owner-only controls; no key in a URL, persistent storage, or an HTML attribute. */
(()=>{'use strict';const C=ForkadePromoCatalog,el=id=>document.getElementById(id);let rows=[];
  el('key').setAttribute('aria-label',adminText('key'));el('key').placeholder=adminText('key');
  const visibility=document.createElement('button');visibility.type='button';visibility.className='btn';visibility.textContent=adminText('show');visibility.setAttribute('aria-pressed','false');el('key').after(visibility);visibility.onclick=()=>{const show=el('key').type==='password';el('key').type=show?'text':'password';visibility.textContent=show?adminText('hide'):adminText('show');visibility.setAttribute('aria-pressed',String(show));};
  const warning=document.createElement('p');warning.id='key-warning';warning.style.color='var(--danger)';warning.setAttribute('role','status');el('key').closest('.row').after(warning);el('key').setAttribute('aria-describedby','key-warning');const checkKey=()=>{warning.textContent=el('key').value.length>0&&el('key').value.length<32?adminText('short'):'';warning.hidden=!warning.textContent;};el('key').addEventListener('input',checkKey);checkKey();
  const coopPanel=document.createElement('section');coopPanel.innerHTML='<h2><arcade-label msg="admin.coop"></arcade-label></h2><p><arcade-label msg="admin.quota"></arcade-label></p><button class="btn" id="coop-check"><arcade-label msg="admin.check"></arcade-label></button><button class="btn" id="coop-toggle" hidden></button><p id="coop-admin-status" role="status"></p>';el('tab-stats').append(coopPanel);let coopEnabled=false;
  async function coopCall(enabled){const epoch=adminEpoch,b=el('coop-toggle');b.disabled=true;try{const r=await bounded('/api/coop',{method:enabled===undefined?'GET':'POST',headers:{'Content-Type':'application/json','X-Stats-Key':el('key').value.trim()},...(enabled===undefined?{}:{body:JSON.stringify({enabled})})}),j=await r.json();if(epoch!==adminEpoch)return;if(!r.ok)throw Error(j.error);coopEnabled=j.enabled;b.hidden=false;b.textContent=coopEnabled?adminText('disableCo'):adminText('enableCo');el('coop-admin-status').textContent=adminText('status',{state:adminText(coopEnabled?'active':'rest'),rooms:j.rooms,messages:j.messages});}catch(e){el('coop-admin-status').textContent=adminText('failed');}finally{b.disabled=false;}}
  el('coop-check').onclick=()=>coopCall();el('coop-toggle').onclick=()=>coopCall(!coopEnabled);
  const panel=el('tab-promo');panel.innerHTML=`<h2><arcade-label msg="admin.promo"></arcade-label></h2><p class="dimtxt"><arcade-label msg="admin.gift"></arcade-label></p>
  <form id="promo-create"><label for="new-code"><arcade-label msg="admin.code"></arcade-label></label><div class="row"><input id="new-code" required minlength="6" maxlength="16" pattern="[A-Za-z0-9]{6,16}" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="${adminText('example')}"><button class="btn" type="button" id="generate-code"><arcade-label msg="admin.generate"></arcade-label></button></div>
  <label><arcade-label msg="admin.cores"></arcade-label> <input id="reward-cores" type="number" min="0" max="100000" step="1" value="100" required></label><p class="dimtxt"><arcade-label msg="admin.bundle"></arcade-label></p>
  <details><summary><arcade-label msg="admin.looks"></arcade-label></summary><fieldset id="reward-skins"><legend><arcade-label msg="admin.skins"></arcade-label></legend></fieldset><fieldset id="reward-parts"><legend><arcade-label msg="admin.parts"></arcade-label></legend><p class="dimtxt"><arcade-label msg="admin.free"></arcade-label></p></fieldset></details>
  <label><arcade-label msg="admin.uses"></arcade-label> <select id="max-uses"><option value="1" selected>1</option><option value="10">10</option><option value="100">100</option><option value="0"><arcade-label msg="admin.unlimited"></arcade-label></option></select></label><p id="unlimited-warning" hidden style="color:var(--danger)" role="status"><arcade-label msg="admin.all"></arcade-label></p>
  <label><arcade-label msg="admin.expiry"></arcade-label> <input id="code-expiry" type="datetime-local"></label><label><arcade-label msg="admin.private"></arcade-label> <input id="code-note" maxlength="240" placeholder="${adminText('only')}"></label>
  <div class="sticky-save"><button class="btn btn-pop" id="promo-save"><arcade-label msg="admin.save"></arcade-label></button></div></form><p id="promo-admin-msg" role="status" aria-live="polite"></p>
  <label><arcade-label msg="admin.search"></arcade-label> <input id="promo-search" type="search" autocomplete="off"></label><div id="promo-list" aria-live="polite"></div>`;
  const usageWarning=()=>{const unlimited=el('max-uses').value==='0';el('unlimited-warning').hidden=!unlimited;el('max-uses').style.color=unlimited?'var(--danger)':'';};el('max-uses').onchange=usageWarning;el('promo-create').addEventListener('reset',()=>setTimeout(usageWarning,0));
  for(const [group,table]of [['skins',C.skins],['parts',C.parts]])for(const id of Object.keys(table)){const l=document.createElement('label'),i=document.createElement('input');i.type='checkbox';i.value=id;i.name=group;l.append(i,document.createTextNode(' '+ArcadeText.cosmetic(id)));el('reward-'+group).append(l);}
  const dialog=document.createElement('dialog');dialog.id='promo-delete';dialog.setAttribute('aria-labelledby','delete-title');dialog.innerHTML='<h2 id="delete-title"><arcade-label msg="admin.ask"></arcade-label></h2><p id="delete-copy"></p><p><arcade-label msg="admin.keep"></arcade-label></p><div class="actions"><button class="btn" id="delete-cancel"><arcade-label msg="docs.cancel"></arcade-label></button><button class="btn btn-danger" id="delete-confirm"><arcade-label msg="admin.delete"></arcade-label></button><button class="btn" id="delete-close">×</button></div>';document.body.append(dialog);el('delete-close').setAttribute('aria-label',adminText('close'));
  const status=t=>el('promo-admin-msg').textContent=t;
  async function call(data){const epoch=adminEpoch,r=await bounded('/api/promo',{method:'POST',headers:{'Content-Type':'application/json','X-Stats-Key':el('key').value.trim()},body:JSON.stringify(data)}),j=await r.json();if(epoch!==adminEpoch)throw Error(adminText('denied'));if(!r.ok)throw Error(j.error||adminText('failed'));return j;}
  const date=t=>t?new Intl.DateTimeFormat(ArcadeText.lang,{numberingSystem:'latn',timeZone:'Asia/Singapore',dateStyle:'medium',timeStyle:'short'}).format(t)+' SGT':adminText('never');
  function paint(){const q=el('promo-search').value.trim().toLowerCase(),box=el('promo-list');box.replaceChildren();const visible=rows.filter(r=>(r.code+' '+r.note).toLowerCase().includes(q));if(!visible.length){box.textContent=rows.length?adminText('none'):adminText('first');return;}
    for(const r of visible){const card=document.createElement('article');card.className='promo-row';const title=document.createElement('h3');title.textContent=r.code;card.append(title);const state=!r.enabled?adminText('disabled'):r.expires&&r.expires<=Date.now()?adminText('expired'):r.maxUses&&r.used>=r.maxUses?adminText('used'):adminText('active');
      for(const text of [new Intl.ListFormat(ArcadeText.lang).format([
        r.reward.cores ? ArcadeText.cores('count',r.reward.cores) : '',
        ...(r.reward.skins||[]).map(ArcadeText.cosmetic), ...(r.reward.parts||[]).map(ArcadeText.cosmetic)
      ].filter(Boolean)),adminText('times',{used:r.used,max:r.maxUses||adminText('unlimited'),state}),adminText('until',{date:date(r.expires)}),adminText('made',{date:date(r.created)}),r.note?adminText('noteValue',{note:r.note}):adminText('noNote')]){const p=document.createElement('p');p.textContent=text;card.append(p);}
      const actions=document.createElement('div');actions.className='actions';for(const[action,label]of [['copy',adminText('copy')],['share',adminText('link')],['enable',r.enabled?adminText('disable'):adminText('enable')],['delete',adminText('del')]]){const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.action=action;b.dataset.code=r.code;b.className='btn'+(action==='delete'?' btn-danger':'');actions.append(b);}card.append(actions);box.append(card);
    }
  }
  async function list(){const epoch=adminEpoch;el('promo-list').setAttribute('aria-busy','true');status(adminText('waiting'));try{const j=await call({action:'list'});if(epoch!==adminEpoch)return;rows=j.items;paint();status('');}catch(e){if(epoch===adminEpoch)status(adminText('failed'));}finally{el('promo-list').removeAttribute('aria-busy');}}
  for(const b of document.querySelectorAll('[data-tab]'))b.onclick=()=>{for(const t of document.querySelectorAll('[data-tab]')){const active=t===b;t.setAttribute('aria-pressed',String(active));el('tab-'+t.dataset.tab).hidden=!active;}if(b.dataset.tab==='promo')list();};
  el('lock').onclick=()=>{adminEpoch++;el('key').value='';checkKey();el('key').type='password';visibility.textContent=adminText('show');visibility.setAttribute('aria-pressed','false');try{sessionStorage.removeItem('forkade-stats-key');}catch{}el('coop-admin-status').textContent='';el('coop-toggle').hidden=true;el('out').hidden=true;el('lock').hidden=true;el('go').textContent=adminText('unlock');el('go').classList.add('btn-pop');rows=[];paint();el('promo-create').reset();for(const id of ['count-time','best-counts','period-counts','pending','mod','mod-history','forge-reports','chart','bars','tbody','ab-report'])el(id).replaceChildren();dialog.close();el('msg').textContent=adminText('locked');el('key').focus();};
  el('generate-code').onclick=async e=>{const b=e.currentTarget;b.disabled=true;b.textContent=adminText('generating');status(adminText('waiting'));try{el('new-code').value=(await call({action:'generate'})).code;status(adminText('generated'));}catch(e){status(adminText('failed'));}finally{b.disabled=false;b.textContent=adminText('generate');}};
  el('new-code').oninput=()=>{el('new-code').value=el('new-code').value.toUpperCase();};
  el('promo-create').onsubmit=async e=>{e.preventDefault();const b=el('promo-save');b.disabled=true;b.textContent=ArcadeText.t('picker.saving');status(adminText('waiting'));const chosen=name=>[...panel.querySelectorAll('input[name="'+name+'"]:checked')].map(i=>i.value);
    try{const expiry=el('code-expiry').value;await call({action:'create',code:el('new-code').value,reward:{cores:Number(el('reward-cores').value),skins:chosen('skins'),parts:chosen('parts')},maxUses:Number(el('max-uses').value),expires:expiry?Date.parse(expiry+':00+08:00'):0,note:el('code-note').value});const code=el('new-code').value.toUpperCase();await list();el('promo-create').reset();status(adminText('saved',{code}));}catch(e){status(adminText('failed'));}finally{b.disabled=false;b.textContent=adminText('save');}};
  el('promo-search').oninput=paint;
  let deleting,deleteFocus;
  const close=()=>{dialog.close();deleteFocus?.focus();};el('delete-cancel').onclick=close;el('delete-close').onclick=close;dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();}};dialog.oncancel=()=>{deleteFocus?.focus();};
  el('delete-confirm').onclick=async e=>{const b=e.currentTarget;b.disabled=true;b.textContent=adminText('deleting');try{await call({action:'delete',code:deleting});close();await list();status(adminText('deleted'));}catch(e){close();status(adminText('failed'));}finally{b.disabled=false;b.textContent=adminText('delete');}};
  el('promo-list').onclick=async e=>{const b=e.target.closest('button[data-action]');if(!b)return;const r=rows.find(r=>r.code===b.dataset.code);if(!r)return;
    if(b.dataset.action==='delete'){deleting=r.code;deleteFocus=b;el('delete-copy').textContent=adminText('stop',{code:r.code});dialog.showModal();el('delete-cancel').focus();return;}
    b.disabled=true;const label=b.textContent;b.textContent=adminText('working');try{if(b.dataset.action==='copy'||b.dataset.action==='share'){await navigator.clipboard.writeText(b.dataset.action==='copy'?r.code:'https://playforkade.com/?code='+r.code);b.textContent='✓ Copied';status(adminText('copied'));}else{await call({action:'enable',code:r.code,enabled:!r.enabled});await list();status(adminText(r.enabled?'off':'on',{code:r.code}));}}catch(e){status(adminText('copyFailed'));}finally{b.disabled=false;if(b.textContent===adminText('working'))b.textContent=label;}
  };
  // Sticky action leaves space for the on-screen keyboard.
  visualViewport?.addEventListener('resize',()=>{const keyboard=innerHeight-visualViewport.height>150;el('promo-save').parentElement.style.position=keyboard?'static':'';});
})();

function showOwnerCounts(counts) {
  const byId=id=>document.getElementById(id);
  byId('count-time').textContent=adminText('asOf',{date:new Intl.DateTimeFormat(ArcadeText.lang,{timeZone:'Asia/Singapore',timeStyle:'medium',numberingSystem:'latn'}).format(new Date('2000-01-01T'+counts.asOf+'+08:00'))});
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
      }else field.textContent=typeof text==='number'?num(text):text;
      card.append(field);
      if(tag==='b'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
        const start=performance.now();
        requestAnimationFrame(function tick(now){
          const t=Math.max(0,Math.min(1,(now-start)/360));
          field.textContent=num(Math.round(t*value));
          if(t<1)requestAnimationFrame(tick);
        });
      }
    }
    return card;
  }
  byId('period-counts').replaceChildren(
    ...counts.visits.map((value,i)=>tile(['calendar','week','trend'][i],adminText(['today','week','month'][i]),value,adminText('anon'))),
    tile('flag',adminText('queue'),counts.reports,adminText('one'))
  );
  byId('best-counts').replaceChildren(...counts.games.map(g=>tile('cup',g.game,g.bests,adminText('bests'))));
}
