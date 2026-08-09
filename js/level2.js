(function () {
  'use strict';
  const ZT = window.ZT = window.ZT || {};
  const { clamp, lerp, approach, overlap, roundedRect } = ZT.math;
  const W=1280,H=720,FLOOR=616,WORLD_WIDTH=15015;

  const SECTORS=[
    {x:0,name:'ESTACIÓN CERO',kicker:'NIVEL 02 · 01 / TODO EQUIPAJE ES SOSPECHOSO',objective:'Usá la polaridad para colocar la carga sobre la placa.',theme:'train'},
    {x:2600,name:'EL EXPRESO FERMENTADO',kicker:'NIVEL 02 · 02 / SERVICIO SIN FRENOS',objective:'Leé las señales: agachate bajo pórticos y saltá las turbinas.',theme:'train'},
    {x:5600,name:'ADUANA DE SABORES',kicker:'NIVEL 02 · 03 / DECLARE SUS CONDIMENTOS',objective:'Activá N · S · N en ese orden con disparos de polaridad.',theme:'reactor'},
    {x:8500,name:'VIVERO DE VIGILANCIA',kicker:'NIVEL 02 · 04 / LA CLOROFILA ES CONTRABANDO',objective:'Cruzá los escáneres desde las sombras o enfrentá refuerzos.',theme:'reactor'},
    {x:11600,name:'LA INTERVENTORA pH',kicker:'NIVEL 02 · 05 / ACIDEZ NO DECLARADA',objective:'Invertí su escudo y atacá el núcleo junto a Rita.',theme:'phBoss'}
  ];

  class LevelTwo {
    constructor(game){this.game=game;this.art={};this.artRequested=false;this.reset();}

    loadArt(){
      if(this.artRequested)return;this.artRequested=true;
      const sources={station:'assets/images/level2-station.png',train:'assets/images/level2-train.png',reactor:'assets/images/level2-reactor.png',enemies:'assets/sprites/level2-enemies-clean.png',rita:'assets/sprites/rita-actions-v2-clean.png',boss:'assets/sprites/level2-boss-actions-clean.png',props:'assets/sprites/level2-props-clean.png'};
      Object.entries(sources).forEach(([key,src])=>{const image=new Image();image.decoding='async';image.src=src;this.art[key]=image;});
    }

    reset(){
      this.sector=0;this.time=0;this.introStep=0;this.introTimer=0;this.bossIntroStep=0;this.bossIntroTimer=0;this.bossTriggered=false;this.endingTimer=0;this.polarity=1;this.alarm=0;this.cultures=0;this.commandCooldown=0;this.sequenceIndex=0;this.gateOneOpen=false;this.gateTwoOpen=false;this.trainDistance=0;this.checkpointReached=false;
      this.weapon={id:'brineMagnet',label:'ELECTROIMÁN DE SALMUERA · N',color:'#45e7ff',cooldown:.22,cost:7,speed:900,damage:1.4,life:1.55,kind:'north',spread:[0],pierce:0,polarity:1};
      this.platforms=this.buildPlatforms();this.enemies=this.buildEnemies();this.crates=[{x:1850,y:FLOOR-112,w:112,h:112,vx:0,polarity:1,onPlate:false},{x:6040,y:FLOOR-96,w:96,h:96,vx:0,polarity:-1,onPlate:false},{x:9340,y:FLOOR-96,w:96,h:96,vx:0,polarity:1,onPlate:false}];
      this.plate={x:2290,y:FLOOR-22,w:190,h:22,active:false};
      this.nodes=[{x:6250,y:FLOOR-138,w:78,h:138,required:1,solved:false},{x:7040,y:FLOOR-138,w:78,h:138,required:-1,solved:false},{x:7830,y:FLOOR-138,w:78,h:138,required:1,solved:false}];
      this.signals=[{x:3260,kind:'overhead',phase:0},{x:3860,kind:'vent',phase:.4},{x:4520,kind:'overhead',phase:.2},{x:5190,kind:'vent',phase:.9}];
      this.scanners=[{x:8860,phase:0},{x:9650,phase:1.1},{x:10550,phase:2.2}];
      this.covers=[8770,9560,10460].map((x)=>({x,w:180}));
      this.pickups=[{x:1050,y:440},{x:3150,y:340},{x:4930,y:430},{x:6460,y:390},{x:7420,y:325},{x:8970,y:440},{x:10180,y:360},{x:11280,y:430}].map((p,index)=>Object.assign(p,{w:30,h:46,index,collected:false}));
      this.rita={x:210,y:FLOOR-108,w:58,h:108,dir:1,state:'idle',timer:0,cooldown:0,target:null,frame:0,active:true};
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
      const g=this.game;this.loadArt();this.reset();g.campaignLevel=2;g.collectibleTotal=8;g.player=g.makePlayer();g.player.x=190;g.player.y=FLOOR-g.player.h;g.player.onGround=true;g.platforms=this.platforms;g.enemies=this.enemies;g.crates=[];g.collectibles=[];g.hazards=[];g.weapon=this.weapon;g.weaponIndex=0;g.gameTime=0;g.kills=0;g.collected=0;g.combo=1;g.comboTimer=0;g.checkpoint={active:false,x:190,y:FLOOR-g.player.h};g.boss.active=false;g.rita=this.rita;g.bullets.clear();g.particles.clear();g.camera.x=0;g.lastDamage={timer:0,label:'',x:0};g.state='level2Intro';this.introStep=0;this.introTimer=0;g.ui.showGameplay(false);g.ui.showBoss(false);g.audio.setTheme('train');g.input.reset();
    }

    respawn(fromGameOver=false){
      const g=this.game,retries=fromGameOver?(g.difficulty==='easy'?5:3):g.player.retries,spawn=g.checkpoint.active?g.checkpoint:{x:190,y:FLOOR-92};g.player=g.makePlayer();g.player.retries=retries;g.player.x=spawn.x;g.player.y=spawn.y;g.player.onGround=true;g.player.invulnerable=1.8;g.rita=this.rita;this.rita.x=g.player.x-105;this.rita.y=FLOOR-this.rita.h;this.rita.state='idle';g.bullets.clear();g.camera.x=clamp(g.player.x-300,0,WORLD_WIDTH-W);g.state='level2';g.ui.showGameplay(true);g.ui.showGameOver(false);g.ui.showPause(false);g.ui.updateHud(g);this.showSector(g.player.x>=11600?4:g.player.x>=8500?3:g.player.x>=5600?2:g.player.x>=2600?1:0,true);g.ui.toast(g.checkpoint.active?'REINGRESO · CÁMARA DE GERMINACIÓN':'REINGRESO · ESTACIÓN CERO',1.8);g.canvas.focus();g.input.reset();
    }

    start(){const g=this.game;g.state='level2';g.ui.showGameplay(true);this.showSector(0,true);g.ui.subtitle('RITA','El tren no espera. Yo tampoco. Probá no caer en ese orden.',3.1);g.canvas.focus();}

    updateIntro(dt){
      const g=this.game;this.introTimer+=dt;const next=g.input.takePressed('jump')||g.input.takePressed('shoot')||g.input.takePressed('start')||this.introTimer>4;
      if(next){this.introStep++;this.introTimer=0;g.audio.sfx('menu');if(this.introStep>2)this.start();}
    }

    step(dt){
      const g=this.game;if(g.state==='level2Intro'){this.updateIntro(dt);return;}if(g.state==='level2BossIntro'){this.updateBossIntro(dt);return;}if(g.state==='level2Ending'){this.updateEnding(dt);return;}if(g.state!=='level2')return;
      if(g.input.takePressed('pause')||g.input.takePressed('start')){g.pause();return;}
      this.time+=dt;g.gameTime+=dt;this.commandCooldown=Math.max(0,this.commandCooldown-dt);this.rita.cooldown=Math.max(0,this.rita.cooldown-dt);this.boss.hurt=Math.max(0,this.boss.hurt-dt);
      const guardPressed=g.input.wasPressed('guard'),togglePressed=guardPressed&&g.input.isDown('down'),pulsePressed=guardPressed&&!g.input.isDown('down');
      if(togglePressed)this.togglePolarity();
      g.updateMovingPlatforms();g.updatePlayer(dt);g.player.x=clamp(g.player.x,0,WORLD_WIDTH-g.player.w);
      if(this.boss.active)g.player.x=clamp(g.player.x,11630,14840-g.player.w);
      if(pulsePressed)this.magneticPulse();
      this.updateCrates(dt);this.updateTrainHazards(dt);this.updateScanners(dt);g.updateBullets(dt);this.updateNodeShots();this.updateEnemies(dt);this.updateRita(dt);this.updatePickups();this.updateProgression();if(this.boss.active)this.updateBoss(dt);
      this.updateCamera(dt);g.particles.update(dt);g.comboTimer-=dt;g.lastDamage.timer=Math.max(0,g.lastDamage.timer-dt);if(g.comboTimer<=0)g.combo=approach(g.combo,1,dt*2.5);g.ui.updateHud(g);this.updateBossHud();
    }

    togglePolarity(){
      const g=this.game;this.polarity*=-1;this.weapon.polarity=this.polarity;this.weapon.kind=this.polarity>0?'north':'south';this.weapon.color=this.polarity>0?'#45e7ff':'#ff9a35';this.weapon.label=`ELECTROIMÁN DE SALMUERA · ${this.polarity>0?'N':'S'}`;g.weapon=this.weapon;g.audio.sfx('magnet');g.particles.burst(g.player.x+g.player.w/2,g.player.y+g.player.h/2,this.weapon.color,18,230,'star');g.ui.toast(`POLARIDAD ${this.polarity>0?'NORTE · CYAN':'SUR · NARANJA'} · ↓+D PARA INVERTIR`,1.5);
    }

    magneticPulse(){
      const g=this.game,p=g.player;let affected=false;
      for(const crate of this.crates){const dx=crate.x+crate.w/2-(p.x+p.w/2);if(Math.abs(dx)>285)continue;const same=this.polarity===crate.polarity,dir=same?Math.sign(dx||1):-Math.sign(dx||1);crate.vx+=dir*440;affected=true;g.particles.burst(crate.x+crate.w/2,crate.y+crate.h/2,same?'#ff9a35':'#45e7ff',12,190,'star');}
      const target=this.nearestEnemy(460);if(target&&this.rita.cooldown<=0){this.rita.state='attack';this.rita.timer=.42;this.rita.cooldown=1.1;this.rita.target=target;target.hurt=.18;this.game.damageEnemy(target,3);affected=true;}
      if(!affected)g.ui.toast('PULSO SIN OBJETIVO · acercate a carga o enemigo',.9);else{g.audio.sfx('parry');this.commandCooldown=.35;}
    }

    updateCrates(dt){
      for(const crate of this.crates){crate.vx=approach(crate.vx,0,330*dt);crate.x+=crate.vx*dt;crate.x=clamp(crate.x,120,WORLD_WIDTH-crate.w-120);}
      this.plate.active=overlap(this.crates[0],{x:this.plate.x,y:FLOOR-130,w:this.plate.w,h:140});this.gateOneOpen=this.plate.active;
      if(!this.gateOneOpen&&this.game.player.x>2490)this.game.player.x=2490;
    }

    updateTrainHazards(dt){
      const g=this.game,p=g.player;this.trainDistance=p.x>=2600&&p.x<5600?clamp((p.x-2600)/3000,0,1):this.trainDistance;
      for(const hazard of this.signals){hazard.active=hazard.kind==='overhead'||((this.time+hazard.phase)%2.8)<1.1;if(Math.abs(p.x-hazard.x)>80||p.invulnerable>0)continue;
        if(hazard.kind==='overhead'&&p.onGround&&!p.crouching)g.damagePlayer(1,hazard.x,'PÓRTICO DE SEÑALES · AGACHATE');
        if(hazard.kind==='vent'&&hazard.active&&p.y+p.h>FLOOR-65)g.damagePlayer(1,hazard.x,'TURBINA DE TECHO · SALTÁ');
      }
    }

    updateScanners(dt){
      const g=this.game,p=g.player;let seen=false;
      for(const scan of this.scanners){scan.active=((this.time+scan.phase)%3.6)<1.7;if(!scan.active||Math.abs(p.x-scan.x)>180)continue;const cover=this.covers.find((item)=>p.x+p.w/2>=item.x&&p.x+p.w/2<=item.x+item.w);if(!(cover&&p.crouching))seen=true;}
      if(seen){this.alarm=Math.min(100,this.alarm+38*dt);if(this.alarm>=100){this.spawnReinforcements(p.x);this.alarm=34;g.ui.subtitle('ADUANA','Alerta por fotosíntesis no declarada. Enviando personal innecesario.',2.5);}}
      else this.alarm=Math.max(0,this.alarm-18*dt);
    }

    spawnReinforcements(x){for(let i=0;i<2;i++){const enemy=this.makeEnemy(i?'eel':'fiscal',clamp(x+320+i*130,0,WORLD_WIDTH-120),i?280:220,{originY:i?280:220,timer:.3});this.enemies.push(enemy);}this.game.addTrauma(.45);this.game.audio.sfx('alarm');}

    updateNodeShots(){
      const g=this.game;g.bullets.forEachActive((bullet)=>{if(bullet.owner!=='player')return;
        for(let index=0;index<this.nodes.length;index++){const node=this.nodes[index];if(node.solved||!overlap({x:bullet.x-8,y:bullet.y-6,w:bullet.w,h:bullet.h},node))continue;bullet.active=false;
          if(index===this.sequenceIndex&&bullet.polarity===node.required){node.solved=true;this.sequenceIndex++;g.audio.sfx('checkpoint');g.particles.burst(node.x+node.w/2,node.y+40,bullet.color,24,300,'star');g.ui.toast(`RELÉ ${index+1}/3 · ${node.required>0?'NORTE':'SUR'} CORRECTO`,1.4);if(this.sequenceIndex===3){this.gateTwoOpen=true;g.addScore(1800);g.ui.subtitle('RITA','Tres luces. Una puerta. Casi parece que sabían lo que hacían.',2.6);}}
          else{this.nodes.forEach((item)=>item.solved=false);this.sequenceIndex=0;this.alarm=Math.min(100,this.alarm+30);g.audio.sfx('alarm');g.ui.toast('SECUENCIA RECHAZADA · ORDEN N · S · N',1.5);}
          return;
        }
      });
      if(!this.gateTwoOpen&&g.player.x>8190)g.player.x=8190;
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

    updateRita(dt){
      const g=this.game,p=g.player,r=this.rita;r.timer-=dt;const targetX=p.x-p.facing*105,targetY=p.y+p.h-r.h;r.dir=p.facing;r.x=lerp(r.x,targetX,1-Math.pow(.002,dt));r.y=lerp(r.y,targetY,1-Math.pow(.001,dt));
      if(r.state==='attack'){if(r.target&&!r.target.defeated)r.x=lerp(r.x,r.target.x-r.dir*45,dt*9);if(r.timer<=0){r.state='idle';r.target=null;}}
      else if(!p.onGround)r.state='air';else if(Math.abs(p.vx)>100)r.state='run';else r.state='idle';
      if(r.cooldown<=0){const target=this.nearestEnemy(250);if(target){r.state='attack';r.timer=.34;r.cooldown=1.35;r.target=target;g.damageEnemy(target,1);g.particles.burst(target.x+target.w/2,target.y+target.h/2,'#45e7ff',10,180,'star');}}
    }

    updatePickups(){const g=this.game,p=g.player;for(const item of this.pickups){if(item.collected||!overlap(p,item))continue;item.collected=true;this.cultures++;g.collected=this.cultures;g.addScore(700);g.audio.sfx('collect');g.particles.burst(item.x+15,item.y+20,'#b8ff31',18,240,'star');g.ui.toast(`CULTIVO CLANDESTINO ${this.cultures}/8`,1.2);}}

    updateProgression(){
      const g=this.game,p=g.player;let index=0;for(let i=0;i<SECTORS.length;i++)if(p.x>=SECTORS[i].x)index=i;if(index!==this.sector){this.sector=index;this.showSector(index,false);}
      if(p.x>8520&&!this.checkpointReached){this.checkpointReached=true;g.checkpoint={active:true,x:8580,y:FLOOR-p.h};g.audio.sfx('checkpoint');g.ui.toast('CHECKPOINT · CÁMARA DE GERMINACIÓN',2);}
      if(p.x>12100&&!this.boss.active&&!this.bossTriggered){this.bossTriggered=true;this.bossIntroStep=0;this.bossIntroTimer=0;g.state='level2BossIntro';g.player.vx=0;g.ui.showGameplay(false);g.ui.showBoss(false);g.audio.setTheme('phBoss');g.audio.sfx('bossRoar');g.addTrauma(.8);g.input.reset();}
    }

    updateBossIntro(dt){const g=this.game;this.bossIntroTimer+=dt;const next=g.input.takePressed('jump')||g.input.takePressed('shoot')||g.input.takePressed('start')||this.bossIntroTimer>4;if(!next)return;this.bossIntroStep++;this.bossIntroTimer=0;g.audio.sfx('menu');if(this.bossIntroStep<=1)return;g.state='level2';this.boss.active=true;this.boss.state='entrance';this.boss.timer=2.5;this.boss.x=13620;this.boss.y=FLOOR-this.boss.h;g.ui.showGameplay(true);g.ui.showBoss(true);g.ui.ids.bossName.textContent='LA INTERVENTORA pH';g.ui.subtitle('INTERVENTORA pH','Toda relación vegetal requiere certificado de acidez. Ustedes no tienen ni ticket.',3.4);g.canvas.focus();g.input.reset();}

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

    updateEnding(dt){const g=this.game;this.endingTimer+=dt;this.rita.state=this.endingTimer<2?'victory':'run';this.rita.x=lerp(this.rita.x,g.player.x+95,dt*3);if(this.endingTimer>1.2&&this.endingTimer<1.3)g.ui.subtitle('RITA','Tu técnica magnética es horrible. Funcionó. Eso la vuelve más irritante.',3);if(this.endingTimer>5.8){g.campaignLevel=2;g.state='victory';g.ui.showGameplay(false);g.ui.showVictory(g);g.input.reset();}}

    updateCamera(dt){const g=this.game,p=g.player,target=clamp(p.x-W*.41+p.facing*145,0,WORLD_WIDTH-W);g.camera.x=g.reducedMotion?target:lerp(g.camera.x,target,1-Math.pow(.001,dt));g.camera.trauma=Math.max(0,g.camera.trauma-dt*1.7);if(!g.screenShakeDisabled&&g.camera.trauma>0){const amp=g.camera.trauma*g.camera.trauma*22;g.camera.shakeX=(Math.random()-.5)*amp;g.camera.shakeY=(Math.random()-.5)*amp;}else{g.camera.shakeX=0;g.camera.shakeY=0;}}

    draw(ctx){
      const g=this.game;this.drawBackground(ctx);ctx.save();ctx.translate(g.camera.shakeX,g.camera.shakeY);this.drawPlatforms(ctx);this.drawSignals(ctx);this.drawScanners(ctx);this.drawProps(ctx);this.drawEnemies(ctx);if(this.boss.active)this.drawBoss(ctx);this.drawRita(ctx);g.bullets.forEachActive((bullet)=>ZT.draw.projectile(ctx,bullet,g.camera));g.drawGeneratedPlayer(ctx);g.drawAimGuide(ctx);g.particles.draw(ctx,g.camera);ctx.restore();
      if(g.state==='level2Intro')this.drawIntro(ctx);else if(g.state==='level2BossIntro')this.drawBossIntro(ctx);else if(g.state==='level2Ending')this.drawEnding(ctx);if(g.state==='level2')this.drawMissionHud(ctx);g.drawDamageFeedback(ctx);
    }

    drawBackground(ctx){
      const key=this.sector<=0?'station':this.sector===1?'train':'reactor',image=this.art[key];ctx.fillStyle='#071018';ctx.fillRect(0,0,W,H);if(image&&image.complete&&image.naturalWidth){const scale=Math.max(W/image.naturalWidth,H/image.naturalHeight),dw=image.naturalWidth*scale,dh=image.naturalHeight*scale,progress=(this.game.player.x-SECTORS[this.sector].x)/Math.max(1,(SECTORS[this.sector+1]?.x||WORLD_WIDTH)-SECTORS[this.sector].x),shift=clamp(progress,0,1)*Math.max(0,dw-W)*.7;ctx.drawImage(image,-shift,(H-dh)/2,dw,dh);}const shade=ctx.createLinearGradient(0,0,0,H);shade.addColorStop(0,'rgba(4,7,14,.08)');shade.addColorStop(.72,'rgba(4,7,14,0)');shade.addColorStop(1,'rgba(3,4,8,.48)');ctx.fillStyle=shade;ctx.fillRect(0,0,W,H);if(this.sector===1){ctx.strokeStyle='rgba(255,255,255,.22)';ctx.lineWidth=2;for(let i=0;i<24;i++){const y=100+i*21,x=((i*197-this.time*1150)%1700)-200;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-120,y);ctx.stroke();}}}

    drawPlatforms(ctx){for(const p of this.platforms){const x=p.x-this.game.camera.x;if(x>W+100||x+p.w<-100)continue;ctx.save();const colors=p.kind==='l2train'||p.kind==='trainroof'?['#5a6e78','#14212a']:p.kind==='l2greenhouse'||p.kind==='glass'?['#54866f','#142921']:p.kind==='l2reactor'||p.kind==='reactor'?['#8f7131','#261c24']:['#4f7980','#121c26'];const grad=ctx.createLinearGradient(0,p.y-8,0,p.y+42);grad.addColorStop(0,colors[0]);grad.addColorStop(.22,'#20262b');grad.addColorStop(1,colors[1]);ctx.fillStyle=grad;ctx.fillRect(x,p.y-8,p.w,p.kind.startsWith('l2')?H-p.y+12:28);ctx.fillStyle=p.kind.includes('train')?'#ff9a35':p.kind.includes('green')||p.kind==='glass'?'#b8ff31':'#45e7ff';ctx.fillRect(x,p.y-8,p.w,3);ctx.strokeStyle='rgba(4,6,10,.75)';ctx.lineWidth=3;for(let rx=x+18;rx<x+p.w;rx+=64){ctx.beginPath();ctx.moveTo(rx,p.y);ctx.lineTo(rx+22,p.y+18);ctx.stroke();ctx.fillStyle='#090d12';ctx.beginPath();ctx.arc(rx,p.y+7,3,0,Math.PI*2);ctx.fill();}ctx.restore();}}

    drawSprite(image,col,row,x,bottom,width,flip=1,filter=''){if(!image||!image.complete||!image.naturalWidth)return false;const cw=image.naturalWidth/4,ch=image.naturalHeight/2,dh=width*(ch/cw);this.game.ctx.save();this.game.ctx.translate(x,bottom);this.game.ctx.scale(flip,1);if(filter)this.game.ctx.filter=filter;this.game.ctx.drawImage(image,col*cw,row*ch,cw,ch,-width/2,-dh,width,dh);this.game.ctx.restore();return true;}

    drawEnemies(ctx){const widths={fiscal:180,canner:195,mold:210,eel:205},cols={fiscal:0,canner:1,mold:2,eel:3};for(const e of this.enemies){if(e.defeated)continue;const x=e.x-this.game.camera.x;if(x<-180||x>W+180)continue;const attack=e.state==='attack'||e.state==='dive',row=attack||e.hurt>0?1:0,bottom=e.y+e.h+26;this.drawSprite(this.art.enemies,cols[e.type],row,x+e.w/2,bottom,widths[e.type],e.dir||-1,e.hurt>0?'brightness(1.7) saturate(.55)':'drop-shadow(0 6px 4px rgba(1,4,7,.7))');}}

    drawRita(ctx){const r=this.rita,x=r.x-this.game.camera.x;if(x<-180||x>W+180)return;let frame=0;if(r.state==='run')frame=1;else if(r.state==='slide')frame=2;else if(r.state==='attack')frame=3;else if(r.state==='parry')frame=4;else if(r.state==='tether')frame=5;else if(r.state==='air')frame=6;else if(r.state==='victory')frame=7;r.frame=frame;this.drawSprite(this.art.rita,frame%4,Math.floor(frame/4),x+r.w/2,r.y+r.h+12,225,r.dir||1,'drop-shadow(0 6px 4px rgba(1,4,7,.75))');}

    drawBoss(ctx){const b=this.boss,x=b.x-this.game.camera.x;let frame=0;if(b.state==='entrance'||b.state==='idle')frame=0;else if(b.state==='scan')frame=1;else if(!b.vulnerable&&b.polarity>0)frame=2;else if(!b.vulnerable&&b.polarity<0)frame=3;else if(b.state==='beak')frame=4;else if(b.state==='acid')frame=5;else if(b.state==='dive')frame=6;else if(b.state==='stunned')frame=7;b.frame=frame;ZT.draw.shadow(ctx,x+b.w/2,b.y+b.h+8,155,.42);this.drawSprite(this.art.boss,frame%4,Math.floor(frame/4),x+b.w/2,b.y+b.h+8,410,-1,b.hurt>0?'brightness(1.7) saturate(.6)':'drop-shadow(0 9px 5px rgba(1,4,7,.75))');if(!b.vulnerable){ctx.save();ctx.strokeStyle=b.polarity>0?'#45e7ff':'#ff9a35';ctx.lineWidth=6;ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=20;ctx.beginPath();ctx.arc(x+b.w/2,b.y+135,54+Math.sin(this.time*9)*4,0,Math.PI*2);ctx.stroke();ctx.restore();}else{ctx.save();ctx.fillStyle='#b8ff31';ctx.font='900 12px Segoe UI';ctx.textAlign='center';ctx.fillText('NÚCLEO ABIERTO · RITA: D',x+b.w/2,b.y-18);ctx.restore();}}

    drawProps(ctx){for(const crate of this.crates){const x=crate.x-this.game.camera.x;if(x<-150||x>W+150)continue;this.drawSprite(this.art.props,crate.polarity>0?0:1,0,x+crate.w/2,crate.y+crate.h+16,180,1,'drop-shadow(0 7px 4px rgba(1,4,7,.72))');}for(const node of this.nodes){const x=node.x-this.game.camera.x;if(x<-120||x>W+120)continue;this.drawSprite(this.art.props,2,0,x+node.w/2,node.y+node.h+18,155,1,node.solved?'brightness(1.35)':'');ctx.save();ctx.fillStyle=node.solved?'#b8ff31':node.required>0?'#45e7ff':'#ff9a35';ctx.font='900 15px Impact';ctx.textAlign='center';ctx.fillText(node.solved?'✓':node.required>0?'N':'S',x+node.w/2,node.y+38);ctx.restore();}
      if(!this.gateOneOpen)this.drawSprite(this.art.props,3,0,2520-this.game.camera.x,FLOOR+18,210,1);if(!this.gateTwoOpen)this.drawSprite(this.art.props,3,0,8240-this.game.camera.x,FLOOR+18,230,1);this.drawSprite(this.art.props,3,1,this.plate.x-this.game.camera.x+this.plate.w/2,FLOOR+12,190,1,this.plate.active?'brightness(1.45)':'');
      for(const item of this.pickups){if(item.collected)continue;const x=item.x-this.game.camera.x;if(x<-80||x>W+80)continue;this.drawSprite(this.art.props,2,1,x+15,item.y+58,105,1,'drop-shadow(0 0 8px #b8ff31)');}}

    drawSignals(ctx){for(const hazard of this.signals){const x=hazard.x-this.game.camera.x;if(x<-160||x>W+160)continue;if(hazard.kind==='overhead')this.drawSprite(this.art.props,0,1,x,FLOOR+8,230,1);else{this.drawSprite(this.art.props,1,1,x,FLOOR+12,160,1,hazard.active?'brightness(1.4)':'');if(hazard.active){ctx.save();ctx.fillStyle='rgba(184,255,49,.18)';ctx.beginPath();ctx.moveTo(x-55,FLOOR);ctx.lineTo(x-25,FLOOR-170);ctx.lineTo(x+25,FLOOR-170);ctx.lineTo(x+55,FLOOR);ctx.fill();ctx.restore();}}}}

    drawScanners(ctx){for(const scan of this.scanners){const x=scan.x-this.game.camera.x;if(x<-220||x>W+220)continue;if(scan.active){ctx.save();const gradient=ctx.createLinearGradient(x-180,0,x+180,0);gradient.addColorStop(0,'rgba(184,255,49,0)');gradient.addColorStop(.5,'rgba(184,255,49,.23)');gradient.addColorStop(1,'rgba(184,255,49,0)');ctx.fillStyle=gradient;ctx.beginPath();ctx.moveTo(x,120);ctx.lineTo(x-180,FLOOR);ctx.lineTo(x+180,FLOOR);ctx.closePath();ctx.fill();ctx.strokeStyle='#b8ff31';ctx.lineWidth=2;ctx.stroke();ctx.restore();}}for(const cover of this.covers){const x=cover.x-this.game.camera.x;if(x<-220||x>W+220)continue;ctx.save();ctx.fillStyle='rgba(8,16,18,.9)';ctx.strokeStyle='#45e7ff';ctx.lineWidth=2;roundedRect(ctx,x,FLOOR-70,cover.w,70,8);ctx.fill();ctx.stroke();ctx.fillStyle='#fff5d9';ctx.font='900 10px Segoe UI';ctx.textAlign='center';ctx.fillText('SOMBRA · ↓',x+cover.w/2,FLOOR-40);ctx.restore();}}

    drawMissionHud(ctx){const g=this.game;ctx.save();ctx.fillStyle='rgba(5,10,18,.88)';ctx.strokeStyle=this.weapon.color;ctx.lineWidth=2;roundedRect(ctx,20,154,275,96,7);ctx.fill();ctx.stroke();ctx.textAlign='left';ctx.fillStyle='#fff5d9';ctx.font='900 13px Segoe UI';ctx.fillText(`POLARIDAD ${this.polarity>0?'NORTE':'SUR'} · ${this.polarity>0?'CYAN':'NARANJA'}`,38,181);ctx.fillStyle='rgba(255,255,255,.66)';ctx.font='700 10px Segoe UI';ctx.fillText('↓+D INVERTIR · D PULSO / RITA',38,202);ctx.fillText(`CULTIVOS ${this.cultures}/8 · RITA ${this.rita.cooldown<=0?'LISTA':'RECARGANDO'}`,38,222);ctx.fillStyle='rgba(255,255,255,.16)';ctx.fillRect(38,232,235,7);ctx.fillStyle=this.alarm>65?'#ff304f':'#b8ff31';ctx.fillRect(38,232,235*this.alarm/100,7);ctx.fillStyle='#fff5d9';ctx.font='800 9px Segoe UI';ctx.fillText(`VIGILANCIA ${Math.round(this.alarm)}%`,195,230);if(this.sector===2&&!this.gateTwoOpen){ctx.fillStyle='rgba(6,5,15,.92)';ctx.strokeStyle='#b8ff31';roundedRect(ctx,W/2-190,145,380,54,7);ctx.fill();ctx.stroke();ctx.textAlign='center';ctx.fillStyle='#fff5d9';ctx.font='900 15px Segoe UI';ctx.fillText(`SECUENCIA MAGNÉTICA · ${this.sequenceIndex}/3`,W/2,168);ctx.fillStyle='#b8ff31';ctx.font='800 11px Segoe UI';ctx.fillText('N  →  S  →  N',W/2,189);}ctx.restore();}

    drawIntro(ctx){const panels=[{tag:'07:12 · ANDÉN SIN DESTINO',title:'NIVEL 02 · EL EXPRESO FERMENTADO',body:'La fuga terminó. El problema es que la ciudad continuó. Rita encontró un tren que oficialmente no existe.',color:'#45e7ff'},{tag:'EQUIPO CONFISCADO · PROPIEDAD REINTERPRETADA',title:'ELECTROIMÁN DE SALMUERA',body:'↓+D invierte Norte y Sur. D emite un pulso: repele iguales, atrae opuestos y le recuerda a Rita que no trabaja sola.',color:'#ff9a35'},{tag:'ADUANA DE SABORES · EXPEDIENTE ABIERTO',title:'NO TODO SE RESUELVE DISPARANDO',body:'Mové carga, leé señales, ocultate de escáneres, conectá relés y coordiná ataques. Después sí: dispará con criterio.',color:'#b8ff31'}];this.game.drawCinematicCard(ctx,panels[this.introStep]);}
    drawBossIntro(ctx){const panels=[{tag:'EXPEDIENTE pH-00 · JEFA DE ADUANA',title:'LA INTERVENTORA pH',body:'Una ibis cibernética con autoridad para medir, confiscar y acidificar. No es Don Bigotes con plumas: controla escudos magnéticos y el reactor del tren.',color:'#fff1d0'},{tag:'PROTOCOLO DE COMBATE · N CONTRA S',title:'INVERTÍ EL ESCUDO',body:'Dispará con polaridad opuesta para quebrar la defensa. Cuando el núcleo se abra, Rita entrará al ataque. ↓+D cambia Norte y Sur.',color:'#45e7ff'}];this.game.drawCinematicCard(ctx,panels[this.bossIntroStep]);}
    drawEnding(ctx){const alpha=clamp(this.endingTimer/1.5,0,.72);ctx.save();ctx.fillStyle=`rgba(4,10,12,${alpha})`;ctx.fillRect(0,0,W,H);ctx.textAlign='center';ctx.fillStyle='#b8ff31';ctx.font='900 56px Impact';ctx.fillText('ACIDEZ APROBADA POR LA FUERZA',W/2,220);ctx.fillStyle='#fff5d9';ctx.font='600 18px Segoe UI';ctx.fillText('La ciudad conserva registros. Rita conserva rencor. Zana conserva munición.',W/2,258);ctx.restore();}

    getState(){const g=this.game;return{level:2,state:g.state,sector:this.sector,name:SECTORS[this.sector].name,objective:SECTORS[this.sector].objective,player:{x:Math.round(g.player.x),y:Math.round(g.player.y),health:g.player.health,energy:Math.round(g.player.energy)},polarity:this.polarity>0?'N':'S',gateOneOpen:this.gateOneOpen,crateOnPlate:this.plate.active,circuit:{index:this.sequenceIndex,solved:this.nodes.map((node)=>node.solved),gateOpen:this.gateTwoOpen},alarm:Math.round(this.alarm),cultures:`${this.cultures}/8`,enemiesAlive:this.enemies.filter((e)=>!e.defeated).reduce((acc,e)=>{acc[e.type]=(acc[e.type]||0)+1;return acc;},{}),rita:{state:this.rita.state,frame:this.rita.frame,cooldown:Number(this.rita.cooldown.toFixed(2))},boss:{active:this.boss.active,state:this.boss.state,hp:Math.round(this.boss.hp),phase:this.boss.phase,polarity:this.boss.polarity>0?'N':'S',shield:this.boss.shield,vulnerable:this.boss.vulnerable,frame:this.boss.frame},worldWidth:WORLD_WIDTH};}

    debugSkip(index=0){const g=this.game;if(g.state!=='level2')this.begin();this.start();const sector=clamp(Number(index)||0,0,4);this.sector=sector;g.player.x=SECTORS[sector].x+260;g.player.y=FLOOR-g.player.h;g.player.onGround=true;g.player.health=g.player.maxHealth;g.player.invulnerable=99;g.player.defeated=false;g.bullets.clear();g.camera.x=clamp(g.player.x-420,0,WORLD_WIDTH-W);if(sector>0){this.crates[0].x=this.plate.x+30;this.updateCrates(0);}if(sector>2){this.nodes.forEach((node)=>node.solved=true);this.sequenceIndex=3;this.gateTwoOpen=true;}this.showSector(sector,true);['toast','subtitle','segmentCard'].forEach((key)=>g.ui.ids[key]?.classList.remove('show'));g.lastDamage.timer=0;this.draw(g.ctx);return this.getState();}
    debugPuzzle(){this.debugSkip(2);this.sequenceIndex=2;this.nodes[0].solved=true;this.nodes[1].solved=true;this.nodes[2].solved=false;this.polarity=1;this.weapon.polarity=1;this.weapon.kind='north';this.weapon.color='#45e7ff';this.game.player.x=7600;this.game.camera.x=7100;this.draw(this.game.ctx);return this.getState();}
    debugBoss(state='idle'){this.debugSkip(4);const b=this.boss;b.active=true;b.state=state;b.hp=state==='stunned'?70:150;b.phase=b.hp>120?1:b.hp>55?2:3;b.timer=99;b.vulnerable=state==='stunned';b.shield=state==='stunned'?0:6;b.x=13300;b.y=FLOOR-b.h;this.game.player.x=12730;this.game.camera.x=12220;this.game.ui.showBoss(true);this.updateBossHud();this.draw(this.game.ctx);return this.getState();}
  }

  ZT.LevelTwo=LevelTwo;
  ZT.levelTwoConstants={WORLD_WIDTH,SECTORS};
})();
