(function () {
  'use strict';
  const ZT = window.ZT;

  class GameUI {
    constructor() {
      this.ids = {};
      ['titleScreen','pressStartPanel','mainMenu','controlsScreen','settingsScreen','pauseScreen','gameOverScreen','victoryScreen','victoryCode','victoryHeading','campaignProgress','campaignBrief','continueLevel2','hud','healthPips','energyFill','specialFill','specialText','weaponText','segmentKicker','objectiveText','scoreText','comboText','collectibleText','bossHud','bossName','bossFill','bossPhase','segmentCard','toast','subtitle','touchControls','srStatus'].forEach((id) => { this.ids[id] = document.getElementById(id); });
      this.toastTimer = 0;
      this.subtitleTimer = 0;
      this.segmentTimer = 0;
      this.settingsReturn = 'menu';
    }

    hideScreens() {
      ['titleScreen','controlsScreen','settingsScreen','pauseScreen','gameOverScreen','victoryScreen'].forEach((id)=>this.ids[id].classList.add('is-hidden'));
    }

    showTitle() {
      this.hideScreens();this.ids.titleScreen.classList.remove('is-hidden');this.ids.pressStartPanel.classList.remove('is-hidden');this.ids.mainMenu.classList.add('is-hidden');this.ids.hud.classList.add('is-hidden');this.ids.touchControls.classList.add('is-hidden','game-active');this.showBoss(false);
    }

    showMainMenu() {
      this.ids.pressStartPanel.classList.add('is-hidden');this.ids.mainMenu.classList.remove('is-hidden');document.getElementById('startGame').focus();
    }

    showGameplay(active) {
      this.hideScreens();this.ids.hud.classList.toggle('is-hidden',!active);this.ids.touchControls.classList.toggle('game-active',active);this.ids.touchControls.classList.toggle('is-hidden',!active);if(!active)this.showBoss(false);
    }

    showPause(active) { this.ids.pauseScreen.classList.toggle('is-hidden',!active);if(active)document.getElementById('resumeGame').focus(); }
    showGameOver(active) { this.hideScreens();this.ids.gameOverScreen.classList.toggle('is-hidden',!active);if(active)document.getElementById('retryCheckpoint').focus(); }
    showBoss(active) { this.ids.bossHud.classList.toggle('is-hidden',!active); }

    openPanel(id, returnTo) {
      this.settingsReturn=returnTo||'menu';this.ids[id].classList.remove('is-hidden');const focusable=this.ids[id].querySelector('button, input');if(focusable)focusable.focus();
    }

    closePanels() {
      this.ids.controlsScreen.classList.add('is-hidden');this.ids.settingsScreen.classList.add('is-hidden');
      if(this.settingsReturn==='menu'){this.ids.titleScreen.classList.remove('is-hidden');this.ids.mainMenu.classList.remove('is-hidden');}
      if(this.settingsReturn==='pause')this.ids.pauseScreen.classList.remove('is-hidden');
    }

    segment(segment,index,immediate) {
      this.ids.segmentKicker.textContent=segment.kicker;this.ids.objectiveText.textContent=segment.objective;
      this.ids.segmentCard.innerHTML=`<small>${segment.kicker}</small><strong>${segment.name}</strong>`;
      clearTimeout(this.segmentTimer);this.ids.segmentCard.classList.add('show');this.segmentTimer=setTimeout(()=>this.ids.segmentCard.classList.remove('show'),immediate?1100:2100);
      this.announce(`${segment.name}. ${segment.objective}`);
    }

    toast(text,duration) {
      clearTimeout(this.toastTimer);
      const parts=String(text).split('·').map((part)=>part.trim()).filter(Boolean);
      const tag=document.createElement('small');tag.textContent=parts.shift()||'SISTEMA';
      const message=document.createElement('strong');message.textContent=parts.join(' · ')||tag.textContent;
      if(!parts.length)tag.textContent='Z//SISTEMA';
      this.ids.toast.replaceChildren(tag,message);
      this.ids.toast.classList.add('show');
      this.toastTimer=setTimeout(()=>this.ids.toast.classList.remove('show'),(duration||2)*1000);
    }
    subtitle(speaker,text,duration) { clearTimeout(this.subtitleTimer);this.ids.subtitle.innerHTML=`<b>${speaker}:</b> ${text}`;this.ids.subtitle.classList.add('show');this.subtitleTimer=setTimeout(()=>this.ids.subtitle.classList.remove('show'),(duration||3)*1000);this.announce(`${speaker}: ${text}`); }
    announce(text){this.ids.srStatus.textContent='';requestAnimationFrame(()=>{this.ids.srStatus.textContent=text;});}

    updateHud(game) {
      if(!game||!game.player)return;const p=game.player;
      let pips='';for(let i=0;i<p.maxHealth;i++)pips+=`<i class="${i>=p.health?'empty':''}" aria-hidden="true"></i>`;this.ids.healthPips.innerHTML=pips;this.ids.healthPips.setAttribute('aria-label',`${Math.max(0,p.health)} de ${p.maxHealth} puntos de salud`);
      const total=game.collectibleTotal||12,special=clampUi(p.specialCharge||0,0,p.specialMax||100),specialPercent=Math.round(special/(p.specialMax||100)*100);this.ids.energyFill.style.width=`${clampUi(p.energy,0,100)}%`;this.ids.specialFill.style.width=`${specialPercent}%`;this.ids.specialText.textContent=specialPercent>=100?'LISTO':`${specialPercent}%`;this.ids.specialText.closest('.super-row')?.classList.toggle('ready',specialPercent>=100);this.ids.weaponText.textContent=game.weapon?.label||'PELAPAPAS';this.ids.scoreText.textContent=String(game.score).padStart(6,'0');this.ids.comboText.textContent=`×${game.combo.toFixed(1)}`;this.ids.collectibleText.textContent=`${game.collected}/${total}`;
      if(game.boss&&game.boss.active){this.showBoss(true);this.ids.bossFill.style.width=`${clampUi(game.boss.hp/game.boss.maxHp*100,0,100)}%`;this.ids.bossPhase.textContent=`FASE ${['I','II','III'][game.boss.phase-1]}`;}
    }

    showVictory(game) {
      this.hideScreens();this.ids.victoryScreen.classList.remove('is-hidden');
      const level=game.campaignLevel||1,finalLevel=level===3,total=game.collectibleTotal||12;
      this.ids.victoryCode.textContent=`NIVEL 0${level} · COMPLETADO`;
      this.ids.victoryHeading.textContent=level===3?'MEMORIA LIBERADA':level===2?'ACIDEZ APROBADA':'AMOR EN FUGA';
      this.ids.continueLevel2.classList.toggle('is-hidden',finalLevel);
      this.ids.continueLevel2.textContent=level===2?'CONTINUAR · NIVEL 03':'CONTINUAR · NIVEL 02';
      const campaignNames=['DON BIGOTES','INTERVENTORA pH','MADRE MICELIA'];this.ids.campaignProgress.innerHTML=campaignNames.map((name,index)=>`<span class="${index<level?'complete':index===level?'next':''}"><i>${index<level?'✓':index+1}</i><b>${name}</b><small>${index<level?'SUPERADO':index===level?'PRÓXIMO':'BLOQUEADO'}</small></span>`).join('');
      const briefs=[
        '<b>SIGUIENTE PARADA · EL EXPRESO FERMENTADO</b><span>Don Bigotes dejó una ruta de contrabando. Zana y Rita suben a un tren-laboratorio: la Interventora pH controla la salida mediante polaridades, cámaras y protocolos de aduana.</span>',
        '<b>SIGUIENTE PARADA · EL JARDÍN QUE RECUERDA</b><span>El reactor del tren abre una vía subterránea. Allí, Madre Micelia archiva las decisiones borradas de la ciudad. El Cronorregador cambia el terreno; Rita completa los enlaces.</span>',
        '<b>RUTA COMPLETA · LA MEMORIA QUEDA LIBRE</b><span>Mercado, tren y jardín vuelven a conectarse. Los recuerdos dejan de ser inventario y la ciudad conserva una salida que antes no existía.</span>'
      ];this.ids.campaignBrief.innerHTML=briefs[level-1];
      document.getElementById('finalScore').textContent=game.score.toLocaleString('es-AR');
      const mins=Math.floor(game.gameTime/60),secs=Math.floor(game.gameTime%60);document.getElementById('finalTime').textContent=`${String(mins).padStart(2,'0')}:${String(secs).padStart(2,'0')}`;
      document.getElementById('finalEnemies').textContent=game.kills;document.getElementById('finalCollectibles').textContent=`${game.collected}/${total}`;
      document.getElementById('victoryQuote').textContent=level===3?(game.collected===total?'El jardín conserva diez memorias. Ninguna pertenece ya a una jaula.':'Madre Micelia cayó. Algunas memorias todavía esperan ser encontradas.'):level===2?(game.collected===total?'Expediente perfecto. Ninguna autoridad sobrevivió al papeleo.':'El tren continúa. La ciudad ya sabe que vienen.'):(game.collected===total?'Final perfecto: el amor conserva mejor en escabeche.':'Dos vegetales. Una ciudad. Ningún permiso municipal.');
      (finalLevel?document.getElementById('playAgain'):this.ids.continueLevel2).focus();this.announce(level===3?'Nivel tres completado. El jardín recuerda la libertad.':level===2?'Nivel dos completado. El Jardín que Recuerda está listo.':'Nivel uno completado. El Expreso Fermentado está listo.');
    }
  }

  const clampUi=(v,min,max)=>Math.max(min,Math.min(max,v));
  const canvas=document.getElementById('gameCanvas');
  const input=new ZT.InputManager();
  const audio=new ZT.AudioEngine();
  const ui=new GameUI();
  const game=new ZT.Game(canvas,input,audio,ui);

  let difficulty='normal';
  const safeSettings=(()=>{try{return JSON.parse(localStorage.getItem('zt-settings')||'{}');}catch{return {};}})();
  game.stickSide='left';
  const saveSettings=()=>{try{localStorage.setItem('zt-settings',JSON.stringify({master:audio.masterVolume,music:audio.musicVolume,sfx:audio.sfxVolume,muted:audio.muted,reducedMotion:game.reducedMotion,shakeDisabled:game.screenShakeDisabled,stickSide:game.stickSide}));}catch{ /* file privacy modes may block storage */ }};

  function applyStickSide(side){game.stickSide=side==='right'?'right':'left';ui.ids.touchControls.classList.toggle('stick-right',game.stickSide==='right');ui.ids.touchControls.classList.toggle('stick-left',game.stickSide!=='right');const button=document.getElementById('stickSideButton');button.setAttribute('aria-pressed',String(game.stickSide==='right'));button.querySelector('b').textContent=game.stickSide==='right'?'DERECHA':'IZQUIERDA';}

  function applyStoredSettings(){
    if(Number.isFinite(safeSettings.master))audio.masterVolume=safeSettings.master;if(Number.isFinite(safeSettings.music))audio.musicVolume=safeSettings.music;if(Number.isFinite(safeSettings.sfx))audio.sfxVolume=safeSettings.sfx;
    audio.muted=!!safeSettings.muted;game.reducedMotion=!!safeSettings.reducedMotion||game.reducedMotion;game.screenShakeDisabled=!!safeSettings.shakeDisabled;applyStickSide(safeSettings.stickSide||'left');
    const values=[['masterVolume','masterOut',audio.masterVolume],['musicVolume','musicOut',audio.musicVolume],['sfxVolume','sfxOut',audio.sfxVolume]];
    values.forEach(([slider,out,value])=>{document.getElementById(slider).value=Math.round(value*100);document.getElementById(out).textContent=`${Math.round(value*100)}%`;});
    setToggle('muteButton',audio.muted);setToggle('motionButton',game.reducedMotion);setToggle('shakeButton',game.screenShakeDisabled);document.body.classList.toggle('reduced-motion',game.reducedMotion);
  }

  function setToggle(id,value){const button=document.getElementById(id);button.setAttribute('aria-pressed',String(value));button.querySelector('b').textContent=value?'SÍ':'NO';}

  function activateStart(){audio.setMusicTrack('intro',true);audio.unlock();audio.setTheme('menu');audio.sfx('menu');ui.showMainMenu();}
  document.getElementById('pressStart').addEventListener('click',activateStart);
  document.getElementById('startGame').addEventListener('click',()=>game.beginIntro(difficulty));
  document.getElementById('difficultyButton').addEventListener('click',()=>{difficulty=difficulty==='normal'?'easy':'normal';document.getElementById('difficultyLabel').textContent=difficulty==='normal'?'NORMAL':'FÁCIL';audio.sfx('menu');ui.toast(difficulty==='easy'?'FÁCIL · 7 de salud y 5 reintentos':'NORMAL · 5 de salud y 3 reintentos',1.6);});
  document.getElementById('openControls').addEventListener('click',()=>ui.openPanel('controlsScreen','menu'));
  document.getElementById('openSettings').addEventListener('click',()=>ui.openPanel('settingsScreen','menu'));
  document.getElementById('pauseSettings').addEventListener('click',()=>{ui.ids.pauseScreen.classList.add('is-hidden');ui.openPanel('settingsScreen','pause');});
  document.querySelectorAll('[data-close-panel]').forEach((button)=>button.addEventListener('click',()=>ui.closePanels()));

  document.getElementById('resumeGame').addEventListener('click',()=>game.resume());
  document.getElementById('restartCheckpoint').addEventListener('click',()=>game.restartCheckpoint());
  document.getElementById('restartLevel').addEventListener('click',()=>game.restartLevel());
  document.getElementById('returnTitle').addEventListener('click',()=>game.returnToTitle());
  document.getElementById('retryCheckpoint').addEventListener('click',()=>game.restartCheckpoint());
  document.getElementById('gameOverTitle').addEventListener('click',()=>game.returnToTitle());
  document.getElementById('playAgain').addEventListener('click',()=>game.beginIntro(difficulty));
  document.getElementById('continueLevel2').addEventListener('click',()=>game.campaignLevel===2?game.beginLevel3():game.beginLevel2());
  document.getElementById('victoryTitle').addEventListener('click',()=>game.returnToTitle());

  [['masterVolume','masterOut','masterVolume'],['musicVolume','musicOut','musicVolume'],['sfxVolume','sfxOut','sfxVolume']].forEach(([sliderId,outId,prop])=>{
    document.getElementById(sliderId).addEventListener('input',(event)=>{audio[prop]=Number(event.target.value)/100;document.getElementById(outId).textContent=`${event.target.value}%`;audio.applyVolumes();saveSettings();});
  });
  document.getElementById('muteButton').addEventListener('click',()=>{audio.setMuted(!audio.muted);setToggle('muteButton',audio.muted);saveSettings();});
  document.getElementById('motionButton').addEventListener('click',()=>{game.reducedMotion=!game.reducedMotion;setToggle('motionButton',game.reducedMotion);document.body.classList.toggle('reduced-motion',game.reducedMotion);saveSettings();});
  document.getElementById('shakeButton').addEventListener('click',()=>{game.screenShakeDisabled=!game.screenShakeDisabled;setToggle('shakeButton',game.screenShakeDisabled);saveSettings();});
  document.getElementById('stickSideButton').addEventListener('click',()=>{applyStickSide(game.stickSide==='left'?'right':'left');audio.sfx('menu');saveSettings();ui.toast(`STICK TÁCTIL · ${game.stickSide==='left'?'IZQUIERDA':'DERECHA'}`,1.2);});

  window.addEventListener('keydown',(event)=>{
    if((event.code==='KeyT'||event.code==='Enter')&&game.state==='title'){
      if(!ui.ids.pressStartPanel.classList.contains('is-hidden'))activateStart();
      else if(!ui.ids.mainMenu.classList.contains('is-hidden'))game.beginIntro(difficulty);
    }
    if(event.code==='Escape'&&(!ui.ids.controlsScreen.classList.contains('is-hidden')||!ui.ids.settingsScreen.classList.contains('is-hidden')))ui.closePanels();
  });

  async function requestGameFullscreen(){
    try{if(!document.fullscreenElement&&document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen({navigationUI:'hide'});}catch{/* iOS y navegadores embebidos pueden rechazar fullscreen */}
    try{if(screen.orientation?.lock)await screen.orientation.lock('landscape');}catch{/* la orientación sólo se bloquea donde el navegador lo permite */}
    canvas.focus();
  }
  document.getElementById('orientationFullscreen')?.addEventListener('click',requestGameFullscreen);

  applyStoredSettings();ui.showTitle();
  if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
  window.render_game_to_text=()=>JSON.stringify(game.getTextState(),null,2);
  window.advanceTime=(ms)=>game.advanceTime(ms);
  window.__ZT_TEST__={game,skipToSegment:(n)=>game.debugSkipTo(n),showInterlude:(n)=>game.debugInterlude(n),showEncounter:(n)=>game.debugEncounter(n),showBossAction:(state,phase)=>game.debugBossAction(state,phase),setBossHp:(hp)=>game.debugBossHp(hp),finishBoss:()=>{game.boss.ritaWindow=true;game.damageBoss(999);return game.getTextState();},collectAll:()=>{game.collectibles.forEach((i)=>i.collected=true);game.collected=game.collectibleTotal||12;ui.updateHud(game);return game.getTextState();},activateSpecial:()=>game.activateSpecial(true),setStickSide:(side)=>{applyStickSide(side);return game.stickSide;},startLevel2:()=>game.beginLevel2(),skipLevel2:(n)=>game.level2.debugSkip(n),showLevel2Puzzle:()=>game.level2.debugPuzzle(),showLevel2Boss:(state)=>game.level2.debugBoss(state),startLevel3:()=>game.beginLevel3(),skipLevel3:(n)=>game.level3.debugSkip(n),showLevel3Echo:()=>game.level3.debugEchoPuzzle(),showLevel3Boss:(state)=>game.level3.debugBoss(state)};
})();
