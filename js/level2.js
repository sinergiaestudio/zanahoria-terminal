(function () {
  'use strict';
  const ZT = window.ZT = window.ZT || {};
  const { clamp, lerp, approach, overlap, roundedRect } = ZT.math;
  const W=1280,H=720,FLOOR=616,WORLD_WIDTH=15015;
  const smoothstep=(value)=>{const t=clamp(value,0,1);return t*t*(3-2*t);};

  const SECTORS=[
    {x:0,name:'ESTACIÓN CERO',kicker:'NIVEL 02 · 01 / TODO EQUIPAJE ES SOSPECHOSO',objective:'Usá la polaridad para colocar la carga sobre la placa.',theme:'train'},
    {x:2600,name:'EL EXPRESO FERMENTADO',kicker:'NIVEL 02 · 02 / SERVICIO SIN FRENOS',objective:'Leé las señales: agachate bajo pórticos y saltá las turbinas.',theme:'train'},
    {x:5600,name:'ADUANA DE SABORES',kicker:'NIVEL 02 · 03 / DECLARE SUS CONDIMENTOS',objective:'Seguí el relé iluminado: N, después S, después N. Dispará o pedile ayuda a Rita con D.',theme:'reactor'},
    {x:8500,name:'VIVERO DE VIGILANCIA',kicker:'NIVEL 02 · 04 / LA CLOROFILA ES CONTRABANDO',objective:'Cuando el cono se encienda, agachate en una sombra. Rita puede sabotear la vigilancia.',theme:'reactor'},
    {x:11600,name:'LA INTERVENTORA pH',kicker:'NIVEL 02 · 05 / ACIDEZ NO DECLARADA',objective:'Invertí su escudo y atacá el núcleo junto a Rita.',theme:'phBoss'}
  ];

  const BACKGROUND_PANELS=[
    {x:0,w:1550,key:'station'},{x:1550,w:1050,key:'stationTrain'},
    {x:2600,w:1600,key:'train'},{x:4200,w:1400,key:'trainCustoms'},
    {x:5600,w:1600,key:'customs'},{x:7200,w:1300,key:'customsGreenhouse'},
    {x:8500,w:1600,key:'greenhouse'},{x:10100,w:1500,key:'greenhouseEngine'},
    {x:11600,w:1700,key:'engine'},{x:13300,w:1715,key:'engine',flip:true}
  ];
  const L2_ATLAS_BOUNDS={
    enemies:[{x:112,y:90,w:278,h:332},{x:41,y:116,w:371,h:293},{x:32,y:138,w:386,h:277},{x:0,y:121,w:360,h:275},{x:69,y:31,w:349,h:315},{x:0,y:27,w:418,h:320},{x:29,y:81,w:351,h:251},{x:8,y:34,w:378,h:303}],
    boss:[{x:73,y:66,w:371,h:330},{x:0,y:96,w:338,h:300},{x:17,y:56,w:368,h:338},{x:10,y:56,w:368,h:338},{x:55,y:132,w:389,h:231},{x:0,y:55,w:443,h:314},{x:0,y:41,w:443,h:338},{x:0,y:71,w:388,h:304}],
    props:[{x:60,y:73,w:336,h:363},{x:58,y:74,w:335,h:364},{x:48,y:57,w:395,h:383},{x:0,y:65,w:398,h:379},{x:67,y:68,w:377,h:301},{x:0,y:68,w:404,h:301},{x:109,y:49,w:334,h:337},{x:0,y:0,w:382,h:350}]
  };

  class LevelTwo {
    constructor(game){this.game=game;this.art={};this.artRequested=false;this.reset();}

    loadArt(){
      if(this.artRequested)return;this.artRequested=true;
      const sources={station:'assets/images/level2-station-v2.webp',stationTrain:'assets/images/transitions/level2-station-train.webp',train:'assets/images/level2-train-v2.webp',trainCustoms:'assets/images/transitions/level2-train-customs.webp',customs:'assets/images/level2-customs-v2.webp',customsGreenhouse:'assets/images/transitions/level2-customs-greenhouse.webp',greenhouse:'assets/images/level2-greenhouse-v2.webp',greenhouseEngine:'assets/images/transitions/level2-greenhouse-engine.webp',engine:'assets/images/level2-engine-v2.webp',ground:'assets/images/ground-strip-v2-clean.png',enemies:'assets/sprites/level2-enemies-clean.png',rita:'assets/sprites/rita-actions-v2-clean.png',boss:'assets/sprites/level2-boss-actions-clean.png',props:'assets/sprites/level2-props-clean.png'};
      Object.entries(sources).forEach(([key,src])=>{const image=new Image();image.decoding='async';image.src=src;this.art[key]=image;});
    }

    reset(){
      this.sector=0;this.time=0;this.introStep=0;this.introTimer=0;this.bossIntroStep=0;this.bossIntroTimer=0;this.bossTriggered=false;this.endingTimer=0;this.polarity=1;this.alarm=0;this.cultures=0;this.commandCooldown=0;this.sequenceIndex=0;this.sequenceMistakes=0;this.sequenceBriefed=false;this.sequencePulse=0;this.gateOneOpen=false;this.gateTwoOpen=false;this.trainDistance=0;this.checkpointReached=false;
      this.weapon={id:'brineMagnet',label:'ELECTROIMÁN DE SALMUERA · N',color:'#45e7ff',cooldown:.22,cost:7,speed:900,damage:1.4,life:1.55,kind:'north',spread:[0],pierce:0,polarity:1};
      this.platforms=this.buildPlatforms();this.enemies=this.buildEnemies();this.crates=[{x:1850,y:FLOOR-112,w:112,h:112,vx:0,polarity:1,onPlate:false},{x:6040,y:FLOOR-96,w:96,h:96,vx:0,polarity:-1,onPlate:false},{x:9340,y:FLOOR-96,w:96,h:96,vx:0,polarity:1,onPlate:false}];
      this.plate={x:2290,y:FLOOR-22,w:190,h:22,active:false};
      this.nodes=[{x:6250,y:FLOOR-138,w:78,h:138,required:1,solved:false,flash:0},{x:7040,y:FLOOR-138,w:78,h:138,required:-1,solved:false,flash:0},{x:7830,y:FLOOR-138,w:78,h:138,required:1,solved:false,flash:0}];
      this.signals=[{x:3260,kind:'overhead',phase:0,seen:false},{x:3860,kind:'vent',phase:.4,seen:false},{x:4520,kind:'overhead',phase:.2,seen:false},{x:5190,kind:'vent',phase:.9,seen:false}];
      this.scanners=[{x:8860,phase:0,disabled:0},{x:9650,phase:1.1,disabled:0},{x:10550,phase:2.2,disabled:0}];
      this.covers=[8770,9560,10460].map((x)=>({x,w:180}));
      this.pickups=[{x:1050,y:440},{x:3150,y:340},{x:4930,y:430},{x:6460,y:390},{x:7420,y:325},{x:8970,y:440},{x:10180,y:360},{x:11280,y:430}].map((p,index)=>Object.assign(p,{w:30,h:46,index,collected:false,reward:index===3?'life':index%3===1?'upgrade':'health'}));
      this.rita={x:210,y:FLOOR-108,w:58,h:108,vx:0,vy:0,onGround:true,dir:1,state:'idle',timer:0,cooldown:0,healCooldown:0,target:null,frame:0,active:true,combo:0};
      this.boss={x:13420,y:FLOOR-300,w:190,h:300,hp:180,maxHp:180,phase:1,state:'dormant',timer:0,active:false,polarity:1,shield:6,maxShield:6,vulnerable:false,attackCycle:0,attackDone:false,hurt:0,frame:0,vx:0,vy:0,onGround:true};
    }

    buildPlatforms(){
      const list=[
        {x:0,y:FLOOR,w:2600,h:110,kind:'l2station'},{x:2600,y:FLOOR,w:1520,h:110,kind:'l2train'},{x:4250,y:FLOOR,w:1350,h:110,kind:'l2train'},
        {x:5600,y:FLOOR,w:2800,h:110,kind:'l2customs'},{x:8500,y:FLOOR,w:3000,h:110,kind:'l2greenhouse'},{x:11550,y:FLOOR,w:3465,h:110,kind:'l2reactor'},
        {x:330,y:480,w:260,h:22,kind:'magrail'},{x:720,y:390,w:240,h:22,kind:'magrail'},{x:1120,y:500,w:230,h:22,kind:'magrail'},{x:1500,y:420,w:220,h:22,kind:'magrail'},
        {x:2850,y:470,w:230,h:22,kind:'trainroof'},{x:3470,y:390,w:220,h:22,kind:'trainroof'},{x:4300,y:455,w:260,h:22,kind:'trainroof'},{x:4930,y:365,w:250,h:22,kind:'trainroof'},
        {x:5830,y:485,w:240,h:22,kind:'customs'},{x:6470,y:400,w:220,h:22,kind:'customs'},{x:7250,y:335,w:220,h:22,kind:'customs'},{x:7930,y:440,w:250,h:22,kind:'customs'},
        {x:8670,y:485,w:220,h:22,kind:'glass'},{x:9170,y:395,w:210,h:22,kind:'glass'},{x:9790,y:320,w:230,h:22,kind:'glass'},{x:10420,y:410,w:230,h:22,kind:'glass'},{x:10960,y:350,w:250,h:22,kind:'glass'},
        {x:11850,y:455,w:220,h:22,kind:'reactor'},{x:12600,y:390,w:230,h:22,kind:'reactor'},{x:14100,y:430,w:220,h:22,kind:'reactor'}
      ];
      return list;
    }

    makeEnemy(type,x,y,extra={}){
      const config={fiscal:[58,82,3],canner:[82,88,6],mold:[96,58,5],eel:[88,68,4]}[type];
      return Object.assign({type,x,y,w:config[0],h:config[1],originX:x,originY:y,hp:config[2],maxHp:config[2],dir:-1,vx:0,vy:0,state:'patrol',timer:.8+Math.random(),cooldown:0,hurt:0,defeated:false,blocking:false,variant:false,line:false,split:false},extra);
    }

    buildEnemies(){
      const list=[];const add=(type,x,y,extra)=>list.push(this.makeEnemy(type,x,y,extra));
      [980,3050,3580,5210,5900,8720,10300].forEach((x,i)=>add('fiscal',x,250+(i%3)*65,{originY:250+(i%3)*65}));
      [1450,2790,4650,6550,8120,9320,11100].forEach((x,i)=>add('canner',x,FLOOR-88,{dir:i%2?1:-1}));
      [6900,8600,9550,10650,11400].forEach((x,i)=>add('mold',x,FLOOR-58,{dir:i%2?1:-1}));
      [3900,5050,7520,9950,10900].forEach((x,i)=>add('eel',x,300+(i%2)*90,{originY:300+(i%2)*90}));
      return list;
    }

    begin(){
      const g=this.game,carryTier=g.weaponTier||0;this.loadArt();this.reset();g.campaignLevel=2;g.collectibleTotal=8;g.specialName='PULSO SOBRECARGADO';g.player=g.makePlayer();g.player.x=190;g.player.y=FLOOR-g.player.h;g.player.onGround=true;g.platforms=this.platforms;g.enemies=this.enemies;g.crates=[];g.collectibles=[];g.hazards=[];g.setWeaponTier(carryTier,false);g.weapon.polarity=this.polarity;g.weaponIndex=0;g.gameTime=0;g.kills=0;g.collected=0;g.combo=1;g.comboTimer=0;g.checkpoint={active:false,x:190,y:FLOOR-g.player.h};g.boss.active=false;g.rita=this.rita;g.rita.weaponTier=carryTier;g.bullets.clear();g.particles.clear();g.camera.x=0;g.lastDamage={timer:0,label:'',x:0};g.state='level2Intro';this.introStep=0;this.introTimer=0;g.ui.showGameplay(false);g.ui.showBoss(false);g.audio.setMusicTrack('level2');g.audio.setTheme('train');g.input.reset();
    }

    respawn(fromGameOver=false){
      const g=this.game,special=g.player.specialCharge||0,tier=g.weaponTier||0,spawn=g.checkpoint.active?g.checkpoint:{x:190,y:FLOOR-92};g.player=g.makePlayer();g.player.retries=g.lives;g.player.specialCharge=special;g.player.x=spawn.x;g.player.y=spawn.y;g.player.onGround=true;g.player.invulnerable=1.8;g.rita=this.rita;g.setWeaponTier(tier,false);g.weapon.polarity=this.polarity;this.rita.x=g.player.x-105;this.rita.y=FLOOR-this.rita.h;this.rita.vx=0;this.rita.vy=0;this.rita.onGround=true;this.rita.state='idle';this.rita.weaponTier=tier;g.bullets.clear();g.camera.x=clamp(g.player.x-300,0,WORLD_WIDTH-W);g.state='level2';g.ui.showGameplay(true);g.ui.showGameOver(false);g.ui.showPause(false);g.ui.updateHud(g);this.showSector(g.player.x>=11600?4:g.player.x>=8500?3:g.player.x>=5600?2:g.player.x>=2600?1:0,true);g.ui.toast(`${g.infiniteLives?'VIDAS ∞':`VIDAS ${g.lives}`} · ${g.checkpoint.active?'CÁMARA DE GERMINACIÓN':'ESTACIÓN CERO'} · ARMA ${tier+1}/7`,1.8);g.canvas.focus();g.input.reset();
    }

    start(){const g=this.game;g.state='level2';g.ui.showGameplay(true);this.showSector(0,true);g.ui.subtitle('RITA','El tren no espera. Yo tampoco. Probá no caer en ese orden.',3.1);g.canvas.focus();}

    updateIntro(dt){
      const g=this.game;this.introTimer+=dt;const next=g.input.takePressed('jump')||g.input.takePressed('special')||g.input.takePressed('shoot')||g.input.takePressed('start')||this.introTimer>4;
      if(next){this.introStep++;this.introTimer=0;g.audio.sfx('menu');if(this.introStep>2)this.start();}
    }

    step(dt){
      const g=this.game;if(g.state==='level2Intro'){this.updateIntro(dt);return;}if(g.state==='level2BossIntro'){this.updateBossIntro(dt);return;}if(g.state==='level2Ending'){this.updateEnding(dt);return;}if(g.state!=='level2')return;
      if(g.input.takePressed('pause')||g.input.takePressed('start')){g.pause();return;}
      this.time+=dt;g.gameTime+=dt;this.commandCooldown=Math.max(0,this.commandCooldown-dt);this.sequencePulse=Math.max(0,this.sequencePulse-dt);this.nodes.forEach((node)=>node.flash=Math.max(0,node.flash-dt));this.rita.cooldown=Math.max(0,this.rita.cooldown-dt);this.rita.healCooldown=Math.max(0,(this.rita.healCooldown||0)-dt);this.boss.hurt=Math.max(0,this.boss.hurt-dt);
      const guardPressed=g.input.wasPressed('guard'),togglePressed=guardPressed&&g.input.isDown('down'),pulsePressed=guardPressed&&!g.input.isDown('down'),interactPressed=g.input.takePressed('interact');
      if(togglePressed)this.togglePolarity();
      g.updateMovingPlatforms();g.updatePlayer(dt);g.player.x=clamp(g.player.x,0,WORLD_WIDTH-g.player.w);
      if(interactPressed)this.interactW();
      if(this.boss.active)g.player.x=clamp(g.player.x,11630,14840-g.player.w);
      if(pulsePressed)this.magneticPulse();
      this.updateCrates(dt);this.updateTrainHazards(dt);this.updateScanners(dt);g.updateBullets(dt);this.updateNodeShots();this.updateEnemies(dt);g.resolvePlayerEnemyBodies(this.enemies,['fiscal','eel']);this.updateRita(dt);this.updatePickups();this.updateProgression();if(this.boss.active)this.updateBoss(dt);
      this.updateCamera(dt);g.particles.update(dt);g.comboTimer-=dt;g.lastDamage.timer=Math.max(0,g.lastDamage.timer-dt);if(g.comboTimer<=0)g.combo=approach(g.combo,1,dt*2.5);g.ui.updateHud(g);this.updateBossHud();
    }

    togglePolarity(){
      const g=this.game;this.polarity*=-1;this.weapon.polarity=this.polarity;this.weapon.kind=this.polarity>0?'north':'south';this.weapon.color=this.polarity>0?'#45e7ff':'#ff9a35';this.weapon.label=`ELECTROIMÁN DE SALMUERA · ${this.polarity>0?'N':'S'}`;g.weapon.polarity=this.polarity;g.audio.sfx('magnet');g.particles.burst(g.player.x+g.player.w/2,g.player.y+g.player.h/2,this.weapon.color,18,230,'star');g.ui.toast(`POLARIDAD ${this.polarity>0?'NORTE · CYAN':'SUR · NARANJA'} · ↓+D PARA INVERTIR`,1.5);
    }

    interactW(){const g=this.game,p=g.player;const crate=this.crates.find((item)=>Math.abs(item.x+item.w/2-(p.x+p.w/2))<170);if(crate){crate.vx+=(p.x<crate.x?-1:1)*-520;p.interactingTimer=.65;g.audio.sfx('magnet');g.ui.toast('W · CARGA ARRASTRADA',1);return;}const node=this.nodes[this.sequenceIndex];if(node&&Math.abs(node.x-p.x)<210){this.trySequenceNode(this.sequenceIndex,node.required,true);p.interactingTimer=.65;g.ui.toast('W · RITA PUENTEA EL RELÉ ACTIVO',1.2);return;}const scan=this.scanners.find((item)=>Math.abs(item.x-p.x)<240&&item.disabled<=0);if(scan){scan.disabled=6;scan.active=false;this.alarm=Math.max(0,this.alarm-35);this.rita.state='parry';this.rita.timer=.55;p.interactingTimer=.55;g.audio.sfx('parry');g.ui.toast('W · CÁMARA DESCONECTADA POR RITA',1.2);return;}g.ui.toast('W · ACERCATE A UNA CARGA, RELÉ O CÁMARA',1.1);}

    magneticPulse(){
      const g=this.game,p=g.player;let affected=false;
      for(const crate of this.crates){const dx=crate.x+crate.w/2-(p.x+p.w/2);if(Math.abs(dx)>285)continue;const same=this.polarity===crate.polarity,dir=same?Math.sign(dx||1):-Math.sign(dx||1);crate.vx+=dir*440;affected=true;g.particles.burst(crate.x+crate.w/2,crate.y+crate.h/2,same?'#ff9a35':'#45e7ff',12,190,'star');}
      const activeNode=this.nodes[this.sequenceIndex];
      if(activeNode&&Math.abs(activeNode.x-p.x)<390){this.trySequenceNode(this.sequenceIndex,this.polarity,true);affected=true;}
      const target=this.nearestEnemy(460);if(target&&this.rita.cooldown<=0){this.rita.state='attack';this.rita.timer=.42;this.rita.cooldown=1.1;this.rita.target=target;target.hurt=.18;this.game.damageEnemy(target,3);affected=true;}
      if(!affected)g.ui.toast('PULSO SIN OBJETIVO · acercate a carga o enemigo',.9);else{g.audio.sfx('parry');this.commandCooldown=.35;}
    }

    activateSpecial(){
      const g=this.game,p=g.player;for(const scan of this.scanners){scan.disabled=Math.max(scan.disabled,7);scan.active=false;}this.alarm=0;
      for(const enemy of this.enemies)if(!enemy.defeated&&Math.abs(enemy.x-p.x)<820)g.damageEnemy(enemy,7);
      const node=this.nodes[this.sequenceIndex];if(node&&Math.abs(node.x-p.x)<1100)this.trySequenceNode(this.sequenceIndex,node.required,true);
      for(const crate of this.crates)if(Math.abs(crate.x-p.x)<900)crate.vx+=(crate.x<p.x?-1:1)*720;
      if(this.boss.active){this.boss.shield=Math.max(0,this.boss.shield-3);if(this.boss.shield<=0){this.boss.vulnerable=true;this.boss.state='stunned';this.boss.timer=2.4;}}
      this.rita.state='parry';this.rita.timer=.8;this.rita.cooldown=0;g.ui.toast('PULSO SOBRECARGADO · VIGILANCIA OFF · CAMPO DESPEJADO',1.8);
    }

    updateCrates(dt){
      for(const crate of this.crates){crate.vx=approach(crate.vx,0,330*dt);crate.x+=crate.vx*dt;crate.x=clamp(crate.x,120,WORLD_WIDTH-crate.w-120);}
      this.plate.active=overlap(this.crates[0],{x:this.plate.x,y:FLOOR-130,w:this.plate.w,h:140});this.gateOneOpen=this.plate.active;
      if(!this.gateOneOpen&&this.game.player.x>2490)this.game.player.x=2490;
    }

    updateTrainHazards(dt){
      const g=this.game,p=g.player;this.trainDistance=p.x>=2600&&p.x<5600?clamp((p.x-2600)/3000,0,1):this.trainDistance;
      for(const hazard of this.signals){const cycle=(this.time+hazard.phase)%2.8;hazard.telegraph=hazard.kind==='vent'&&cycle>=1.1&&cycle<1.75;hazard.active=hazard.kind==='overhead'||(hazard.kind==='vent'&&cycle>=1.75&&cycle<2.65);if(!hazard.seen&&Math.abs(p.x-hazard.x)<420){hazard.seen=true;g.ui.subtitle('RITA',hazard.kind==='overhead'?'Pórtico bajo. Agachate cuando pases debajo.':'La turbina respira antes de encenderse. Esperá el pulso y saltá.',2.7);}if(Math.abs(p.x-hazard.x)>80||p.invulnerable>0)continue;
        if(hazard.kind==='overhead'&&p.onGround&&!p.crouching)g.damagePlayer(1,hazard.x,'PÓRTICO DE SEÑALES · AGACHATE');
        if(hazard.kind==='vent'&&hazard.active&&p.y+p.h>FLOOR-65)g.damagePlayer(1,hazard.x,'TURBINA DE TECHO · SALTÁ');
      }
    }

    updateScanners(dt){
      const g=this.game,p=g.player;let seen=false;
      for(const scan of this.scanners){scan.disabled=Math.max(0,scan.disabled-dt);scan.telegraph=scan.disabled<=0&&((this.time+scan.phase)%3.6)<.65;scan.active=scan.disabled<=0&&((this.time+scan.phase)%3.6)>=.65&&((this.time+scan.phase)%3.6)<1.7;if(!scan.active||Math.abs(p.x-scan.x)>180)continue;const cover=this.covers.find((item)=>p.x+p.w/2>=item.x&&p.x+p.w/2<=item.x+item.w);if(!(cover&&p.crouching))seen=true;}
      if(seen){this.alarm=Math.min(100,this.alarm+38*dt);if(this.alarm>=100){this.spawnReinforcements(p.x);this.alarm=34;g.ui.subtitle('ADUANA','Alerta por fotosíntesis no declarada. Enviando personal innecesario.',2.5);}}
      else this.alarm=Math.max(0,this.alarm-18*dt);
      if(this.alarm>72&&this.rita.cooldown<=0){const scan=this.scanners.filter((item)=>item.active).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];if(scan&&Math.abs(scan.x-p.x)<520){scan.disabled=3.4;scan.active=false;this.alarm=Math.max(0,this.alarm-38);this.rita.cooldown=2.8;this.rita.state='parry';this.rita.timer=.48;g.audio.sfx('parry');g.ui.subtitle('RITA','Cámara fuera. No es invisibilidad: es sabotaje con modales.',2.3);}}
    }

    spawnReinforcements(x){for(let i=0;i<2;i++){const enemy=this.makeEnemy(i?'eel':'fiscal',clamp(x+320+i*130,0,WORLD_WIDTH-120),i?280:220,{originY:i?280:220,timer:.3});this.enemies.push(enemy);}this.game.addTrauma(.45);this.game.audio.sfx('alarm');}

    updateNodeShots(){
      const g=this.game;g.bullets.forEachActive((bullet)=>{if(bullet.owner!=='player')return;
        for(let index=0;index<this.nodes.length;index++){const node=this.nodes[index];if(node.solved||!overlap({x:bullet.x-8,y:bullet.y-6,w:bullet.w,h:bullet.h},node))continue;bullet.active=false;
          this.trySequenceNode(index,bullet.polarity,false);
          return;
        }
      });
      if(!this.gateTwoOpen&&g.player.x>8190)g.player.x=8190;
    }

    trySequenceNode(index,polarity,byRita){
      const g=this.game,node=this.nodes[index];if(!node||node.solved)return false;this.sequencePulse=.5;node.flash=.5;
      if(index!==this.sequenceIndex){g.audio.sfx('empty');g.ui.toast(`RELÉ ${this.sequenceIndex+1} PRIMERO · seguí el halo`,1.2);return false;}
      if(polarity!==node.required){this.sequenceMistakes++;this.alarm=Math.min(100,this.alarm+8);g.audio.sfx('alarm');g.ui.subtitle('RITA',`Ese relé pide ${node.required>0?'NORTE':'SUR'}. Invertí con ↓+D y repetí.`,2.2);if(this.sequenceMistakes<3)return false;g.ui.subtitle('RITA','Tres intentos. Basta de pedagogía municipal: lo puenteo yo.',2.4);}
      node.solved=true;this.sequenceIndex++;this.sequenceMistakes=0;this.rita.state=byRita?'attack':'parry';this.rita.timer=.45;g.audio.sfx('checkpoint');g.particles.burst(node.x+node.w/2,node.y+40,node.required>0?'#45e7ff':'#ff9a35',26,310,'star');g.ui.toast(`RELÉ ${index+1}/3 · ${node.required>0?'NORTE':'SUR'} ENLAZADO`,1.3);
      if(this.sequenceIndex===3){this.gateTwoOpen=true;g.addScore(1800);g.ui.subtitle('RITA','Ruta abierta. N, S, N. Ahora sí tiene sentido porque lo hicimos nosotras.',2.8);}return true;
    }

    updateEnemies(dt){
      const g=this.game,p=g.player;
      for(const e of this.enemies){if(e.defeated)continue;e.hurt-=dt;e.cooldown-=dt;e.timer-=dt;if(Math.abs(e.x-p.x)>1150)continue;const dx=p.x-e.x;e.dir=Math.sign(dx)||e.dir;if(e.hurt>0)continue;
        if(e.type==='fiscal'){e.y=e.originY+Math.sin(this.time*2+e.originX*.01)*38;if(e.state==='dive'){e.x+=e.vx*dt;e.y+=e.vy*dt;if(e.timer<=0){e.state='patrol';e.timer=1.2;e.originY=clamp(e.y,210,390);}}else if(Math.abs(dx)<500&&e.timer<=0){e.state='dive';e.timer=.65;e.vx=clamp(dx*1.45,-510,510);e.vy=clamp((p.y-e.y)*1.5,-240,360);this.enemyLine(e,'Formulario de impacto en triplicado.');}}
        else if(e.type==='canner'){if(e.state==='attack'){if(!e.attackDone){e.attackDone=true;[-1,1].forEach((dir)=>g.bullets.acquire({x:e.x+e.w/2,y:e.y+28,vx:dir*360,vy:-20,w:18,h:12,life:2.2,owner:'enemy',damage:1,color:dir>0?'#45e7ff':'#ff9a35',kind:'magArc',parried:false}));}if(e.timer<=0){e.state='patrol';e.timer=1.35;e.attackDone=false;}}else if(Math.abs(dx)<560&&e.timer<=0){e.state='attack';e.timer=.48;e.attackDone=false;}else e.x+=e.dir*48*dt;}
        else if(e.type==='mold'){if(e.hp<=2&&!e.split){e.split=true;e.w=70;e.maxHp=2;g.particles.burst(e.x+e.w/2,e.y,'#aaff22',18,190,'circle');}e.x+=e.dir*(e.split?125:55)*dt;if(Math.abs(e.x-e.originX)>(e.split?210:120))e.dir*=-1;}
        else{e.y=e.originY+Math.sin(this.time*2.4+e.originX)*48;e.x+=Math.sin(this.time+e.originX)*16*dt;if(Math.abs(dx)<620&&e.timer<=0){e.state='attack';e.timer=1.6;const angle=Math.atan2(p.y-e.y,dx);g.bullets.acquire({x:e.x+e.w/2,y:e.y+e.h/2,vx:Math.cos(angle)*430,vy:Math.sin(angle)*430,w:20,h:10,life:2.6,owner:'enemy',damage:1,color:'#8c7cff',kind:'eelArc',parried:false});this.enemyLine(e,'Tarifa de conducción dinámica.');}else if(e.timer<1.25)e.state='patrol';}
        if(!e.defeated&&overlap(e,p)&&e.cooldown<=0){g.damagePlayer(1,e.x,{fiscal:'SELLO FISCAL',canner:'ABRAZO ENLATADOR',mold:'MOHO SIN MATRÍCULA',eel:'ANGUILA CONDUCTORA'}[e.type]);e.cooldown=1;}
      }
    }

    enemyLine(e,text){if(e.line||Math.random()>.55)return;e.line=true;this.game.ui.toast(text,1.25);setTimeout(()=>{e.line=false;},3000);}
    nearestEnemy(range){const p=this.game.player;let target=null,best=range;for(const enemy of this.enemies){if(enemy.defeated)continue;const d=Math.abs(enemy.x-p.x);if(d<best){best=d;target=enemy;}}return target;}

    supportAt(worldX,referenceY=FLOOR){let best=FLOOR,bestDistance=Math.abs(FLOOR-referenceY);for(const platform of this.platforms){if(worldX<platform.x+6||worldX>platform.x+platform.w-6)continue;const distance=Math.abs(platform.y-referenceY);if(distance<bestDistance&&platform.y<referenceY+150){best=platform.y;bestDistance=distance;}}return best;}

    updateRita(dt){
      const g=this.game,p=g.player,r=this.rita;r.timer-=dt;const defaultTarget=p.x-p.facing*112;let targetX=defaultTarget;
      if(p.health<=2&&p.health<p.maxHealth&&(r.healCooldown||0)<=0){r.state='heal';r.timer=.72;r.cooldown=Math.max(r.cooldown,.9);r.healCooldown=13;g.restoreHealth(1);g.ui.subtitle('RITA','No te me marchites ahora. Guardé un concentrado nutritivo.',2.2);}
      if(r.state==='attack'&&r.target&&!r.target.defeated)targetX=r.target.x-r.dir*48;
      if(this.boss.active&&this.boss.vulnerable)targetX=this.boss.x-165;
      const dx=targetX-r.x;r.dir=Math.sign(dx)||p.facing||r.dir;r.vx=approach(r.vx,clamp(dx*4,-360,360),(r.onGround?1450:720)*dt);r.x+=r.vx*dt;
      const reference=p.onGround?p.y+p.h:FLOOR,support=this.supportAt(r.x+r.w/2,reference),previousBottom=r.y+r.h;
      if(r.onGround&&support<previousBottom-28&&Math.abs(dx)>54){r.vy=-610;r.onGround=false;g.audio.sfx('jump');}
      r.vy=Math.min(900,r.vy+1850*dt);r.y+=r.vy*dt;
      if(r.vy>=0&&previousBottom<=support+16&&r.y+r.h>=support){r.y=support-r.h;r.vy=0;r.onGround=true;}else if(r.y+r.h<support-3)r.onGround=false;
      if(Math.abs(r.x-p.x)>720||r.y>H+180){r.x=defaultTarget;r.y=this.supportAt(defaultTarget+r.w/2,reference)-r.h;r.vx=0;r.vy=0;r.onGround=true;g.particles.burst(r.x+r.w/2,r.y+r.h,'#ff6fae',14,150,'star');}
      if(this.boss.active&&this.boss.vulnerable){r.state='tether';if(r.cooldown<=0&&Math.abs(r.x-this.boss.x)<300){r.cooldown=1.05;this.boss.hp=Math.max(0,this.boss.hp-4);g.addScore(120);g.audio.sfx('enemyHit');g.particles.burst(this.boss.x+70,this.boss.y+130,'#ff6fae',15,210,'star');}return;}
      if(r.state==='attack'){if(r.timer<=0){r.state='idle';r.target=null;}}
      else if(r.state==='heal'){if(r.timer<=0)r.state='idle';}
      else if(r.state==='parry'){if(r.timer<=0)r.state='idle';}
      else if(!r.onGround)r.state='air';else if(Math.abs(r.vx)>85)r.state='run';else r.state='idle';
      if(r.cooldown<=0){const target=this.nearestEnemy(310+g.weaponTier*32);if(target){r.state='attack';r.timer=.42;r.cooldown=Math.max(.42,1.05-g.weaponTier*.07);r.target=target;r.combo++;r.weaponTier=g.weaponTier;const damage=(r.combo%3===0?2.5:1.25)+g.weaponTier*.45;g.damageEnemy(target,damage);g.audio.sfx(r.combo%3===0?'parry':'enemyHit');g.particles.burst(target.x+target.w/2,target.y+target.h/2,r.combo%3===0?'#ff6fae':'#45e7ff',r.combo%3===0?18:10,210,'star');}}
    }

    updatePickups(){const g=this.game,p=g.player;for(const item of this.pickups){if(item.collected||!overlap(p,item))continue;item.collected=true;this.cultures++;g.collected=this.cultures;const healed=item.reward==='health'?g.restoreHealth(2):0,upgraded=item.reward==='upgrade'?g.upgradeWeapon('CULTIVO DE ARSENAL'):false;g.addScore(700);g.audio.sfx('collect');g.particles.burst(item.x+15,item.y+20,item.reward==='health'?'#b8ff31':item.reward==='life'?'#fff07a':'#59efff',18,240,'star');if(item.reward==='life')g.addLife(1,'SEMILLA DEL EXPRESO');else if(!upgraded)g.ui.toast(`CULTIVO ${this.cultures}/8 · ${healed?'NUTRIENTE · SALUD +2':'SÚPER +18%'}`,1.4);g.gainSpecial(18);}}

    updateProgression(){
      const g=this.game,p=g.player;let index=0;for(let i=0;i<SECTORS.length;i++)if(p.x>=SECTORS[i].x)index=i;if(index!==this.sector){this.sector=index;this.showSector(index,false);if(index===2&&!this.sequenceBriefed){this.sequenceBriefed=true;g.ui.subtitle('RITA','La puerta escucha tres relés. Sólo el que tiene halo está activo: N, después S, después N.',3.4);}if(index===3)g.ui.subtitle('RITA','Los conos amarillos avisan. Verde te ve. Agachate en las sombras; yo tumbo cámaras.',3.3);}
      if(p.x>8520&&!this.checkpointReached){this.checkpointReached=true;g.checkpoint={active:true,x:8580,y:FLOOR-p.h};g.audio.sfx('checkpoint');g.ui.toast('CHECKPOINT · CÁMARA DE GERMINACIÓN',2);}
      if(p.x>12100&&!this.boss.active&&!this.bossTriggered){this.bossTriggered=true;this.bossIntroStep=0;this.bossIntroTimer=0;g.state='level2BossIntro';g.player.vx=0;g.ui.showGameplay(false);g.ui.showBoss(false);g.audio.setTheme('phBoss');g.audio.sfx('bossRoar');g.addTrauma(.8);g.input.reset();}
    }

    updateBossIntro(dt){const g=this.game;this.bossIntroTimer+=dt;const next=g.input.takePressed('jump')||g.input.takePressed('special')||g.input.takePressed('shoot')||g.input.takePressed('start')||this.bossIntroTimer>4;if(!next)return;this.bossIntroStep++;this.bossIntroTimer=0;g.audio.sfx('menu');if(this.bossIntroStep<=1)return;g.state='level2';this.boss.active=true;this.boss.state='entrance';this.boss.timer=2.5;this.boss.x=13620;this.boss.y=FLOOR-this.boss.h;g.ui.showGameplay(true);g.ui.showBoss(true);g.ui.ids.bossName.textContent='LA INTERVENTORA pH';g.ui.subtitle('INTERVENTORA pH','Toda relación vegetal requiere certificado de acidez. Ustedes no tienen ni ticket.',3.4);g.canvas.focus();g.input.reset();}

    showSector(index,immediate){const g=this.game,sector=SECTORS[index];g.audio.setTheme(sector.theme);g.ui.segment(sector,index,immediate);g.ui.updateHud(g);}

    updateBoss(dt){
      const g=this.game,p=g.player,b=this.boss;b.timer-=dt;b.phase=b.hp>120?1:b.hp>55?2:3;
      g.bullets.forEachActive((bullet)=>{if(!bullet.active||bullet.owner!=='player'||!overlap({x:bullet.x-8,y:bullet.y-6,w:bullet.w,h:bullet.h},b))return;bullet.active=false;
        if(b.vulnerable){const damage=bullet.damage*1.65;b.hp-=damage;g.addScore(160);g.audio.sfx('bossHit');g.particles.burst(b.x+b.w/2,b.y+110,bullet.color,13,240,'star');}
        else if(bullet.polarity===-b.polarity){b.shield-=1;g.audio.sfx('parry');g.particles.burst(b.x+b.w/2,b.y+105,bullet.color,12,220,'star');if(b.shield<=0){b.state='stunned';b.timer=2.5;b.vulnerable=true;b.frame=7;g.addTrauma(.65);g.ui.toast('ESCUDO INVERTIDO · NÚCLEO ABIERTO',2);this.rita.state='attack';this.rita.timer=.55;this.rita.cooldown=0;}}
        else{g.audio.sfx('empty');g.ui.toast(`MISMA POLARIDAD: REPULSIÓN · USÁ ↓+D`,.9);}
      });
      if(b.hp<=0){b.hp=0;b.active=false;g.ui.showBoss(false);g.state='level2Ending';this.endingTimer=0;g.player.vx=0;g.audio.setTheme('victory');g.audio.sfx('victory');g.particles.burst(b.x+b.w/2,b.y+140,'#b8ff31',70,520,'star');return;}
      if(b.state==='entrance'){b.x=lerp(b.x,13280,dt*1.6);if(b.timer<=0){b.state='idle';b.timer=.5;}return;}
      if(b.state==='stunned'){if(b.timer<=0){b.vulnerable=false;b.polarity*=-1;b.maxShield=b.phase===1?6:b.phase===2?8:10;b.shield=b.maxShield;b.state='idle';b.timer=.45;g.ui.toast(`ESCUDO RESTAURADO · ${b.polarity>0?'NORTE CYAN':'SUR NARANJA'}`,1.2);}return;}
      if(b.state==='beak'){if(!b.attackDone&&b.timer<.28){b.attackDone=true;if(Math.abs(p.x-b.x)<360)g.damagePlayer(1,b.x,'SONDA DE pH');g.addTrauma(.4);}if(b.timer<=0){b.state='idle';b.timer=.5;b.attackDone=false;}}
      else if(b.state==='acid'){if(!b.attackDone){b.attackDone=true;for(let i=0;i<(b.phase+2);i++)g.bullets.acquire({x:b.x-20-i*35,y:FLOOR-20,vx:-330-i*65,vy:0,w:54,h:25,life:3.2,owner:'enemy',damage:1,color:'#b8ff31',kind:'acidWave',parried:false});}if(b.timer<=0){b.state='idle';b.timer=.55;b.attackDone=false;}}
      else if(b.state==='dive'){b.x+=b.vx*dt;b.y+=b.vy*dt;if(overlap(b,p)&&!b.attackDone){b.attackDone=true;g.damagePlayer(1,b.x,'PICADA REGLAMENTARIA');}if(b.timer<=0){b.y=FLOOR-b.h;b.x=clamp(b.x,12750,14050);b.state='idle';b.timer=.5;b.attackDone=false;}}
      else if(b.timer<=0){const pattern=b.phase===1?['beak','acid']:b.phase===2?['beak','acid','dive']:['acid','dive','beak','acid'],attack=pattern[b.attackCycle++%pattern.length];b.state=attack;b.attackDone=false;if(attack==='beak')b.timer=.72;else if(attack==='acid')b.timer=1.15;else{b.timer=.85;b.vx=clamp((p.x-b.x)*1.35,-740,740);b.vy=clamp((p.y-b.y)*.8,-260,260);}g.ui.toast(`INTERVENTORA · ${attack==='beak'?'SONDA FRONTAL':attack==='acid'?'MAREA ÁCIDA':'AUDITORÍA AÉREA'}`,1);}
      b.x=clamp(b.x,12300,14380-b.w);
    }

    updateBossHud(){const g=this.game,b=this.boss;if(!b.active)return;g.ui.showBoss(true);g.ui.ids.bossName.textContent='LA INTERVENTORA pH';g.ui.ids.bossFill.style.width=`${clamp(b.hp/b.maxHp*100,0,100)}%`;g.ui.ids.bossPhase.textContent=`FASE ${['I','II','III'][b.phase-1]} · ESCUDO ${b.vulnerable?'ABIERTO':b.polarity>0?'N':'S'} ${b.vulnerable?'':Math.max(0,b.shield)}`;}

    updateEnding(dt){const g=this.game;this.endingTimer+=dt;this.rita.state=this.endingTimer<2?'victory':'run';this.rita.x=lerp(this.rita.x,g.player.x+95,dt*3);if(this.endingTimer>1.2&&this.endingTimer<1.3)g.ui.subtitle('RITA','Tu técnica magnética es horrible. Funcionó. Eso la vuelve más irritante.',3);if(this.endingTimer>5.8){g.campaignLevel=2;g.registerLevelComplete(2);g.state='victory';g.ui.showGameplay(false);g.ui.showVictory(g);g.input.reset();}}

    updateCamera(dt){const g=this.game,p=g.player,target=clamp(p.x-W*.41+p.facing*145,0,WORLD_WIDTH-W);g.camera.x=g.reducedMotion?target:lerp(g.camera.x,target,1-Math.pow(.001,dt));g.camera.trauma=Math.max(0,g.camera.trauma-dt*1.7);if(!g.screenShakeDisabled&&g.camera.trauma>0){const amp=g.camera.trauma*g.camera.trauma*22;g.camera.shakeX=(Math.random()-.5)*amp;g.camera.shakeY=(Math.random()-.5)*amp;}else{g.camera.shakeX=0;g.camera.shakeY=0;}}

    draw(ctx){
      const g=this.game;this.drawBackground(ctx);ctx.save();ctx.translate(g.camera.shakeX,g.camera.shakeY);this.drawPlatforms(ctx);this.drawSignals(ctx);this.drawScanners(ctx);this.drawProps(ctx);this.drawEnemies(ctx);if(this.boss.active)this.drawBoss(ctx);this.drawRita(ctx);g.bullets.forEachActive((bullet)=>ZT.draw.projectile(ctx,bullet,g.camera));g.drawGeneratedPlayer(ctx);g.drawAimGuide(ctx);g.particles.draw(ctx,g.camera);ctx.restore();
      if(g.state==='level2Intro')this.drawIntro(ctx);else if(g.state==='level2BossIntro')this.drawBossIntro(ctx);else if(g.state==='level2Ending')this.drawEnding(ctx);if(g.state==='level2')this.drawMissionHud(ctx);g.drawDamageFeedback(ctx);
    }

    drawBackground(ctx){
      ctx.fillStyle='#071018';ctx.fillRect(0,0,W,H);
      const camera=this.game.camera.x;
      for(const panel of BACKGROUND_PANELS){const x=panel.x-camera;if(x>W+2||x+panel.w<-2)continue;const image=this.art[panel.key];if(!image||!image.complete||!image.naturalWidth)continue;ctx.save();ctx.beginPath();ctx.rect(x-1,0,panel.w+2,H);ctx.clip();if(panel.flip){ctx.translate(x+panel.w,0);ctx.scale(-1,1);ctx.drawImage(image,0,0,image.naturalWidth,image.naturalHeight,0,0,panel.w,H);}else ctx.drawImage(image,0,0,image.naturalWidth,image.naturalHeight,x,0,panel.w,H);ctx.restore();}
      const shade=ctx.createLinearGradient(0,0,0,H);shade.addColorStop(0,'rgba(4,7,14,.08)');shade.addColorStop(.68,'rgba(4,7,14,0)');shade.addColorStop(1,'rgba(3,4,8,.52)');ctx.fillStyle=shade;ctx.fillRect(0,0,W,H);
      for(let i=0;i<18;i++){const wx=i*947+430,x=wx-camera-this.time*18,y=95+(i*83)%470;if(x<-80||x>W+80)continue;ctx.globalAlpha=.08+.09*Math.sin(this.time*1.4+i);ctx.fillStyle=i%3?'#45e7ff':'#ff9a35';ctx.beginPath();ctx.arc(x,y,2+i%3,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;
    }

    drawPlatforms(ctx){for(const p of this.platforms){const x=p.x-this.game.camera.x;if(x>W+120||x+p.w<-120)continue;if(this.drawTexturedPlatform(ctx,p,x))continue;ctx.save();const ground=p.kind.startsWith('l2'),train=p.kind.includes('train'),green=p.kind.includes('green')||p.kind==='glass',reactor=p.kind.includes('reactor'),accent=train?'#ff9a35':green?'#b8ff31':reactor?'#ffce55':'#45e7ff',colors=train?['#71828a','#14212a']:green?['#658c78','#142921']:reactor?['#a37d38','#261c24']:['#56858c','#121c26'];const depth=ground?H-p.y+18:34,grad=ctx.createLinearGradient(0,p.y-9,0,p.y+depth);grad.addColorStop(0,colors[0]);grad.addColorStop(.16,'#252b30');grad.addColorStop(.62,colors[1]);grad.addColorStop(1,'#080b0f');ctx.fillStyle=grad;ctx.fillRect(x,p.y-9,p.w,depth);ctx.fillStyle=accent;ctx.globalAlpha=.78;ctx.fillRect(x,p.y-9,p.w,3);ctx.globalAlpha=1;ctx.strokeStyle='rgba(4,6,10,.82)';ctx.lineWidth=3;
      for(let rx=x+14;rx<x+p.w;rx+=72){ctx.beginPath();ctx.moveTo(rx,p.y+1);ctx.lineTo(rx+28,p.y+22);ctx.moveTo(rx+28,p.y+1);ctx.lineTo(rx,p.y+22);ctx.stroke();ctx.fillStyle='#090d12';ctx.beginPath();ctx.arc(rx+14,p.y+8,3,0,Math.PI*2);ctx.fill();if(!ground){ctx.strokeStyle='rgba(12,15,18,.7)';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(rx+8,p.y+23);ctx.lineTo(rx-5,p.y+58);ctx.moveTo(rx+45,p.y+23);ctx.lineTo(rx+58,p.y+58);ctx.stroke();ctx.strokeStyle='rgba(4,6,10,.82)';ctx.lineWidth=3;}}
      if(ground){ctx.fillStyle='rgba(0,0,0,.24)';ctx.fillRect(x,p.y+36,p.w,6);ctx.strokeStyle='rgba(69,231,255,.12)';ctx.lineWidth=2;for(let rx=x+18;rx<x+p.w;rx+=110){roundedRect(ctx,rx,p.y+52,82,48,5);ctx.stroke();ctx.fillStyle='rgba(255,255,255,.025)';ctx.fill();}}
      ctx.restore();}}

    drawTexturedPlatform(ctx,p,x){const image=this.art.ground;if(!image||!image.complete||!image.naturalWidth)return false;const ground=p.kind.startsWith('l2'),sourceY=Math.floor(image.naturalHeight*.54),sourceH=image.naturalHeight-sourceY,tileH=ground?190:66,tileW=tileH*(image.naturalWidth/sourceH),accent=p.kind.includes('train')?'#ff9a35':p.kind==='glass'?'#b8ff31':p.kind.includes('reactor')?'#ffce55':'#45e7ff';ctx.save();ctx.beginPath();ctx.rect(x,p.y-9,p.w,ground?H-p.y+20:74);ctx.clip();ctx.filter=p.kind==='glass'?'hue-rotate(62deg) saturate(.9) brightness(.72)':p.kind.includes('reactor')?'hue-rotate(315deg) saturate(1.08) brightness(.68)':'brightness(.7) saturate(.92)';for(let tx=x-(Math.abs(p.x)%Math.max(1,tileW));tx<x+p.w;tx+=tileW)ctx.drawImage(image,0,sourceY,image.naturalWidth,sourceH,tx,p.y-9,tileW,tileH);ctx.filter='none';ctx.fillStyle=accent;ctx.globalAlpha=.72;ctx.fillRect(x,p.y-8,p.w,3);ctx.globalAlpha=1;if(!ground){ctx.strokeStyle='rgba(4,6,10,.82)';ctx.lineWidth=6;for(let rx=x+22;rx<x+p.w;rx+=82){ctx.beginPath();ctx.moveTo(rx,p.y+28);ctx.lineTo(rx-18,p.y+69);ctx.moveTo(rx+34,p.y+28);ctx.lineTo(rx+52,p.y+69);ctx.stroke();}}ctx.restore();return true;}

    drawSprite(image,col,row,x,bottom,width,flip=1,filter=''){const bounds=image===this.art.enemies?L2_ATLAS_BOUNDS.enemies:image===this.art.boss?L2_ATLAS_BOUNDS.boss:image===this.art.props?L2_ATLAS_BOUNDS.props:null;return ZT.draw.atlasFrame(this.game.ctx,image,{cols:4,rows:2,frame:row*4+col,bounds,x,bottom,width,flip,filter});}

    drawEnemies(ctx){const widths={fiscal:180,canner:195,mold:210,eel:205},cols={fiscal:0,canner:1,mold:2,eel:3};for(const e of this.enemies){if(e.defeated)continue;const x=e.x-this.game.camera.x;if(x<-180||x>W+180)continue;const attack=e.state==='attack'||e.state==='dive',row=attack||e.hurt>0?1:0,bottom=e.y+e.h+26;this.drawSprite(this.art.enemies,cols[e.type],row,x+e.w/2,bottom,widths[e.type],e.dir||-1,e.hurt>0?'brightness(1.7) saturate(.55)':'drop-shadow(0 6px 4px rgba(1,4,7,.7))');}}

    drawRita(ctx){const r=this.rita,x=r.x-this.game.camera.x;if(x<-180||x>W+180)return;this.game.drawGeneratedRita(ctx,r);if(r.state==='attack'&&r.target&&!r.target.defeated){const tx=r.target.x-this.game.camera.x+r.target.w/2,ty=r.target.y+r.target.h/2;ctx.save();ctx.strokeStyle=r.combo%3===0?'#ff6fae':'#45e7ff';ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=14;ctx.lineWidth=r.combo%3===0?6:3;ctx.setLineDash([12,7]);ctx.beginPath();ctx.moveTo(x+r.w/2,r.y+42);ctx.lineTo(tx,ty);ctx.stroke();ctx.restore();}}

    drawBoss(ctx){const b=this.boss,x=b.x-this.game.camera.x;let frame=0;if(b.state==='entrance'||b.state==='idle')frame=0;else if(b.state==='scan')frame=1;else if(!b.vulnerable&&b.polarity>0)frame=2;else if(!b.vulnerable&&b.polarity<0)frame=3;else if(b.state==='beak')frame=4;else if(b.state==='acid')frame=5;else if(b.state==='dive')frame=6;else if(b.state==='stunned')frame=7;b.frame=frame;ZT.draw.shadow(ctx,x+b.w/2,b.y+b.h+8,155,.42);this.drawSprite(this.art.boss,frame%4,Math.floor(frame/4),x+b.w/2,b.y+b.h+8,410,-1,b.hurt>0?'brightness(1.7) saturate(.6)':'drop-shadow(0 9px 5px rgba(1,4,7,.75))');if(!b.vulnerable){ctx.save();ctx.strokeStyle=b.polarity>0?'#45e7ff':'#ff9a35';ctx.lineWidth=6;ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=20;ctx.beginPath();ctx.arc(x+b.w/2,b.y+135,54+Math.sin(this.time*9)*4,0,Math.PI*2);ctx.stroke();ctx.restore();}else{ctx.save();ctx.fillStyle='#b8ff31';ctx.font='900 12px Segoe UI';ctx.textAlign='center';ctx.fillText('NÚCLEO ABIERTO · RITA: D',x+b.w/2,b.y-18);ctx.restore();}}

    drawProps(ctx){for(const crate of this.crates){const x=crate.x-this.game.camera.x;if(x<-150||x>W+150)continue;this.drawSprite(this.art.props,crate.polarity>0?0:1,0,x+crate.w/2,crate.y+crate.h+16,180,1,'drop-shadow(0 7px 4px rgba(1,4,7,.72))');}for(let index=0;index<this.nodes.length;index++){const node=this.nodes[index],x=node.x-this.game.camera.x;if(x<-120||x>W+120)continue;const current=index===this.sequenceIndex&&!node.solved,filter=node.solved?'brightness(1.38)':current?'brightness(1.18) drop-shadow(0 0 12px #fff5d9)':'brightness(.55) saturate(.5)';this.drawSprite(this.art.props,2,0,x+node.w/2,node.y+node.h+18,155,1,filter);ctx.save();const color=node.solved?'#b8ff31':node.required>0?'#45e7ff':'#ff9a35';if(current){ctx.strokeStyle=color;ctx.lineWidth=4;ctx.setLineDash([10,7]);ctx.beginPath();ctx.arc(x+node.w/2,node.y+55,55+Math.sin(this.time*8)*5,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);}ctx.fillStyle='rgba(6,7,15,.9)';roundedRect(ctx,x+node.w/2-38,node.y-34,76,27,5);ctx.fill();ctx.fillStyle=color;ctx.font='900 13px Segoe UI';ctx.textAlign='center';ctx.fillText(node.solved?'ENLAZADO':`${index+1} · ${node.required>0?'N':'S'}`,x+node.w/2,node.y-16);if(current){ctx.fillStyle='#fff5d9';ctx.font='800 9px Segoe UI';ctx.fillText('DISPARÁ / D: RITA',x+node.w/2,node.y+96);}ctx.restore();}
      if(!this.gateOneOpen)this.drawSprite(this.art.props,3,0,2520-this.game.camera.x,FLOOR+18,210,1);if(!this.gateTwoOpen)this.drawSprite(this.art.props,3,0,8240-this.game.camera.x,FLOOR+18,230,1);this.drawSprite(this.art.props,3,1,this.plate.x-this.game.camera.x+this.plate.w/2,FLOOR+12,190,1,this.plate.active?'brightness(1.45)':'');
      for(const item of this.pickups){if(item.collected)continue;const x=item.x-this.game.camera.x;if(x<-80||x>W+80)continue;const color=item.reward==='health'?'#b8ff31':item.reward==='life'?'#fff07a':'#59efff';this.drawSprite(this.art.props,2,1,x+15,item.y+58,105,1,`drop-shadow(0 0 10px ${color})`);ctx.save();ctx.fillStyle='rgba(5,8,15,.9)';roundedRect(ctx,x-35,item.y-28,100,22,5);ctx.fill();ctx.fillStyle=color;ctx.font='900 9px Segoe UI';ctx.textAlign='center';ctx.fillText(item.reward==='health'?'SALUD +2':item.reward==='life'?'VIDA +1':'ARMA ↑',x+15,item.y-13);ctx.restore();}}

    drawSignals(ctx){for(const hazard of this.signals){const x=hazard.x-this.game.camera.x;if(x<-190||x>W+190)continue;ctx.save();if(hazard.kind==='overhead'){this.drawSprite(this.art.props,0,1,x,FLOOR+8,230,1);ctx.fillStyle='rgba(6,7,15,.9)';roundedRect(ctx,x-68,FLOOR-226,136,28,5);ctx.fill();ctx.fillStyle='#ffce55';ctx.font='900 11px Segoe UI';ctx.textAlign='center';ctx.fillText('↓ AGACHATE',x,FLOOR-207);ctx.fillStyle='rgba(255,206,85,.12)';ctx.fillRect(x-58,FLOOR-188,116,120);}else{const pulse=hazard.telegraph?(.75+.25*Math.sin(this.time*16)):1;this.drawSprite(this.art.props,1,1,x,FLOOR+12,160,1,hazard.active?'brightness(1.5) drop-shadow(0 0 12px #b8ff31)':hazard.telegraph?'brightness(1.25)':'brightness(.72)');ctx.fillStyle=hazard.active?'rgba(184,255,49,.22)':hazard.telegraph?`rgba(255,206,85,${.08*pulse})`:'rgba(184,255,49,.03)';ctx.beginPath();ctx.moveTo(x-60,FLOOR);ctx.lineTo(x-28,FLOOR-176);ctx.lineTo(x+28,FLOOR-176);ctx.lineTo(x+60,FLOOR);ctx.fill();ctx.fillStyle='rgba(6,7,15,.9)';roundedRect(ctx,x-62,FLOOR-222,124,28,5);ctx.fill();ctx.fillStyle=hazard.active?'#ff5a76':'#ffce55';ctx.font='900 11px Segoe UI';ctx.textAlign='center';ctx.fillText(hazard.active?'↑ SALTÁ':'CARGANDO…',x,FLOOR-203);}ctx.restore();}}

    drawScanners(ctx){for(const scan of this.scanners){const x=scan.x-this.game.camera.x;if(x<-220||x>W+220)continue;ctx.save();if(scan.disabled>0){ctx.strokeStyle='#ff6fae';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x-28,118);ctx.lineTo(x+28,170);ctx.moveTo(x+28,118);ctx.lineTo(x-28,170);ctx.stroke();ctx.fillStyle='#ff6fae';ctx.font='900 9px Segoe UI';ctx.textAlign='center';ctx.fillText('RITA: OFF',x,190);}else if(scan.active||scan.telegraph){const alpha=scan.active ? .23 : (.08+.04*Math.sin(this.time*15)),gradient=ctx.createLinearGradient(x-180,0,x+180,0);gradient.addColorStop(0,'rgba(184,255,49,0)');gradient.addColorStop(.5,`rgba(184,255,49,${alpha})`);gradient.addColorStop(1,'rgba(184,255,49,0)');ctx.fillStyle=gradient;ctx.beginPath();ctx.moveTo(x,120);ctx.lineTo(x-180,FLOOR);ctx.lineTo(x+180,FLOOR);ctx.closePath();ctx.fill();ctx.strokeStyle=scan.active?'#b8ff31':'#ffce55';ctx.lineWidth=scan.active?2:1;ctx.stroke();}ctx.restore();}for(const cover of this.covers){const x=cover.x-this.game.camera.x;if(x<-220||x>W+220)continue;ctx.save();ctx.fillStyle='rgba(8,16,18,.94)';ctx.strokeStyle='#45e7ff';ctx.lineWidth=2;roundedRect(ctx,x,FLOOR-70,cover.w,70,8);ctx.fill();ctx.stroke();ctx.fillStyle='#fff5d9';ctx.font='900 10px Segoe UI';ctx.textAlign='center';ctx.fillText('SOMBRA · MANTENÉ ↓',x+cover.w/2,FLOOR-40);ctx.restore();}}

    drawMissionHud(ctx){const g=this.game;ctx.save();ctx.fillStyle='rgba(5,10,18,.9)';ctx.strokeStyle=this.weapon.color;ctx.lineWidth=1.5;roundedRect(ctx,20,142,258,82,7);ctx.fill();ctx.stroke();ctx.textAlign='left';ctx.fillStyle=this.weapon.color;ctx.font='900 10px Segoe UI';ctx.fillText(`IMÁN ${this.polarity>0?'NORTE · N':'SUR · S'}`,36,164);ctx.fillStyle='#fff5d9';ctx.font='750 9px Segoe UI';ctx.fillText('↓+D INVERTIR  ·  D PULSO / RITA',36,183);ctx.fillStyle='rgba(255,255,255,.64)';ctx.fillText(`CULTIVOS ${this.cultures}/8  ·  RITA ${this.rita.cooldown<=0?'LISTA':'ACTUANDO'}`,36,201);ctx.fillStyle='rgba(255,255,255,.14)';ctx.fillRect(36,211,224,5);ctx.fillStyle=this.alarm>65?'#ff5a76':'#b8ff31';ctx.fillRect(36,211,224*this.alarm/100,5);ctx.fillStyle='rgba(255,255,255,.72)';ctx.font='800 8px Segoe UI';ctx.textAlign='right';ctx.fillText(`VIGILANCIA ${Math.round(this.alarm)}%`,260,208);
      if(this.sector===2&&!this.gateTwoOpen){ctx.fillStyle='rgba(6,5,15,.94)';ctx.strokeStyle='#b8ff31';roundedRect(ctx,W-420,142,400,74,7);ctx.fill();ctx.stroke();ctx.textAlign='left';ctx.fillStyle='#fff5d9';ctx.font='900 11px Segoe UI';ctx.fillText('PROTOCOLO DE ADUANA · ACTIVÁ EL RELÉ CON HALO',W-400,164);const labels=['N','S','N'];for(let i=0;i<3;i++){const x=W-385+i*118,active=i===this.sequenceIndex,done=i<this.sequenceIndex;ctx.fillStyle=done?'#b8ff31':active?(labels[i]==='N'?'#45e7ff':'#ff9a35'):'rgba(255,255,255,.14)';roundedRect(ctx,x,176,86,26,5);ctx.fill();ctx.fillStyle=done||active?'#071018':'rgba(255,255,255,.48)';ctx.font='900 10px Segoe UI';ctx.textAlign='center';ctx.fillText(done?'✓ ENLAZADO':`${i+1} · ${labels[i]}`,x+43,194);}ctx.textAlign='left';ctx.fillStyle='rgba(255,255,255,.62)';ctx.font='750 8px Segoe UI';ctx.fillText('CAMBIÁ CON ↓+D · DISPARÁ O PULSÁ D PARA QUE RITA LO PUENTEE',W-400,211);}
      ctx.restore();}

    drawIntro(ctx){const panels=[{tag:'07:12 · ANDÉN SIN DESTINO',title:'NIVEL 02 · EL EXPRESO FERMENTADO',body:'La fuga terminó. El problema es que la ciudad continuó. Rita encontró un tren que oficialmente no existe.',color:'#45e7ff'},{tag:'EQUIPO CONFISCADO · PROPIEDAD REINTERPRETADA',title:'ELECTROIMÁN DE SALMUERA',body:'↓+D invierte Norte y Sur. D emite un pulso: repele iguales, atrae opuestos y le recuerda a Rita que no trabaja sola.',color:'#ff9a35'},{tag:'ADUANA DE SABORES · EXPEDIENTE ABIERTO',title:'NO TODO SE RESUELVE DISPARANDO',body:'Mové carga, leé señales, ocultate de escáneres, conectá relés y coordiná ataques. Después sí: dispará con criterio.',color:'#b8ff31'}];this.game.drawCinematicCard(ctx,panels[this.introStep]);}
    drawBossIntro(ctx){const panels=[{tag:'EXPEDIENTE pH-00 · JEFA DE ADUANA',title:'LA INTERVENTORA pH',body:'Una ibis cibernética con autoridad para medir, confiscar y acidificar. No es Don Bigotes con plumas: controla escudos magnéticos y el reactor del tren.',color:'#fff1d0'},{tag:'PROTOCOLO DE COMBATE · N CONTRA S',title:'INVERTÍ EL ESCUDO',body:'Dispará con polaridad opuesta para quebrar la defensa. Cuando el núcleo se abra, Rita entrará al ataque. ↓+D cambia Norte y Sur.',color:'#45e7ff'}];this.game.drawCinematicCard(ctx,panels[this.bossIntroStep]);}
    drawEnding(ctx){const alpha=clamp(this.endingTimer/1.5,0,.72);ctx.save();ctx.fillStyle=`rgba(4,10,12,${alpha})`;ctx.fillRect(0,0,W,H);ctx.textAlign='center';ctx.fillStyle='#b8ff31';ctx.font='900 56px Impact';ctx.fillText('ACIDEZ APROBADA POR LA FUERZA',W/2,220);ctx.fillStyle='#fff5d9';ctx.font='600 18px Segoe UI';ctx.fillText('La ciudad conserva registros. Rita conserva rencor. Zana conserva munición.',W/2,258);ctx.restore();}

    getState(){const g=this.game;return{level:2,state:g.state,sector:this.sector,name:SECTORS[this.sector].name,objective:SECTORS[this.sector].objective,player:{x:Math.round(g.player.x),y:Math.round(g.player.y),health:g.player.health,energy:Math.round(g.player.energy),special:Math.round(g.player.specialCharge||0),lives:g.lives,infiniteLives:g.infiniteLives},weapon:{tier:g.weaponTier+1,label:g.weapon.label},polarity:this.polarity>0?'N':'S',gateOneOpen:this.gateOneOpen,crateOnPlate:this.plate.active,circuit:{index:this.sequenceIndex,solved:this.nodes.map((node)=>node.solved),gateOpen:this.gateTwoOpen},alarm:Math.round(this.alarm),cultures:`${this.cultures}/8`,enemiesAlive:this.enemies.filter((e)=>!e.defeated).reduce((acc,e)=>{acc[e.type]=(acc[e.type]||0)+1;return acc;},{}),rita:{state:this.rita.state,frame:this.rita.frame,cooldown:Number(this.rita.cooldown.toFixed(2)),healCooldown:Number((this.rita.healCooldown||0).toFixed(2)),weaponTier:this.rita.weaponTier+1},boss:{active:this.boss.active,state:this.boss.state,hp:Math.round(this.boss.hp),phase:this.boss.phase,polarity:this.boss.polarity>0?'N':'S',shield:this.boss.shield,vulnerable:this.boss.vulnerable,frame:this.boss.frame},backgroundMode:'world-strip',backgroundPanel:BACKGROUND_PANELS.find((panel)=>g.player.x>=panel.x&&g.player.x<panel.x+panel.w)?.key||'engine',worldWidth:WORLD_WIDTH};}

    debugSkip(index=0){const g=this.game;if(g.state!=='level2')this.begin();this.start();const sector=clamp(Number(index)||0,0,4);this.sector=sector;g.player.x=SECTORS[sector].x+260;g.player.y=FLOOR-g.player.h;g.player.onGround=true;g.player.health=g.player.maxHealth;g.player.invulnerable=99;g.player.defeated=false;g.bullets.clear();g.camera.x=clamp(g.player.x-420,0,WORLD_WIDTH-W);if(sector>0){this.crates[0].x=this.plate.x+30;this.updateCrates(0);}if(sector>2){this.nodes.forEach((node)=>node.solved=true);this.sequenceIndex=3;this.gateTwoOpen=true;}this.showSector(sector,true);['toast','subtitle','segmentCard'].forEach((key)=>g.ui.ids[key]?.classList.remove('show'));g.lastDamage.timer=0;this.draw(g.ctx);return this.getState();}
    debugPuzzle(){this.debugSkip(2);this.sequenceIndex=2;this.nodes[0].solved=true;this.nodes[1].solved=true;this.nodes[2].solved=false;this.polarity=1;this.weapon.polarity=1;this.weapon.kind='north';this.weapon.color='#45e7ff';this.game.player.x=7600;this.game.camera.x=7100;this.draw(this.game.ctx);return this.getState();}
    debugBoss(state='idle'){this.debugSkip(4);const b=this.boss;b.active=true;b.state=state;b.hp=state==='stunned'?70:150;b.phase=b.hp>120?1:b.hp>55?2:3;b.timer=99;b.vulnerable=state==='stunned';b.shield=state==='stunned'?0:6;b.x=13300;b.y=FLOOR-b.h;this.game.player.x=12730;this.game.camera.x=12220;this.game.ui.showBoss(true);this.updateBossHud();this.draw(this.game.ctx);return this.getState();}
  }

  ZT.LevelTwo=LevelTwo;
  ZT.levelTwoConstants={WORLD_WIDTH,SECTORS};
})();
