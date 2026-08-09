(function () {
  'use strict';
  const ZT = window.ZT = window.ZT || {};

  const KEYMAP = {
    ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down',
    KeyA: 'jump', KeyS: 'shoot', KeyD: 'guard', KeyT: 'start',
    Enter: 'start', Escape: 'pause', Space: 'jump'
  };

  class InputManager {
    constructor() {
      this.down = new Set();
      this.pressed = new Set();
      this.released = new Set();
      this.gamepadPrev = {};
      this.enabled = true;
      this.bindKeyboard();
      this.bindTouch();
    }

    bindKeyboard() {
      window.addEventListener('keydown', (event) => {
        const action = KEYMAP[event.code];
        if (!action) return;
        if (this.enabled || action === 'pause' || action === 'start') event.preventDefault();
        if (!this.down.has(action)) this.pressed.add(action);
        this.down.add(action);
      }, { passive: false });
      window.addEventListener('keyup', (event) => {
        const action = KEYMAP[event.code];
        if (!action) return;
        this.down.delete(action);
        this.released.add(action);
      });
      window.addEventListener('blur', () => {
        this.down.clear();
        this.pressed.clear();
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
          if (!this.down.has(action)) this.pressed.add(action);
          this.down.add(action);
          button.classList.add('active');
        };
        const release = (event) => {
          event.preventDefault();
          this.down.delete(action);
          this.released.add(action);
          button.classList.remove('active');
        };
        button.addEventListener('pointerdown', press, { passive: false });
        button.addEventListener('pointerup', release, { passive: false });
        button.addEventListener('pointercancel', release, { passive: false });
        button.addEventListener('lostpointercapture', release, { passive: false });
        button.addEventListener('contextmenu', (event) => event.preventDefault());
      });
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
        jump: pad.buttons[0]?.pressed,
        shoot: pad.buttons[1]?.pressed,
        guard: pad.buttons[2]?.pressed || pad.buttons[4]?.pressed,
        start: pad.buttons[9]?.pressed,
        pause: pad.buttons[8]?.pressed
      };
      Object.entries(current).forEach(([action, value]) => {
        if (value && !this.gamepadPrev[action]) this.pressed.add(action);
        if (!value && this.gamepadPrev[action]) this.released.add(action);
        if (value) this.down.add(action);
        else if (this.gamepadPrev[action]) this.down.delete(action);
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
      this.down.clear(); this.pressed.clear(); this.released.clear(); this.gamepadPrev = {};
    }
  }

  ZT.InputManager = InputManager;
})();
