(function () {
  'use strict';
  const ZT = window.ZT;

  class GameUI {
    constructor() {
      this.ids = {};
      ['titleScreen','pressStartPanel','mainMenu','storyScreen','storyProgress','storyChapter','storyVisual','storySpeaker','storyText','worldMapScreen','worldMapBrief','cheatsScreen','controlsScreen','settingsScreen','pauseScreen','gameOverScreen','victoryScreen','victoryCode','victoryHeading','campaignProgress','campaignBrief','continueLevel2','hud','healthPips','energyFill','specialFill','specialText','weaponText','weaponTierText','livesText','segmentKicker','objectiveText','scoreText','comboText','collectibleText','bossHud','bossName','bossFill','bossPhase','segmentCard','toast','subtitle','touchControls','srStatus'].forEach((id) => { this.ids[id] = document.getElementById(id); });
      this.toastTimer = 0;
      this.subtitleTimer = 0;
      this.segmentTimer = 0;
      this.settingsReturn = 'menu';
    }

    hideScreens() {
      ['titleScreen','storyScreen','worldMapScreen','cheatsScreen','controlsScreen','settingsScreen','pauseScreen','gameOverScreen','victoryScreen'].forEach((id)=>this.ids[id].classList.add('is-hidden'));
    }

    showTitle() {
      this.hideScreens();this.ids.titleScreen.classList.remove('is-hidden');this.ids.pressStartPanel.classList.remove('is-hidden');this.ids.mainMenu.classList.add('is-hidden');this.ids.hud.classList.add('is-hidden');this.ids.touchControls.classList.add('is-hidden');this.ids.touchControls.classList.remove('game-active');this.showBoss(false);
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

    showWorldMap(game,{cheat=false,returnTo='menu'}={}) {
      this.hideScreens();this.ids.worldMapScreen.classList.remove('is-hidden');this.mapReturn=returnTo;const progress=game.getCampaignProgress();
      const bosses=['DON BIGOTES','INTERVENTORA pH','MADRE MICELIA','DOÑA BLENDA','ALMIRANTE VINAGRE','ABAD BURBUJA','ING. CENTRÍFUGO','REY DÉTOX'];
      document.querySelectorAll('[data-level-select]').forEach((button)=>{const level=Number(button.dataset.levelSelect),complete=progress.completed.includes(level),unlocked=cheat||progress.unlocked.includes(level);button.disabled=!unlocked;button.classList.toggle('complete',complete);button.classList.toggle('cheat',cheat&&!progress.unlocked.includes(level));button.querySelector('small').textContent=complete?'SUPERADO · PODÉS VOLVER':unlocked?bosses[level-1]:'BLOQUEADO';button.style.setProperty('--node-delay',`${level*.08}s`);});
      const highest=Math.max(1,...progress.unlocked);this.ids.worldMapScreen.dataset.chapter=String(highest);
      this.ids.worldMapBrief.textContent=cheat?'ARCHIVO CLANDESTINO: los ocho capítulos están abiertos, incluida la gran final.':highest>=8?'El Núcleo de la Mañana está expuesto. La final decide si la ciudad despierta libre.':highest>=5?`La señal conduce al capítulo ${String(highest).padStart(2,'0')}. Puerto, Torre y Distrito alimentan una misma máquina.`:'Empezá por la Verdulería. El mapa anticipa la ruta completa y los jefes que esperan adelante.';
      const first=[...document.querySelectorAll('[data-level-select]:not(:disabled)')][0];first?.focus();
    }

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
      const total=game.collectibleTotal||12,special=clampUi(p.specialCharge||0,0,p.specialMax||100),specialPercent=Math.round(special/(p.specialMax||100)*100);this.ids.energyFill.style.width=`${clampUi(p.energy,0,100)}%`;this.ids.specialFill.style.width=`${specialPercent}%`;this.ids.specialText.textContent=specialPercent>=100?'LISTO':`${specialPercent}%`;this.ids.specialText.closest('.super-row')?.classList.toggle('ready',specialPercent>=100);this.ids.weaponText.textContent=game.weapon?.label||'PELAPAPAS';this.ids.weaponTierText.textContent=['I','II','III','IV','V','VI','VII'][game.weaponTier||0];this.ids.livesText.textContent=game.infiniteLives?'∞':`×${Math.max(0,game.lives??3)}`;this.ids.scoreText.textContent=String(game.score).padStart(6,'0');this.ids.comboText.textContent=`×${game.combo.toFixed(1)}`;this.ids.collectibleText.textContent=`${game.collected}/${total}`;
      if(game.boss&&game.boss.active){this.showBoss(true);this.ids.bossFill.style.width=`${clampUi(game.boss.hp/game.boss.maxHp*100,0,100)}%`;this.ids.bossPhase.textContent=`FASE ${['I','II','III'][game.boss.phase-1]}`;}
    }

    showVictory(game) {
      this.hideScreens();this.ids.victoryScreen.classList.remove('is-hidden');
      const level=game.campaignLevel||1,total=game.collectibleTotal||12,progress=game.getCampaignProgress();
      this.ids.victoryCode.textContent=`NIVEL 0${level} · COMPLETADO`;
      const headings=['AMOR EN FUGA','ACIDEZ APROBADA','MEMORIA LIBERADA','LA VERDAD SALIÓ AL AIRE','LA MAREA CAMBIÓ DE DUEÑO','LA TORRE PERDIÓ PRESIÓN','EL DISTRITO CAMBIÓ DE SENTIDO','LA CIUDAD ELIGE SU MAÑANA'];this.ids.victoryHeading.textContent=headings[level-1]||'RUTA LIBERADA';
      this.ids.continueLevel2.classList.remove('is-hidden');this.ids.continueLevel2.textContent='ABRIR MAPA DE RUTAS';
      const campaignNames=['DON BIGOTES','INTERVENTORA pH','MADRE MICELIA','DOÑA BLENDA','ALMIRANTE VINAGRE','ABAD BURBUJA','ING. CENTRÍFUGO','REY DÉTOX'];this.ids.campaignProgress.innerHTML=campaignNames.map((name,index)=>{const n=index+1,complete=progress.completed.includes(n),unlocked=progress.unlocked.includes(n);return `<span class="${complete?'complete':unlocked?'next':''}"><i>${complete?'✓':n===8?'★':n}</i><b>${name}</b><small>${complete?'SUPERADO':unlocked?'DISPONIBLE':'BLOQUEADO'}</small></span>`;}).join('');
      const briefs=[
        '<b>SIGUIENTE PARADA · EL EXPRESO FERMENTADO</b><span>Don Bigotes dejó una ruta de contrabando. Zana y Rita suben a un tren-laboratorio: la Interventora pH controla la salida mediante polaridades, cámaras y protocolos de aduana.</span>',
        '<b>SIGUIENTE PARADA · EL JARDÍN QUE RECUERDA</b><span>El reactor del tren abre una vía subterránea. Allí, Madre Micelia archiva las decisiones borradas de la ciudad. El Cronorregador cambia el terreno; Rita completa los enlaces.</span>',
        '<b>SEÑAL RASTREADA · CANAL CERO</b><span>En las raíces aparece la primera orden: «detox de la mañana». No era un pedido doméstico, sino un formato de televisión. Zana y Rita van al estudio que convirtió su licuación en contenido.</span>',
        '<b>EMISIÓN COMPLETA · RUMBO AL PUERTO</b><span>La orden no terminaba en Canal Cero: las cápsulas salen por Puerto Salmuera. Zana y Rita siguen el manifiesto antes de que zarpe la próxima carga.</span>',
        '<b>PUERTO LIBERADO · LA PRESIÓN SUBE</b><span>El Almirante guardaba una llave barométrica. La ruta asciende a Torre Fermento, donde la obediencia se cultiva como una levadura.</span>',
        '<b>TORRE ABIERTA · EL MOTOR ESTÁ ABAJO</b><span>La presión alimentaba el Distrito Licuadora. Allí, calles y cintas llevan cada ingrediente hacia un centro que nadie eligió.</span>',
        '<b>DISTRITO EN HUELGA · SIETE CONDUCTOS</b><span>El motor revela el Núcleo de la Mañana. Siete sellos sostienen la orden original. Zana y Rita ya no escapan: vuelven por todos.</span>',
        '<b>GRAN FINAL · UNA MAÑANA ELEGIDA</b><span>El Extractor Cero cae, las cápsulas se abren y la ciudad amanece sin una receta obligatoria. El amor no rescató a nadie: dos rebeldes trabajaron juntas.</span>'
      ];this.ids.campaignBrief.innerHTML=briefs[level-1];
      document.getElementById('finalScore').textContent=game.score.toLocaleString('es-AR');
      const mins=Math.floor(game.gameTime/60),secs=Math.floor(game.gameTime%60);document.getElementById('finalTime').textContent=`${String(mins).padStart(2,'0')}:${String(secs).padStart(2,'0')}`;
      document.getElementById('finalEnemies').textContent=game.kills;document.getElementById('finalCollectibles').textContent=`${game.collected}/${total}`;
      const quotes=[
        game.collected===total?'Final perfecto: el amor conserva mejor en escabeche.':'Dos vegetales. Una ciudad. Ningún permiso municipal.',
        game.collected===total?'Expediente perfecto. Ninguna autoridad sobrevivió al papeleo.':'El tren continúa. La ciudad ya sabe que vienen.',
        game.collected===total?'El jardín conserva doce memorias. Ninguna pertenece ya a una jaula.':'Madre Micelia cayó. Algunas memorias todavía esperan ser encontradas.',
        game.collected===total?'Corte perfecto. Doce rollos, tres cámaras y ninguna verdad fuera de cuadro.':'La señal es libre. Algunas tomas todavía esperan otra versión.',
        game.collected===total?'Ninguna cápsula zarpó. El puerto aprendió que la marea también puede elegir.':'El manifiesto está en sus manos. La ruta ahora apunta hacia arriba.',
        game.collected===total?'Presión cero, doce pruebas y ningún dogma hermético.':'La torre respira. Abajo, una ciudad entera sigue girando.',
        game.collected===total?'Las doce piezas volvieron al barrio. La maquinaria perdió el sentido único.':'El motor revela siete conductos y una última orden.',
        game.collected===total?'Todas las cápsulas abiertas. Todas las rutas vivas. Ninguna receta obligatoria.':'El Extractor Cero cayó. La mañana vuelve a pertenecer a la ciudad.'
      ];document.getElementById('victoryQuote').textContent=quotes[level-1]||quotes[0];
      this.ids.continueLevel2.focus();this.announce(level===8?'Campaña completada. La gran final y todos los niveles quedan disponibles en el mapa.':level===1?'Nivel uno completado. El mapa abrió dos caminos distintos.':`Nivel ${level} completado. El mapa de rutas fue actualizado.`);
    }
  }

  const clampUi=(v,min,max)=>Math.max(min,Math.min(max,v));
  const canvas=document.getElementById('gameCanvas');
  const input=new ZT.InputManager();
  const audio=new ZT.AudioEngine();
  const ui=new GameUI();
  const game=new ZT.Game(canvas,input,audio,ui);
  game.loadCampaignProgress();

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

  function activateStart(){audio.setMusicTrack('intro',true);audio.unlock();audio.setTheme('menu');audio.sfx('menu');openMap('menu',false);}
  document.getElementById('pressStart').addEventListener('click',activateStart);
  document.getElementById('startGame').addEventListener('click',()=>openMap('menu',false));
  const STORY_SCENES=[
    {chapter:'ANTES DE LA FUGA',image:'assets/images/story/storyboard-1.webp',position:'0% 0%',speaker:'NARRADOR',text:'En una verdulería de la gran ciudad vivía Zana, una zanahoria que no quería terminar en una licuadora.'},
    {chapter:'UNA PUERTA ABIERTA',image:'assets/images/story/storyboard-1.webp',position:'100% 0%',speaker:'ZANA',text:'Una noche encontró un arma pelapapas y decidió escapar. Afuera había robots, ratas y una ciudad enorme.'},
    {chapter:'LA CIUDAD LA VE',image:'assets/images/story/storyboard-1.webp',position:'100% 100%',speaker:'NARRADOR',text:'Zana salió a la lluvia. No conocía el camino, pero sabía que quedarse era peor.'},
    {chapter:'RITA',image:'assets/images/story/storyboard-2.webp',position:'100% 100%',speaker:'NARRADOR',text:'Entonces conoció a Rita, una remolacha valiente que también quería ser libre.'},
    {chapter:'DOS CAMINOS',image:'assets/images/story/storyboard-3.webp',position:'0% 0%',speaker:'RITA',text:'Juntas descubrieron que la ciudad escondía trenes, jardines de recuerdos y una señal que mentía.'},
    {chapter:'UNA PROMESA',image:'assets/images/story/storyboard-3.webp',position:'100% 100%',speaker:'ZANA',text:'“Vamos a salir de aquí, pero también vamos a ayudar a quienes siguen atrapados”.'},
    {chapter:'COMIENZA LA FUGA',image:'assets/images/story/storyboard-1.webp',position:'0% 0%',speaker:'NARRADOR',text:'Esta es la historia de dos vegetales pequeños que decidieron cambiar una ciudad gigante.'}
  ];
  let storyIndex=0,storyTimer=0;
  const renderStory=()=>{const scene=STORY_SCENES[storyIndex];ui.ids.storyChapter.textContent=scene.chapter;ui.ids.storySpeaker.textContent=scene.speaker;ui.ids.storyText.textContent=scene.text;ui.ids.storyVisual.style.backgroundImage=`url("${scene.image}")`;ui.ids.storyVisual.style.backgroundSize='200% 200%';ui.ids.storyVisual.style.backgroundPosition=scene.position;ui.ids.storyVisual.style.animation='none';requestAnimationFrame(()=>{ui.ids.storyVisual.style.animation='storyDrift 4s ease-out both';});ui.ids.storyProgress.style.width=`${(storyIndex+1)/STORY_SCENES.length*100}%`;document.getElementById('storyNext').textContent=storyIndex===STORY_SCENES.length-1?'COMENZAR':'SIGUIENTE';clearTimeout(storyTimer);storyTimer=setTimeout(nextStory,3600);ui.announce(`${scene.chapter}. ${scene.text}`);};
  const finishStory=()=>{clearTimeout(storyTimer);game.beginIntro(difficulty);};
  function nextStory(){if(storyIndex>=STORY_SCENES.length-1){finishStory();return;}storyIndex++;renderStory();}
  const openStory=()=>{ui.hideScreens();ui.ids.storyScreen.classList.remove('is-hidden');storyIndex=0;renderStory();document.getElementById('storySkip').focus();};
  document.getElementById('showStory').addEventListener('click',openStory);
  document.getElementById('storyNext').addEventListener('click',nextStory);
  document.getElementById('storySkip').addEventListener('click',finishStory);

  let mapCheatMode=false;
  const openMap=(returnTo='menu',cheat=false)=>{mapCheatMode=cheat;audio.sfx('menu');ui.showWorldMap(game,{cheat,returnTo});};
  document.getElementById('openWorldMap').addEventListener('click',()=>openMap('menu',false));
  document.getElementById('closeWorldMap').addEventListener('click',()=>{ui.ids.worldMapScreen.classList.add('is-hidden');if(ui.mapReturn==='victory')ui.ids.victoryScreen.classList.remove('is-hidden');else{ui.ids.titleScreen.classList.remove('is-hidden');ui.ids.mainMenu.classList.remove('is-hidden');}});
  document.querySelectorAll('[data-level-select]').forEach((button)=>button.addEventListener('click',()=>game.startLevel(Number(button.dataset.levelSelect),{cheat:mapCheatMode})));

  const CHEAT_SEQUENCE=['special','special','special','shoot','shoot','shoot','guard','guard','guard','start'];
  let cheatIndex=0,cheatJustUnlocked=false;
  const unlockCheats=()=>{cheatIndex=0;cheatJustUnlocked=true;game.cheatsUnlocked=true;document.getElementById('openCheats').classList.remove('is-hidden');ui.toast('ARCHIVO CLANDESTINO · CHEATS Y SELECTOR DESBLOQUEADOS',2.6);audio.sfx('victory');setTimeout(()=>{cheatJustUnlocked=false;},120);};
  const handleCheatPress=(action)=>{if(game.state!=='title'||ui.ids.mainMenu.classList.contains('is-hidden'))return;const expected=CHEAT_SEQUENCE[cheatIndex];if(action===expected){cheatIndex++;if(cheatIndex===CHEAT_SEQUENCE.length)unlockCheats();}else cheatIndex=action===CHEAT_SEQUENCE[0]?1:0;};
  input.onPress=handleCheatPress;
  document.querySelectorAll('[data-menu-cheat]').forEach((button)=>button.addEventListener('click',()=>{const action=button.dataset.menuCheat,source=`menu-touch:${action}`;input.press(action,source);input.release(action,source);audio.sfx('menu');}));
  document.getElementById('openCheats').addEventListener('click',()=>{ui.hideScreens();ui.ids.cheatsScreen.classList.remove('is-hidden');document.getElementById('infiniteLivesButton').focus();});
  document.querySelectorAll('[data-close-cheats]').forEach((button)=>button.addEventListener('click',()=>{ui.ids.cheatsScreen.classList.add('is-hidden');ui.ids.titleScreen.classList.remove('is-hidden');ui.ids.mainMenu.classList.remove('is-hidden');}));
  document.getElementById('infiniteLivesButton').addEventListener('click',(event)=>{game.infiniteLives=!game.infiniteLives;setToggle('infiniteLivesButton',game.infiniteLives);event.currentTarget.querySelector('b').textContent=game.infiniteLives?'SÍ · ∞':'NO';ui.updateHud(game);});
  document.querySelectorAll('[data-cheat-level]').forEach((button)=>button.addEventListener('click',()=>game.startLevel(Number(button.dataset.cheatLevel),{cheat:true})));
  document.getElementById('difficultyButton').addEventListener('click',()=>{difficulty=difficulty==='normal'?'easy':'normal';document.getElementById('difficultyLabel').textContent=difficulty==='normal'?'NORMAL':'FÁCIL';audio.sfx('menu');ui.toast(difficulty==='easy'?'FÁCIL · 7 DE SALUD · 3 VIDAS':'NORMAL · 5 DE SALUD · 3 VIDAS',1.6);});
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
  document.getElementById('continueLevel2').addEventListener('click',()=>openMap('victory',false));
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
      else if(!ui.ids.mainMenu.classList.contains('is-hidden')&&!cheatJustUnlocked)openMap('menu',false);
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
  window.__ZT_TEST__={game,ui,openStory,openMap,skipToSegment:(n)=>game.debugSkipTo(n),showInterlude:(n)=>game.debugInterlude(n),showEncounter:(n)=>game.debugEncounter(n),showBossAction:(state,phase)=>game.debugBossAction(state,phase),setBossHp:(hp)=>game.debugBossHp(hp),finishBoss:()=>{if(game.campaignLevel>=5){game.frontier.boss.vulnerable=true;game.frontier.damageBoss(999);return game.getTextState();}game.boss.ritaWindow=true;game.damageBoss(999);return game.getTextState();},collectAll:()=>{game.collectibles.forEach((i)=>i.collected=true);game.collected=game.collectibleTotal||12;ui.updateHud(game);return game.getTextState();},activateSpecial:()=>game.activateSpecial(true),setStickSide:(side)=>{applyStickSide(side);return game.stickSide;},startLevel2:()=>game.beginLevel2(),skipLevel2:(n)=>game.level2.debugSkip(n),showLevel2Puzzle:()=>game.level2.debugPuzzle(),showLevel2Boss:(state)=>game.level2.debugBoss(state),startLevel3:()=>game.beginLevel3(),skipLevel3:(n)=>game.level3.debugSkip(n),showLevel3Echo:()=>game.level3.debugEchoPuzzle(),showLevel3Rope:()=>game.level3.debugRope(),showLevel3Boss:(state)=>game.level3.debugBoss(state),startLevel4:()=>game.beginLevel4(),skipLevel4:(n)=>game.level4.debugSkip(n),showLevel4Elevator:()=>game.level4.debugElevator(),showLevel4Ride:()=>game.level4.debugRide(),showLevel4Boss:(state)=>game.level4.debugBoss(state),startFrontier:(n)=>game.beginFrontierLevel(n),skipFrontier:(n)=>game.frontier.debugSkip(n),showFrontierBoss:(state)=>game.frontier.debugBoss(state)};
})();
