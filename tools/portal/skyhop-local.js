  // Standalone game: local bests only. No economy, remote transport or daily modes.
  const ASSIST={},assist=()=>false,assistMode={preference:()=>false,record(){}},bonus={},gifts={},machine={},experiment={};
  const rewards={toasts:[],echoColor:()=>ECHO_COLOR,roundEnd:()=>0,cores:()=>0,add:()=>0,toast(){}};
  const stats={send(){},off:()=>true};
  const board={last:null,run:null,daily:null,begin(){this.last=null;this.run=null;this.daily=null;}};
