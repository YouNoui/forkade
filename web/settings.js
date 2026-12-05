(function () {
  let saved = {}; try { saved = JSON.parse(localStorage.getItem('forkade-settings') || '{}'); } catch (_) {}
  if(!saved||typeof saved!=='object'||Array.isArray(saved))saved={};
  const deviceMotion=matchMedia('(prefers-reduced-motion: reduce)');
  const settings = Object.assign({ mute: false, volume: 0.6, reduceMotion: deviceMotion.matches,
    colourBlind: false, vibration: true, analytics: true }, saved);
  delete settings.ranked;
  settings.volume = Math.max(0, Math.min(1, Number(settings.volume) || 0));
  window.ForkadeSettings = settings;
  settings.motionOverride=Object.hasOwn(saved,'motionOverride')?!!saved.motionOverride:Object.hasOwn(saved,'reduceMotion');
  if(!settings.motionOverride)settings.reduceMotion=deviceMotion.matches;
  deviceMotion.addEventListener('change',()=>{if(!settings.motionOverride){settings.reduceMotion=deviceMotion.matches;settings.save();}});
  settings.save = function () {
    if(settings.reduceMotion!==deviceMotion.matches)settings.motionOverride=true;
    try { localStorage.setItem('forkade-settings', JSON.stringify(settings)); } catch (_) {}
    document.documentElement.classList.toggle('reduce-motion', !!settings.reduceMotion);
    if (window.Forkade) { Forkade.sfx.muted = settings.mute; Forkade.sfx.applyVolume(); }
    dispatchEvent(new Event('forkade-settings'));
  };
  settings.save();
})();
