const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

(async()=>{
  const browser=await chromium.launch({headless:true});
  const failures=[],errors=[],assert=(condition,message)=>{if(!condition)failures.push(message);};
  const out=path.resolve('output','qa-v11');fs.mkdirSync(out,{recursive:true});
  const context=await browser.newContext({viewport:{width:1440,height:900},deviceScaleFactor:1});
  const page=await context.newPage();
  page.on('console',(message)=>{if(message.type()==='error')errors.push(message.text());});
  page.on('pageerror',(error)=>errors.push(error.message));
  await page.goto('http://127.0.0.1:4177/?qa=v11',{waitUntil:'load'});
  await page.click('#pressStart');
  await page.screenshot({path:path.join(out,'01-artistic-main-menu.png')});

  const story=await page.evaluate(()=>{const t=window.__ZT_TEST__;t.openStory();return{chapter:document.getElementById('storyChapter').textContent,screen:!document.getElementById('storyScreen').classList.contains('is-hidden'),background:getComputedStyle(document.getElementById('storyVisual')).backgroundImage};});
  assert(story.screen&&story.chapter.includes('ANTES')&&story.background.includes('storyboard-1'),'La historia opcional no abre con el storyboard de fuga.');
  await page.screenshot({path:path.join(out,'02-storyboard-intro.png')});
  await page.click('#storySkip');
  await page.evaluate(()=>{const t=window.__ZT_TEST__;t.game.returnToTitle();t.ui.showMainMenu();});

  const cheat=await page.evaluate(()=>{
    const {game}=window.__ZT_TEST__,sequence=['special','special','special','shoot','shoot','shoot','guard','guard','guard','start'];
    sequence.forEach((action,index)=>{const source=`qa:${index}`;game.input.press(action,source);game.input.release(action,source);});
    return{unlocked:game.cheatsUnlocked,visible:!document.getElementById('openCheats').classList.contains('is-hidden')};
  });
  assert(cheat.unlocked&&cheat.visible,'A×3, B×3, C×3 y Start no desbloquea el archivo clandestino.');
  await page.click('#openCheats');
  assert(await page.locator('[data-cheat-level]').count()===8,'El selector clandestino no contiene los ocho niveles.');
  await page.screenshot({path:path.join(out,'03-cheats-and-level-selector.png')});
  await page.click('[data-close-cheats]');

  const branching=await page.evaluate(()=>{
    const {game,ui}=window.__ZT_TEST__;game.completedLevels.clear();game.unlockedLevels=new Set([1]);
    game.registerLevelComplete(1);ui.showWorldMap(game);
    const afterOne=[...document.querySelectorAll('[data-level-select]')].map((button)=>({level:Number(button.dataset.levelSelect),disabled:button.disabled}));
    game.registerLevelComplete(2);game.registerLevelComplete(3);ui.showWorldMap(game);
    const afterBoth=[...document.querySelectorAll('[data-level-select]')].map((button)=>({level:Number(button.dataset.levelSelect),disabled:button.disabled}));
    return{afterOne,afterBoth,progress:game.getCampaignProgress()};
  });
  const levelState=(list,level)=>list.find((entry)=>entry.level===level);
  assert(!levelState(branching.afterOne,2).disabled&&!levelState(branching.afterOne,3).disabled&&levelState(branching.afterOne,4).disabled,'El Nivel 1 no abre dos rutas independientes o abre el Nivel 4 antes de tiempo.');
  assert(!levelState(branching.afterBoth,4).disabled,'Completar Expreso y Jardín no desbloquea Canal Cero.');
  await page.screenshot({path:path.join(out,'04-branching-world-map.png')});

  const arsenal=await page.evaluate(()=>{
    const {game}=window.__ZT_TEST__;game.beginIntro('normal',false);game.startPlaying();game.enemies.forEach((enemy)=>enemy.defeated=true);
    const tiers=[];
    for(let tier=0;tier<7;tier++){
      game.setWeaponTier(tier,false);game.bullets.clear();game.player.energy=100;game.player.shootCooldown=0;game.player.guarding=false;game.player.aimX=1;game.player.aimY=0;game.playerShoot();
      const bullets=[];game.bullets.forEachActive((bullet)=>bullets.push({kind:bullet.kind,tier:bullet.tier}));
      tiers.push({tier:tier+1,label:game.weapon.label,count:bullets.length,kinds:[...new Set(bullets.map((bullet)=>bullet.kind))],ritaTier:game.rita.weaponTier+1});
    }
    return tiers;
  });
  assert(arsenal.length===7&&arsenal.every((item,index)=>item.tier===index+1&&item.ritaTier===index+1),'El arsenal no posee siete escalones sincronizados con Rita.');
  assert(JSON.stringify(arsenal.map((item)=>item.count))===JSON.stringify([1,2,3,1,3,1,5]),'La secuencia de proyectiles no es simple/doble/triple/cohete/llama/rayo/onda.');
  assert(JSON.stringify(arsenal.map((item)=>item.kinds[0]))===JSON.stringify(['peel','peel','seed','rocket','flame','beam','nova']),'Los siete niveles no usan proyectiles diferenciados.');
  await page.evaluate(()=>{const g=window.__ZT_TEST__.game;g.setWeaponTier(6,false);g.player.powerUpFlash=1;g.draw();});
  await page.screenshot({path:path.join(out,'05-zana-supreme-arsenal.png')});

  const hitReset=await page.evaluate(()=>{
    const g=window.__ZT_TEST__.game;g.player.invulnerable=0;g.player.health=g.player.maxHealth;g.setWeaponTier(6,false);const before=g.player.health;g.damagePlayer(1,g.player.x+200,'QA');
    return{tier:g.weaponTier,health:g.player.health,before,visual:g.player.powerDownFlash};
  });
  assert(hitReset.tier===0&&hitReset.health===hitReset.before-1&&hitReset.visual>0,'Un golpe no devuelve el arma al tiro simple con animación de pérdida.');

  const lives=[];
  for(let death=0;death<3;death++){
    await page.evaluate(()=>{const g=window.__ZT_TEST__.game;g.player.invulnerable=0;g.player.health=1;g.damagePlayer(99,g.player.x+150,'QA VIDA');});
    await page.waitForTimeout(950);
    lives.push(await page.evaluate(()=>({lives:window.__ZT_TEST__.game.lives,state:window.__ZT_TEST__.game.state})));
  }
  assert(lives[0].lives===2&&lives[0].state==='playing'&&lives[1].lives===1&&lives[1].state==='playing'&&lives[2].lives===0&&lives[2].state==='gameover','Las tres vidas no decrementan 3→2→1→Game Over.');
  const infinite=await page.evaluate(()=>{const g=window.__ZT_TEST__.game;g.restartCheckpoint();g.infiniteLives=true;g.player.invulnerable=0;g.player.health=1;g.damagePlayer(99,g.player.x+150,'QA INFINITA');return{before:g.lives};});
  await page.waitForTimeout(950);
  const infiniteAfter=await page.evaluate(()=>({lives:window.__ZT_TEST__.game.lives,state:window.__ZT_TEST__.game.state}));
  assert(infinite.before===3&&infiniteAfter.lives===3&&infiniteAfter.state==='playing','El cheat de vidas infinitas consume vidas o no reingresa.');

  const interactions=await page.evaluate(()=>{
    const t=window.__ZT_TEST__,g=t.game;g.infiniteLives=false;
    g.beginIntro('normal',false);g.startPlaying();const lift=g.serviceLifts[0];g.player.x=lift.x+lift.w/2-g.player.w/2;g.player.y=lift.y-g.player.h;g.player.onGround=true;const liftBefore=lift.targetY;g.updateLevelOneInteraction(true);
    const l1={changed:lift.targetY!==liftBefore,label:lift.label};
    t.startLevel2();g.level2.start();const crate=g.level2.crates[0];g.player.x=crate.x-g.player.w/2;g.player.y=616-g.player.h;g.player.onGround=true;const crateBefore=crate.vx;g.level2.interactW();const l2={changed:crate.vx!==crateBefore};
    t.startLevel3();g.level3.start();const node=g.level3.growNodes[0];g.player.x=node.x+node.w/2-g.player.w/2;g.player.y=616-g.player.h;g.player.onGround=true;g.level3.updateRopes(.016,true);const l3={grown:node.grown};
    return{l1,l2,l3};
  });
  assert(interactions.l1.changed&&interactions.l2.changed&&interactions.l3.grown,'W no produce una acción comprobable en cada uno de los niveles 1, 2 y 3.');

  const rewards=await page.evaluate(()=>{
    const g=window.__ZT_TEST__.game;
    const l1=[...new Set([...g.buildCrates().map((item)=>item.reward),...g.buildCollectibles().map((item)=>item.reward)])];
    g.level2.reset();const l2=[...new Set(g.level2.pickups.map((item)=>item.reward))];
    g.level3.reset();const l3=[...new Set(g.level3.pickups.map((item)=>item.reward))];
    g.level4.reset();const l4=[...new Set(g.level4.pickups.map((item)=>item.reward))];
    return{l1,l2,l3,l4};
  });
  assert(rewards.l1.includes('health')&&rewards.l1.includes('life')&&rewards.l1.includes('upgrade'),'El Nivel 1 no distribuye salud, vidas ocultas y mejoras.');
  for(const level of ['l2','l3','l4'])assert(rewards[level].includes('health')&&rewards[level].includes('life')&&rewards[level].includes('upgrade'),`${level.toUpperCase()} no distribuye salud, vida y mejora de arma.`);

  const crossings=[];
  for(const startX of [4020,5100,6020]){
    const start=await page.evaluate((x)=>{const t=window.__ZT_TEST__,g=t.game;t.startLevel3();g.level3.start();g.level3.gateEchoOpen=true;g.level3.enemies.forEach((enemy)=>enemy.defeated=true);g.level3.harvester.active=false;g.player.x=x;g.player.y=616-g.player.h;g.player.onGround=true;g.player.invulnerable=99;g.camera.x=Math.max(0,x-420);g.input.press('right','qa-cross');g.input.press('up','qa-cross');return{x:g.player.x};},startX);
    await page.evaluate(()=>window.advanceTime(900));
    await page.evaluate(()=>{const g=window.__ZT_TEST__.game;g.input.release('up','qa-cross');g.input.press('up','qa-cross-2');});
    await page.evaluate(()=>window.advanceTime(900));
    await page.evaluate(()=>{const g=window.__ZT_TEST__.game;g.input.release('right','qa-cross');g.input.release('up','qa-cross-2');});
    const end=await page.evaluate(()=>({x:window.__ZT_TEST__.game.player.x,y:window.__ZT_TEST__.game.player.y,defeated:window.__ZT_TEST__.game.player.defeated}));
    crossings.push({start,end});
  }
  assert(crossings[0].end.x>4450&&crossings[1].end.x>5510&&crossings[2].end.x>6600&&crossings.every((item)=>!item.end.defeated),'Alguno de los tres abismos iniciales o la salida de la ruta baja del Nivel 3 continúa siendo infranqueable en dos saltos.');
  await page.evaluate(()=>{const g=window.__ZT_TEST__.game;g.camera.x=3850;g.level3.draw(g.ctx);});
  await page.screenshot({path:path.join(out,'06-level3-passable-gap.png')});

  const separation=await page.evaluate(()=>{
    const t=window.__ZT_TEST__,g=t.game;t.startLevel3();g.level3.start();const enemy=g.level3.enemies.find((item)=>item.type==='snail');enemy.defeated=false;enemy.x=3500;enemy.y=616-enemy.h;g.player.x=enemy.x;g.player.y=616-g.player.h;g.player.onGround=true;g.resolvePlayerEnemyBodies([enemy],[]);return{distance:Math.abs(g.player.x+g.player.w/2-(enemy.x+enemy.w/2)),player:g.player.x,enemy:enemy.x};
  });
  assert(separation.distance>120,'Zana todavía puede quedar superpuesta dentro del cuerpo de un enemigo terrestre.');

  await context.close();
  const mobile=await browser.newContext({viewport:{width:915,height:412},screen:{width:915,height:412},isMobile:true,hasTouch:true,deviceScaleFactor:1,userAgent:'Mozilla/5.0 (Linux; Android 14; Mobile) AppleWebKit/537.36 Chrome/126 Mobile Safari/537.36'});
  const phone=await mobile.newPage();phone.on('console',(message)=>{if(message.type()==='error')errors.push(message.text());});phone.on('pageerror',(error)=>errors.push(error.message));
  await phone.goto('http://127.0.0.1:4177/?qa=v11-mobile',{waitUntil:'load'});
  await phone.click('#pressStart');
  await phone.evaluate(()=>{const t=window.__ZT_TEST__;t.game.returnToTitle();t.ui.showMainMenu();});
  for(const action of ['special','special','special','shoot','shoot','shoot','guard','guard','guard','start'])await phone.click(`[data-menu-cheat="${action}"]`);
  const mobileCheat=await phone.evaluate(()=>({unlocked:window.__ZT_TEST__.game.cheatsUnlocked,padVisible:getComputedStyle(document.querySelector('.menu-code-pad')).display!=='none'}));
  assert(mobileCheat.unlocked&&mobileCheat.padVisible,'La secuencia clandestina no puede ingresarse desde la botonera del menú móvil.');
  await phone.evaluate(()=>{const t=window.__ZT_TEST__;t.startLevel3();t.game.level3.start();});
  const layout=await phone.evaluate(()=>{const stage=document.querySelector('.game-stage').getBoundingClientRect(),dock=document.getElementById('touchControls').getBoundingClientRect(),actions=[...document.querySelectorAll('#touchControls [data-action]')].map((node)=>{const r=node.getBoundingClientRect();return{action:node.dataset.action,width:r.width,height:r.height};});return{stageBottom:stage.bottom,dockTop:dock.top,actions,lowPower:window.__ZT_TEST__.game.lowPowerMode};});
  assert(layout.dockTop>=layout.stageBottom-1,'El dock móvil invade el área jugable.');
  assert(layout.actions.filter((item)=>item.action!=='start').length===4&&layout.actions.some((item)=>item.action==='interact'),'El móvil no presenta A/B/C/W más Start.');
  assert(layout.actions.filter((item)=>item.action!=='start').every((item)=>item.width>=50&&item.height>=50),'Algún control táctil es menor a 50 px.');
  assert(layout.lowPower,'El teléfono no activa el render económico de barreras.');
  const joystick=await phone.evaluate(()=>{
    const stick=document.querySelector('[data-touch-stick]'),ring=stick.querySelector('.touch-stick-ring'),r=ring.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,id=71;
    stick.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:id,clientX:cx,clientY:cy,pointerType:'touch'}));
    stick.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,pointerId:id,clientX:cx+r.width*.3,clientY:cy-r.height*.3,pointerType:'touch'}));
    const active={right:window.__ZT_TEST__.game.input.isDown('right'),up:window.__ZT_TEST__.game.input.isDown('up'),text:stick.getAttribute('aria-valuetext')};
    stick.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:id,clientX:cx+r.width*.3,clientY:cy-r.height*.3,pointerType:'touch'}));return active;
  });
  assert(joystick.right&&joystick.up,'El stick móvil no reconoce una diagonal arriba-derecha.');
  const barrierPerf=await phone.evaluate(()=>{const g=window.__ZT_TEST__.game;const start=performance.now();for(let i=0;i<300;i++){g.time+=1/60;g.level3.drawLivingGate(g.ctx,640,'RUTA BAJA LIBRE');}return{elapsed:performance.now()-start,low:g.lowPowerMode};});
  assert(barrierPerf.elapsed<900,'El render económico específico de barreras sigue siendo excesivamente lento en la prueba móvil.');
  await phone.screenshot({path:path.join(out,'07-mobile-stick-and-controls.png'),fullPage:true});
  await mobile.close();

  assert(errors.length===0,`Errores de navegador: ${errors.join(' | ')}`);
  await browser.close();
  const result={ok:failures.length===0,failures,errors,story,cheat,mobileCheat,branching,arsenal,hitReset,lives,infinite:{before:infinite,after:infiniteAfter},interactions,rewards,crossings,separation,layout,joystick,barrierPerf,screenshots:fs.readdirSync(out).map((name)=>path.join(out,name))};
  process.stdout.write(JSON.stringify(result,null,2));if(failures.length)process.exitCode=1;
})().catch((error)=>{console.error(error);process.exitCode=1;});
