(function () {
  'use strict';
  const ZT = window.ZT = window.ZT || {};

  const KEYMAP = {
    ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down',
    KeyA: 'special', KeyS: 'shoot', KeyD: 'guard', KeyW: 'interact', KeyT: 'start',
    Enter: 'start', Escape: 'pause', Space: 'jump'
  };

  class InputManager {
    constructor() {
      this.down = new Set();
      this.pressed = new Set();
      this.released = new Set();
      this.sources = new Map();
      this.gamepadPrev = {};
      this.stickActions = new Set();
      this.joystick = { x:0, y:0, magnitude:0, pointerId:null };
      this.onPress = null;
      this.enabled = true;
      this.bindKeyboard();
      this.bindTouch();
    }

    bindKeyboard() {
      window.addEventListener('keydown', (event) => {
        const action = KEYMAP[event.code];
        if (!action) return;
        if (this.enabled || action === 'pause' || action === 'start') event.preventDefault();
        this.press(action, `key:${event.code}`);
      }, { passive: false });
      window.addEventListener('keyup', (event) => {
        const action = KEYMAP[event.code];
        if (!action) return;
        this.release(action, `key:${event.code}`);
      });
      window.addEventListener('blur', () => {
        this.reset();
        this.centerStick();
      });
    }

    bindTouch() {
      document.querySelectorAll('[data-action]').forEach((button) => {
        const action = button.dataset.action;
        const press = (event) => {
          event.preventDefault();
          if (button.setPointerCapture && event.pointerId != null) {
            try { button.setPointerCapture(event.pointerId); } catch { /* synthetic and assistive pointer events may not own capture */ }
          }
          this.press(action, `touch:${event.pointerId ?? 'assistive'}:${action}`);
          button.classList.add('active');
        };
        const release = (event) => {
          event.preventDefault();
          this.release(action, `touch:${event.pointerId ?? 'assistive'}:${action}`);
          button.classList.remove('active');
        };
        button.addEventListener('pointerdown', press, { passive: false });
        button.addEventListener('pointerup', release, { passive: false });
        button.addEventListener('pointercancel', release, { passive: false });
        button.addEventListener('lostpointercapture', release, { passive: false });
        button.addEventListener('contextmenu', (event) => event.preventDefault());
      });
      this.bindJoystick();
    }

    press(action, source='system') {
      if (!action) return;
      let active=this.sources.get(action);
      if(!active){active=new Set();this.sources.set(action,active);}
      const wasDown=active.size>0;
      active.add(source);
      if(!wasDown){
        this.pressed.add(action);
        if(typeof this.onPress==='function')this.onPress(action,source);
      }
      this.down.add(action);
    }

    release(action, source='system') {
      const active=this.sources.get(action);
      if(!active)return;
      active.delete(source);
      if(active.size)return;
      this.sources.delete(action);
      if(this.down.delete(action))this.released.add(action);
    }

    bindJoystick() {
      const stick=document.querySelector('[data-touch-stick]');
      if(!stick)return;
      const ring=stick.querySelector('.touch-stick-ring'),thumb=stick.querySelector('.touch-stick-thumb');
      const move=(event)=>{
        if(this.joystick.pointerId!==event.pointerId)return;
        event.preventDefault();
        const rect=ring.getBoundingClientRect(),cx=rect.left+rect.width/2,cy=rect.top+rect.height/2,max=Math.max(24,Math.min(rect.width,rect.height)*.34);
        let dx=event.clientX-cx,dy=event.clientY-cy;const distance=Math.hypot(dx,dy);
        if(distance>max){dx=dx/distance*max;dy=dy/distance*max;}
        const x=dx/max,y=dy/max,magnitude=Math.min(1,Math.hypot(x,y));
        this.joystick.x=Math.abs(x)<.14?0:x;this.joystick.y=Math.abs(y)<.14?0:y;this.joystick.magnitude=magnitude;
        thumb.style.transform=`translate(${dx}px,${dy}px)`;
        this.updateStickActions();
        const horizontal=x<-.32?'Izquierda':x>.32?'Derecha':'',vertical=y<-.32?'Arriba':y>.32?'Abajo':'',label=[vertical,horizontal].filter(Boolean).join(' y ')||'Centro';
        stick.setAttribute('aria-valuenow',String(Math.round(magnitude*8)));stick.setAttribute('aria-valuetext',label);
      };
      const start=(event)=>{
        if(this.joystick.pointerId!==null)return;
        event.preventDefault();this.joystick.pointerId=event.pointerId;stick.classList.add('active');
        try{stick.setPointerCapture(event.pointerId);}catch{/* el navegador puede denegar captura sintética */}
        move(event);
      };
      const end=(event)=>{
        if(this.joystick.pointerId!==event.pointerId)return;
        event.preventDefault();this.centerStick();stick.classList.remove('active');
      };
      stick.addEventListener('pointerdown',start,{passive:false});stick.addEventListener('pointermove',move,{passive:false});stick.addEventListener('pointerup',end,{passive:false});stick.addEventListener('pointercancel',end,{passive:false});stick.addEventListener('lostpointercapture',end,{passive:false});stick.addEventListener('contextmenu',(event)=>event.preventDefault());
    }

    updateStickActions() {
      const next=new Set(),x=this.joystick.x,y=this.joystick.y;
      if(x<-.28)next.add('left');else if(x>.28)next.add('right');
      if(y<-.3)next.add('up');else if(y>.3)next.add('down');
      for(const action of this.stickActions)if(!next.has(action))this.release(action,'joystick');
      for(const action of next)if(!this.stickActions.has(action))this.press(action,'joystick');
      this.stickActions=next;
    }

    centerStick() {
      for(const action of this.stickActions)this.release(action,'joystick');
      this.stickActions.clear();this.joystick={x:0,y:0,magnitude:0,pointerId:null};
      const stick=document.querySelector('[data-touch-stick]'),thumb=stick?.querySelector('.touch-stick-thumb');
      if(thumb)thumb.style.transform='translate(0px,0px)';if(stick){stick.setAttribute('aria-valuenow','0');stick.setAttribute('aria-valuetext','Centro');}
    }

    pollGamepad() {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = Array.from(pads).find(Boolean);
      if (!pad) return;
      const current = {
        left: pad.axes[0] < -.35 || pad.buttons[14]?.pressed,
        right: pad.axes[0] > .35 || pad.buttons[15]?.pressed,
        up: pad.axes[1] < -.5 || pad.buttons[12]?.pressed,
        down: pad.axes[1] > .5 || pad.buttons[13]?.pressed,
        special: pad.buttons[0]?.pressed,
        jump: false,
        shoot: pad.buttons[1]?.pressed,
        guard: pad.buttons[2]?.pressed || pad.buttons[4]?.pressed,
        interact: pad.buttons[3]?.pressed,
        start: pad.buttons[9]?.pressed,
        pause: pad.buttons[8]?.pressed
      };
      Object.entries(current).forEach(([action, value]) => {
        if (value && !this.gamepadPrev[action]) this.press(action,`gamepad:${action}`);
        if (!value && this.gamepadPrev[action]) this.release(action,`gamepad:${action}`);
      });
      this.gamepadPrev = current;
    }

    isDown(action) { return this.down.has(action); }
    wasPressed(action) { return this.pressed.has(action); }
    wasReleased(action) { return this.released.has(action); }
    takePressed(action) { const value=this.pressed.has(action);if(value)this.pressed.delete(action);return value; }
    takeReleased(action) { const value=this.released.has(action);if(value)this.released.delete(action);return value; }

    endFrame() {
      this.pressed.clear();
      this.released.clear();
    }

    reset() {
      this.centerStick();this.down.clear(); this.pressed.clear(); this.released.clear(); this.sources.clear(); this.gamepadPrev = {}; this.stickActions.clear();
    }
  }

  ZT.InputManager = InputManager;
})();
