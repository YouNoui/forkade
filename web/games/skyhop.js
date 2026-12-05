/* GAME 1 - Sky Hop : bouncy platformer climb */
(function () {
  const NE = Forkade, P = NE.palette, ART={ink:'#0b0a10',panel:'#142635',cyan:'#22e1ff',yellow:'#ffd84d',white:'#f1f3ff'}, C=[ART.cyan,ART.cyan,ART.yellow,ART.yellow];
  const HINT_KEY='forkade-hint-skyhop';let hintSeen=false;

  const TIME_KEY='forkade-skyhop-time-gaps';let timePreference=false;
  NE.skyhopTimeGaps={
    preference(){try{return localStorage.getItem(TIME_KEY)==='1';}catch(_){return timePreference;}},
    set(on){timePreference=!!on;try{localStorage.setItem(TIME_KEY,on?'1':'0');}catch(_){}}
  };

  class SkyHop extends NE.GameBase {
    constructor(){
      super();
      // Observe this instance's actual rewind pops, before restore changes the player.
      const step=this.rewind.step.bind(this.rewind);
      this.rewind.step=(want,dt)=>{
        const start={x:this.px,y:this.py-this.cam,air:!this.onGround},snap=step(want,dt);
        if(this.timeGaps){
          if(snap){if(!this.echoRewind)this.echoRewind={...start,duration:0};this.echoRewind.duration+=dt;}
          else if(this.echoRewind){
            const r=this.echoRewind;this.echoRewind=null;
            if(r.air&&r.duration+1e-9>=.3&&this.py-this.cam-r.y>=60){
              this.echo={x:r.x-32,y:r.y+24,w:64,h:1,life:4};NE.sfx.pickup();
            }
          }
        }
        return snap;
      };
    }
    frame(ctx,dt){if(this.routeOptions){if(!this.route)this.route=new NE.SkyHopRoute(this,this.routeOptions);this.route.frame(dt);return;}super.frame(ctx,dt);}
    configureRound(options){
      this.routeOptions=options.skyhopRoute?{...options.skyhopRoute,seed:options.seed}:null;
      if(this.routeOptions){this.W=560;this.H=900;this.timeGaps=true;this.unranked=true;this.roundModeClass="skyhop-route";this.roundLabel="Sky trail";return;}
      this.timeGaps=!options.daily&&NE.skyhopTimeGaps.preference();
      if(this.timeGaps&&!options.seed)NE.seed(Date.now()); // No ranked token: keep local generation rewindable.
      this.unranked=this.timeGaps;this.scoreId=this.timeGaps?'skyhop-time-gaps':this.id;
      this.roundLabel=this.timeGaps?'Time Gaps (beta)':'';
      this.roundModeClass=this.timeGaps?'time-gaps':'skyhop';
    }
    reset() {
      this.px = this.W / 2; this.py = this.H - 80;
      this.vx = 0; this.vy = 0; this.onGround = false;
      this.cam = 0; this.best = 0; this.score = 0; this.orbPts = 0;
      this.plats = [{ x: 0, y: this.H - 40, w: this.W, h: 40 }];
      this.orbs = []; this.lastX = this.W / 2; this.coyote = 0; this.buffer = 0;
      this.stage=0;
      this.echo=null;this.echoRewind=null;this.echoHint=false;this.timeGate=null;this.timeGateSerial=0;this.nextTimeGate=15;
      let y = this.H - 130;
      for (let i = 0; i < 40; i++) { this.addPlat(y); y -= this.gap(); }
      this.nextGate=120;this.elapsed=0;this.sparks=0;this.magnet=0;this.shield=1;this.goal=5;this.stage=0;this.land=0;this.rescues=0;
      // Presentation stays outside snapshots: no changes to classic state/RNG or rewind physics.
      this.hint=false;this.feel={life:0,x:0,y:0,kind:'land'};this.tipAge=0;
      try{hintSeen=hintSeen||!!localStorage.getItem(HINT_KEY);}catch(_){}
      this.skyTip=!hintSeen;
      this.state = "play";
    }
    cue(kind,x,y){
      this.feel={life:.24,x,y:y-this.cam,kind};
      const tones={land:[180,90],echo:[620,900],save:[260,660]};const tone=tones[kind];
      NE.sfx._tone?.(tone[0],.12,'sine',.055,tone[1]);
      if(!NE.settings?.reduceMotion)this.shake.add(kind==='save'?2:1);
    }
    tipLines(){
      const touch=typeof document!=='undefined'&&document.body.classList.contains('touch');
      return touch?['Hold ACT to jump higher · ◀ ▶ steer','Hold REW to undo a fall.']:['Hold Space / ↑ to jump · ← → steer','Hold R / Shift to undo a fall.'];
    }
    // jump reaches ~150px high; gaps stay well under that, and grow a little with height
    gap() { const normal=NE.rand(70, 95) + Math.min(15, this.best / 400); return NE.assist(this.id) ? normal * 0.8 : normal; }
    addPlat(y) {
      const w = Math.max(70, NE.rand(100, 170) - Math.min(50, this.best / 250));
      // keep each platform within a reachable sideways distance of the one below
      const cx = Math.max(20 + w / 2, Math.min(this.W - 20 - w / 2, this.lastX + NE.rand(-140, 140)));
      const x = cx - w / 2; this.lastX = cx;
      this.plats.push({ x, y, w, h: 18, home:x, kind:this.stage>=1&&NE.rng()<.3 ? 1 : this.stage>=2&&NE.rng()<.25 ? 2 : 0, phase:NE.rand(0,6.28), life:1 });
      if (NE.rng() < 0.5) this.orbs.push({ x: x + w / 2, y: y - 26, on: true });
    }
    addTimeGate(){
      const feet=this.py+16-this.cam;
      const a=this.plats.find(p=>(p.life===undefined||p.life>0)&&Math.abs(p.y-feet)<1);
      if(!a)return false;
      const cx=a.x+a.w/2,w=Math.max(110,a.w),id=++this.timeGateSerial;
      Object.assign(a,{x:Math.max(0,Math.min(this.W-w,cx-w/2)),w,kind:0,life:1,timeGate:id,gateExit:false});
      a.home=a.x;
      const gap=NE.rand(190,270),bw=NE.rand(110,170);
      const bx=Math.max(20+bw/2,Math.min(this.W-20-bw/2,a.x+a.w/2+NE.rand(-90,90)));
      const b={x:bx-bw/2,y:a.y-gap,w:bw,h:18,home:bx-bw/2,kind:0,phase:0,life:1,timeGate:id,gateExit:true};
      // Replace the pre-generated route above A: no intervening islands or sky-rush bridges.
      this.plats=this.plats.filter(p=>p.y>=a.y);
      const below=this.plats.filter(p=>p!==a).sort((p,q)=>p.y-q.y)[0];
      if(below)Object.assign(below,{kind:0,life:1,home:below.x,timeGate:id});
      this.plats.push(b);
      this.orbs=this.orbs.filter(o=>o.y>=a.y);this.lastX=bx;
      let y=b.y;for(let i=0;i<40;i++){y-=this.gap();this.addPlat(y);if(!i)Object.assign(this.plats.at(-1),{kind:0,timeGate:id});}
      this.timeGate={id,aY:a.y,bY:b.y,x:a.x+a.w/2,cleared:false};
      this.nextTimeGate=this.elapsed+NE.rand(12,18);
      try{if(!localStorage.getItem('forkade-skyhop-echo-hint')){this.echoHint=true;localStorage.setItem('forkade-skyhop-echo-hint','1');}}catch(_){if(!this.echoHintShown)this.echoHint=true;}
      this.echoHintShown=true;
      return true;
    }
    step(dt) {
      // A slow display must not shrink the two-jump reach below a 270px gate.
      if(this.timeGaps&&dt>1/60+1e-9){for(let left=dt;left>1e-9;){const slice=Math.min(left,1/60);this.step(slice);left-=slice;}return;}
      const I = this.input;
      if (this.state !== "play") { if (I.pressed.Enter || I.pressed.NumpadEnter) this.reset(); return; }
      this.feel.life=Math.max(0,this.feel.life-dt);
      if(this.skyTip){if(!hintSeen){hintSeen=true;try{localStorage.setItem(HINT_KEY,'1');}catch(_){}}this.tipAge+=dt;if(this.tipAge>=8)this.skyTip=false;}
      if(this.timeGaps){
        if(this.echo){this.echo.life=Math.max(0,this.echo.life-dt);if(!this.echo.life)this.echo=null;}
        if(this.elapsed>=this.nextTimeGate&&this.onGround&&this.rewind.energy>=.5&&(!this.timeGate||this.timeGate.cleared))this.addTimeGate();
      }
      this.elapsed+=dt;const stage=Math.floor(this.elapsed/35);if(stage!==this.stage){this.stage=stage;for(let i=0;i<this.plats.length;i++){const p=this.plats[i];if(p.h<30&&p.kind!==3&&!p.timeGate){p.home=p.x;p.kind=i%4===0?1:stage>1&&i%4===2?2:0;}}this.juice?.hit(this.W/2,120,stage===1?'Drift islands':stage===2?'Crumble islands':'High sky',true);}
      this.magnet=Math.max(0,this.magnet-dt);this.land=Math.max(0,this.land-dt);
      if(!this.timeGaps&&this.elapsed>=this.nextGate){this.nextGate+=120;const y=180-this.cam;this.plats.push({x:this.W*.12,y,w:this.W*.76,h:18,kind:3,life:1,home:this.W*.12,phase:0});for(let i=0;i<8;i++)this.orbs.push({x:this.W*(.18+i*.09),y:y-28,on:true});this.juice?.hit(this.W/2,150,'Sky gate · spark rush',true);}
      for(const p of this.plats){if(p.kind===1)p.x=Math.max(10,Math.min(this.W-p.w-10,p.home+Math.sin(this.elapsed*1.3+p.phase)*45));if(p.kind===2&&p.life<1)p.life-=dt;}
      const ax = (I.right() ? 1 : 0) - (I.left() ? 1 : 0);
      this.vx = ax * 320;
      // forgiving jump: press slightly early (buffer) or just after leaving a ledge (coyote)
      if (I.pressed.Space || I.pressed.KeyW || I.pressed.ArrowUp) this.buffer = 0.12;
      else this.buffer = Math.max(0, this.buffer - dt);
      this.coyote = this.onGround ? 0.09 : Math.max(0, this.coyote - dt);
      if ((this.buffer > 0 || I.keys.Space) && this.coyote > 0) {
        this.vy = -680; this.onGround = false; this.coyote = 0; this.buffer = 0; NE.sfx.jump();
        this.particles.emit(this.px, this.py + 16, P.cyan, { n: 10, angle: Math.PI / 2, spread: 1.2, speed: 3 });
      }
      this.vy += 1500 * dt;
      if (this.vy < 0 && !(I.keys.Space || I.keys.KeyW || I.keys.ArrowUp)) this.vy += 1400 * dt;  // tap = short hop, hold = full jump
      this.px = Math.max(16, Math.min(this.W - 16, this.px + this.vx * dt));
      this.py += this.vy * dt;

      this.onGround = false;
      if (this.vy >= 0) {
        const fx = this.px, fb = this.py + 16;
        for (const p of this.timeGaps&&this.echo?this.plats.concat(this.echo):this.plats) {
          const sy = p.y + this.cam;
          if (p.life!==undefined&&p.life<=0)continue;
          if (fx > p.x - 12 && fx < p.x + p.w + 12 &&
              fb >= sy && fb - this.vy * dt <= sy + 14) {
            if(!this.onGround&&this.vy>120){this.land=.14;if(!NE.settings?.reduceMotion)this.particles.emit(this.px,sy,ART.cyan,{n:8,speed:1.2,life:.24,angle:-Math.PI/2,spread:2.8});this.cue(p===this.echo?'echo':'land',this.px,sy);}
            this.py = sy - 16; this.vy = 0; this.onGround = true;if(p.kind===2&&p.life===1)p.life=.7;
            if(this.timeGaps){if(p===this.echo)this.echoHint=false;if(p!==this.echo&&this.timeGate&&p.y<=this.timeGate.bY)this.timeGate.cleared=true;}
          }
        }
      }
      // camera: once ECHO climbs above 42% of the screen, scroll the world down AND
      // move ECHO down with it, so he always stays in view
      if (this.py < this.H * 0.42) {
        const d = this.H * 0.42 - this.py;
        this.cam += d; this.py += d; this.best += d;
      }
      let top = Infinity; for (const p of this.plats) top = Math.min(top, p.y);
      if (top + this.cam > -40) this.addPlat(top - this.gap());
      let np=0;for(const p of this.plats)if(p.y+this.cam<this.H+60)this.plats[np++]=p;this.plats.length=np;

      for (const o of this.orbs){
        if(o.on&&this.magnet>0&&Math.hypot(o.x-this.px,o.y+this.cam-this.py)<140){o.x+=(this.px-o.x)*Math.min(1,dt*8);o.y+=(this.py-this.cam-o.y)*Math.min(1,dt*8);}
        if (o.on && Math.abs(o.x - this.px) < 22 && Math.abs(o.y + this.cam - this.py) < 22) {
          o.on = false; this.orbPts += 25; this.sparks++; this.shake.add(2); NE.sfx.pickup();this.juice?.hit(o.x,o.y+this.cam,'+25');
          if(this.sparks>=this.goal){this.orbPts+=50;this.goal+=5;this.magnet=8;this.juice?.hit(this.W/2,this.H*.35,'Spark goal +50 · magnet',true);}
          if(this.elapsed>=120&&this.sparks%10===0){this.shield=1;this.juice?.hit(this.W/2,this.H*.4,'Sky gate · shield',true);}
          this.particles.emit(o.x, o.y + this.cam, P.amber, { n: 16, speed: 4 });
        }
      }
      let no=0;for(const o of this.orbs)if(o.y+this.cam<this.H+40)this.orbs[no++]=o;this.orbs.length=no;
      this.score = ((this.best / 10) | 0) + this.orbPts;

      if(this.py>this.H-25&&this.vy>0&&this.shield){this.shield=0;this.rescues++;this.py=this.H-70;this.vy=this.timeGaps?-680:-780;if(this.timeGaps&&this.timeGate&&!this.timeGate.cleared)this.py=Math.max(this.py,this.timeGate.aY+this.cam-16);this.juice?.hit(this.px,this.py,'Shield save',true);this.shake.add(4);this.cue('save',this.px,this.py);}
      if (this.py > this.H + 40) { this.state = "over"; this.shake.add(8);this.juice?.hit(this.px,this.H-50,'Rewind next time',true,true); }
    }
    snapshot() {
      if (this.state !== "play") return null;
      const s = { run:[this.elapsed,this.sparks,this.magnet,this.shield,this.goal,this.stage,this.land,this.rescues,this.nextGate], v: [this.px, this.py, this.vx, this.vy, this.cam, this.best, this.score, this.onGround, this.lastX, this.coyote, this.buffer, this.orbPts],
               plats: this.plats.map(p => ({ ...p })), orbs: this.orbs.map(o => ({ ...o })) };
      if(this.timeGaps)s.timeGaps={next:this.nextTimeGate,serial:this.timeGateSerial,gate:this.timeGate?{...this.timeGate}:null};
      return s;
    }
    restore(s) {
      this.feel.life=0; // Do not replay impact flashes while travelling backwards.
      if(this.timeGaps&&s.timeGaps){this.nextTimeGate=s.timeGaps.next;this.timeGateSerial=s.timeGaps.serial;this.timeGate=s.timeGaps.gate?{...s.timeGaps.gate}:null;}
      [this.elapsed,this.sparks,this.magnet,this.shield,this.goal,this.stage,this.land,this.rescues,this.nextGate]=s.run;
      [this.px, this.py, this.vx, this.vy, this.cam, this.best, this.score, this.onGround, this.lastX, this.coyote, this.buffer, this.orbPts] = s.v;
      this.plats = s.plats.map(p => ({ ...p })); this.orbs = s.orbs.map(o => ({ ...o }));
    }
    render(ctx) {
      const still=!!NE.settings.reduceMotion,compact=this.W>this.H&&ctx.canvas?.clientWidth>0&&ctx.canvas.clientWidth<600,gateView=this.W>this.H&&this.timeGaps&&this.timeGate&&!this.timeGate.cleared;
      // A quiet altitude tint over the cached parallax clouds; no random draws or assets.
      ctx.fillStyle=this.stage<1?'rgba(11,10,16,.12)':this.stage<2?'rgba(10,28,45,.24)':'rgba(11,10,16,.38)';ctx.fillRect(0,0,this.W,this.H);
      if(this.timeGaps){
        if(this.echo){
          const e=this.echo,y=e.y+this.cam;ctx.save();ctx.globalAlpha=.45*Math.min(1,e.life/.8);
          NE.drawEcho(ctx,e.x+32,y-24,20,P.violet,1,0);
          ctx.globalAlpha=Math.min(1,e.life/.8);ctx.strokeStyle=P.violet;ctx.lineWidth=3;ctx.setLineDash([8,5]);
          ctx.beginPath();ctx.moveTo(e.x,y);ctx.lineTo(e.x+64,y);ctx.stroke();ctx.restore();
          NE.text(ctx,'ECHO',e.x+32,y+8,{size:compact?32:14,align:'center',color:P.violet,glow:false});
          ctx.fillStyle=P.violet;ctx.fillRect(e.x,y+(compact?48:28),64*Math.max(0,e.life/4),3);
        }
        if(this.echoHint&&this.timeGate&&!this.timeGate.cleared){
          const g=this.timeGate,y=g.aY-138+this.cam;ctx.save();ctx.globalAlpha=.45;ctx.strokeStyle=P.violet;ctx.lineWidth=2;ctx.setLineDash([8,5]);ctx.strokeRect(g.x-32,y,64,8);ctx.restore();
        }
      }
      for (const p of this.plats) {
        const sy=p.y+this.cam;if(sy < -35 || sy>this.H+35 || p.life<=0)continue;
        const color=C[p.kind||0];ctx.save();ctx.globalAlpha=p.life===undefined?1:Math.min(1,p.life*2);
        ctx.fillStyle=ART.panel;ctx.beginPath();ctx.moveTo(p.x,sy);ctx.lineTo(p.x+p.w,sy);ctx.lineTo(p.x+p.w-12,sy+24);ctx.lineTo(p.x+12,sy+24);ctx.closePath();ctx.fill();
        ctx.strokeStyle=color;ctx.lineWidth=2;ctx.stroke();ctx.fillStyle=ART.white;ctx.fillRect(p.x+2,sy,p.w-4,3);
        if(p.kind===2){ctx.strokeStyle=ART.yellow;ctx.beginPath();ctx.moveTo(p.x+p.w*.3,sy+3);ctx.lineTo(p.x+p.w*.4,sy+12);ctx.lineTo(p.x+p.w*.32,sy+22);ctx.stroke();}
        if(p.kind===1)NE.text(ctx,'↔',p.x+p.w/2,sy+5,{size:16,align:'center',color,glow:false});
        if(p.kind===2)NE.text(ctx,'!',p.x+p.w*.7,sy+5,{size:16,align:'center',color,glow:false});
        if(p.gateExit===false||p.gateExit===true)NE.text(ctx,p.gateExit?'B':'A',p.x+12,sy+5,{size:compact?32:14,color:ART.white,glow:false});ctx.restore();
      }
      for(const o of this.orbs)if(o.on){const y=o.y+this.cam;if(y<-40||y>this.H+40)continue;ctx.save();ctx.translate(o.x,y);ctx.rotate(Math.PI/4);ctx.fillStyle=ART.ink;ctx.fillRect(-10,-10,20,20);ctx.fillStyle=ART.yellow;ctx.fillRect(-7,-7,14,14);ctx.fillStyle=ART.ink;ctx.fillRect(-2,-2,4,4);ctx.restore();}
      if(this.feel.life>0&&!still){const f=this.feel,y=f.y+this.cam,t=1-f.life/.24;ctx.save();ctx.globalAlpha=(1-t)*.7;ctx.strokeStyle=f.kind==='echo'?P.violet:f.kind==='save'?ART.yellow:ART.white;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(f.x,y,18+t*22,f.kind==='save'?24+t*18:4+t*5,0,0,NE.TAU);ctx.stroke();ctx.restore();}
      this.world?.glow(ctx,this.px,this.py,48);
      ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(this.px,this.py+22,18,5,0,0,NE.TAU);ctx.fill();
      ctx.save();ctx.translate(this.px,this.py);const stretch=Forkade.settings.reduceMotion?0:Math.max(-.18,Math.min(.18,-this.vy/4000))-(this.land>0?.15:0);ctx.scale(1-stretch,1+stretch);NE.drawEcho(ctx,0,0,20,P.cyan,this.vx>=0?1:-1,this.elapsed);ctx.restore();
      if(this.shield){ctx.strokeStyle=ART.cyan;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(this.px-26,this.py-22);ctx.lineTo(this.px+26,this.py-22);ctx.lineTo(this.px+24,this.py+12);ctx.lineTo(this.px,this.py+32);ctx.lineTo(this.px-24,this.py+12);ctx.closePath();ctx.stroke();}
      // A rewound apex can be near y=110 in landscape; keep its landing surface uncovered.
      if(this.routeOptions)return; // The route has its own accessible goal, controls and result outside the canvas.
      ctx.fillStyle='rgba(11,10,16,.92)';ctx.fillRect(0,0,this.W,gateView?44:132);
      NE.text(ctx,this.score+' score',16,12,{size:32,glow:false});
      if(compact||gateView){
        NE.text(ctx,'◆ '+this.sparks+'/'+this.goal+' sparks',this.W-16,12,{size:32,align:'right',color:ART.yellow,glow:false});
        if(!gateView){NE.text(ctx,'Climb the islands. Rewind a fall.',16,52,{size:32,glow:false});
          NE.text(ctx,this.stage===0?'Sky 1 · ↔ moving at 35s':this.stage===1?'Sky 2 · ! crumble at 70s':'Sky '+(this.stage+1)+' · ↔ moving + ! crumble',16,92,{size:32,color:ART.cyan,glow:false});}
      }else{
      NE.text(ctx,Math.floor(this.best/10)+'m · Sky '+(this.stage+1),this.W-16,20,{size:20,align:'right',color:ART.cyan,glow:false});
      NE.text(ctx,'Climb the islands. Rewind a fall.',16,52,{size:20,glow:false});
      NE.text(ctx,'◆ '+this.sparks+'/'+this.goal+' sparks · +50',16,80,{size:16,color:ART.yellow,glow:false});
      NE.text(ctx,this.magnet>0?'Magnet '+Math.ceil(this.magnet)+'s':this.shield?'Shield ready':'Shield used',this.W-16,80,{size:16,align:'right',glow:false});
      const ramp=this.stage===0?'Next: ↔ moving at 35s':this.stage===1?'↔ Moving · ! crumble at 70s':'↔ Moving + ! crumble';
      NE.text(ctx,ramp,16,108,{size:16,color:ART.cyan,glow:false});
      }
      if(!gateView){ctx.fillStyle=ART.cyan;ctx.fillRect(16,129,(this.W-32)*Math.min(1,this.elapsed/70),3);}
      if(this.skyTip&&this.state==='play'&&!this.echoHint){const y=this.H-(compact?184:156),line=compact?36:24;ctx.fillStyle='rgba(11,10,16,.94)';ctx.fillRect(12,y,this.W-24,line*2+16);this.tipLines().forEach((text,i)=>NE.text(ctx,text,this.W/2,y+8+i*line,{size:compact?32:20,align:'center',glow:false}));}
      if(this.state==='over'){NE.banner(ctx,this.W,this.H,'Sky run complete',Math.floor(this.best/10)+'m · '+this.sparks+' sparks · combo '+(this.juice?.best||0));const best=NE.scores.get(this.scoreId||this.id);NE.text(ctx,best>this.score?(best-this.score)+' points to your best':'Your best flight',this.W/2,this.H/2+130,{size:18,align:'center',glow:false});}
      if(this.timeGaps&&this.echoHint&&!this.timeGate?.cleared&&this.state==='play'){
        const y=this.py>this.H*.6?144:this.H-200,line=compact?36:28;
        ctx.save();ctx.fillStyle='rgba(11,10,16,.94)';ctx.fillRect(12,y,this.W-24,line*3+16);ctx.restore();
        const touch=typeof document!=='undefined'&&document.body.classList.contains('touch');
        NE.text(ctx,touch?'Jump, then hold the rewind button':'Jump, then hold rewind at the top.',this.W/2,y+8,{size:compact?32:20,align:'center',glow:false});
        NE.text(ctx,touch?'at the top. Your echo stays.':'Your echo stays. Land on it.',this.W/2,y+8+line,{size:compact?32:20,align:'center',glow:false});
        if(touch)NE.text(ctx,'Land on it.',this.W/2,y+8+line*2,{size:compact?32:20,align:'center',glow:false});
      }
      if(this.timeGaps&&this.echo&&!this.echoHint)NE.text(ctx,'Echo: land, then jump · '+this.echo.life.toFixed(1)+'s',this.W/2,this.H-88,{size:compact?32:16,align:'center',color:P.violet,glow:false});
    }
  }
  NE.register("skyhop",
    { polished:true, scene:"clouds", world:["#0b0a10","#142f42","#22e1ff"], music:{root:164.81,tempo:112,wave:"triangle"}, hint:"Hold jump · steer left / right", touch: "lr", title: "Sky Hop", genre: "Platformer", color: P.cyan,
      desc: "Ride floating sky islands, gather sparks and unlock a magnet. Your shield saves one fall; rewind saves the next." },
    SkyHop);
})();
