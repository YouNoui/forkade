  // Arrow keys and named keys work independently of QWERTY/AZERTY positions.
  const Input={keys:Object.create(null),pressed:Object.create(null),mouse:{},tapped:false,
    _bind(){if(this._bound)return;this._bound=true;
      const key=e=>({'ArrowLeft':'ArrowLeft','ArrowRight':'ArrowRight','ArrowUp':'ArrowUp',' ':'Space','Shift':'ShiftLeft',r:'KeyR'}[e.key.length===1?e.key.toLowerCase():e.key]);
      addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.target.closest?.('button,input,select'))return;const code=key(e);if(!code)return;e.preventDefault();this.hold(code,true);});
      addEventListener('keyup',e=>{const code=key(e);if(code)this.hold(code,false);});
      addEventListener('blur',()=>this.release());
    },
    release(){this.keys=Object.create(null);this.clearPressed();},
    hold(code,on){if(on&&!this.keys[code])this.pressed[code]=true;this.keys[code]=on;},
    left(){return this.keys.ArrowLeft;},right(){return this.keys.ArrowRight;},
    rewind(){return this.keys.KeyR||this.keys.ShiftLeft;},
    clearPressed(){this.pressed=Object.create(null);this.tapped=false;}
  };
