  // Portal-only transport replacement. Gameplay, rewards and storage stay original.
  const stats = { off(){return true;}, send(){} };
  const board = {
    last:null,run:null,daily:null,
    begin(game,daily=null,assisted=false){this.last=null;this.daily=daily;this.assisted=assisted;this.run=null;},
    pid(){return '';},
    async top(){return {top:[],count:0,me:null};},
    async post(){throw Error('Scores stay on this device.');},
    async report(){throw Error('Online rankings are not included.');},
    async forget(){return {ok:true};}
  };
