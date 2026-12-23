// Select the dictionary synchronously, before the launcher creates any controls.
(function(root) {
  function language(packs, cookie, saved) {
    const value = /(?:^|;\s*)world_v1=([^;]+)/.exec(cookie)?.[1] || saved || '';
    const code = value.split('.')[0];
    return Object.hasOwn(packs, code) ? code : 'en';
  }
  function create(packs, code) {
    const lang = code === 'zh' ? 'zh-CN' : code;
    const dir = code === 'ar' ? 'rtl' : 'ltr';
    const numbers = new Intl.NumberFormat(lang, {numberingSystem:'latn'});
    const counts = new Intl.PluralRules(lang);
    const number = n => numbers.format(n);
    const messages = packs[code];
    function t(key, values={}) {
      if (!Object.hasOwn(messages,key)) throw Error('Missing arcade message ' + key);
      return messages[key].replace(/\{(\w+)\}/g, (_,name) => {
        const value = values[name];
        if (value === undefined) throw Error('Missing variable '+name+' for '+key);
        return typeof value === 'number' ? number(value) : String(value);
      });
    }
    function cores(key,n) {
      const form = counts.select(n);
      const suffix = form === 'other' ? '' : form[0].toUpperCase()+form.slice(1);
      return t('wallet.'+key+suffix,{n});
    }
    const picker = Object.fromEntries(Object.entries(packs).map(([c,pack])=>
      [c,Object.keys(pack).filter(k=>k.startsWith('picker.')).map(k=>pack[k])]));
    function cosmetic(id) {
      const key='cosmetic.'+id.replace(':','.');
      if(Object.hasOwn(messages,key)) return t(key);
      if(Object.hasOwn(root.ForkadePromoCatalog?.skins||{},id)) return t('locker.'+id);
      return id;
    }
    function gift(reward) {
      const items=[...(reward.skins||[]),...(reward.parts||[])].map(cosmetic);
      if(reward.cores) items.unshift('+'+cores('count',reward.cores));
      return new Intl.ListFormat(lang).format(items);
    }
    return {code,lang,dir,t,number,cores,picker,cosmetic,gift};
  }
  if(typeof document==='undefined') {
    module.exports={create,language};
    return;
  }
  let cookie='', saved='';
  try { cookie=document.cookie; } catch {}
  try { saved=localStorage.getItem('world_v1'); } catch {}
  const packs=root.ArcadeMessages;
  const ui=create(packs,language(packs,cookie,saved));
  document.documentElement.lang=ui.lang;
  document.documentElement.dir=ui.dir;
  document.documentElement.dataset.world=ui.code;
  root.ArcadeText=ui;
  const style=document.documentElement.style;
  style.setProperty('--game-lock-label', JSON.stringify(ui.t('flag.lock')));
  style.setProperty('--changed-label', JSON.stringify(ui.t('flag.changed')));
  // The parser constructs each label from its message key. Never read or rewrite page text.
  customElements.define('arcade-label', class extends HTMLElement {
    connectedCallback() {
      if(!this.firstChild) this.append(ui.t(this.getAttribute('msg'),{base:'Forkade.GameBase',snapshot:'snapshot()'}));
    }
  });
})(globalThis);
