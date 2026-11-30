/* Portal-only solo adapter: retain local Rumble scores, cores and Road progression. */
window.RumbleOnline=class{
 constructor(F,core){this.F=F;this.core=core;this.ghosts=[];this.token=null;this.friendRace=false;}
 async prepare(config){if(this.F)this.F.board.last=null;this.options=RumbleV2Rules.options(this.core.options);this.day=new Date(Date.now()+28800000).toISOString().slice(0,10);return this.options.nightmare?RumbleV2Rules.weeklySeed():RumbleCore.dailySeed();}
 record(){} command(){}
 finish(){if(this.core.config)return;const F=this.F,s=this.core.s,best=!this.options.assist&&F?.scores.submit('rumble',s.score);if(F){F.board.run=null;F.board.daily=this.options.assist?null:this.day;F.board.assisted=this.options.assist;F.rewards.roundEnd('rumble',s.score,best);parent.refreshRewards();}}
};
window.RumbleCoop=class{constructor(){this.active=false;}close(){}frame(){}};
