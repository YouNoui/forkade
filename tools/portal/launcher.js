/* Included only in the CrazyGames artifact, after the original local UI is ready. */
(()=>{
 const F=Forkade,hide=selector=>document.querySelectorAll(selector).forEach(e=>e.hidden=true);
 hide('#open-ranks,#ranks,#pb-name,#pb-post,#pb-share,#pb-percent,#daily-claim,#installbar,#ios-install,#install,#dlbox,#hero-build,.card.make,.legal,#settings .nick');
 document.querySelectorAll('[data-setting="analytics"]').forEach(e=>{const label=e.closest('label');label.nextElementSibling?.remove();label.nextElementSibling?.remove();label.remove();});
 const privacy='No accounts, no ads of our own, no trackers. Progress and settings stay on this device.';
 document.querySelectorAll('.privacy-line,.nodata').forEach(e=>e.textContent=privacy);
 document.querySelector('#settings .sheet > .hint').textContent=privacy;
 document.querySelectorAll('#settings .nick + .hint').forEach(e=>e.remove());
 document.querySelectorAll('a[href]').forEach(a=>{if(a.getAttribute('href').startsWith('fair.html'))a.setAttribute('href','fair.html');else a.remove();});
 // The existing hero remains a playable part of this collection, not an external promotion.
 const loop=document.getElementById('rumble-loop');loop?.pause();loop?.removeAttribute('src');
 const assist=document.getElementById('assist-description');
 if(assist)assist.parentElement.querySelectorAll('p').forEach(p=>{p.textContent=p.textContent.replace('cannot post scores or unlock badges','cannot unlock badges');});
 document.getElementById('skyhop-start-help').nextElementSibling.textContent='This device · fixed for the round. Normal cores, separate local best; no badges. Daily stays classic.';
 document.getElementById('skyhop-time-gaps-help').textContent=document.getElementById('skyhop-time-gaps-help').textContent.replace('no Post or badges','no badges');
 F.settings.analytics=false;
})();
