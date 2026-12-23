/* ==========================================================================
   FORKADE  --  engine.js   (shared browser toolkit)

   One small canvas engine behind every game. One hero (ECHO), one neon
   look, one twist (REWIND). Classic <script> (no modules) so it hosts as
   plain static files and runs from file:// too.

   A game registers itself with:
       Forkade.register("id", {title, genre, color, desc}, GameClass)
   where GameClass extends Forkade.GameBase and implements
   step(dt), render(ctx), snapshot(), restore(snap), reset().
   ========================================================================== */
(function (global) {
  "use strict";

  // Headless simulations can run without loading the browser UI.
  const ui = global.ArcadeText;
  const hud = (key,values) => ui?.t('hud.'+key,values) ?? '';
  const number = n => ui ? ui.number(n) : String(n);
  const tierName = id => ui?.t('locker.'+id) ?? id;
  function rewardLine([kind,count,note]) {
    const label = {daily:'daily.title', round:'hud.round', 'new best':'hud.high', starter:'fair.starter'}[kind];
    const name = label ? ui?.t(label) : tierName(kind);
    return (name ?? kind)+' +'+number(count)+(note ? ' ('+note+')' : '');
  }
  const palette = {
    bg: "#06051a", bg2: "#16113d", ink: "#f1f3ff", dim: "#8d92bd",
    cyan: "#22e4ff", magenta: "#ff3ea5", lime: "#9dff57", amber: "#ffb23f",
    red: "#ff4f6e", violet: "#a07bff", white: "#ffffff",
  };
  const ECHO_COLOR = palette.cyan;
  const TAU = Math.PI * 2;
  const settings = global.ForkadeSettings || { volume: 0.6, mute: false, reduceMotion: false };
  let rngState = null;
  function seed(value) { rngState = value == null ? null : Array.from(String(value)).reduce((h,c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261); }
  function rng() { if (rngState == null) return Math.random(); let t = rngState = (rngState + 0x6D2B79F5) >>> 0;
    t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  const rand = (a, b) => a + rng() * (b - a);
  const fxrand = (a, b) => a + Math.random() * (b - a);
  function symbol(ctx, index, x, y, size=14) {
    if (!settings.colourBlind) return;
    text(ctx, ['●','■','▲','◆','★','+'][index % 6], x, y - size/2, { size, color: '#06051a', align: 'center', glow: false });
  }

  /* ----------------------------------------------------------- drawing --- */
  function glowRect(ctx, color, x, y, w, h, r = 6, line = 0) {
    ctx.save();
    ctx.shadowColor = color; ctx.shadowBlur = 16;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
    if (line) { ctx.lineWidth = line; ctx.strokeStyle = color; ctx.stroke(); }
    else { ctx.fillStyle = color; ctx.fill(); }
    ctx.restore();
  }
  function glowCircle(ctx, color, x, y, r, line = 0) {
    ctx.save();
    ctx.shadowColor = color; ctx.shadowBlur = 16;
    ctx.beginPath(); ctx.arc(x, y, Math.max(0.5, r), 0, TAU);
    if (line) { ctx.lineWidth = line; ctx.strokeStyle = color; ctx.stroke(); }
    else { ctx.fillStyle = color; ctx.fill(); }
    ctx.restore();
  }
  function glowLine(ctx, color, x1, y1, x2, y2, w = 2) {
    ctx.save();
    ctx.shadowColor = color; ctx.shadowBlur = 12;
    ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.restore();
  }

  function drawEcho(ctx, cx, cy, size = 16, color = ECHO_COLOR, face = 1, t = 0) {
    if (color === ECHO_COLOR && typeof rewards !== "undefined") color = rewards.echoColor(t);
    cy += Math.sin(t * 4) * size * 0.08;
    const s = size;
    glowRect(ctx, color, cx - s * 0.7, cy - s * 0.7, s * 1.4, s * 1.4, s * 0.45);
    // visor
    ctx.save();
    ctx.fillStyle = palette.bg;
    ctx.beginPath();
    const vx = cx + face * s * 0.15 - s * 0.45, vy = cy - s * 0.1 - s * 0.25;
    if (ctx.roundRect) ctx.roundRect(vx, vy, s * 0.9, s * 0.5, s * 0.22);
    else ctx.rect(vx, vy, s * 0.9, s * 0.5);
    ctx.fill(); ctx.restore();
    // eye
    glowCircle(ctx, palette.white, cx + face * s * 0.3, cy - s * 0.1, Math.max(2, s * 0.14));
    // antenna
    glowLine(ctx, color, cx, cy - s * 0.7, cx, cy - s * 1.05, 2);
    glowCircle(ctx, palette.magenta, cx, cy - s * 1.1, Math.max(2, s * 0.12));
  }

  /* --------------------------------------------------------- particles --- */
  class Particles {
    constructor() { this.p = []; this.pool=Array.from({length:240},()=>({})); }
    emit(x,y,color,{n=10,speed=3,life=.6,size=3,angle=null,spread=TAU,gravity=0}={}) {
      if(settings.reduceMotion)n=Math.min(n,3);
      for(let i=0;i<n && this.pool.length;i++) { const q=this.pool.pop(),a=angle==null?fxrand(0,TAU):angle+fxrand(-spread/2,spread/2),sp=speed*fxrand(.3,1)*60;
        q.x=x;q.y=y;q.vx=Math.cos(a)*sp;q.vy=Math.sin(a)*sp;q.life=life*fxrand(.6,1);q.max=life;q.color=color;q.size=size;q.gravity=gravity;this.p.push(q); }
    }
    update(dt) { for(let i=this.p.length-1;i>=0;i--){const q=this.p[i];q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=q.gravity*dt;q.life-=dt;if(q.life<=0){this.pool.push(q);this.p[i]=this.p[this.p.length-1];this.p.pop();}} }
    clear(){while(this.p.length)this.pool.push(this.p.pop());}
    render(ctx){ctx.save();ctx.globalCompositeOperation='lighter';for(const q of this.p){ctx.globalAlpha=Math.max(0,q.life/q.max);ctx.fillStyle=q.color;const r=Math.max(1,q.size*q.life/q.max);ctx.fillRect(q.x-r,q.y-r,r*2,r*2);}ctx.restore();}
  }

  /* -------------------------------------------------------------- shake --- */
  class Shake {
    constructor() { this.a = 0; }
    add(v) { if (settings.reduceMotion) return; this.a = Math.min(24, this.a + v); }
    offset(dt) {
      if (settings.reduceMotion) { this.a = 0; return [0, 0]; }
      this.a = Math.max(0, this.a - dt * 40);
      return this.a <= 0 ? [0, 0] : [fxrand(-this.a, this.a), fxrand(-this.a, this.a)];
    }
  }

  /* ------------------------------------------------------------- stars --- */
  class Stars {
    constructor(w, h, n = 110) {
      this.w = w; this.h = h;
      const cols = [palette.cyan, palette.magenta, palette.violet, palette.dim];
      this.s = [];
      for (let i = 0; i < n; i++)
        this.s.push([fxrand(0, w), fxrand(0, h), fxrand(0.3, 2.2), cols[i % 4]]);
    }
    update(dt, vx = 0, vy = 14) {
      for (const st of this.s) {
        st[0] -= vx * st[2] * dt; st[1] += vy * st[2] * dt * 0.15;
        if (st[1] > this.h) { st[1] = 0; st[0] = fxrand(0, this.w); }
        if (st[0] < 0) st[0] = this.w; if (st[0] > this.w) st[0] = 0;
      }
    }
    render(ctx) {
      for (const [x, y, z, c] of this.s) { ctx.fillStyle = c; const r = z | 0 || 1; ctx.fillRect(x, y, r, r); }
    }
  }

  function fillBg(ctx, w, h) {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, palette.bg); g.addColorStop(0.55, palette.bg2); g.addColorStop(1, "#24103f");
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    const glow = ctx.createRadialGradient(w / 2, h * 1.05, 0, w / 2, h * 1.05, h * 0.9);
    glow.addColorStop(0, "rgba(255,62,165,0.16)"); glow.addColorStop(1, "rgba(255,62,165,0)");
    ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
    const vig = ctx.createRadialGradient(w / 2, h / 2, h * 0.35, w / 2, h / 2, h * 0.95);
    vig.addColorStop(0, "rgba(0,0,0,0)"); vig.addColorStop(1, "rgba(0,0,0,0.45)");
    ctx.fillStyle = vig; ctx.fillRect(0, 0, w, h);
  }

  /* ---------------------------------------------------------------- hud --- */
  function easeOutBack(x) { const c = 1.70158; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }
  let uiTypeScale;
  function text(ctx, s, x, y, { size = 20, color = palette.ink, align = "left",
                               glow = true, bold = true } = {}) {
    const scale = uiTypeScale || (uiTypeScale = ["xs","sm","md","lg","xl","2xl"].map(k => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--t-"+k))));
    size = scale.reduce((best,n) => Math.abs(n-size)<Math.abs(best-size)?n:best,scale[0]);
    ctx.save();
    ctx.font = `${bold ? "bold " : ""}${size}px Consolas, "SF Mono", ui-monospace, monospace`;
    ctx.textAlign = align; ctx.textBaseline = "top"; ctx.fillStyle = color;
    if (glow) { ctx.shadowColor = color; ctx.shadowBlur = 10; }
    const width=ctx.canvas?.width;
    const max=align==='center'?2*Math.min(x,width-x)-24:align==='right'?x:width-x;
    if(max>0) ctx.fillText(s,x,y,max); else ctx.fillText(s,x,y);
    ctx.restore();
  }
  function bar(ctx, x, y, w, h, frac, color, label) {
    frac = Math.max(0, Math.min(1, frac));
    ctx.fillStyle = palette.bg2; ctx.fillRect(x, y, w, h);
    if (frac > 0) glowRect(ctx, color, x, y, w * frac, h, 4);
    ctx.strokeStyle = palette.dim; ctx.lineWidth = 1; ctx.strokeRect(x, y, w, h);
    if (label) text(ctx, label, x, y - 16, { size: 13, color: palette.dim });
  }
  function banner(ctx, w, h, title, sub) {
    ctx.save(); ctx.fillStyle = "rgba(4,6,14,0.72)"; ctx.fillRect(0, 0, w, h); ctx.restore();
    const width = Math.min(w - 24, 560);
    glowRect(ctx, "rgba(34,40,62,.86)", (w-width)/2, h/2-80, width, 188, 26);
    glowRect(ctx, "rgba(255,255,255,.18)", (w-width)/2, h/2-80, width, 188, 26, 1);
    text(ctx, title, w / 2, h / 2 - 34, { size: 48, color: palette.cyan, align: "center" });
    if (sub) text(ctx, sub, w / 2, h / 2 + 22, { size: 18, color: palette.ink, align: "center" });
  }

  /* ------------------------------------------------------------ rewind --- */
  class Rewind {
    constructor(seconds = 3, fps = 60) {
      this.max = (seconds * fps) | 0; this.frames = []; this.energy = 1; this.active = false;
    }
    record(snap) { if (this.active || snap == null) return;
      this.frames.push(snap); if (this.frames.length > this.max) this.frames.shift(); }
    step(want, dt) {
      if (want && this.energy > 0 && this.frames.length > 1) {
        this.active = true; this.energy = Math.max(0, this.energy - dt / 2.5);
        return this.frames.pop();
      }
      this.active = false; this.energy = Math.min(1, this.energy + dt / 6);
      return null;
    }
    overlay(ctx, w, h) {
      bar(ctx, 16, h - 26, 150, 12, this.energy, palette.violet, ui?.t("sky.rewind"));
      if (this.active && !settings.reduceMotion) {
        ctx.save(); ctx.fillStyle = "rgba(160,123,255,0.16)"; ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "rgba(255,255,255,0.12)";
        for (let i = 0; i < 6; i++) { const y = Math.random() * h;
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
        ctx.restore();
        text(ctx, hud('rewind'), w / 2, 40, { size: 18, color: palette.violet, align: "center" });
      }
    }
  }

  /* ------------------------------------------------------------- input --- */
  const Input = {
    keys: Object.create(null), pressed: Object.create(null),
    mouse: { x: 0, y: 0, down: false, seen: false, kind: "" }, tapped: false,
    _bind(canvas) {
      if (this._bound) return; this._bound = true;
      addEventListener("keydown", e => {
        if (!this.keys[e.code]) this.pressed[e.code] = true;
        this.keys[e.code] = true;
        if (["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space"].includes(e.code)) e.preventDefault();
      });
      addEventListener("keyup", e => { this.keys[e.code] = false; });
      addEventListener("blur", () => { this.keys = Object.create(null); });
      const upd = e => {
        const r = canvas.getBoundingClientRect();
        this.mouse.seen = true; this.mouse.kind = e.pointerType || "mouse";   // a real pointer exists (mouse, finger or pen)
        this.mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
        this.mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
      };
      // pointer events cover mouse AND touch, so touch-drag aims the shooters
      canvas.addEventListener("pointermove", upd);
      canvas.addEventListener("pointerdown", e => {
        this.mouse.down = true; this.tapped = true; upd(e);
        if (canvas.setPointerCapture) try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      });
      addEventListener("pointerup", () => { this.mouse.down = false; });
      canvas.addEventListener("touchstart", e => e.preventDefault(), { passive: false });
      canvas.addEventListener("touchmove", e => e.preventDefault(), { passive: false });
    },
    release() { this.keys=Object.create(null);this.pressed=Object.create(null);this.mouse.down=false;this.tapped=false; },
    // virtual button helpers for on-screen touch controls
    hold(code, on) { if (on && !this.keys[code]) this.pressed[code] = true; this.keys[code] = on; },
    tap(code) { this.pressed[code] = true; this.keys[code] = true; setTimeout(() => { this.keys[code] = false; }, 90); },
    left()  { return this.keys.KeyA || this.keys.ArrowLeft; },
    right() { return this.keys.KeyD || this.keys.ArrowRight; },
    up()    { return this.keys.KeyW || this.keys.ArrowUp; },
    down()  { return this.keys.KeyS || this.keys.ArrowDown; },
    rewind(){ return this.keys.KeyR || this.keys.ShiftLeft || this.keys.ShiftRight; },
    clearPressed() { this.pressed = Object.create(null); this.tapped = false; },
  };

  /* ------------------------------------------------------------- sound ---- */
  // Tiny Web Audio synth - no files, everything generated. Mute persists.
  const sfx = {
    _unlocked: false, _ac: null, _master: null, muted: !!settings.mute,
    applyVolume() { if (this._master) this._master.gain.value = this.muted ? 0 : settings.volume; },
    _load() { try { this.muted = localStorage.getItem("neon-muted") === "1"; } catch (_) {} },
    ensure() {
      if (!this._unlocked) return null;
      if (!this._ac) { try { this._ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (_) {} }
      if (this._ac && this._ac.state === "suspended") this._ac.resume();
      if (this._ac && !this._master) { this._master = this._ac.createGain(); this._master.connect(this._ac.destination); }
      this.applyVolume(); return this._ac;
    },
    toggleMute() {
      this.muted = !this.muted;
      try { localStorage.setItem("neon-muted", this.muted ? "1" : "0"); } catch (_) {}
      settings.mute = this.muted; if (settings.save) settings.save(); this.applyVolume(); return this.muted;
    },
    _tone(freq, dur, type = "square", gain = 0.12, to = null) {
      if (this.muted) return; const ac = this.ensure(); if (!ac) return;
      const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t);
      if (to) o.frequency.exponentialRampToValueAtTime(Math.max(1, to), t + dur);
      g.gain.setValueAtTime(gain, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(this._master); o.start(t); o.stop(t + dur);
    },
    _noise(dur, gain = 0.18, cut = 1200) {
      if (this.muted) return; const ac = this.ensure(); if (!ac) return;
      const t = ac.currentTime, n = Math.floor(ac.sampleRate * dur);
      const buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const src = ac.createBufferSource(); src.buffer = buf;
      const f = ac.createBiquadFilter(); f.type = "lowpass"; f.frequency.setValueAtTime(cut, t);
      f.frequency.exponentialRampToValueAtTime(200, t + dur);
      const g = ac.createGain(); g.gain.setValueAtTime(gain, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f); f.connect(g); g.connect(this._master); src.start(t);
    },
    shoot()  { this._tone(680, 0.08, "square", 0.07, 220); },
    jump()   { this._tone(300, 0.14, "triangle", 0.12, 760); },
    pickup() { this._tone(540, 0.07, "sine", 0.12); setTimeout(() => this._tone(820, 0.1, "sine", 0.12), 60); },
    bounce() { this._tone(420, 0.06, "triangle", 0.12, 560); },
    hit()    { this._noise(0.12, 0.14, 1600); },
    explode(){ this._noise(0.35, 0.22, 900); },
    die()    { this._tone(400, 0.5, "sawtooth", 0.18, 70); },
    win()    { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this._tone(f, 0.18, "triangle", 0.14), i * 110)); },
    rewind() { this._tone(900, 0.25, "sine", 0.1, 300); },
    ui()     { this._tone(600, 0.05, "sine", 0.08); },
  };
  sfx.muted = !!settings.mute;
  // Sticky browser activation is not evidence of input in this document.
  // Capture real gestures in the launcher and each same-origin game iframe.
  // Safari requires context creation/resume synchronously inside that gesture.
  const unlockAudio = e => { if(e.isTrusted){sfx._unlocked=true;sfx.ensure();} };
  const audioDocuments = new WeakSet();
  sfx.bindGestures = win => { const doc=win.document;if(audioDocuments.has(doc))return;audioDocuments.add(doc);for(const type of ['pointerdown','touchstart','click','keydown'])win.addEventListener(type,unlockAudio,{capture:true,passive:true}); };
  sfx.bindGestures(global);


  /* ----------------------------------------------------------- scores ----- */
  // Per-game best score in localStorage. Survives refreshes; no server.
  const scores = {
    key(id) { return "neon-best-" + id; },
    get(id) { try { return parseInt(localStorage.getItem(this.key(id)) || "0", 10) || 0; } catch (_) { return 0; } },
    submit(id, v) {
      v = v | 0; if (v <= this.get(id)) return false;
      try { localStorage.setItem(this.key(id), String(v)); } catch (_) {}
      return true;
    },
  };


  /* ---------------------------------------------------------- rewards ----- */
  // Cores (currency), badges (bronze/silver/gold per game), ECHO skins, rank and a
  // daily streak. Everything lives in localStorage on this device - nothing is sent anywhere.
  const GOALS = {               // score needed for bronze / silver / gold
    skyhop: [200, 650, 1500], swarm: [200, 650, 1500], striker: [400, 1400, 3500],
    breaker: [1500, 5000, 12000], trail: [150, 450, 900], drift: [700, 2400, 5500],
    prism: [650, 2500, 7000], match: [2200, 6500, 13000], wrecker: [1800, 5500, 13000],
    rumble: [500, 1500, 3000], echo3d: [60, 150, 240], rampage: [2200, 7000, 14000], glass: [1900, 6000, 14000], demo: [1300, 3500, 8000],
  };
  const TIERS = [{ name: "BRONZE", color: "#e0a060", cores: 20 },
                 { name: "SILVER", color: "#d8dcf0", cores: 50 },
                 { name: "GOLD",   color: "#ffd84a", cores: 120 }];
  const SKINS = [
    { id: "classic", name: "Classic",   color: "#22e4ff", cost: 0 },
    { id: "pink",    name: "Hot Pink",  color: "#ff3ea5", cost: 100 },
    { id: "lime",    name: "Acid Lime", color: "#9dff57", cost: 150 },
    { id: "sunset",  name: "Sunset",    color: "#ffb23f", cost: 250 },
    { id: "violet",  name: "Ultraviolet", color: "#a07bff", cost: 350 },
    { id: "ghost",   name: "Ghost",     color: "#f4f6ff", cost: 500 },
    { id: "rainbow", name: "Rainbow",   color: "rainbow", cost: 1000 },
    ...[{id:'aurora',name:'Aurora Byte',color:'#58ffd2'}, {id:'ember',name:'Ember Loop',color:'#ff784f'},
       {id:'orbit',name:'Orbit Pearl',color:'#b8d5ff'}, {id:'moss',name:'Moss Signal',color:'#b5df70'},
       {id:'tide',name:'Tidal Pulse',color:'#579cff'}, {id:'rose',name:'Rose Circuit',color:'#ff91c9'}].map(s=>({...s,machineOnly:true,cost:null})),
  ];
  const load = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };
  const GIFTS = Object.freeze({ welcome: [100,110,120,130], welcomeCount: 3,
    regular: [{amount:25,weight:80},{amount:35,weight:15},{amount:50,weight:5}], waits: [180,360,1800,3600,7200,10800] });
  const gifts = {
    rules: GIFTS,
    state() { return load('forkade-gifts', {count:0,next:0}); },
    ready(now=Date.now()) { return now >= this.state().next; },
    claim(now=Date.now(), random=Math.random) {
      const st=this.state(); if (now < st.next || !rewards.enabled) return null;
      let amount;
      if(st.count<GIFTS.welcomeCount) amount=GIFTS.welcome[Math.floor(random()*GIFTS.welcome.length)];
      else { let roll=random()*100; amount=GIFTS.regular.at(-1).amount; for(const row of GIFTS.regular){roll-=row.weight;if(roll<0){amount=row.amount;break;}} }
      st.next=now+GIFTS.waits[Math.min(st.count,GIFTS.waits.length-1)]*1000;st.count++;
      save('forkade-gifts',st);rewards.add(amount);return {amount,...st};
    }
  };
  const MACHINE = Object.freeze({cost:100,rerollCost:60,refund:25,guarantee:2,odds:[70,60,50,40,30,20,10]});
  const machine = {
    rules:MACHINE,
    state(){let st=load('forkade-machine',null);if(!st){const b=new Uint32Array(1);crypto.getRandomValues(b);st={seed:b[0]||1,rerolls:0,last:null};save('forkade-machine',st);}return st;},
    chance(count=rewards.owned().length){return MACHINE.odds[Math.min(6,Math.floor(count/2))];},
    spin(reroll=false){
      if(!rewards.enabled)return null;const st=this.state(),own=rewards.owned(),missing=SKINS.filter(s=>!own.includes(s.id));
      if(!missing.length)return null;if(reroll&&(!st.last?.duplicate||!st.rerolls))return null;
      const cost=reroll?MACHINE.rerollCost:MACHINE.cost;if(rewards.cores()<cost)return null;
      // A persisted PRNG advances once per committed draw. Reload never redraws a pending reveal.
      const random=()=>{let x=st.seed;x^=x<<13;x^=x>>>17;x^=x<<5;st.seed=x>>>0;return st.seed/4294967296;};
      const chance=reroll?st.chance:this.chance(own.length),guaranteed=reroll&&st.rerolls===MACHINE.guarantee;
      const isNew=guaranteed||random()*100<chance,pool=isNew?missing:SKINS.filter(s=>own.includes(s.id));
      const skin=pool[Math.floor(random()*pool.length)],duplicate=!isNew;
      st.chance=chance;st.rerolls=duplicate?(reroll?st.rerolls+1:1):0;
      st.last={skin:skin.id,name:skin.name,duplicate,cost,refund:duplicate?MACHINE.refund:0,chance:guaranteed?100:chance,at:Date.now()};
      save('forkade-machine',st);rewards.setCores(rewards.cores()-cost+st.last.refund);
      if(isNew){own.push(skin.id);save('forkade-skins',own);}rewards.listeners.forEach(f=>f());return st.last;
    }
  };
  // Explicit assistance, frozen for a whole round; never used in Daily or 3D.
  const ASSIST = Object.freeze({skyhop:'20% smaller platform gaps',match:'5 extra moves per level',demo:'1 extra charge per level',
    swarm:'20% slower simulation',striker:'20% slower simulation',breaker:'20% slower simulation',trail:'20% slower simulation',
    drift:'20% slower simulation',prism:'20% slower simulation',wrecker:'20% slower simulation',glass:'20% slower simulation'});
  function assist(id){return current?.id===id?!!current.assisted:!!load('forkade-assist',{})[id];}
  const assistMode={rules:ASSIST,
    set(id,on){if(!ASSIST[id])return;const prefs=load('forkade-assist',{});prefs[id]=!!on;save('forkade-assist',prefs);},
    preference(id){return !!load('forkade-assist',{})[id];},
    record(id,lost,daily,assisted){if(daily||assisted||!ASSIST[id])return;const counts=load('forkade-losses',{});counts[id]=lost?(counts[id]||0)+1:0;save('forkade-losses',counts);
      if(counts[id]===3)dispatchEvent(new CustomEvent('forkade-assist-offer',{detail:{id}}));}
  };
  const BONUS = Object.freeze({full:40,half:80,halfRate:0.5,quarterRate:0.25});
  const bonus={rules:BONUS,
    state(){const today=global.ForkadeDaily.date(Date.now()),st=load('forkade-bonus',{});return st.day===today?st:{day:today,count:0};},
    next(){const st=this.state();st.count++;save('forkade-bonus',st);return st.count<=BONUS.full?1:st.count<=BONUS.half?BONUS.halfRate:BONUS.quarterRate;},
    left(){return Math.max(0,BONUS.full-this.state().count);},
    note(rate){return rate===1?'':rate===BONUS.halfRate?'½ after '+BONUS.full+' rounds today':'¼ after '+BONUS.half+' rounds today';}
  };
  const WALLET_CAP=1000000000,credit=n=>Number.isSafeInteger(n)&&n>=0?Math.min(WALLET_CAP,n):0;
  const rewards = {
    enabled: true, GOALS, TIERS, SKINS, toasts: [], listeners: [],
    promo() { return load('forkade-promo-wallet',{total:0,receipts:[],skins:[],parts:[]}); },
    cores() { const base=load("forkade-cores",0);return Math.min(WALLET_CAP,Math.max(0,(Number.isSafeInteger(base)?base:0)+credit(this.promo().total))); },
    setCores(n) { if(!Number.isSafeInteger(n)||n<0||n>WALLET_CAP)return false;save('forkade-cores',n-credit(this.promo().total));return true; },
    grantPromo(receipt) {
      const p=this.promo();if(p.receipts.includes(receipt.id))return false;
      const r=global.ForkadePromoCatalog.reward(receipt.reward);
      if(credit(p.total)+r.cores>WALLET_CAP)throw Error("Local reward limit reached.");p.total=credit(p.total)+r.cores;p.receipts.push(receipt.id);p.skins=[...new Set(p.skins.concat(r.skins))];p.parts=[...new Set(p.parts.concat(r.parts))];
      // One atomic localStorage write: a receipt and its entire bundle land together.
      // Earned lifetime/rank, scores, badges, streak and bonus tiers are untouched.
      localStorage.setItem('forkade-promo-wallet',JSON.stringify(p));this.listeners.forEach(f=>f());return true;
    },
    lifetime() { return credit(load("forkade-lifetime", 0)); },
    rank() { return 1 + Math.floor(Math.sqrt(this.lifetime() / 25)); },
    add(n) {
      if(!Number.isFinite(n)||n<0)return 0;n=Math.min(Math.round(n),WALLET_CAP-this.cores(),WALLET_CAP-this.lifetime());if(!n||!this.enabled)return 0;
      this.setCores(this.cores() + n); save("forkade-lifetime", this.lifetime() + n);
      this.listeners.forEach(f => f()); return n;
    },
    toast(text, color) { this.toasts.push({ text, color: color || palette.amber, t: 0 }); this.listeners.forEach(f => f(text, color)); },
    badges() { return load("forkade-badges", {}); },          // { gameId: highestTier (0..3) }
    tierOf(id) { return this.badges()[id] || 0; },
    goals(id, meta) { return (meta && meta.goals) || GOALS[id] || [500, 2000, 6000]; },
    // called once when a round ends; returns cores earned
    roundEnd(id, score, newBest, meta) {
      if (!this.enabled || !id) return 0;
      const parts = this.breakdown = [];   // what this round paid, line by line (shown under the total)
      board.last = { id, score: Math.floor(score), at: Date.now(), run: board.run, daily: board.daily, assisted: board.assisted };
      if (board.daily && score > 0) {
        const key = 'forkade-daily-play:' + board.daily;
        if (!load(key, false)) { save(key, true); parts.push(["daily", this.add(25)]); this.daily(); this.toast(hud('daily')); }
      }
      const rate=bonus.next(),base=Math.round(Math.max(1,Math.sqrt(Math.max(0,score))*0.6));
      let got = this.add(Math.round(base*rate)); parts.push(["round", got, rate===1 ? '' : ui ? hud('rate',{rate:rate===BONUS.halfRate?'½':'¼',n:rate===BONUS.halfRate?BONUS.full:BONUS.half}) : bonus.note(rate)]);
      if (newBest && score > 0) { const nb = this.add(10); got += nb; parts.push(["new best", nb]); }
      const g = this.goals(id, meta), b = this.badges(), had = b[id] || 0;
      let tier = had; while (!board.assisted && tier < 3 && score >= g[tier]) tier++;
      for (let k = had; k < tier; k++) {
        const bc = this.add(TIERS[k].cores); got += bc; parts.push([TIERS[k].name.toLowerCase(), bc]);
        this.toast(hud('badge',{tier:tierName(TIERS[k].name.toLowerCase()),n:TIERS[k].cores}), TIERS[k].color);
        sfx.win();
      }
      if (tier > had) { b[id] = tier; save("forkade-badges", b); }
      const st = this.starter(); if (st) { got += st; parts.push(["starter", st]); }
      return got + parts.filter(p => p[0] === "daily").reduce((a, p) => a + p[1], 0);
    },
    // starter goal: try 3 different games -> +30 cores, once. The visit itself counts as step 1 of 4.
    STARTER: 30,
    tried() { return [...new Set(registry.map(g => g.id).concat(["echo3d", "rampage", "rumble"]))].filter(id => scores.get(id) > 0).length; },
    starter() {
      if (load("forkade-starter", false) || this.tried() < 3) return 0;
      save("forkade-starter", true); const n = this.add(this.STARTER);
      if (n) { this.toast(hud('starter',{n}), palette.cyan); sfx.win(); }
      return n;
    },
    owned() { return [...new Set(load("forkade-skins", ["classic"]).concat(this.promo().skins))]; },
    skin() { const id = load("forkade-skin", "classic"); return SKINS.find(s => s.id === id) || SKINS[0]; },
    buy(id) {
      const sk = SKINS.find(s => s.id === id); if (!sk) return false;
      const own = this.owned(); if (own.includes(id)) { save("forkade-skin", id); this.listeners.forEach(f => f()); return true; }
      if (sk.machineOnly || this.cores() < sk.cost) return false;
      this.setCores(this.cores() - sk.cost); own.push(id); save("forkade-skins", own); save("forkade-skin", id);
      this.listeners.forEach(f => f()); return true;
    },
    // daily streak: call once when the arcade opens
    daily() {
      const day = d => global.ForkadeDaily.date(d.getTime()), now = new Date();
      const st = load("forkade-streak", { last: null,  n: 0 }), today = day(now);
      if (st.last === today) return null;
      const y = new Date(now); y.setDate(y.getDate() - 1);
      st.n = st.last === day(y) ? st.n + 1 : 1; st.last = today; save("forkade-streak", st);
      return { streak: st.n, cores: this.add(10 * Math.min(7, st.n)) };
    },
    streak() { return load("forkade-streak", { n: 0 }).n || 0; },
    echoColor(t) { const c = this.skin().color; return c === "rainbow" ? `hsl(${(t * 90) % 360},95%,62%)` : c; },
  };


  /* ------------------------------------------------------------- stats ---- */
  // Anonymous counts only (visits, plays per game) - no cookies, no ids, no IP stored.
  // Skipped entirely when the browser sends Do Not Track or Global Privacy Control.
  const experiment={rules:global.ForkadePolicy.experiment,
    bucket(){let b=load('forkade-ab',null);if(!['A','B'].includes(b)){const n=new Uint8Array(1);crypto.getRandomValues(n);b=n[0]%2?'B':'A';save('forkade-ab',b);}return b;},
    start(){return this.rules.enabled?this.rules.startHere[this.bucket()]:'skyhop';}
  };
  const stats = {
    api: (typeof location !== "undefined" && location.protocol === "file:" ? "https://playforkade.com" : "") + "/api/stats",
    off() { try { return navigator.onLine === false || !settings.analytics || navigator.doNotTrack === "1" || window.doNotTrack === "1" || navigator.globalPrivacyControl === true; } catch (_) { return true; } },
    send(e, game) {
      if (this.off() || (typeof location !== "undefined" && /^(localhost|127\.)/.test(location.hostname) && !global.__forkadeTestStats)) return;
      const today=global.ForkadeDaily.date(Date.now());let first=load('forkade-count-first',null);if(!first){first=today;save('forkade-count-first',first);}
      const payload={e,consent:true,ab:experiment.bucket()};if(game)payload.game=game;
      if(e==='visit'){payload.first=first===today;payload.returnDay1=global.ForkadeDaily.date(Date.now()-86400000)===first;}
      const body=JSON.stringify(payload);
      try { if (navigator.sendBeacon && navigator.sendBeacon(this.api, body)) return; } catch (_) {}
      try { fetch(this.api, { method: "POST", body, keepalive: true }).catch(() => {}); } catch (_) {}
    },
  };

  /* ---------------------------------------------------------- rankings ---- */
  // Each round gets an anonymous timing token; only tapping Post shares a nickname and score.
  // Identity = a random id made on this device + the nickname they choose.
  // Every rankings request gets a deadline, so nothing waits forever on a bad connection.
  async function timedFetch(url, opts = {}, ms = 7000) {
    const ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const t = ctl && setTimeout(() => ctl.abort(), ms);
    try { return await fetch(url, ctl ? Object.assign({}, opts, { signal: ctl.signal }) : opts); }
    catch (e) { throw new Error(e && e.name === "AbortError" ? "That took too long. Check your connection and try again." : "You look offline. Check your connection and try again."); }
    finally { if (t) clearTimeout(t); }
  }
  const board = {
    api: (typeof location !== "undefined" && location.protocol === "file:" ? "https://playforkade.com" : "") + "/api/leaderboard",
    last: null, run: null, daily: null,
    begin(game, daily = null, assisted = false) {
      this.last = null; this.daily = daily; this.assisted = assisted; if(assisted){this.run=null;return;}
      // anonymous round token (game, seed and start time; no identity), so a posted score can be checked against time played
      this.run = (typeof navigator === 'undefined' || navigator.onLine !== false) ? timedFetch(this.api, { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'start', game, daily }) })
        .then(async r => { const j = await r.json(); if (!r.ok) throw Error(j.error); return j; })
        .catch(e => ({ error: e.message })) : null;
      return this.run;
    },                                    // { id, score } of the round that just ended
    pid() {
      let id = load("forkade-pid", null);
      if (!id) {
        const b = new Uint8Array(16); crypto.getRandomValues(b);
        id = [...b].map(x => x.toString(16).padStart(2, "0")).join("");
        save("forkade-pid", id);
      }
      return id;
    },
    async top(game, period = "week", date = "") {
      const r = await timedFetch(`${this.api}?game=${encodeURIComponent(game)}&period=${period}&pid=${load("forkade-pid", "") || ""}&date=${encodeURIComponent(date)}`);
      const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || "Rankings are offline right now.");
      return j;
    },
    async report(game, period, rank, name) {
      const r = await timedFetch(this.api, { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "report", game, period, rank, name, pid: this.pid() }) });
      const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || "Couldn't send the report.");
      return j;
    },
    async forget() {       // "Remove my scores": deletes nickname + every score for this device's id
      const r = await timedFetch(this.api, { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pid: this.pid() }) });
      const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || "Couldn't remove right now.");
      return j;
    },
    async post(game, score, name) {
      const round = this.last;
      if(round?.assisted) throw Error("Assisted rounds are not ranked.");
      if (!round || !round.run) throw Error('Rankings need a connection when the round starts. Play a new round online to post.');
      const run = await Promise.race([round.run, new Promise(res => setTimeout(() => res({ error: 'That took too long. Check your connection and play a new round to post.' }), 7000))]);
      if (!run.token) throw Error(run.error || 'No run token. Start a new ranked round online.');
      const r = await timedFetch(this.api, { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ game, score, name, pid: this.pid(), token: run.token, seed: run.seed }) });
      const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || "Couldn't post right now.");
      return j;
    },
  };

  // Procedural worlds are cached once per round. Cosmetic state never consumes gameplay RNG.
  class World {
    constructor(w,h,colors,scene='islands'){this.w=w;this.h=h;this.layers=[];
      for(let l=0;l<3;l++){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
        if(l===0){const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,colors[0]);g.addColorStop(1,colors[1]);x.fillStyle=g;x.fillRect(0,0,w,h);}
        x.fillStyle=colors[2];x.globalAlpha=.12+l*.12;
        for(let i=0;i<(scene==='clouds'&&l===1?12:34);i++){const px=scene==='clouds'?((Math.sin(i*127.1+l*311.7)*43758.5453)%1+1)%1*w:(i*173+l*71)%w,py=scene==='clouds'?((Math.sin(i*269.5+l*183.3)*28347.15)%1+1)%1*h:(i*137+l*53)%h;
          if(l===1&&scene==='forge'){x.strokeStyle=colors[2];x.lineWidth=3;x.beginPath();for(let j=0;j<6;j++){const a=j*TAU/6;x.lineTo(px+Math.cos(a)*40,py+Math.sin(a)*40);}x.closePath();x.stroke();x.fillRect(px-20,py-2,40,4);}
          else if(l===1&&scene==='clouds'){x.save();x.translate(px,py);const g=x.createLinearGradient(0,-40,0,35);g.addColorStop(0,colors[2]+'55');g.addColorStop(1,colors[2]+'00');x.fillStyle=g;x.globalAlpha=.6;x.beginPath();x.moveTo(-90,12);x.bezierCurveTo(-100,-10,-65,-30,-44,-18);x.bezierCurveTo(-38,-55,12,-52,24,-23);x.bezierCurveTo(54,-40,87,-12,77,4);x.bezierCurveTo(115,0,115,28,80,30);x.lineTo(-66,30);x.bezierCurveTo(-100,30,-111,18,-90,12);x.fill();x.restore();}
          else if(l===1&&scene==='reactor'){x.strokeStyle=colors[2];x.lineWidth=2;x.beginPath();x.moveTo(px,py);x.lineTo(px+40,py);x.lineTo(px+40,py+55);x.stroke();x.beginPath();x.arc(px,py,10,0,TAU);x.stroke();}
          else if(l===1){x.beginPath();x.moveTo(px,py);x.lineTo(px+34,py-80-(i%4)*20);x.lineTo(px+68,py);x.fill();}
          else {x.fillRect(px,py,l===0?2:3,l===0?2:16);}}
        this.layers.push(c);}
      this.light=document.createElement('canvas');this.light.width=this.light.height=160;const x=this.light.getContext('2d'),g=x.createRadialGradient(80,80,0,80,80,80);g.addColorStop(0,colors[2]+'66');g.addColorStop(1,colors[2]+'00');x.fillStyle=g;x.fillRect(0,0,160,160);
    }
    render(ctx,t,cam=0){ctx.drawImage(this.layers[0],0,0);for(let l=1;l<3;l++){const y=settings.reduceMotion?0:((cam*(l*.08)+t*l*5)%this.h+this.h)%this.h;ctx.drawImage(this.layers[l],0,y);ctx.drawImage(this.layers[l],0,y-this.h);}}
    glow(ctx,x,y,r=80){ctx.save();ctx.globalCompositeOperation='lighter';ctx.drawImage(this.light,x-r,y-r,r*2,r*2);ctx.restore();}
  }
  class Juice {
    constructor(){this.reset();this.pops=Array.from({length:12},()=>({life:0}));}
    reset(){this.combo=0;this.best=0;this.window=0;this.freeze=0;this.slow=0;this.flash=0;this.direction=1;this.beat=0;this.note=0;this.duck=0;}
    hit(x,y,label,big=false,damage=false){this.combo=damage?0:this.combo+1;this.best=Math.max(this.best,this.combo);this.window=damage?0:2.5;this.duck=.3;
      if(!settings.reduceMotion){this.freeze=big?.055:0;this.slow=big?.22:0;this.flash=damage?.12:0;this.direction=x<(current?.W||900)/2?-1:1;}
      if(settings.vibration!==false&&!settings.reduceMotion&&navigator.vibrate)try{navigator.vibrate(big?25:8);}catch(_){}
      const p=this.pops.find(p=>p.life<=0)||this.pops[0];p.x=x;p.y=y;p.label=label;p.life=1;
      if(damage)sfx.hit();else sfx._tone(440*Math.pow(1.05946,Math.min(12,this.combo))*fxrand(.985,1.015),.09,'triangle',.07,800);
    }
    step(dt,meta){this.window=Math.max(0,this.window-dt);if(!this.window)this.combo=0;this.freeze=Math.max(0,this.freeze-dt);this.slow=Math.max(0,this.slow-dt);this.flash=Math.max(0,this.flash-dt);this.duck=Math.max(0,this.duck-dt);
      for(const p of this.pops)if(p.life>0){p.life-=dt;if(!settings.reduceMotion)p.y-=dt*32;}
      this.beat-=dt;if(meta.music&&this.beat<=0){this.beat=60/meta.music.tempo/2;const scale=[0,7,12,7,3,10,15,10],n=scale[this.note++%8];sfx._tone(meta.music.root*Math.pow(2,n/12),.16,meta.music.wave,this.duck?.008:.025);}
    }
    render(ctx,w,h){for(const p of this.pops)if(p.life>0)text(ctx,p.label,p.x,p.y,{size:20,color:palette.amber,align:'center',glow:false});
      if(this.combo>1)text(ctx,hud('combo',{n:this.combo}),w-20,60,{size:18,color:palette.amber,align:'right',glow:false});
      if(this.flash&&!settings.reduceMotion){ctx.fillStyle='rgba(255,79,110,.15)';ctx.fillRect(0,0,w,h);}}
    snapshot(){return {combo:this.combo,best:this.best,window:this.window,freeze:this.freeze,slow:this.slow,flash:this.flash,direction:this.direction};}
    restore(s){Object.assign(this,s);for(const p of this.pops)p.life=0;}
  }

  /* --------------------------------------------------------- game base --- */
  class GameBase {
    constructor() {
      this.W = 900; this.H = 560;
      this.t = 0; this.state = "play";
      this.particles = new Particles();
      this.shake = new Shake();
      this.stars = new Stars(this.W, this.H);
      this.rewind = new Rewind(this.rewindSeconds || 3);
      this.input = Input;
      this.id = this.id || null;        // set by play() for high scores
      this.score = 0; this.best = this.best || 0; this.newBest = false;
      this._prevState = "play"; this._prevRw = false;
    }
    // mid-round reward (level clears etc). key makes it count once per round, even with rewind.
    reward(n, label, key) {
      this._keys = this._keys || new Set();
      if (key && this._keys.has(key)) return;
      if (key) this._keys.add(key);
      const got = rewards.add(n); if (got) rewards.toast('+'+(ui?.cores('count',got)??number(got))+'  '+(label||''), palette.lime);
    }
    step(dt) {}
    render(ctx) {}
    snapshot() { return null; }
    restore(s) {}
    reset() {}

    frame(ctx, dt) {
      if(this.juice && this.state==="play"){this.juice.step(dt,this.meta);if(!settings.reduceMotion){if(this.juice.freeze>0)dt=0;else if(this.juice.slow>0)dt*=.55;}}
      this.t += dt;
      if (this.input.pressed.KeyP && (this.state === "play" || this.state === "pause"))
        this.state = this.state === "play" ? "pause" : "play";

      // round over: ENTER / SPACE / tap (or the touch FIRE button) restarts. The short
      // delay stops a held fire button from skipping straight past the score.
      if (this.state === "over" || this.state === "win") {
        this._overT = (this._overT || 0) + dt;
        const I = this.input;
        if (this._overT > 0.6 && (I.pressed.Enter || I.pressed.NumpadEnter || I.pressed.Space || I.tapped)) {
          this._overT = 0; this.particles.clear(); this.rewind.frames = []; this.rewind.energy = 1;
          this.reset();
        }
      } else this._overT = 0;

      if (this.state === "play") {
        const snap = this.rewind.step(this.input.rewind(), dt);
        if (snap != null) { this.restore(snap.game); rngState = snap.rng; this.t = snap.t; }
        else { this.step(this.assisted && ASSIST[this.id]?.includes('slower') ? dt * 0.8 : dt); const game = this.snapshot(); if (game) this.rewind.record({ game, rng: rngState, t: this.t }); }
        this.particles.update(dt);
      }

      // rewind whoosh on the rising edge
      if (this.rewind.active && !this._prevRw) sfx.rewind();
      this._prevRw = this.rewind.active;

      // round end: sound + save high score, once
      if (this.state !== this._prevState) {
        if (this.state === "over" && this._prevState === "play") {
          assistMode.record(this.id,true,board.daily,this.assisted || !!this.unranked);
          sfx.die(); this.newBest = this.id && !this.assisted ? scores.submit(this.scoreId || this.id, this.score) : false;
          this.earned = rewards.roundEnd(this.id, this.score, this.newBest, this.meta); this.breakdown = (rewards.breakdown || []).slice(); if(this.roundLabel&&board.last)board.last.mode=this.roundLabel;
        } else if (this.state === "win" && this._prevState === "play") {
          assistMode.record(this.id,false,board.daily,this.assisted || !!this.unranked);
          sfx.win(); this.newBest = this.id && !this.assisted ? scores.submit(this.scoreId || this.id, this.score) : false;
          this.earned = rewards.roundEnd(this.id, this.score, this.newBest, this.meta); this.breakdown = (rewards.breakdown || []).slice(); if(this.roundLabel&&board.last)board.last.mode=this.roundLabel;
        } else if (this.state === "play") {
          this.newBest = false; this.earned = 0; this.breakdown = []; this._keys = new Set();   // restarted
          board.last = null;
        }
        this._prevState = this.state;
      }

      if(this.world)this.world.render(ctx,this.t,this.cam||0);
      else {fillBg(ctx, this.W, this.H);this.stars.update(dt); this.stars.render(ctx);}
      const [ox, oy] = this.shake.offset(dt);
      ctx.save(); ctx.translate(this.juice?Math.abs(ox)*this.juice.direction:ox, this.juice?oy*.4:oy);
      this.render(ctx);
      this.particles.render(ctx);
      ctx.restore();
      if(this.juice){this.juice.render(ctx,this.W,this.H);
        if(this.hint){if(this.input.tapped||Object.keys(this.input.pressed).length){this.hint=false;try{localStorage.setItem('forkade-hint-'+this.id,'1');}catch(_){}}
          else {const x=this.W/2+(settings.reduceMotion?0:Math.sin(this.t*3)*14);text(ctx,this.meta.hint||hud('tap'),x,this.H-(this.meta.hintBottom||88),{size:20,align:'center',color:palette.white});}}
      }
      this.rewind.overlay(ctx, this.W, this.H);
      if (this.state === "loading") banner(ctx, this.W, this.H, hud('start'), hud('online'));
      if (this.state === "pause") banner(ctx, this.W, this.H, hud('pause'), hud('resume'));
      // best-score line under any game-over / win banner
      if ((this.state === "over" || this.state === "win") && this.id) {
        const b = scores.get(this.scoreId || this.id), still = !!settings.reduceMotion, t = this._overT || 0;
        // new best pops in (overshoot, then settles); cores roll up instead of appearing
        const pop = still || !this.newBest ? 1 : easeOutBack(Math.min(1, t / 0.45));
        text(ctx, hud(this.newBest?'record':'best',{score:b}),
             this.W / 2, this.H / 2 + 52 - (pop - 1) * 6, { size: Math.max(1, Math.round(16 * (this.newBest ? 0.6 + 0.4 * pop : 1))),
             color: this.newBest ? palette.amber : palette.dim, align: "center" });
        if (this.earned) {
          const k = still ? 1 : 1 - Math.pow(1 - Math.min(1, Math.max(0, t - 0.15) / 0.6), 3);
          const shown = Math.round(this.earned * k), total = rewards.cores() - this.earned + shown;
          text(ctx, hud('total',{n:shown,total}), this.W / 2, this.H / 2 + 76, { size: 16, color: palette.lime, align: "center" });
          const br = this.breakdown || [];
          if (br.length && k >= 1) text(ctx, br.map(rewardLine).join("  \u00b7  "), this.W / 2, this.H / 2 + 98,
            { size: 12, color: palette.dim, align: "center" });
        }
      }
      // reward toasts, top centre
      let ty = 70;
      for (const q of rewards.toasts) {
        q.t += dt; const a = q.t < 0.25 ? q.t / 0.25 : q.t > 2.4 ? Math.max(0, (2.9 - q.t) / 0.5) : 1;
        ctx.save(); ctx.globalAlpha = a;
        const w = 62 + q.text.length * 10, left = (this.W - w) / 2;
        glowRect(ctx, "rgba(32,35,51,.94)", left, ty - 6, w, 32, 16);
        glowCircle(ctx, q.color, left + 17, ty + 10, 9, 2);
        glowCircle(ctx, q.color, left + 17, ty + 10, 4);
        ctx.restore();
        ctx.save(); ctx.globalAlpha = a; text(ctx, q.text, this.W / 2 + 12, ty, { size: 17, color: q.color, align: "center" }); ctx.restore();
        ty += 38;
      }
      rewards.toasts = rewards.toasts.filter(q => q.t < 2.9);
      if(this.roundLabel||this.assisted)text(ctx,this.roundLabel||hud('assist'),16,this.H-(this.roundLabel?56:24),{size:14,color:palette.amber,glow:false});
      // HUD corner: equipped skin + wallet
      text(ctx, ui?.cores('count',rewards.cores())??number(rewards.cores()), this.W - 16, this.H - 24, { size: 13, color: palette.lime, align: "right", glow: false });
    }
  }

  /* -------------------------------------------------------- runtime ------ */
  const registry = [];
  function register(id, meta, cls) { registry.push({ id, meta, cls }); }

  let canvas, ctx, current = null, running = false, last = 0, onExit = null, frameId = null;

  function boot(cv, exitCb) {
    canvas = cv; ctx = cv.getContext("2d"); onExit = exitCb || null;
    canvas.width = 900; canvas.height = 560;
    Input._bind(canvas);
    addEventListener("keydown", e => { if (e.code === "Escape") stop(); });
  }
  function play(id, options = {}) {
    const entry = registry.find(g => g.id === id); if (!entry) return;
    sfx.ensure();                       // unlock audio on this user gesture
    seed(options.seed || null);
    current = new entry.cls(); current.id = id; current.meta = entry.meta;
    const portrait = ['skyhop', 'swarm', 'striker', 'breaker', 'match', 'trail', 'prism'].includes(id) && (options.daily ? ['skyhop','match','prism'].includes(id) : innerWidth < innerHeight && innerWidth < 700);
    current.W = portrait ? 560 : 900; current.H = portrait ? 900 : 560;
    canvas.width = current.W; canvas.height = current.H;
    canvas.style.aspectRatio = current.W + '/' + current.H;
    document.getElementById('stage')?.classList.toggle('portrait-game', portrait);
    current.stars = new Stars(current.W, current.H);
    const reset = current.reset.bind(current);
    current.reset = function () { seed(options.seed || null); this.t = 0; this._prevState = 'play'; this.rewind.frames = []; this.rewind.energy = 1;
      this.assisted=!options.daily && !!ASSIST[id] && assistMode.preference(id);
      if(this.juice){this.juice.reset();this.particles.clear();this.world=new World(this.W,this.H,entry.meta.world,entry.meta.scene);try{this.hint=!localStorage.getItem('forkade-hint-'+id);}catch(_){this.hint=true;}}
      this.configureRound?.(options); // Game-local practice rules must precede the token request.
      const stage=document.getElementById('stage');if(stage)stage.dataset.mode=this.roundModeClass||'';
      board.begin(id, options.daily || null, this.assisted || !!this.unranked); reset();
      if(options.seed&&!options.daily){board.run=null;return;} // explicitly seeded local practice
      const pending=board.run;if(pending){this.state='loading';pending.then(run=>{if(current!==this||board.run!==pending||this.state!=='loading')return;seed(run.seed??options.seed??null);this.t=0;this._prevState="play";reset();});} };
    if(entry.meta.polished){current.juice=new Juice();const snap=current.snapshot.bind(current),restore=current.restore.bind(current);current.snapshot=function(){const s=snap();if(s)s.juice=this.juice.snapshot();return s;};current.restore=function(s){restore(s);if(s.juice)this.juice.restore(s.juice);};}
    current.reset(); rewards.toasts = [];
    if (!running) { running = true; last = performance.now(); frameId = requestAnimationFrame(loop); }
  }
  function stop(silent) {   // silent: switching games, don't leave the stage
    running = false; current = null; if (frameId != null) cancelAnimationFrame(frameId); frameId = null;
    if (onExit && silent !== true) onExit();
  }
  function loop(now) {
    if (!running || !current) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    current.frame(ctx, dt);
    Input.clearPressed();
    frameId = requestAnimationFrame(loop);
  }

  global.Forkade = {
    gameLabel: (key,n) => ui?.t(key.includes('.') ? key : 'game.'+key,{n}) ?? '',
    hud, number, rewardLine, palette, ECHO_COLOR, rand, rng, seed, settings, symbol, TAU, policy: global.ForkadePolicy,
    glowRect, glowCircle, glowLine, drawEcho, fillBg, text, bar, banner,
    World, Juice, Particles, Shake, Stars, Rewind, Input, GameBase, sfx, scores, rewards, board, stats, gifts, machine, assist, assistMode, bonus, experiment,
    getRngState:()=>rngState,setRngState:value=>{rngState=value>>>0;},
    register, boot, play, stop, registry,
    current: () => current,          // the running game (handy for tests and the Playground)
  };
  global.NeonEcho = global.Forkade;   // old name kept so older forks still work
})(typeof window !== "undefined" ? window : globalThis);
