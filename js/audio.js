(function () {
  'use strict';
  const ZT = window.ZT = window.ZT || {};

  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.music = null;
      this.sfxBus = null;
      this.masterVolume = .8;
      this.musicVolume = .68;
      this.sfxVolume = .78;
      this.muted = false;
      this.theme = 'menu';
      this.step = 0;
      this.nextNote = 0;
      this.noiseBuffer = null;
      this.recordedTracks = {
        intro: { src:'assets/audio/intro.mp3', label:'INTRO · ZANAHORIA TERMINAL' },
        level1: { src:'assets/audio/level1-verduleria.mp3', label:'NIVEL 1 · ZANA EN LA VERDULERÍA' },
        level2: { src:'assets/audio/level2-mercado-lluvia.mp3', label:'NIVEL 2 · MERCADO LLUVIA' },
        level3: { src:'assets/audio/level3-contenedores.mp3', label:'NIVEL 3 · CALLEJÓN DE CONTENEDORES' }
      };
      this.recordedStates = new Map();
      this.requestedTrack = 'intro';
      this.recordedFadeSeconds = 1.15;
      this.recordedLastUpdate = 0;
      this.themes = {
        menu: { bpm: 86, bass: [55, 0, 55, 65.4, 0, 73.4, 49, 0], lead: [220, 261.6, 293.7, 0, 329.6, 293.7, 261.6, 196] },
        shop: { bpm: 112, bass: [73.4, 73.4, 0, 87.3, 65.4, 0, 65.4, 98], lead: [293.7, 0, 349.2, 392, 0, 349.2, 293.7, 261.6] },
        street: { bpm: 128, bass: [55, 55, 82.4, 55, 49, 73.4, 49, 82.4], lead: [440, 0, 523.3, 0, 587.3, 523.3, 392, 0] },
        boss: { bpm: 154, bass: [49, 49, 49, 61.7, 46.2, 46.2, 73.4, 41.2], lead: [196, 207.7, 233.1, 0, 277.2, 233.1, 207.7, 174.6] },
        train: { bpm: 142, bass: [46.2, 69.3, 46.2, 92.5, 51.9, 77.8, 58.3, 87.3], lead: [369.9, 554.4, 739.9, 0, 415.3, 622.3, 830.6, 0] },
        reactor: { bpm: 126, bass: [58.3, 0, 87.3, 116.5, 55, 82.4, 110, 0], lead: [466.2, 0, 698.5, 622.3, 523.3, 784, 698.5, 0] },
        phBoss: { bpm: 166, bass: [43.7, 43.7, 65.4, 49, 41.2, 61.7, 46.2, 69.3], lead: [174.6, 233.1, 349.2, 0, 196, 261.6, 392, 293.7] },
        garden: { bpm: 118, bass: [55, 82.4, 110, 0, 65.4, 98, 130.8, 0], lead: [440, 659.3, 523.3, 784, 493.9, 739.9, 587.3, 880] },
        irrigation: { bpm: 136, bass: [46.2, 69.3, 92.5, 61.7, 51.9, 77.8, 103.8, 69.3], lead: [369.9, 554.4, 466.2, 698.5, 415.3, 622.3, 523.3, 784] },
        harvest: { bpm: 164, bass: [43.7, 65.4, 43.7, 87.3, 49, 73.4, 49, 98], lead: [349.2, 523.3, 698.5, 0, 392, 587.3, 784, 0] },
        mycelia: { bpm: 148, bass: [41.2, 61.7, 82.4, 46.2, 43.7, 65.4, 87.3, 49], lead: [164.8, 246.9, 329.6, 493.9, 174.6, 261.6, 349.2, 523.3] },
        broadcast: { bpm: 132, bass: [55, 82.4, 55, 110, 61.7, 92.5, 69.3, 103.8], lead: [440, 659.3, 0, 880, 493.9, 740, 587.3, 988] },
        sponsor: { bpm: 146, bass: [49, 73.4, 98, 49, 55, 82.4, 110, 55], lead: [392, 0, 587.3, 784, 440, 0, 659.3, 880] },
        elevator: { bpm: 158, bass: [43.7, 65.4, 87.3, 65.4, 46.2, 69.3, 92.5, 69.3], lead: [349.2, 523.3, 698.5, 1046.5, 370, 554.4, 740, 1108.7] },
        skyway: { bpm: 172, bass: [41.2, 61.7, 82.4, 123.5, 46.2, 69.3, 92.5, 138.6], lead: [329.6, 493.9, 659.3, 0, 370, 554.4, 740, 0] },
        control: { bpm: 138, bass: [51.9, 77.8, 103.8, 69.3, 58.3, 87.3, 116.5, 77.8], lead: [415.3, 622.3, 830.6, 0, 466.2, 698.5, 932.3, 0] },
        blenda: { bpm: 176, bass: [38.9, 58.3, 77.8, 46.2, 41.2, 61.7, 82.4, 49], lead: [155.6, 233.1, 311.1, 466.2, 164.8, 246.9, 329.6, 493.9] },
        victory: { bpm: 104, bass: [65.4, 82.4, 98, 130.8, 98, 110, 130.8, 164.8], lead: [392, 493.9, 587.3, 784, 659.3, 587.3, 523.3, 784] }
      };
      document.addEventListener('visibilitychange',()=>this.handleRecordedVisibility());
    }

    unlock() {
      if (!this.ctx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        this.ctx = new AudioContext();
        this.master = this.ctx.createGain();
        this.music = this.ctx.createGain();
        this.sfxBus = this.ctx.createGain();
        this.music.connect(this.master);
        this.sfxBus.connect(this.master);
        this.master.connect(this.ctx.destination);
        this.noiseBuffer = this.makeNoiseBuffer();
        this.applyVolumes();
        this.nextNote = this.ctx.currentTime + .04;
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
      this.setMusicTrack(this.requestedTrack, this.recordedStates.size===0);
    }

    makeNoiseBuffer() {
      const buffer = this.ctx.createBuffer(1, this.ctx.sampleRate * .4, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      return buffer;
    }

    applyVolumes() {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      this.master.gain.setTargetAtTime(this.muted ? 0 : this.masterVolume, now, .015);
      this.music.gain.setTargetAtTime(this.musicVolume * .48, now, .08);
      this.sfxBus.gain.setTargetAtTime(this.sfxVolume * .5, now, .02);
      this.applyRecordedVolumes();
    }

    setVolumes(master, music, sfx) {
      this.masterVolume = master;
      this.musicVolume = music;
      this.sfxVolume = sfx;
      this.applyVolumes();
    }

    setMuted(value) { this.muted = value; this.applyVolumes(); }

    ensureRecordedTrack(id) {
      if(this.recordedStates.has(id))return this.recordedStates.get(id);
      const config=this.recordedTracks[id];if(!config)return null;
      const audio=new Audio();audio.preload=id==='intro'?'metadata':'none';audio.loop=true;audio.playsInline=true;audio.setAttribute('playsinline','');audio.src=config.src;
      const state={id,audio,label:config.label,gain:0,target:0,error:false,blocked:false};
      audio.addEventListener('error',()=>{state.error=true;});
      audio.addEventListener('canplay',()=>{state.error=false;});
      this.recordedStates.set(id,state);return state;
    }

    setMusicTrack(id,immediate=false) {
      if(!this.recordedTracks[id])return;
      this.requestedTrack=id;const next=this.ensureRecordedTrack(id);
      for(const state of this.recordedStates.values()){state.target=state===next?1:0;if(immediate)state.gain=state.target;}
      this.applyRecordedVolumes();
      if(!this.ctx||document.hidden)return;
      const play=next.audio.play();next.blocked=false;
      if(play&&typeof play.catch==='function')play.catch(()=>{next.blocked=true;});
    }

    useProceduralTheme(theme) {
      this.requestedTrack = '';
      for (const state of this.recordedStates.values()) {
        state.target = 0;
        state.gain = 0;
        state.audio.pause();
      }
      this.applyRecordedVolumes();
      this.setTheme(theme);
    }

    applyRecordedVolumes() {
      const base=this.muted?0:Math.min(1,this.masterVolume*this.musicVolume*.82);
      for(const state of this.recordedStates.values()){state.audio.muted=this.muted;state.audio.volume=Math.max(0,Math.min(1,base*state.gain));}
    }

    handleRecordedVisibility() {
      if(document.hidden){for(const state of this.recordedStates.values())state.audio.pause();return;}
      if(this.ctx)this.setMusicTrack(this.requestedTrack,true);
    }

    updateRecordedMusic() {
      if(!this.recordedStates.size)return false;
      const now=performance.now(),dt=this.recordedLastUpdate?Math.min(.1,(now-this.recordedLastUpdate)/1000):0;this.recordedLastUpdate=now;
      const delta=this.recordedFadeSeconds>0?dt/this.recordedFadeSeconds:1;
      for(const state of this.recordedStates.values()){
        if(state.gain<state.target)state.gain=Math.min(state.target,state.gain+delta);
        else if(state.gain>state.target)state.gain=Math.max(state.target,state.gain-delta);
        if(state.target===0&&state.gain<=.001&&!state.audio.paused)state.audio.pause();
      }
      this.applyRecordedVolumes();
      const active=this.recordedStates.get(this.requestedTrack);
      return !!(active&&!active.error&&!active.blocked);
    }

    getMusicState() {
      const active=this.recordedStates.get(this.requestedTrack);
      return{requested:this.requestedTrack,label:active?.label||this.recordedTracks[this.requestedTrack]?.label||'',source:active?.audio.currentSrc||active?.audio.src||'',paused:active?active.audio.paused:true,currentTime:active?Number(active.audio.currentTime.toFixed(2)):0,gain:active?Number(active.gain.toFixed(3)):0,volume:active?Number(active.audio.volume.toFixed(3)):0,muted:active?.audio.muted||false,readyState:active?.audio.readyState||0,error:!!active?.error,blocked:!!active?.blocked,loaded:[...this.recordedStates.keys()]};
    }

    setTheme(theme) {
      if (!this.themes[theme] || theme === this.theme) return;
      this.theme = theme;
      this.step = 0;
      if (this.ctx) this.nextNote = this.ctx.currentTime + .03;
    }

    tone(freq, duration, type, volume, when, bus, slide) {
      if (!this.ctx || !freq) return;
      const t = when == null ? this.ctx.currentTime : when;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type || 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slide), t + duration);
      gain.gain.setValueAtTime(.0001, t);
      gain.gain.exponentialRampToValueAtTime(Math.max(.0002, volume || .08), t + .008);
      gain.gain.exponentialRampToValueAtTime(.0001, t + duration);
      osc.connect(gain);
      gain.connect(bus || this.sfxBus);
      osc.start(t);
      osc.stop(t + duration + .03);
    }

    synth(freq, duration, type, volume, when, bus, filterHz, slide, detune) {
      if (!this.ctx || !freq) return;
      const t = when == null ? this.ctx.currentTime : when;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = type || 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      osc.detune.value = detune || 0;
      if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slide), t + duration);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(filterHz || 1800, t);
      filter.Q.value = 2.5;
      gain.gain.setValueAtTime(.0001, t);
      gain.gain.exponentialRampToValueAtTime(Math.max(.0002, volume || .05), t + .015);
      gain.gain.exponentialRampToValueAtTime(.0001, t + duration);
      osc.connect(filter); filter.connect(gain); gain.connect(bus || this.sfxBus);
      osc.start(t); osc.stop(t + duration + .04);
    }

    noise(duration, volume, when, highpass, bus) {
      if (!this.ctx || !this.noiseBuffer) return;
      const t = when == null ? this.ctx.currentTime : when;
      const source = this.ctx.createBufferSource();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      source.buffer = this.noiseBuffer;
      filter.type = 'highpass';
      filter.frequency.value = highpass || 500;
      gain.gain.setValueAtTime(volume || .04, t);
      gain.gain.exponentialRampToValueAtTime(.0001, t + duration);
      source.connect(filter); filter.connect(gain); gain.connect(bus || this.sfxBus);
      source.start(t); source.stop(t + duration);
    }

    sfx(name, variant) {
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      switch (name) {
        case 'jump': this.synth(185, .18, 'sine', .1, t, this.sfxBus, 1600, 520); this.noise(.08, .025, t, 2200); break;
        case 'launch': this.synth(105, .34, 'sawtooth', .12, t, this.sfxBus, 900, 760); this.synth(210, .3, 'sine', .07, t + .035, this.sfxBus, 2200, 920); break;
        case 'land': this.noise(.11, .075, t, 190); this.synth(92, .11, 'sine', .06, t, this.sfxBus, 700, 45); break;
        case 'shoot':
          if (variant === 'tesla') { this.synth(1180, .13, 'sawtooth', .075, t, this.sfxBus, 3200, 360); this.synth(620, .16, 'triangle', .07, t, this.sfxBus, 2600, 1480, -9); this.noise(.07, .035, t, 3000); }
          else if (variant === 'scatter') { [-35, 0, 37].forEach((d, i) => this.synth(310 + d, .11 + i * .015, 'triangle', .055, t + i * .008, this.sfxBus, 1700, 145)); this.noise(.1, .055, t, 900); }
          else if (variant === 'lance') { this.synth(170, .26, 'sawtooth', .13, t, this.sfxBus, 1450, 62); this.synth(980, .18, 'sine', .075, t, this.sfxBus, 3500, 210); this.noise(.12, .07, t, 650); }
          else if (variant === 'heart') { this.synth(392, .18, 'triangle', .075, t, this.sfxBus, 2600, 784); this.synth(587.3, .2, 'sine', .06, t + .018, this.sfxBus, 3200, 1174); }
          else { this.synth(780, .11, 'triangle', .085, t, this.sfxBus, 2800, 230); this.noise(.055, .03, t, 1700); }
          break;
        case 'empty': this.synth(128, .065, 'triangle', .045, t, this.sfxBus, 900, 92); this.synth(105, .065, 'triangle', .04, t + .075, this.sfxBus, 800, 72); break;
        case 'hit': this.noise(.12, .1, t, 340); this.tone(120, .12, 'sawtooth', .1, t, this.sfxBus, 55); break;
        case 'enemyHit': this.synth(205, .09, 'sawtooth', .08, t, this.sfxBus, 1200, 86); break;
        case 'defeat': this.synth(290, .16, 'sawtooth', .075, t, this.sfxBus, 1250, 72); this.synth(430, .14, 'triangle', .055, t + .065, this.sfxBus, 1800, 88); break;
        case 'parry': this.tone(880, .12, 'triangle', .12, t, this.sfxBus, 1760); this.tone(1320, .08, 'sine', .08, t + .035); break;
        case 'magnet': this.synth(170, .26, 'sine', .1, t, this.sfxBus, 1500, 920); this.synth(920, .22, 'triangle', .075, t + .03, this.sfxBus, 3100, 145); break;
        case 'camera': this.synth(1046.5, .055, 'square', .065, t, this.sfxBus, 4200, 659.3); this.noise(.045, .035, t + .015, 2800); this.synth(1568, .08, 'sine', .045, t + .052, this.sfxBus, 4800, 1174); break;
        case 'applause': [0, .045, .09].forEach((delay, i) => { this.noise(.13, .05 - i * .008, t + delay, 420 + i * 180); this.synth(115 + i * 18, .1, 'triangle', .025, t + delay, this.sfxBus, 780, 72); }); break;
        case 'cut': this.noise(.09, .08, t, 1300); this.synth(980, .13, 'sawtooth', .07, t, this.sfxBus, 3400, 190); this.synth(196, .19, 'triangle', .06, t + .04, this.sfxBus, 1200, 98); break;
        case 'alarm': [880, 587.3, 880].forEach((f,i)=>this.synth(f,.13,'square',.06,t+i*.12,this.sfxBus,1800,f*.82)); break;
        case 'collect': this.synth(523.3, .1, 'triangle', .065, t, this.sfxBus, 2600, 784); this.synth(784, .15, 'sine', .075, t + .055, this.sfxBus, 3200, 1046.5); break;
        case 'checkpoint': [261.6, 329.6, 392, 523.3].forEach((f, i) => this.tone(f, .2, 'triangle', .07, t + i * .08)); break;
        case 'bossRoar': this.tone(88, .55, 'sawtooth', .12, t, this.sfxBus, 39); this.noise(.45, .09, t, 120); break;
        case 'bossHit': this.tone(70, .18, 'sawtooth', .13, t, this.sfxBus, 38); this.noise(.17, .11, t, 220); break;
        case 'menu': this.synth(440, .1, 'triangle', .05, t, this.sfxBus, 2200, 660); break;
        case 'start': this.tone(110, .2, 'sawtooth', .08, t, this.sfxBus, 220); this.tone(440, .25, 'triangle', .07, t + .12); break;
        case 'victory': [392, 493.9, 587.3, 784].forEach((f, i) => this.synth(f, .34, i % 2 ? 'triangle' : 'sawtooth', .065, t + i * .11, this.sfxBus, 2800)); break;
      }
    }

    update() {
      if (!this.ctx) return;
      const recordedPlaying=this.updateRecordedMusic();
      if (this.ctx.state !== 'running' || this.muted || recordedPlaying) return;
      const theme = this.themes[this.theme];
      const beat = 60 / theme.bpm / 2;
      while (this.nextNote < this.ctx.currentTime + .12) {
        const i = this.step % theme.bass.length;
        const accent = this.step % 4 === 0;
        const bass = theme.bass[i];
        const bossTheme=this.theme==='boss'||this.theme==='phBoss'||this.theme==='mycelia'||this.theme==='blenda';
        const chaseTheme=this.theme==='train'||this.theme==='harvest'||this.theme==='elevator'||this.theme==='skyway';
        const organicTheme=this.theme==='garden'||this.theme==='irrigation'||this.theme==='mycelia';
        this.synth(bass, beat * .9, chaseTheme?'square':'sawtooth', accent ? .07 : .042, this.nextNote, this.music, bossTheme ? 760 : chaseTheme?930:620, bass * .82);
        this.synth(bass / 2, beat * .88, 'sine', accent ? .052 : .03, this.nextNote, this.music, 480);
        if (theme.lead[i] && (this.step % 2 === 0 || bossTheme)) {
          this.synth(theme.lead[i], beat * (organicTheme ? .84 : .58), bossTheme ? 'sawtooth' : 'triangle', organicTheme ? .03 : .026, this.nextNote, this.music, bossTheme ? 1750 : 2400, 0, this.step % 4 ? 5 : -5);
          if(organicTheme&&this.step%4===0)this.synth(theme.lead[i]*1.5,beat*1.7,'sine',.015,this.nextNote+.035,this.music,3100,theme.lead[i]*.75,7);
        }
        if (this.step % 8 === 0 || this.step % 8 === 4) {
          this.synth(this.step % 8 === 0 ? (chaseTheme?82:72) : 65, .16, 'sine', chaseTheme ? .13 : .105, this.nextNote, this.music, 420, 38);
          const root = (bass || 55) * 4;
          const chord=organicTheme?[1,1.2,1.5]:bossTheme?[1,1.189,1.414]:[1,1.25,1.5];
          chord.forEach((ratio, chordIndex) => this.synth(root * ratio, beat * 3.7, organicTheme?'sine':'triangle', organicTheme ? .017 : .012, this.nextNote, this.music, organicTheme?1850:1250, 0, (chordIndex - 1) * 7));
        }
        const snareSteps=chaseTheme?[2,6]:bossTheme?[2,5,6]:[2,6];
        if(snareSteps.includes(this.step%8)){this.noise(chaseTheme ? .18 : .14,chaseTheme ? .055 : .04,this.nextNote,chaseTheme?380:520,this.music);if(chaseTheme)this.synth(155,.09,'triangle',.025,this.nextNote,this.music,900,82);}
        this.noise(.035, this.step % 2 ? .011 : .019, this.nextNote, chaseTheme?3800:5200, this.music);
        if(this.theme==='train'){this.synth(this.step%4===0?980:720,.045,'square',.014,this.nextNote,this.music,2600,420);if(this.step%8===7)this.noise(.2,.022,this.nextNote,160,this.music);}
        else if(this.theme==='irrigation'&&this.step%2===1){this.synth(1240+(this.step%4)*110,.13,'sine',.018,this.nextNote+.04,this.music,3400,430);}
        else if(this.theme==='garden'&&this.step%4===3){[1,1.5,2].forEach((ratio,j)=>this.synth(330*ratio,.36,'sine',.012,this.nextNote+j*.035,this.music,3000,0,j*5));}
        else if(this.theme==='harvest'){if(this.step%2===0)this.noise(.07,.026,this.nextNote,1200,this.music);if(this.step%8===3||this.step%8===7)this.synth(118,.08,'square',.03,this.nextNote,this.music,620,76);}
        else if(this.theme==='mycelia'&&this.step%8===0){this.synth((bass||42)*2,beat*7.5,'sine',.026,this.nextNote,this.music,540,(bass||42)*1.2,-9);this.synth((bass||42)*3,beat*7.2,'triangle',.014,this.nextNote,this.music,980,(bass||42)*1.5,9);}
        else if((this.theme==='broadcast'||this.theme==='sponsor'||this.theme==='control')&&this.step%4===0){this.synth(this.theme==='sponsor'?1174:1046.5,.06,'square',.018,this.nextNote,this.music,3400,659.3);this.noise(.045,.018,this.nextNote+.018,2600,this.music);}
        else if(this.theme==='skyway'&&this.step%2===0){this.synth(1500-this.step%8*70,.09,'sine',.018,this.nextNote,this.music,4100,520);}
        else if(this.theme==='blenda'){if(this.step%2===0)this.synth(1320,.045,'square',.018,this.nextNote,this.music,3600,420);if(this.step%8===7)this.noise(.22,.038,this.nextNote,250,this.music);}
        this.step++;
        this.nextNote += beat;
      }
    }
  }

  ZT.AudioEngine = AudioEngine;
})();
