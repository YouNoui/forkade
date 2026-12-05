/* Local-only, deterministic home state. No transport or game RNG. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ForkadePlayModel=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){'use strict';
 const VERSION=1,SKY_LEVELS=6,MAX_TRACE=5400;
 function hash(text){let n=2166136261;for(const c of text)n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0;}
 function progress(value,max=20){let n=0;if(value?.version===1&&Array.isArray(value.done))while(n<max&&value.done.includes(n+1))n++;return n;}
 function next(game,saves){const max=game==='skyhop'?SKY_LEVELS:20;return {game,level:Math.min(max,progress(saves[game],max)+1)};}
 function resume(last,saves){const game=['skyhop','demo','breaker'].includes(last)?last:progress(saves.breaker)?'breaker':progress(saves.demo)?'demo':'skyhop';return next(game,saves);}
 function playlist(date){if(!/^\d{4}-\d{2}-\d{2}$/.test(date))throw Error('Invalid playlist date');const n=hash('today3-v1:'+date),list=[{game:'skyhop',level:2+n%3},{game:'demo',level:1+(n>>>4)%4},{game:'breaker',level:1+(n>>>8)%4}];const shift=n%3;return {version:VERSION,date,stages:list.slice(shift).concat(list.slice(0,shift))};}
 function trace(value){if(!value||value.version!==1||!/^\d{4}-\d{2}-\d{2}$/.test(value.date)||!Number.isFinite(value.score)||value.score<0||!Array.isArray(value.points)||value.points.length<2||value.points.length>MAX_TRACE)return null;let t=-1;for(const p of value.points){if(!Array.isArray(p)||p.length!==4||!p.every(Number.isFinite)||p[0]<=t||p[0]>86400||p[1]<0||p[1]>1||Math.abs(p[2])>100000||p[3]<0||p[3]>3)return null;t=p[0];}return value;}
 function yesterday(value,date){const v=trace(value);return v?.date===date?v:null;}
 return {VERSION,SKY_LEVELS,MAX_TRACE,hash,progress,next,resume,playlist,trace,yesterday};
});
