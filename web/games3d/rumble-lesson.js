/* Disposable practice simulation. Never records an online run or awards progress. */
(function(root,f){if(typeof module==='object'&&module.exports)module.exports=f(require('./rumble-v2-core'),require('../rumble-rules'));else root.RumbleLesson=f(root.RumbleV2,root.RumbleRules);})(globalThis,(V2,Rules)=>{
 const key='forkade-rumble-lesson';
 class Fight{
  constructor(hero='volt'){this.run=new V2.Run(42,Rules.config({stages:['brawl','brawl','brawl'],chaos:false,timer:30,palette:1}),{hero});this.phase=0;this.moved=0;this.watched=0;this.run.s.objects=[];this.run.saveStart();this.origin={...this.run.s.player};}
  step(input){if(this.phase===3||this.phase===0&&Math.hypot(input.x||0,input.z||0)<.1||this.phase===1&&!input.fire||this.phase===2&&!this.run.s.echoes.length)return;const r=this.run,p=r.s.player,before={x:p.x,z:p.z};p.inv=100;r.s.tick=Math.min(r.s.tick,r.stageLength-2);r.step({x:input.x,z:input.z,fire:this.phase>0&&!!input.fire});
   if(this.phase===0){this.moved+=Math.hypot(p.x-before.x,p.z-before.z);if(this.moved>=3){this.phase=1;const target={type:'drone',role:'tank',variant:0,x:p.x,z:p.z-3,y:0,hp:6,maxHp:6,cool:99999,faint:0};r.s.objects=[target];r.start.objects=JSON.parse(JSON.stringify(r.s.objects));}}
   else if(this.phase===1&&r.s.events.some(e=>e.type==='hit'||e.type==='critical'))this.phase=2;
   else if(this.phase===2&&r.s.echoes.length&&++this.watched>=Math.max(120,(r.s.logs[0]?.length||0)+30))this.phase=3;
  }
  fork(){if(this.phase!==2||this.run.s.echoes.length||this.run.s.log.length<30)return false;return this.run.fork();}
 }
 return {Fight,key,seen(storage){try{return (storage||localStorage).getItem(key)==='1';}catch{return false;}},remember(storage){try{(storage||localStorage).setItem(key,'1');}catch{}}};
});
