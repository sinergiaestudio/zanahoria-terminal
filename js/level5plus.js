(function () {
  'use strict';

  const ZT = window.ZT = window.ZT || {};
  const { clamp, lerp, approach, overlap, roundedRect } = ZT.math;
  const W = 1280;
  const H = 720;
  const FLOOR = 616;

  const ENEMY_BOUNDS = [
    {x:17,y:93,w:367,h:362},{x:0,y:86,w:384,h:376},{x:0,y:103,w:384,h:359},{x:0,y:82,w:347,h:380},
    {x:18,y:58,w:366,h:355},{x:0,y:26,w:384,h:384},{x:0,y:63,w:384,h:370},{x:0,y:25,w:361,h:395}
  ];
  const BOSS_BOUNDS = [
    {x:4,y:22,w:380,h:453},{x:0,y:19,w:384,h:466},{x:0,y:9,w:384,h:476},{x:0,y:17,w:360,h:463},
    {x:10,y:10,w:374,h:464},{x:0,y:11,w:384,h:452},{x:0,y:36,w:384,h:427},{x:0,y:6,w:372,h:455}
  ];
  const PROP_BOUNDS = [
    {x:33,y:30,w:347,h:464},{x:50,y:23,w:297,h:467},{x:0,y:117,w:384,h:366},{x:0,y:142,w:383,h:342},
    {x:6,y:70,w:378,h:352},{x:0,y:20,w:360,h:415},{x:13,y:40,w:371,h:380},{x:0,y:14,w:325,h:419}
  ];

  const LEVELS = {
    5: {
      key: 'harbor', name: 'PUERTO SALMUERA', boss: 'ALMIRANTE VINAGRE', world: 15200, challenge:'MAREA TÁCTICA',
      background: 'assets/images/level5-puerto-salmuera-v1.webp', color: '#58efff', warm: '#ff9b54',
      track: 'level2', theme: 'street', special: 'MAREA INVERSA', enemyFrames: [0,4], prop: 0,
      weapon: {id:'brineHarpoon',label:'ARPÓN DE SALMUERA',kind:'harpoon',color:'#58efff',cooldown:.22,cost:6.5,speed:980,damage:1.65,life:1.55,spread:[0],pierce:1},
      sectors: [
        ['ADUANA SUMERGIDA','NIVEL 05 · 01 / NADA QUE DECLARAR, SALVO EL MAR','Girá el timón con W para invertir la marea y abrir el primer embarcadero.'],
        ['ESCLUSAS DE CONTRABANDO','NIVEL 05 · 02 / EL AGUA TAMBIÉN HACE FILA','Usá rutas altas y bajas. Rita inmoviliza anguilas mientras vos abrís la esclusa.'],
        ['ESQUIFE SIN PATENTE','NIVEL 05 · 03 / NAVEGAR ES CAER CON ESTILO','Subí con W. Guiá el esquife con arriba/abajo y dispará durante la travesía.'],
        ['FARO DEL VINAGRE','NIVEL 05 · 04 / TODA LUZ COBRA PEAJE','Alineá la última rueda y liberá las cápsulas antes de subir al faro.'],
        ['TRIBUNAL DE SALMUERA','NIVEL 05 · 05 / LA MAREA NO FIRMA PERMISOS','Leé la ola, saltá el barrido y atacá la turbina del Almirante.']
      ],
      interaction: 'valve', ride: 'skiff'
    },
    6: {
      key: 'tower', name: 'TORRE FERMENTO', boss: 'ABAD BURBUJA', world: 15600, challenge:'PRESIÓN Y ALTURA',
      background: 'assets/images/level6-torre-fermento-v1.webp', color: '#f5d36a', warm: '#ff5f67',
      track: 'level3', theme: 'garden', special: 'LEVADURA CERO', enemyFrames: [1,5], prop: 1,
      weapon: {id:'foamNeedle',label:'AGUJA ESPUMANTE',kind:'foam',color:'#f5d36a',cooldown:.18,cost:5.8,speed:930,damage:1.5,life:1.6,spread:[-.03,.03],pierce:0},
      sectors: [
        ['NAVE DE LEVADURAS','NIVEL 06 · 01 / TODO CUERPO ES MASA','W regula el órgano de presión. La aguja espumante sella fugas y enemigos.'],
        ['GALERÍA DE VÁLVULAS','NIVEL 06 · 02 / RESPIRAR REQUIERE LICENCIA','Alterná galerías. Las nubes rojas anuncian una descarga de vapor.'],
        ['ASCENSOR BURBUJA','NIVEL 06 · 03 / SUBIR SIN PISO','Entrá con W y conducí la burbuja entre anillos de presión.'],
        ['CORONA BAROMÉTRICA','NIVEL 06 · 04 / LA ALTURA FERMENTA EL EGO','Descargá las tres válvulas antes de que la torre alcance presión crítica.'],
        ['CATEDRAL DE ESPUMA','NIVEL 06 · 05 / NINGÚN DOGMA ES HERMÉTICO','Rompé la costra del Abad cuando exponga su corazón de kombucha.']
      ],
      interaction: 'valve', ride: 'bubble'
    },
    7: {
      key: 'district', name: 'DISTRITO LICUADORA', boss: 'INGENIERO CENTRÍFUGO', world: 16200, challenge:'CARGA CONTRA CORRIENTE',
      background: 'assets/images/level7-distrito-licuadora-v1.webp', color: '#ff9a35', warm: '#ff3fa4',
      track: 'level1', theme: 'train', special: 'HUELGA CENTRÍFUGA', enemyFrames: [2,6], prop: 2,
      weapon: {id:'rotorKey',label:'LLAVE CENTRÍFUGA',kind:'disc',color:'#ff9a35',cooldown:.2,cost:6.2,speed:880,damage:1.8,life:1.7,spread:[0],pierce:2},
      sectors: [
        ['PLAZA DEL DESCARTE','NIVEL 07 · 01 / LA BASURA TOMÓ EL TURNO','W cambia el sentido del desvío. Elegí ruta alta o cinta baja.'],
        ['CALLES TRANSPORTADORAS','NIVEL 07 · 02 / LA CIUDAD TE LLEVA, AUNQUE NO QUIERAS','Invertí las cintas para enfrentar grupos desde otro ángulo.'],
        ['NÚCLEO PORTÁTIL','NIVEL 07 · 03 / FRÁGIL, PESADO Y ABSOLUTAMENTE NECESARIO','Levantá el motor con W, transportalo y conectalo en la bifurcación.'],
        ['TURBINA MUNICIPAL','NIVEL 07 · 04 / TODO GIRA HACIA EL CENTRO','Cortá tres alimentadores. Rita mantendrá abierto el carril opuesto.'],
        ['DESPACHO CENTRÍFUGO','NIVEL 07 · 05 / PROGRESO ES LICUAR MÁS RÁPIDO','Corré contra el tirón del vórtice y castigá el brazo que se atasca.']
      ],
      interaction: 'switch', ride: 'core'
    },
    8: {
      key: 'finale', name: 'NÚCLEO DE LA MAÑANA', boss: 'REY DÉTOX · EXTRACTOR CERO', world: 17000, challenge:'RELEVO DE DOS',
      background: 'assets/images/level8-nucleo-manana-v1.webp', color: '#ff7b38', warm: '#58efff',
      track: 'intro', theme: 'boss', special: 'AMOR EN ESCABECHE', enemyFrames: [3,7], prop: 3,
      weapon: {id:'dawnSeal',label:'SELLO AURORA',kind:'sun',color:'#ff7b38',cooldown:.16,cost:5.4,speed:1060,damage:1.75,life:1.55,spread:[-.035,.035],pierce:1},
      sectors: [
        ['ARCHIVO DE DESTINOS','NIVEL 08 · 01 / SU FUTURO YA FUE SELLADO','Liberá el primer sello. Rita tomará los alternos: la fuga ahora es de todos.'],
        ['RELOJ DE LA MAÑANA','NIVEL 08 · 02 / EL AMANECER ESTÁ PROGRAMADO','Subí por los anillos mientras desactivan juntos las órdenes de extracción.'],
        ['PRISIONES DE CRISTAL','NIVEL 08 · 03 / NADIE NACIÓ PARA SER PRODUCTO','Rompé custodios y activá cada baliza con W para liberar las cápsulas.'],
        ['SIETE CONDUCTOS','NIVEL 08 · 04 / DOS CONTRA TODA LA CADENA','Zana y Rita deben encender los siete conductos antes de que salga el sol.'],
        ['GRAN FINAL','NIVEL 08 · 05 / EL AMOR ES ROJO. LA CIUDAD TAMBIÉN.','Activá tres prismas durante el ataque. Con el sello abierto, disparen juntas.']
      ],
      interaction: 'console', ride: 'relay'
    }
  };

  class FrontierLevel {
    constructor(game) {
      this.game = game;
      this.art = {};
      this.artRequested = false;
      this.level = 5;
      this.config = LEVELS[5];
    }

    loadArt() {
      if (!this.art.enemies) {
        const shared = {
          enemies:'assets/sprites/campaign-enemies-v1.png', bosses:'assets/sprites/campaign-bosses-v1.png',
          props:'assets/sprites/campaign-mechanisms-v1.png', ground:'assets/images/ground-strip-v2-clean.png'
        };
        Object.entries(shared).forEach(([key,src])=>{const image=new Image();image.decoding='async';image.src=src;this.art[key]=image;});
      }
      for (const [level,config] of Object.entries(LEVELS)) {
        const key=`bg${level}`;if(this.art[key])continue;const image=new Image();image.decoding='async';image.src=config.background;this.art[key]=image;
      }
    }

    begin(level=5) {
      this.level = clamp(Number(level)||5,5,8);
      this.config = LEVELS[this.level];
      this.loadArt();
      this.reset();
      const g=this.game,c=this.config,carryTier=g.weaponTier||0;
      g.campaignLevel=this.level;g.collectibleTotal=12;g.specialName=c.special;g.player=g.makePlayer();g.player.x=180;g.player.y=FLOOR-g.player.h;g.player.onGround=true;
      g.platforms=this.platforms;g.enemies=this.enemies;g.crates=[];g.collectibles=this.pickups;g.hazards=[];g.setWeaponTier(carryTier,false);g.player.weaponTier=carryTier;
      g.gameTime=0;g.kills=0;g.collected=0;g.combo=1;g.comboTimer=0;g.checkpoint={active:false,x:180,y:FLOOR-g.player.h};g.boss=this.boss;g.rita=this.rita;g.bullets.clear();g.particles.clear();g.camera.x=0;g.lastDamage={timer:0,label:'',x:0};
      g.state=`level${this.level}Intro`;g.ui.showGameplay(false);g.ui.showBoss(false);g.audio.setMusicTrack(c.track);g.audio.setTheme(c.theme);g.input.reset();
    }

    reset() {
      const c=this.config,span=c.world/5;
      this.time=0;this.sector=0;this.introStep=0;this.introTimer=0;this.bossIntroStep=0;this.bossIntroTimer=0;this.endingTimer=0;this.bossTriggered=false;this.gateHint=0;this.lastProgressX=0;this.stuckTimer=0;this.pressure=this.level===6?34:0;this.tideShift=0;this.conveyorDir=1;this.coreCarried=false;this.coreDelivered=false;this.rideActive=false;this.rideComplete=false;this.relayCount=0;this.challengeTimer=1.2;this.challengePulse=0;this.bossAttackIndex=0;this.bossPattern='';
      this.sectorXs=[0,span,span*2,span*3,span*4];
      const mechanismRatios=this.level===5?[.58,1.52,3.48]:this.level===6?[.7,1.55,3.42]:this.level===7?[.62,1.6,2.58,3.44]:[.56,1.48,2.52,3.46];
      this.mechanisms=mechanismRatios.map((m,index)=>({x:span*m,y:FLOOR-128,index,solved:false,active:false,actor:'',pulse:0,gate:this.level===8||index===0||index===mechanismRatios.length-1}));
      this.vehicle={x:span*2+.32*span,y:FLOOR-74,w:170,h:74,active:false};
      this.core={x:span*2+.22*span,y:FLOOR-88,w:84,h:88,collected:false,delivered:false};
      this.platforms=this.buildPlatforms();this.enemies=this.buildEnemies();this.pickups=this.buildPickups();
      const col=this.level-5;
      const bossHp={5:210,6:235,7:260,8:315}[this.level];
      this.boss={x:c.world-1500,y:FLOOR-390,w:300,h:390,hp:bossHp,maxHp:bossHp,phase:1,state:'dormant',timer:0,active:false,vulnerable:this.level<8,attackDone:false,hurt:0,frame:col,dir:-1,conduits:0,pattern:''};
      this.rita={x:90,y:FLOOR-108,w:58,h:108,vx:0,vy:0,onGround:true,dir:1,state:'idle',timer:0,cooldown:0,healCooldown:0,weaponTier:0,active:true};
      this.bossHazards=[];
      this.arenaConduits=[-480,0,480].map((offset,index)=>({x:this.boss.x+this.boss.w/2+offset,y:FLOOR-118,index,active:false,pulse:0}));
    }

    buildPlatforms() {
      const c=this.config,span=c.world/5,list=[{x:0,y:FLOOR,w:c.world,h:110,kind:'frontierGround'}];
      const patterns=[
        [[.10,486,.18],[.35,405,.21],[.63,500,.17],[.78,355,.16]],
        [[.08,470,.24],[.39,330,.18],[.61,450,.22],[.82,370,.14]],
        [[.07,500,.19],[.28,390,.25],[.60,305,.18],[.78,470,.20]],
        [[.06,455,.22],[.34,345,.20],[.58,490,.18],[.76,315,.21]]
      ];
      for(let s=0;s<4;s++)for(const [ratio,y,width] of patterns[(s+this.level)%patterns.length])list.push({x:s*span+span*ratio,y,w:span*width,h:34,kind:`frontier${this.level}`});
      if(this.level===6){list.push({x:span*2.18,y:455,w:620,h:34,kind:'moving',baseY:455,range:120,speed:.72,phase:0});list.push({x:span*2.62,y:320,w:660,h:34,kind:'moving',baseY:350,range:105,speed:.8,phase:2});}
      if(this.level===7){list.push({x:span*.86,y:520,w:900,h:30,kind:'conveyor'});list.push({x:span*1.73,y:430,w:980,h:30,kind:'conveyor'});list.push({x:span*2.66,y:350,w:920,h:30,kind:'conveyor'});}
      if(this.level===8){list.push({x:span*.88,y:285,w:850,h:36,kind:'finalRing'});list.push({x:span*1.84,y:410,w:760,h:36,kind:'finalRing'});list.push({x:span*2.78,y:300,w:820,h:36,kind:'finalRing'});}
      return list;
    }

    makeEnemy(frame,x,air=false,index=0) {
      const hp=air?5+Math.floor((this.level-5)/2):7+(this.level-5),w=air?76:86,h=air?70:78;
      return {type:air?'frontierAir':'frontierGround',atlasFrame:frame,x,y:air?260+(index%3)*72:FLOOR-h,w,h,originX:x,originY:air?260+(index%3)*72:FLOOR-h,hp,maxHp:hp,dir:index%2?1:-1,vx:0,vy:0,state:'patrol',timer:.7+(index%4)*.18,cooldown:0,hurt:0,defeated:false,blocking:false,bodyRepel:0};
    }

    buildEnemies() {
      const c=this.config,list=[],span=c.world/5;
      for(let s=0;s<4;s++){
        const count=this.level===8?5:4;for(let i=0;i<count;i++){const air=(i+s)%3===1,frame=air?c.enemyFrames[1]:c.enemyFrames[0],x=s*span+780+i*(span-1120)/(count-1);list.push(this.makeEnemy(frame,x,air,s*5+i));}
      }
      return list;
    }

    buildPickups() {
      const c=this.config,spots=[],upgrades=new Set([0,2,4,6,8,10]),lives=new Set([5,11]);for(let i=0;i<12;i++){const x=620+i*(c.world-2500)/11,y=i%4===1?330:i%4===2?430:520;spots.push({x,y,w:28,h:38,index:i,collected:false,reward:upgrades.has(i)?'upgrade':lives.has(i)?'life':'nutrient'});}return spots;
    }

    start() {
      const g=this.game;g.state=`level${this.level}`;g.ui.showGameplay(true);this.showSector(0,true);g.ui.subtitle('RITA',this.level===8?'Esta vez no escapamos. Esta vez abrimos la puerta para todos.':'Yo tomo el mecanismo. Vos quedate con la parte que explota.',3.1);g.canvas.focus();
    }

    respawn() {
      const g=this.game,special=g.player?.specialCharge||0,tier=g.weaponTier||0,spawn=g.checkpoint.active?g.checkpoint:{x:180,y:FLOOR-92};g.player=g.makePlayer();g.player.x=spawn.x;g.player.y=spawn.y;g.player.onGround=true;g.player.invulnerable=1.7;g.player.specialCharge=special;g.setWeaponTier(tier,false);g.platforms=this.platforms;g.enemies=this.enemies;g.collectibles=this.pickups;g.boss=this.boss;this.rita.x=g.player.x-100;this.rita.y=FLOOR-this.rita.h;this.rita.state='idle';this.rita.weaponTier=tier;g.rita=this.rita;g.bullets.clear();g.camera.x=clamp(g.player.x-320,0,this.config.world-W);g.state=`level${this.level}`;g.ui.showGameplay(true);g.ui.showGameOver(false);g.ui.showPause(false);this.showSector(this.sectorForX(g.player.x),true);g.ui.toast(`${g.infiniteLives?'VIDAS ∞':`VIDAS ${g.lives}`} · REINGRESO · ARMA ${tier+1}/7`,1.8);g.input.reset();g.canvas.focus();
    }

    updateIntro(dt) {
      const g=this.game;this.introTimer+=dt;const next=g.input.takePressed('jump')||g.input.takePressed('special')||g.input.takePressed('shoot')||g.input.takePressed('start')||this.introTimer>4.1;if(!next)return;this.introStep++;this.introTimer=0;g.audio.sfx('menu');if(this.introStep>2)this.start();
    }

    step(dt) {
      const g=this.game,base=`level${this.level}`;
      if(g.state===`${base}Intro`){this.updateIntro(dt);return;}if(g.state===`${base}BossIntro`){this.updateBossIntro(dt);return;}if(g.state===`${base}Ending`){this.updateEnding(dt);return;}if(g.state!==base)return;
      if(g.input.takePressed('pause')||g.input.takePressed('start')){g.pause();return;}
      this.time+=dt;g.gameTime+=dt;this.gateHint=Math.max(0,this.gateHint-dt);this.rita.cooldown=Math.max(0,this.rita.cooldown-dt);this.rita.timer=Math.max(0,this.rita.timer-dt);this.rita.healCooldown=Math.max(0,this.rita.healCooldown-dt);this.boss.hurt=Math.max(0,this.boss.hurt-dt);this.pressure=Math.max(0,this.pressure-dt*2.2);
      this.mechanisms.forEach(m=>m.pulse=Math.max(0,m.pulse-dt));this.arenaConduits.forEach(m=>m.pulse=Math.max(0,m.pulse-dt));
      g.updateMovingPlatforms();g.updatePlayer(dt);g.player.x=clamp(g.player.x,0,this.config.world-g.player.w);
      const interact=g.input.takePressed('interact');if(interact)this.interact();
      this.updateUniqueMechanic(dt);this.enforceGates(dt);g.updateBullets(dt);this.updateBossShotHits();this.updateEnemies(dt);g.resolvePlayerEnemyBodies(this.enemies,['frontierAir']);this.updateRita(dt);g.updateCollectibles();this.updateProgression(dt);if(this.boss.active)this.updateBoss(dt);this.updateBossHazards(dt);this.updateCamera(dt);g.particles.update(dt);g.comboTimer-=dt;g.lastDamage.timer=Math.max(0,g.lastDamage.timer-dt);if(g.comboTimer<=0)g.combo=approach(g.combo,1,dt*2.5);g.ui.updateHud(g);this.updateBossHud();
    }

    interactionKind() {return this.level===5?'valve':this.level===6?'valve':this.level===7?(this.coreCarried?'carry':'switch'):'console';}

    interact() {
      const g=this.game,p=g.player,center=p.x+p.w/2;
      if(this.level===5&&!this.rideComplete&&Math.abs(center-this.vehicle.x)<170){this.startRide('skiff');return;}
      if(this.level===6&&!this.rideComplete&&Math.abs(center-this.vehicle.x)<180){this.startRide('bubble');return;}
      if(this.level===7&&!this.coreCarried&&!this.coreDelivered&&Math.abs(center-this.core.x)<150){this.coreCarried=true;this.core.collected=true;p.interactionKind='carry';p.interactingTimer=.9;g.audio.sfx('magnet');g.ui.toast('W · MOTOR EN BRAZOS · LLEVÁLO A LA BIFURCACIÓN',1.5);return;}
      if(this.boss.active&&this.level===8){const conduit=this.arenaConduits.find(m=>!m.active&&Math.abs(center-m.x)<155);if(conduit){this.activateConduit(conduit);return;}}
      const mechanism=this.mechanisms.filter(m=>!m.solved).sort((a,b)=>Math.abs(center-a.x)-Math.abs(center-b.x))[0];
      if(!mechanism||Math.abs(center-mechanism.x)>165){g.audio.sfx('empty');g.ui.toast(this.level===7&&this.coreCarried?'W · BUSCÁ EL ENCHUFE MAGENTA':'W · ACERCATE AL MECANISMO ILUMINADO',1);return;}
      if(this.level===7&&mechanism.index===2&&!this.coreCarried){g.audio.sfx('empty');g.ui.toast('FALTA EL MOTOR PORTÁTIL · ESTÁ DETRÁS, EN EL CARRIL BAJO',1.4);return;}
      if(this.level===8){const nearby=this.enemies.some(e=>!e.defeated&&Math.abs(e.x-mechanism.x)<520);if(nearby){g.audio.sfx('empty');g.ui.toast('SELLO CUSTODIADO · DESPEJÁ EL ÁREA PRIMERO',1.2);return;}}
      mechanism.solved=true;mechanism.active=true;mechanism.actor=this.level===8&&mechanism.index%2?'RITA':'ZANA';mechanism.pulse=1.2;
      if(mechanism.actor==='ZANA'){p.interactionKind=this.interactionKind();p.interactingTimer=.9;}
      if(this.level===5)this.tideShift+=Math.PI;if(this.level===6)this.pressure=clamp(this.pressure-42,0,100);if(this.level===7){this.conveyorDir*=-1;if(mechanism.index===2){this.coreDelivered=true;this.coreCarried=false;this.core.delivered=true;}}
      if(mechanism.actor==='RITA'){this.rita.state='lever';this.rita.timer=1;this.rita.x=lerp(this.rita.x,mechanism.x-70,.8);}
      g.addScore(950+mechanism.index*120);g.audio.sfx('checkpoint');g.particles.burst(mechanism.x,mechanism.y+45,this.config.color,28,310,'star');g.ui.toast(`${mechanism.actor} · ${this.config.challenge} ${this.mechanisms.filter(m=>m.solved).length}/${this.mechanisms.length} · RUTA LIBERADA`,1.5);
    }

    startRide(kind) {
      const g=this.game;this.rideActive=true;this.vehicle.active=true;g.player.interactionKind=kind==='skiff'?'console':'rope';g.player.interactingTimer=.7;g.audio.sfx('launch');g.ui.toast(kind==='skiff'?'ESQUIFE TOMADO · ARRIBA/ABAJO + DISPARO':'BURBUJA SELLADA · ARRIBA/ABAJO + DISPARO',1.8);
    }

    updateUniqueMechanic(dt) {
      const g=this.game,p=g.player;
      this.challengeTimer-=dt;
      if(this.level===5){
        this.pressure=(Math.sin(this.time*.82+this.tideShift)+1)*50;this.challengePulse=this.pressure/100;
        const basin=p.x>this.sectorXs[1]+180&&p.x<this.sectorXs[2]-180;
        if(basin&&this.pressure>91&&p.y+p.h>FLOOR-115&&this.challengeTimer<=0){this.challengeTimer=2.4;g.damagePlayer(1,p.x+180,'MAREA ALTA · BUSCÁ LA RUTA SUPERIOR');g.ui.toast('MAREA ALTA · SUBÍ O INVERTILA CON W',1.25);}
      }
      if(this.level===6){
        this.pressure=clamp(this.pressure+dt*(this.sector===1||this.sector===3?9:4.2),0,100);this.challengePulse=this.pressure/100;
        if(this.pressure>78&&this.challengeTimer<=0){this.challengeTimer=2.1;const count=this.pressure>94?3:2;for(let i=0;i<count;i++)this.bossHazards.push({x:clamp(p.x-180+i*190,80,this.config.world-80),timer:.55+i*.16,life:1.7,active:false,hit:false,type:'steam'});g.ui.toast('PRESIÓN CRÍTICA · VENTILÁ CON W O CAMBIÁ DE ALTURA',1.35);}
      }
      if(this.level===7){for(const platform of this.platforms)if(platform.kind==='conveyor'&&p.onGround&&p.x+p.w>platform.x&&p.x<platform.x+platform.w&&Math.abs(p.y+p.h-platform.y)<15)p.x+=this.conveyorDir*125*dt;if(this.coreCarried){p.vx*=.82;this.core.x=p.x+p.w/2+(p.facing||1)*32;this.core.y=p.y+18;}}
      if(this.level===8){
        const relay=this.mechanisms.find(m=>!m.solved&&m.index%2===1&&Math.abs(m.x-p.x)<300);
        if(relay&&!this.enemies.some(e=>!e.defeated&&Math.abs(e.x-relay.x)<430)){relay.solved=true;relay.active=true;relay.actor='RITA';relay.pulse=1.2;this.rita.state='lever';this.rita.timer=1;this.relayCount++;g.addScore(1100);g.audio.sfx('checkpoint');g.ui.subtitle('RITA',`Yo tomo el relevo ${this.relayCount}. Vos abrí el siguiente.`,1.8);}
      }
      if(!this.rideActive)return;
      const up=g.input.isDown('up'),down=g.input.isDown('down'),speed=this.level===5?315:260;this.vehicle.x+=speed*dt;this.vehicle.y=clamp(this.vehicle.y+((down?1:0)-(up?1:0))*250*dt,this.level===6?245:350,FLOOR-72);p.x=this.vehicle.x+36;p.y=this.vehicle.y-72;p.vx=speed;p.vy=0;p.onGround=false;p.invulnerable=Math.max(p.invulnerable,.08);this.rita.x=this.vehicle.x-54;this.rita.y=this.vehicle.y-104;this.rita.state='air';
      const end=this.sectorXs[3]-380;if(this.vehicle.x>=end){this.rideActive=false;this.rideComplete=true;p.x=end+150;p.y=FLOOR-p.h;p.vx=210;p.onGround=true;this.rita.y=FLOOR-this.rita.h;g.addScore(2400);g.audio.sfx('checkpoint');g.ui.toast(this.level===5?'TRAVESÍA COMPLETA · CÁPSULAS A SALVO':'ALTURA ALCANZADA · PRESIÓN ESTABLE',1.8);}
    }

    enforceGates(dt) {
      const g=this.game,p=g.player;
      for(const mechanism of this.mechanisms){const gateX=mechanism.x+430;if(!mechanism.gate||mechanism.solved||p.x<gateX-50)continue;p.x=Math.min(p.x,gateX-52-p.w);p.vx=Math.min(0,p.vx);this.stuckTimer+=dt;if(this.gateHint<=0){this.gateHint=2.2;g.ui.toast(`PASO CERRADO · ${this.level===8&&mechanism.index%2?'RITA LO ABRE AL DESPEJAR':'W EN EL MECANISMO ILUMINADO'}`,1.4);}break;}
    }

    updateEnemies(dt) {
      const g=this.game,p=g.player;
      for(const e of this.enemies){if(e.defeated)continue;e.hurt=Math.max(0,e.hurt-dt);e.cooldown-=dt;e.timer-=dt;if(Math.abs(e.x-p.x)>1250)continue;const dx=p.x-e.x;e.dir=dx?Math.sign(dx):e.dir;if(e.hurt>0)continue;
        if(this.level===5){
          if(e.type==='frontierAir'){e.y=e.originY+Math.sin(this.time*2.4+e.originX*.01)*54;e.x+=Math.sin(this.time+e.originX)*25*dt;if(e.state!=='telegraph'&&Math.abs(dx)<660&&e.timer<=0){e.state='telegraph';e.timer=.34;}if(e.state==='telegraph'&&e.timer<=0){g.bullets.acquire({x:e.x+e.w/2,y:e.y+e.h/2,w:30,h:16,vx:clamp(dx*1.5,-460,460),vy:120,life:2.7,owner:'enemy',damage:1,color:this.config.warm,kind:'acidWave',parried:false});e.state='patrol';e.timer=1.55;}}
          else this.updateChargingEnemy(e,dx,dt,330,.42);
        }else if(this.level===6){
          if(e.type==='frontierAir'){e.y=e.originY+Math.sin(this.time*1.55+e.originX*.008)*72;if(e.state!=='telegraph'&&Math.abs(dx)<700&&e.timer<=0){e.state='telegraph';e.timer=.5;}if(e.state==='telegraph'&&e.timer<=0){g.bullets.acquire({x:e.x+e.w/2,y:e.y+e.h/2,w:26,h:26,vx:clamp(dx*.72,-270,270),vy:-70,life:3.1,owner:'enemy',damage:1,color:'#f5d36a',kind:'foam',parried:false});e.state='patrol';e.timer=1.8;}}
          else {e.x+=e.dir*32*dt;if(Math.abs(e.x-e.originX)>95)e.dir*=-1;if(e.state!=='telegraph'&&Math.abs(dx)<520&&e.timer<=0){e.state='telegraph';e.timer=.58;}if(e.state==='telegraph'&&e.timer<=0){this.bossHazards.push({x:p.x+p.w/2,timer:.5,life:1.55,active:false,hit:false,type:'steam'});e.state='patrol';e.timer=2.1;}}
        }else if(this.level===7){
          if(e.type==='frontierAir'){e.y=e.originY+Math.sin(this.time*3.1+e.originX)*32;e.x+=Math.sin(this.time*2+e.originX)*70*dt;if(e.state!=='telegraph'&&Math.abs(dx)<720&&e.timer<=0){e.state='telegraph';e.timer=.3;}if(e.state==='telegraph'&&e.timer<=0){g.bullets.acquire({x:e.x+e.w/2,y:e.y+e.h/2,w:30,h:30,vx:clamp(dx*1.55,-600,600),vy:0,life:2.3,owner:'enemy',damage:1,color:'#ff9a35',kind:'disc',parried:false});e.state='patrol';e.timer=1.3;}}
          else this.updateChargingEnemy(e,dx,dt,430+this.conveyorDir*90,.3);
        }else{
          if(e.type==='frontierAir'){e.y=e.originY+Math.sin(this.time*2.5+e.originX)*62;if(e.state!=='telegraph'&&Math.abs(dx)<760&&e.timer<=0){e.state='telegraph';e.timer=.38;}if(e.state==='telegraph'&&e.timer<=0){for(const angle of [-.16,0,.16])g.bullets.acquire({x:e.x+e.w/2,y:e.y+e.h/2,w:24,h:16,vx:Math.sign(dx||1)*470,vy:angle*520,life:2.6,owner:'enemy',damage:1,color:'#58efff',kind:'sun',parried:false});e.state='patrol';e.timer=1.7;}}
          else if(e.state==='telegraph'&&e.timer<=0){e.x=clamp(p.x+(e.dir>0?-250:250),0,this.config.world-e.w);e.state='charge';e.timer=.42;e.vx=e.dir*390;}else this.updateChargingEnemy(e,dx,dt,390,.28);
        }
        if(!e.defeated&&overlap(e,p)&&e.cooldown<=0){g.damagePlayer(1,e.x,this.level===5?'ADUANA DE SAL':this.level===6?'PRESIÓN VIVA':this.level===7?'DIENTE INDUSTRIAL':'SELLO DE DESTINO');e.cooldown=1;}
      }
    }

    updateChargingEnemy(e,dx,dt,speed,telegraph) {
      if(e.state==='telegraph'){if(e.timer<=0){e.state='charge';e.timer=.55;e.vx=e.dir*speed;}}
      else if(e.state==='charge'){e.x+=e.vx*dt;if(e.timer<=0){e.state='recover';e.timer=.42;}}
      else {e.x+=e.dir*46*dt;if(Math.abs(e.x-e.originX)>125)e.dir*=-1;if(Math.abs(dx)<300&&e.timer<=0){e.state='telegraph';e.timer=telegraph;}}
    }

    updateRita(dt) {
      const g=this.game,r=this.rita,p=g.player;if(this.rideActive)return;
      if(r.timer<=0&&['attack','heal','lever','airAttack'].includes(r.state))r.state='idle';const desired=p.x-(p.facing||1)*100,dx=desired-r.x;r.dir=dx?Math.sign(dx):r.dir;if(Math.abs(dx)>650){r.x=desired;r.state='idle';}else if(Math.abs(dx)>70){r.x+=clamp(dx,-260,260)*dt;r.state='run';}else if(r.state==='run')r.state='idle';r.y=FLOOR-r.h;
      const target=this.enemies.filter(e=>!e.defeated&&Math.abs(e.x-r.x)<390).sort((a,b)=>Math.abs(a.x-r.x)-Math.abs(b.x-r.x))[0];if(target&&r.cooldown<=0){r.state='attack';r.timer=.46;r.cooldown=Math.max(.48,1.05-g.weaponTier*.06);g.damageEnemy(target,2.3+g.weaponTier*.38);g.particles.burst(target.x+target.w/2,target.y+target.h/2,'#67efff',13,220,'star');}
      if(p.health<=2&&r.healCooldown<=0){const healed=g.restoreHealth(1,true);if(healed){r.state='heal';r.timer=.9;r.healCooldown=17;}}
      if(p.x>this.lastProgressX+90){this.lastProgressX=p.x;this.stuckTimer=0;}else if(Math.abs(p.vx)<35)this.stuckTimer+=dt;else this.stuckTimer=Math.max(0,this.stuckTimer-dt);
      if(this.stuckTimer>8){const mechanism=this.mechanisms.find(m=>!m.solved&&Math.abs(m.x-p.x)<650);if(mechanism){mechanism.solved=true;mechanism.actor='RITA';mechanism.pulse=1;this.rita.state='lever';this.rita.timer=1;g.audio.sfx('checkpoint');g.ui.subtitle('RITA','Te destrabo esta. La próxima la hacemos juntas con W.',2.6);}this.stuckTimer=0;}
    }

    updateProgression() {
      const g=this.game,index=this.sectorForX(g.player.x);if(index!==this.sector)this.showSector(index,false);
      if(index>=2&&!g.checkpoint.active){g.checkpoint={active:true,x:this.sectorXs[2]+180,y:FLOOR-g.player.h};g.audio.sfx('checkpoint');g.ui.toast(`CHECKPOINT · ${this.config.sectors[2][0]}`,2);}
      if(g.player.x>this.sectorXs[4]+220&&!this.bossTriggered){this.bossTriggered=true;g.state=`level${this.level}BossIntro`;this.bossIntroStep=0;this.bossIntroTimer=0;g.player.vx=0;g.audio.sfx('bossRoar');g.addTrauma(.7);}
    }

    sectorForX(x){let index=0;for(let i=0;i<this.sectorXs.length;i++)if(x>=this.sectorXs[i])index=i;return index;}
    showSector(index,immediate=false){this.sector=clamp(index,0,4);const [name,kicker,objective]=this.config.sectors[this.sector];this.game.ui.segment({name,kicker,objective,theme:this.config.theme},this.sector,immediate);this.game.audio.setTheme(this.sector===4?'boss':this.config.theme);}

    updateBossIntro(dt) {
      const g=this.game;this.bossIntroTimer+=dt;const next=g.input.takePressed('jump')||g.input.takePressed('shoot')||g.input.takePressed('special')||g.input.takePressed('start')||this.bossIntroTimer>3.5;if(!next)return;this.bossIntroStep++;this.bossIntroTimer=0;g.audio.sfx('menu');if(this.bossIntroStep>1){this.boss.active=true;this.boss.state='idle';this.boss.timer=.8;g.state=`level${this.level}`;g.ui.showGameplay(true);g.ui.showBoss(true);g.ui.ids.bossName.textContent=this.config.boss;g.player.x=Math.max(g.player.x,this.config.world-2450);g.canvas.focus();}}

    updateBossShotHits() {
      const g=this.game,b=this.boss;if(!b.active||b.hp<=0)return;g.bullets.forEachActive(bullet=>{if(!bullet.active||bullet.owner!=='player')return;if(!overlap({x:bullet.x-8,y:bullet.y-7,w:bullet.w,h:bullet.h},b))return;bullet.active=false;if(!b.vulnerable){g.particles.burst(bullet.x,bullet.y,'#ffffff',8,160,'star');return;}this.damageBoss(bullet.damage);});
    }

    damageBoss(amount) {
      const g=this.game,b=this.boss;if(!b.active||!b.vulnerable)return;b.hp=Math.max(0,b.hp-amount);b.hurt=.2;g.audio.sfx('bossHit');g.particles.burst(b.x+b.w/2,b.y+150,this.config.warm,14,260,'star');g.addScore(120);b.phase=b.hp<b.maxHp*.34?3:b.hp<b.maxHp*.68?2:1;if(b.hp<=0)this.finishBoss();
    }

    updateBoss(dt) {
      const g=this.game,b=this.boss,p=g.player;b.timer-=dt;
      if(b.state==='idle'&&b.timer<=0){b.pattern=this.nextBossPattern();this.bossPattern=b.pattern;b.state='telegraph';b.timer=Math.max(.52,.92-b.phase*.08);b.attackDone=false;b.vulnerable=false;g.ui.toast(this.bossPatternLabel(b.pattern),1.05);}
      else if(b.state==='telegraph'&&b.timer<=0){b.state='attack';b.timer=.82;b.attackDone=false;this.launchBossAttack();}
      else if(b.state==='attack'){
        if(b.pattern==='undertow'||b.pattern==='vortexPull'){const strength=b.pattern==='undertow'?290:480;p.vx+=Math.sign((b.x+b.w/2)-(p.x+p.w/2))*strength*dt;}
        if(!b.attackDone&&b.timer<.3){b.attackDone=true;if(b.pattern==='pressureDrop'&&Math.abs(p.x-(b.x+b.w/2))<420&&p.y+p.h>FLOOR-145)g.damagePlayer(1,b.x,'SOBREPRESIÓN DOGMÁTICA');if(b.pattern==='prismPulse'&&!p.guarding){p.energy=Math.max(0,p.energy-34);if(Math.abs(p.x-(b.x+b.w/2))<540)g.damagePlayer(1,b.x,'PULSO DE EXTRACCIÓN');}}
        if(b.timer<=0){b.state='recover';b.timer=1.1;b.vulnerable=this.level<8||b.conduits>=3;}
      } else if(b.state==='recover'&&b.timer<=0){b.state='idle';b.timer=Math.max(.45,1.05-b.phase*.14);if(this.level===8&&b.conduits<3)b.vulnerable=false;}
    }

    nextBossPattern() {
      const patterns={5:['tidalSweep','harpoonVolley','undertow'],6:['bubblePrison','steamChoir','pressureDrop'],7:['vortexPull','sawLanes','magnetSlam'],8:['solarFan','extractionBeams','prismPulse']}[this.level];
      const pattern=patterns[this.bossAttackIndex%patterns.length];this.bossAttackIndex++;return pattern;
    }

    bossPatternLabel(pattern) {
      return {tidalSweep:'ALERTA · OLA RASANTE · SALTÁ',harpoonVolley:'ALERTA · ARPONES DIRIGIDOS',undertow:'ALERTA · CORRIENTE DE RETORNO',bubblePrison:'ALERTA · BURBUJAS CON GRAVEDAD',steamChoir:'ALERTA · CORO DE VAPOR · CAMBIÁ DE CARRIL',pressureDrop:'ALERTA · PRESIÓN CENTRAL · ALEJATE O SALTÁ',vortexPull:'ALERTA · VÓRTICE · CORRÉ HACIA AFUERA',sawLanes:'ALERTA · SIERRAS EN TRES ALTURAS',magnetSlam:'ALERTA · GOLPE MAGNÉTICO · MOVETE',solarFan:'ALERTA · ABANICO SOLAR',extractionBeams:'ALERTA · COLUMNAS DE EXTRACCIÓN',prismPulse:'ALERTA · PULSO PRISMA · CUBRITE'}[pattern]||'PATRÓN DESCONOCIDO';
    }

    launchBossAttack() {
      const g=this.game,b=this.boss,p=g.player,originX=b.x+b.w/2,originY=b.y+150;
      const shot=(kind,vx,vy,w=24,h=16,life=3)=>g.bullets.acquire({x:originX,y:originY,w,h,vx,vy,life,owner:'enemy',damage:1,color:this.config.warm,kind,parried:false});
      if(b.pattern==='tidalSweep')this.bossHazards.push({x:b.x-30,timer:0,life:2.7,active:true,hit:false,type:'tideWave',vx:-650});
      else if(b.pattern==='harpoonVolley'){for(let i=-1;i<=1;i++){const dx=p.x+p.w/2+i*135-originX;shot('lance',clamp(dx*1.7,-680,-380),-120+i*95,38,12,2.8);}}
      else if(b.pattern==='undertow'){for(const y of [FLOOR-55,FLOOR-190])shot('acidWave',-430,y-(originY),58,24,3.2);}
      else if(b.pattern==='bubblePrison'){for(let i=-2;i<=2;i++)shot('foam',-310-i*42,-240+Math.abs(i)*65,30,30,3.4);}
      else if(b.pattern==='steamChoir'){for(let i=0;i<3+b.phase;i++)this.bossHazards.push({x:clamp(p.x-320+i*190,this.config.world-2600,this.config.world-120),timer:.55+i*.12,life:2,active:false,hit:false,type:'steam'});}
      else if(b.pattern==='pressureDrop'){this.bossHazards.push({x:b.x-260,timer:.48,life:1.5,active:false,hit:false,type:'pressure'});}
      else if(b.pattern==='vortexPull'){for(const y of [FLOOR-55,FLOOR-185])shot('disc',-360,y-originY,30,30,2.8);}
      else if(b.pattern==='sawLanes'){for(const y of [FLOOR-35,FLOOR-145,FLOOR-265])shot('disc',-560-b.phase*45,y-originY,34,34,2.8);}
      else if(b.pattern==='magnetSlam'){for(let i=-1;i<=1;i++)this.bossHazards.push({x:clamp(p.x+i*210,this.config.world-2600,this.config.world-120),timer:.52+Math.abs(i)*.12,life:1.8,active:false,hit:false,type:'magnet'});}
      else if(b.pattern==='solarFan'){for(let i=-3;i<=3;i++){const angle=Math.PI+i*.16;shot('sun',Math.cos(angle)*(500+b.phase*55),Math.sin(angle)*(500+b.phase*55),26,20,2.8);}}
      else if(b.pattern==='extractionBeams'){for(let i=0;i<3+b.phase;i++)this.bossHazards.push({x:clamp(p.x-300+i*180,this.config.world-2700,this.config.world-100),timer:.58+i*.1,life:2,active:false,hit:false,type:'beam'});}
      else if(b.pattern==='prismPulse'){for(let i=-2;i<=2;i++){const angle=Math.PI+i*.12;shot('sun',Math.cos(angle)*430,Math.sin(angle)*430,28,20,2.7);}}
      g.audio.sfx('bossRoar');g.addTrauma(.45);
    }

    activateConduit(conduit) {
      const g=this.game,p=g.player;conduit.active=true;conduit.pulse=1.3;this.boss.conduits++;p.interactionKind='beacon';p.interactingTimer=.9;const actor=conduit.index===1?'RITA':'ZANA';if(actor==='RITA'){this.rita.state='lever';this.rita.timer=1;this.rita.x=conduit.x-65;}g.audio.sfx('checkpoint');g.particles.burst(conduit.x,FLOOR-100,conduit.index%2?this.config.color:this.config.warm,32,330,'star');g.ui.toast(`${actor} · PRISMA ${this.boss.conduits}/3 · ${this.boss.conduits===3?'SELLO ABIERTO':'FALTA OTRO'}`,1.5);if(this.boss.conduits>=3){this.boss.vulnerable=true;this.boss.state='recover';this.boss.timer=3;g.ui.subtitle('RITA','Ahora, Zana. No la rescates: ayudame a romperla.',2.6);}
    }

    updateBossHazards(dt) {
      const g=this.game,p=g.player;for(const h of this.bossHazards){h.timer-=dt;h.life-=dt;if(!h.active&&h.timer<=0){h.active=true;g.particles.burst(h.x,FLOOR,this.config.warm,14,220,'star');}if(h.active&&h.vx)h.x+=h.vx*dt;if(!h.active||h.hit)continue;const near=Math.abs(p.x+p.w/2-h.x);let hit=false,label='PELIGRO';if(h.type==='tideWave'){hit=near<82&&p.y+p.h>FLOOR-135;label='OLA DE VINAGRE';}else if(h.type==='steam'){hit=near<58&&p.y+p.h>FLOOR-170;label='DESCARGA DE PRESIÓN';}else if(h.type==='beam'){hit=near<54;label='RAYO DE EXTRACCIÓN';}else if(h.type==='magnet'){hit=near<74&&p.y+p.h>FLOOR-150;label='GOLPE MAGNÉTICO';}else if(h.type==='pressure'){hit=Math.abs(p.x-(this.boss.x-260))<430&&p.y+p.h>FLOOR-145;label='ONDA DE SOBREPRESIÓN';}if(hit){h.hit=true;g.damagePlayer(1,h.x,label);}}
      this.bossHazards=this.bossHazards.filter(h=>h.life>0&&h.x>-160);
    }

    activateSpecial() {
      const g=this.game,p=g.player;for(const e of this.enemies)if(!e.defeated&&Math.abs(e.x-p.x)<900)g.damageEnemy(e,9);for(const m of this.mechanisms)if(!m.solved&&Math.abs(m.x-p.x)<800){m.solved=true;m.actor='RITA + ZANA';m.pulse=1;}if(this.boss.active){if(this.level===8){const conduit=this.arenaConduits.find(m=>!m.active);if(conduit)this.activateConduit(conduit);}else{this.boss.vulnerable=true;this.damageBoss(18);}}this.rita.state='airAttack';this.rita.timer=1;g.restoreHealth(1);g.ui.toast(`${this.config.special} · RITA Y ZANA EN SINCRONÍA`,1.8);return true;
    }

    finishBoss() {
      const g=this.game,b=this.boss;b.hp=0;b.active=false;b.state='defeated';this.rita.state='victory';this.rita.timer=99;if(this.level===8){g.player.x=b.x-520;g.player.y=FLOOR-g.player.h;g.player.onGround=true;this.rita.x=g.player.x+105;this.rita.y=FLOOR-this.rita.h;g.camera.x=clamp(g.player.x-330,0,this.config.world-W);g.player.interactionKind='celebrate';g.player.interactingTimer=99;}g.kills++;g.addScore(this.level===8?15000:9000);g.audio.sfx('victory');g.particles.burst(b.x+b.w/2,b.y+b.h/2,this.config.warm,84,610,'star');g.state=`level${this.level}Ending`;this.endingTimer=0;g.ui.showBoss(false);g.audio.setTheme('victory');g.player.vx=0;
    }

    updateEnding(dt) {
      const g=this.game;this.endingTimer+=dt;g.player.vx=0;this.rita.x=lerp(this.rita.x,g.player.x+100,dt*2.5);this.rita.state=this.endingTimer<2?'victory':'idle';g.particles.update(dt);
      if(this.level===8&&this.endingTimer>1.1&&this.endingTimer<1.2)g.ui.subtitle('RITA','No encontramos una salida. Hicimos una.',3.2);
      if(this.endingTimer>6.5){g.registerLevelComplete(this.level);g.state='victory';g.ui.showGameplay(false);g.ui.showVictory(g);g.input.reset();}
    }

    updateBossHud() {const g=this.game,b=this.boss;if(!b.active)return;g.ui.showBoss(true);g.ui.ids.bossName.textContent=this.config.boss;g.ui.ids.bossFill.style.width=`${clamp(b.hp/b.maxHp*100,0,100)}%`;g.ui.ids.bossPhase.textContent=`FASE ${['I','II','III'][b.phase-1]} · ${this.level===8?`PRISMAS ${b.conduits}/3`:b.state==='recover'?'NÚCLEO ABIERTO':'PATRÓN EN CURSO'}`;}

    updateCamera(dt) {const g=this.game,p=g.player,focus=this.boss.active?(p.x+p.w/2+this.boss.x+this.boss.w/2)/2:this.rideActive?this.vehicle.x+180:p.x+p.w/2,lead=g.reducedMotion||this.boss.active?0:(p.facing||1)*145,target=clamp(focus-W*(this.boss.active?.5:.42)+lead,0,this.config.world-W);g.camera.x=g.reducedMotion?target:lerp(g.camera.x,target,1-Math.pow(.001,dt));g.camera.trauma=Math.max(0,g.camera.trauma-dt*1.7);if(!g.screenShakeDisabled&&g.camera.trauma>0){const amp=g.camera.trauma*g.camera.trauma*20;g.camera.shakeX=(Math.random()-.5)*amp;g.camera.shakeY=(Math.random()-.5)*amp;}else{g.camera.shakeX=0;g.camera.shakeY=0;}}

    draw(ctx) {
      const g=this.game;this.drawBackground(ctx);ctx.save();ctx.translate(g.camera.shakeX,g.camera.shakeY);this.drawPlatforms(ctx);this.drawMechanisms(ctx);this.drawVehicle(ctx);this.drawGates(ctx);this.drawPickups(ctx);this.drawEnemies(ctx);if(this.boss.active||g.state===`level${this.level}Ending`)this.drawBoss(ctx);this.drawBossHazards(ctx);this.drawRita(ctx);g.bullets.forEachActive(b=>ZT.draw.projectile(ctx,b,g.camera));g.drawGeneratedPlayer(ctx);g.drawAimGuide(ctx);g.particles.draw(ctx,g.camera);ctx.restore();
      if(g.state===`level${this.level}Intro`)this.drawIntro(ctx);else if(g.state===`level${this.level}BossIntro`)this.drawBossIntro(ctx);else if(g.state===`level${this.level}Ending`)this.drawEnding(ctx);g.drawDamageFeedback(ctx);
    }

    drawBackground(ctx) {
      const g=this.game,image=this.art[`bg${this.level}`],tile=4050;ctx.fillStyle='#070812';ctx.fillRect(0,0,W,H);if(image?.complete&&image.naturalWidth){const first=Math.max(0,Math.floor(g.camera.x/tile)-1);for(let i=first;i<Math.ceil(this.config.world/tile);i++){const x=i*tile-g.camera.x;if(x>W||x+tile<0)continue;ctx.save();ctx.beginPath();ctx.rect(x-1,0,tile+2,H);ctx.clip();ctx.filter=i%3===1?'brightness(.92) saturate(1.08)':i%3===2?'hue-rotate(7deg) brightness(.88)':'none';if(i%2){ctx.translate(x+tile,0);ctx.scale(-1,1);ctx.drawImage(image,0,0,image.naturalWidth,image.naturalHeight,0,0,tile,H);}else ctx.drawImage(image,0,0,image.naturalWidth,image.naturalHeight,x,0,tile,H);ctx.restore();}}
      const shade=ctx.createLinearGradient(0,0,0,H);shade.addColorStop(0,'rgba(4,5,12,.12)');shade.addColorStop(.62,'rgba(4,5,12,0)');shade.addColorStop(1,'rgba(4,3,9,.34)');ctx.fillStyle=shade;ctx.fillRect(0,0,W,H);
      ctx.save();ctx.globalAlpha=this.game.lowPowerMode?.18:.3;ctx.strokeStyle=this.config.color;ctx.lineWidth=1;const count=this.game.lowPowerMode?28:58;for(let i=0;i<count;i++){const rx=(i*137+this.time*(this.level===5?190:45))%W,ry=(i*83+this.time*(this.level===6?70:260))%H;ctx.beginPath();ctx.moveTo(rx,ry);ctx.lineTo(rx-(this.level===5?8:2),ry+(this.level===6?8:22));ctx.stroke();}ctx.restore();
    }

    drawPlatforms(ctx) {
      const g=this.game;
      for(const p of this.platforms){
        const x=p.x-g.camera.x;if(x>W+80||x+p.w<-80||p.kind==='frontierGround')continue;
        const y=p.y-7, top=y+4;
        ctx.save();ctx.lineJoin='round';ctx.lineCap='round';ctx.shadowColor=this.config.color;ctx.shadowBlur=8;
        if(this.level===5){
          const wood=ctx.createLinearGradient(0,y,0,y+40);wood.addColorStop(0,'#d19055');wood.addColorStop(.18,'#7c472d');wood.addColorStop(1,'#2b3440');
          ctx.fillStyle=wood;ctx.strokeStyle='#63eaff';ctx.lineWidth=3;roundedRect(ctx,x,y,p.w,32,7);ctx.fill();ctx.stroke();
          ctx.shadowBlur=0;ctx.strokeStyle='rgba(255,200,128,.7)';ctx.lineWidth=2;
          for(let bx=x+18;bx<x+p.w-12;bx+=54){ctx.beginPath();ctx.moveTo(bx,top);ctx.lineTo(bx-8,y+27);ctx.stroke();}
          ctx.strokeStyle='rgba(72,238,255,.45)';for(let bx=x+35;bx<x+p.w;bx+=128){ctx.beginPath();ctx.moveTo(bx,y+33);ctx.bezierCurveTo(bx+20,y+58,bx+62,y+58,bx+78,y+30);ctx.stroke();}
        }else if(this.level===6){
          const glass=ctx.createLinearGradient(0,y,0,y+38);glass.addColorStop(0,'rgba(255,238,151,.82)');glass.addColorStop(.28,'rgba(125,75,55,.72)');glass.addColorStop(1,'rgba(108,32,55,.52)');
          ctx.fillStyle=glass;ctx.strokeStyle='#ffe178';ctx.lineWidth=3;roundedRect(ctx,x,y,p.w,34,17);ctx.fill();ctx.stroke();ctx.shadowBlur=0;
          ctx.strokeStyle='rgba(255,102,112,.7)';ctx.lineWidth=2;for(let bx=x+24;bx<x+p.w-12;bx+=88){ctx.beginPath();ctx.arc(bx,y+17,8+Math.sin(this.time*3+bx)*2,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.arc(bx+28,y+23,4,0,Math.PI*2);ctx.stroke();}
          ctx.strokeStyle='rgba(255,229,145,.5)';for(let bx=x+42;bx<x+p.w;bx+=150){ctx.beginPath();ctx.moveTo(bx,y+34);ctx.lineTo(bx-18,y+62);ctx.lineTo(bx+18,y+62);ctx.closePath();ctx.stroke();}
        }else if(this.level===7){
          const belt=ctx.createLinearGradient(0,y,0,y+36);belt.addColorStop(0,'#ffb14d');belt.addColorStop(.12,'#4c3945');belt.addColorStop(.58,'#202c35');belt.addColorStop(1,'#9d4b2d');
          ctx.fillStyle=belt;ctx.strokeStyle='#ff9a35';ctx.lineWidth=3;roundedRect(ctx,x,y,p.w,34,10);ctx.fill();ctx.stroke();ctx.shadowBlur=0;
          const direction=p.kind==='conveyor'?this.conveyorDir:1,offset=(this.time*70*direction)%42;ctx.strokeStyle='rgba(255,80,168,.72)';ctx.lineWidth=3;
          for(let bx=x-42+offset;bx<x+p.w+42;bx+=42){ctx.beginPath();ctx.moveTo(bx,y+7);ctx.lineTo(bx+14,y+17);ctx.lineTo(bx,y+27);ctx.stroke();}
          ctx.fillStyle='#e58b3d';for(let bx=x+22;bx<x+p.w-10;bx+=72){ctx.beginPath();ctx.arc(bx,y+38,8,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#2c1723';ctx.stroke();}
        }else{
          const prism=ctx.createLinearGradient(0,y,0,y+40);prism.addColorStop(0,'rgba(255,221,172,.92)');prism.addColorStop(.16,'rgba(104,62,68,.9)');prism.addColorStop(.62,'rgba(38,30,52,.82)');prism.addColorStop(1,'rgba(51,203,213,.5)');
          ctx.fillStyle=prism;ctx.strokeStyle='#ff8d4f';ctx.lineWidth=3;roundedRect(ctx,x,y,p.w,36,18);ctx.fill();ctx.stroke();ctx.shadowBlur=0;
          for(let bx=x+28;bx<x+p.w-18;bx+=96){const hue=(Math.floor((bx+p.x)/96)%2)?'#59efff':'#ffd1a1';ctx.strokeStyle=hue;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(bx,y+5);ctx.lineTo(bx+22,y+18);ctx.lineTo(bx,y+31);ctx.lineTo(bx-22,y+18);ctx.closePath();ctx.stroke();}
          ctx.strokeStyle='rgba(89,239,255,.42)';for(let bx=x+52;bx<x+p.w;bx+=180){ctx.beginPath();ctx.arc(bx,y+60,28,Math.PI,Math.PI*2);ctx.stroke();}
        }
        ctx.restore();
      }
    }

    drawMechanisms(ctx) {
      const g=this.game,frame=this.config.prop;for(const m of this.mechanisms){const x=m.x-g.camera.x;if(x<-180||x>W+180)continue;if(g.player.interactingTimer>0&&Math.abs(g.player.x+g.player.w/2-m.x)<170)continue;const bound=PROP_BOUNDS[frame],filter=m.solved?`brightness(1.18) saturate(1.18) drop-shadow(0 0 18px ${this.config.color})`:'drop-shadow(0 8px 6px rgba(2,3,7,.72))';ZT.draw.atlasFrame(ctx,this.art.props,{cols:4,rows:2,frame,bounds:PROP_BOUNDS,x,bottom:FLOOR+4,width:bound.w*.43,filter});if(!m.solved&&Math.abs(g.player.x+g.player.w/2-m.x)<240)this.drawPrompt(ctx,x,FLOOR-190,'W · OPERAR');}
      if(this.level===7&&!this.coreDelivered&&!this.coreCarried&&!this.core.collected){const x=this.core.x-g.camera.x,b=PROP_BOUNDS[6];ZT.draw.atlasFrame(ctx,this.art.props,{cols:4,rows:2,frame:6,bounds:PROP_BOUNDS,x,bottom:FLOOR+4,width:b.w*.35,filter:'drop-shadow(0 0 14px #ff3fa4)'});if(Math.abs(g.player.x-this.core.x)<220)this.drawPrompt(ctx,x,FLOOR-175,'W · LEVANTAR MOTOR');}
      if(this.level===7&&this.coreCarried){const x=this.core.x-g.camera.x,b=PROP_BOUNDS[6];ZT.draw.atlasFrame(ctx,this.art.props,{cols:4,rows:2,frame:6,bounds:PROP_BOUNDS,x,bottom:this.core.y+82,width:b.w*.22,filter:'drop-shadow(0 0 12px #ff3fa4)'});}
      if(this.level===8&&this.boss.active)for(const m of this.arenaConduits){const x=m.x-g.camera.x,b=PROP_BOUNDS[7];ZT.draw.atlasFrame(ctx,this.art.props,{cols:4,rows:2,frame:7,bounds:PROP_BOUNDS,x,bottom:FLOOR+4,width:b.w*.34,filter:m.active?'brightness(1.35) drop-shadow(0 0 24px #ff7b38)':'grayscale(.45) brightness(.62)'});if(!m.active&&Math.abs(g.player.x+g.player.w/2-m.x)<210)this.drawPrompt(ctx,x,FLOOR-180,'W · ACTIVAR PRISMA');}
    }

    drawVehicle(ctx) {if((this.level!==5&&this.level!==6)||this.rideComplete)return;const frame=this.level===5?4:5,b=PROP_BOUNDS[frame],x=this.vehicle.x-this.game.camera.x;if(x<-220||x>W+220)return;ZT.draw.atlasFrame(ctx,this.art.props,{cols:4,rows:2,frame,bounds:PROP_BOUNDS,x,bottom:this.vehicle.y+this.vehicle.h,width:b.w*(this.level===5?.48:.4),filter:`drop-shadow(0 0 16px ${this.config.color})`});if(!this.rideActive&&Math.abs(this.game.player.x-this.vehicle.x)<230)this.drawPrompt(ctx,x,this.vehicle.y-70,'W · SUBIR');}

    drawGates(ctx) {const g=this.game;for(const m of this.mechanisms){if(m.solved)continue;const x=m.x+430-g.camera.x;if(x<-80||x>W+80)continue;ctx.save();ctx.strokeStyle=this.config.color;ctx.lineWidth=4;ctx.shadowColor=this.config.color;ctx.shadowBlur=14;ctx.setLineDash([13,11]);for(let ring=0;ring<3;ring++){ctx.beginPath();ctx.ellipse(x,FLOOR-120,35+ring*15,92+ring*16,0,0,Math.PI*2);ctx.stroke();}ctx.setLineDash([]);ctx.restore();}}

    drawPickups(ctx) {for(const item of this.pickups){if(item.collected)continue;const x=item.x-this.game.camera.x;if(x<-90||x>W+90)continue;this.game.drawGeneratedCollectible(ctx,item);}}

    drawEnemies(ctx) {for(const e of this.enemies){if(e.defeated)continue;const x=e.x-this.game.camera.x;if(x<-180||x>W+180)continue;const frame=e.atlasFrame,b=ENEMY_BOUNDS[frame],pulse=e.state==='telegraph'?1.08+Math.sin(this.time*18)*.04:1,rotation=e.state==='charge'?-.08*(e.dir||1):Math.sin(this.time*3+e.originX)*.01;ZT.draw.shadow(ctx,x+e.w/2,e.y+e.h+5,58,e.type==='frontierAir'?.1:.3);ZT.draw.atlasFrame(ctx,this.art.enemies,{cols:4,rows:2,frame,bounds:ENEMY_BOUNDS,x:x+e.w/2,bottom:e.y+e.h+6,width:b.w*(e.type==='frontierAir'?.43:.46)*pulse,flip:e.dir||1,rotation,filter:e.hurt>0?'brightness(1.7) saturate(.55)':e.state==='telegraph'?`brightness(1.25) drop-shadow(0 0 18px ${this.config.warm})`:'drop-shadow(0 7px 5px rgba(2,3,7,.7))'});if(e.state==='telegraph'){ctx.save();ctx.strokeStyle=this.config.warm;ctx.lineWidth=4;ctx.beginPath();ctx.arc(x+e.w/2,e.y+e.h/2,54+Math.sin(this.time*18)*8,0,Math.PI*2);ctx.stroke();ctx.restore();}}}

    drawBoss(ctx) {const b=this.boss,col=this.level-5,frame=(b.state==='attack'||b.state==='telegraph'||b.state==='defeated')?col+4:col,bound=BOSS_BOUNDS[frame],x=b.x-this.game.camera.x+b.w/2;if(x<-400||x>W+400)return;ZT.draw.shadow(ctx,x,FLOOR+5,170,.42);ZT.draw.atlasFrame(ctx,this.art.bosses,{cols:4,rows:2,frame,bounds:BOSS_BOUNDS,x,bottom:FLOOR+8,width:bound.w*(this.level===8?1.08:.98),flip:-1,filter:b.hurt>0?'brightness(1.7) saturate(.55)':b.vulnerable?'brightness(1.08) drop-shadow(0 0 18px rgba(88,239,255,.6))':'brightness(.92) drop-shadow(0 10px 8px rgba(2,3,7,.8))'});if(b.state==='telegraph'){const px=this.game.player.x-this.game.camera.x+25;ctx.save();ctx.strokeStyle=this.config.warm;ctx.lineWidth=6;ctx.setLineDash([18,12]);if(b.pattern==='sawLanes'||b.pattern==='solarFan'){for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(x,FLOOR-145);ctx.lineTo(px-360,FLOOR-145+i*115);ctx.stroke();}}else if(b.pattern==='tideWave'||b.pattern==='pressureDrop'||b.pattern==='magnetSlam'){ctx.beginPath();ctx.ellipse(px,FLOOR,180+b.phase*32,28,0,0,Math.PI*2);ctx.stroke();}else{ctx.beginPath();ctx.arc(px,FLOOR-80,70+b.phase*18,0,Math.PI*2);ctx.stroke();}ctx.setLineDash([]);ctx.restore();}}

    drawBossHazards(ctx) {for(const h of this.bossHazards){const x=h.x-this.game.camera.x;if(x<-180||x>W+180)continue;ctx.save();ctx.strokeStyle=this.config.warm;ctx.fillStyle=`${this.config.warm}33`;ctx.lineWidth=4;if(h.type==='tideWave'&&h.active){ctx.shadowColor='#58efff';ctx.shadowBlur=22;ctx.fillStyle='rgba(64,222,255,.56)';ctx.beginPath();ctx.moveTo(x-78,FLOOR);ctx.quadraticCurveTo(x-42,FLOOR-128,x,FLOOR-42);ctx.quadraticCurveTo(x+44,FLOOR-112,x+82,FLOOR);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();continue;}ctx.setLineDash([10,8]);ctx.beginPath();ctx.ellipse(x,FLOOR-4,h.type==='pressure'?150:60,h.type==='pressure'?28:18,0,0,Math.PI*2);ctx.fill();ctx.stroke();if(h.active){ctx.setLineDash([]);ctx.shadowColor=this.config.warm;ctx.shadowBlur=20;if(h.type==='magnet'){for(let ring=0;ring<3;ring++){ctx.beginPath();ctx.arc(x,FLOOR-35,28+ring*18,Math.PI,Math.PI*2);ctx.stroke();}}else{ctx.beginPath();ctx.moveTo(x,FLOOR);ctx.lineTo(x+(h.type==='beam'?25:0),h.type==='pressure'?FLOOR-210:120);ctx.stroke();}}ctx.restore();}}

    drawRita(ctx) {if(!this.rita.active||(this.level===8&&this.game.player.interactionKind==='celebrate'&&this.game.player.interactingTimer>0))return;this.game.drawGeneratedRita(ctx,this.rita);}

    drawPrompt(ctx,x,y,label) {ctx.save();ctx.fillStyle='rgba(7,8,14,.9)';ctx.strokeStyle=this.config.color;ctx.lineWidth=2;roundedRect(ctx,x-86,y,172,32,8);ctx.fill();ctx.stroke();ctx.fillStyle='#fff5d9';ctx.textAlign='center';ctx.font='900 11px Segoe UI';ctx.fillText(label,x,y+21);ctx.restore();}

    drawIntro(ctx) {const lines=[`CAPÍTULO ${this.level} · ${this.config.name}`,this.level===5?'Canal Cero reveló el puerto que distribuye las cápsulas.':this.level===6?'El manifiesto conduce a la torre que fermenta obediencia.':this.level===7?'La torre alimenta el distrito que licúa barrios enteros.':'Siete conductos unen cada orden con la máquina del amanecer.',this.level===8?'Zana y Rita ya no buscan una salida. Van a fabricar una.':'Cada mecanismo exige algo distinto. Rita puede resolver, curar y combatir.'];this.game.drawCinematicCard(ctx,{tag:lines[0],title:lines[Math.min(this.introStep+1,2)],body:this.introStep===0?'A / S / T para continuar':this.config.sectors[0][2],color:this.config.color},3);}
    drawBossIntro(ctx) {this.game.drawCinematicCard(ctx,{tag:`JEFE DEL NIVEL ${this.level}`,title:this.config.boss,body:this.level===8?'Tres prismas. Dos rebeldes. Un amanecer que todavía puede elegirse.':this.config.sectors[4][2],color:this.config.warm},2);}
    drawEnding(ctx) {
      const t=this.endingTimer,finale=this.level===8,alpha=clamp((t-.2)/1.2,0,.82);ctx.save();
      if(finale){
        const sun=ctx.createRadialGradient(W*.72,H*.34,18,W*.72,H*.34,620);sun.addColorStop(0,`rgba(255,245,188,${clamp(t*.22,0,.72)})`);sun.addColorStop(.24,`rgba(255,117,55,${clamp((t-.5)*.14,0,.44)})`);sun.addColorStop(1,'rgba(20,7,32,0)');ctx.fillStyle=sun;ctx.fillRect(0,0,W,H);
        ctx.globalCompositeOperation='lighter';for(let i=0;i<7;i++){const angle=-2.65+i*.22,reach=180+clamp(t,0,4)*150;ctx.strokeStyle=i%2?'rgba(89,239,255,.5)':'rgba(255,126,59,.56)';ctx.lineWidth=3+i%3;ctx.beginPath();ctx.moveTo(W*.72,H*.34);ctx.lineTo(W*.72+Math.cos(angle)*reach,H*.34+Math.sin(angle)*reach);ctx.stroke();}
        for(let i=0;i<28;i++){const phase=t*(34+i%5*7)+i*31,x=(W*.72+Math.cos(i*2.4)*phase)%W,y=H*.36+Math.sin(i*1.7)*phase*.38;ctx.fillStyle=i%2?'#59efff':'#ff9b54';ctx.fillRect(x,y,3+i%4,3+i%4);}
        ctx.globalCompositeOperation='source-over';
      }
      ctx.fillStyle=`rgba(5,5,12,${finale?alpha*.32:alpha*.55})`;ctx.fillRect(0,0,W,H);
      ctx.textAlign='center';ctx.fillStyle=finale?'#ffdc9f':'#fff5d9';ctx.font=`900 ${finale?58:52}px Impact`;ctx.fillText(finale?'NO HAY RECETA PARA SER LIBRE':`${this.config.name} · LIBERADO`,W/2,168);
      ctx.fillStyle=this.config.color;ctx.font='800 18px Segoe UI';ctx.fillText(finale?'Zana y Rita rompen la orden. Miles de cápsulas se abren sobre la ciudad.':'La ruta continúa. Nadie vuelve a la cápsula.',W/2,210);
      if(finale&&t>2.8){ctx.fillStyle='rgba(255,245,217,.86)';ctx.font='700 16px Segoe UI';ctx.fillText('El amanecer ya no decide quién debe convertirse en producto.',W/2,244);ctx.strokeStyle='#59efff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(W/2-210,267);ctx.lineTo(W/2+210,267);ctx.stroke();}
      ctx.restore();
    }

    getState() {const g=this.game;return{level:this.level,state:g.state,sector:this.sector,name:this.config.sectors[this.sector][0],challenge:{name:this.config.challenge,meter:Math.round(this.pressure),relay:this.relayCount,conveyor:this.conveyorDir},player:{x:Math.round(g.player.x),y:Math.round(g.player.y),health:g.player.health,weaponTier:g.weaponTier+1},pickups:{upgrades:this.pickups.filter(item=>item.reward==='upgrade').length,lives:this.pickups.filter(item=>item.reward==='life').length},mechanisms:this.mechanisms.map(m=>m.solved),ride:{active:this.rideActive,complete:this.rideComplete},core:{carried:this.coreCarried,delivered:this.coreDelivered},rita:{state:this.rita.state,x:Math.round(this.rita.x)},boss:{active:this.boss.active,state:this.boss.state,pattern:this.boss.pattern,hp:Math.round(this.boss.hp),phase:this.boss.phase,conduits:this.boss.conduits},backgroundMode:'seamless-mirrored-world-strip',worldWidth:this.config.world};}
    debugSkip(sector=0){const index=clamp(Number(sector)||0,0,4);for(let i=0;i<index;i++)this.mechanisms[i].solved=true;this.game.player.x=this.sectorXs[index]+180;this.game.player.y=FLOOR-this.game.player.h;this.game.camera.x=clamp(this.game.player.x-320,0,this.config.world-W);this.showSector(index,true);return this.getState();}
    debugBoss(state='idle'){this.mechanisms.forEach(m=>m.solved=true);this.bossTriggered=true;this.boss.active=true;this.boss.state=state;this.boss.timer=.8;this.game.player.x=this.config.world-2250;this.game.player.y=FLOOR-this.game.player.h;this.game.camera.x=this.config.world-W;this.game.state=`level${this.level}`;this.game.ui.showGameplay(true);return this.getState();}
  }

  ZT.FrontierLevel = FrontierLevel;
  ZT.frontierLevelConstants = { LEVELS };
})();
