const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

(async()=>{
  const browser=await chromium.launch({headless:true});
  const failures=[],errors=[],assert=(condition,message)=>{if(!condition)failures.push(message);};
  const out=path.resolve('output','qa-v14');fs.mkdirSync(out,{recursive:true});
  const context=await browser.newContext({viewport:{width:1440,height:900},deviceScaleFactor:1,serviceWorkers:'block'});
  const page=await context.newPage();
  page.on('console',(message)=>{if(message.type()==='error')errors.push(message.text());});
  page.on('pageerror',(error)=>errors.push(error.message));
  await page.goto('http://127.0.0.1:4177/?qa=v14',{waitUntil:'load'});
  await page.evaluate(()=>{localStorage.removeItem('zt-campaign-v2');localStorage.removeItem('zt-settings');});
  await page.reload({waitUntil:'load'});

  await page.click('#pressStart');
  await page.waitForTimeout(900);
  const freshMap=await page.evaluate(()=>({
    visible:!document.getElementById('worldMapScreen').classList.contains('is-hidden'),
    nodes:[...document.querySelectorAll('[data-level-select]')].map((button)=>({level:Number(button.dataset.levelSelect),disabled:button.disabled,text:button.textContent.trim()})),
    chapter:document.getElementById('worldMapScreen').dataset.chapter
  }));
  assert(freshMap.visible,'START no abre el mapa de campaña.');
  assert(freshMap.nodes.length===8,'El mapa no contiene ocho capítulos.');
  assert(freshMap.nodes.filter((node)=>!node.disabled).map((node)=>node.level).join(',')==='1','Una campaña nueva debe empezar únicamente por el Nivel 1.');
  assert(freshMap.chapter==='1','La ruta inicial no marca el capítulo uno.');
  await page.screenshot({path:path.join(out,'01-campaign-map-fresh.png')});

  await page.evaluate(()=>window.__ZT_TEST__.openMap('menu',true));
  await page.waitForTimeout(900);
  const cheatEnabled=await page.$$eval('[data-level-select]',(buttons)=>buttons.every((button)=>!button.disabled));
  assert(cheatEnabled,'El selector clandestino no habilita los ocho niveles.');
  await page.screenshot({path:path.join(out,'02-campaign-map-eight-levels.png')});

  const level4Audit=await page.evaluate(()=>{
    const t=window.__ZT_TEST__,g=t.game;t.startLevel4();g.level4.start();
    const p=g.player;g.enemies.forEach((enemy)=>enemy.defeated=true);p.x=240;p.y=616-p.h;p.onGround=true;p.vx=275;p.facing=1;
    const frames=[];
    for(const time of [0,.1,.19,.28]){g.level4.time=time;g.level4.drawPlayer(g.ctx);frames.push({frame:p.visualFrame,set:p.visualSet,height:p.visualHeight,bottom:p.visualBottom-(p.y+p.h)});}
    g.weaponTier=3;g.level4.drawPlayer(g.ctx);const weapon={frame:p.visualFrame,set:p.visualSet,height:p.visualHeight};
    g.weaponTier=0;p.vx=0;p.interactionKind='console';p.interactingTimer=.8;g.level4.drawPlayer(g.ctx);const interaction={frame:p.visualFrame,set:p.visualSet,height:p.visualHeight};
    return{frames,weapon,interaction};
  });
  assert(new Set(level4Audit.frames.map((item)=>item.frame)).size===4,'La carrera del Nivel 4 no usa cuatro poses distintas.');
  assert(level4Audit.frames.every((item)=>item.set==='level4-motion-v2'&&Math.abs(item.height-230)<.01&&item.bottom===4),'La carrera del Nivel 4 cambia tamaño o eje de piso.');
  assert(level4Audit.weapon.set==='arsenal-animated'&&Math.abs(level4Audit.weapon.height-230)<.01,'El arma mejorada no permanece integrada en el modelo completo animado.');
  assert(level4Audit.interaction.set==='interactions','W no activa una pose contextual real.');
  await page.evaluate(()=>{const t=window.__ZT_TEST__,g=t.game;t.showLevel4Ride();g.player.interactingTimer=0;g.player.vx=280;g.enemies.forEach((enemy)=>enemy.defeated=true);g.level4.draw(g.ctx);});
  await page.screenshot({path:path.join(out,'03-level4-new-run-and-gates.png')});

  const arsenalAudit=await page.evaluate(()=>{
    const t=window.__ZT_TEST__,g=t.game;t.startFrontier(5);g.frontier.start();g.enemies.forEach((enemy)=>enemy.defeated=true);g.player.x=300;g.player.y=616-g.player.h;g.player.onGround=true;g.player.vx=220;
    const variants=[];for(let tier=0;tier<7;tier++){g.weaponTier=tier;g.player.powerUpFlash=0;g.player.shootFlash=0;g.drawGeneratedPlayer(g.ctx);variants.push({tier,frame:g.player.visualFrame,set:g.player.visualSet,height:g.player.visualHeight,bottom:g.player.visualBottom-(g.player.y+g.player.h)});}return variants;
  });
  assert(arsenalAudit.every((item)=>item.set==='arsenal-animated'&&Math.abs(item.height-230)<.01&&item.bottom>=-5&&item.bottom<=14),'El arsenal animado cambia tamaño, desaparece o se despega del movimiento.');
  assert(new Set(arsenalAudit.map((item)=>item.frame)).size===7,'Las siete mejoras no cambian el modelo completo del arma.');

  const frontier=[];
  for(const level of [5,6,7,8]){
    const state=await page.evaluate((n)=>{
      const t=window.__ZT_TEST__,g=t.game;t.startFrontier(n);g.frontier.start();g.enemies.forEach((enemy)=>enemy.defeated=true);t.skipFrontier(2);g.frontier.draw(g.ctx);return g.frontier.getState();
    },level);
    frontier.push(state);
    assert(state.level===level&&state.state===`level${level}`,`El Nivel ${level} no inicia en su estado jugable.`);
    assert(state.worldWidth>=15000&&state.worldWidth<=17000,`El Nivel ${level} no tiene la nueva duración concentrada.`);
    assert(state.mechanisms.length>=3,`El Nivel ${level} no posee suficientes interacciones propias.`);
    assert(state.challenge?.name,`El Nivel ${level} no declara su desafío diferencial.`);
    assert(state.backgroundMode==='seamless-mirrored-world-strip',`El Nivel ${level} no acompaña la cámara con fondo continuo.`);
    await page.screenshot({path:path.join(out,`04-level-${level}-mechanic.png`)});
    const boss=await page.evaluate(()=>{const t=window.__ZT_TEST__,g=t.game;t.showFrontierBoss('telegraph');g.frontier.draw(g.ctx);return g.frontier.getState();});
    assert(boss.boss.active&&boss.boss.state==='telegraph',`El jefe del Nivel ${level} no abre su combate propio.`);
    await page.screenshot({path:path.join(out,`05-level-${level}-boss.png`)});
  }

  const interactionShot=await page.evaluate(()=>{
    const t=window.__ZT_TEST__,g=t.game;t.startFrontier(6);g.frontier.start();const mechanism=g.frontier.mechanisms[0];g.player.x=mechanism.x-g.player.w/2;g.player.y=616-g.player.h;g.camera.x=Math.max(0,mechanism.x-420);g.frontier.interact();g.enemies.forEach((enemy)=>enemy.defeated=true);g.frontier.draw(g.ctx);return{kind:g.player.interactionKind,timer:g.player.interactingTimer,set:g.player.visualSet,image:g.canvas.toDataURL('image/png')};
  });
  fs.writeFileSync(path.join(out,'06-contextual-valve-action.png'),Buffer.from(interactionShot.image.split(',')[1],'base64'));delete interactionShot.image;
  assert(interactionShot.kind==='valve'&&interactionShot.timer>0&&interactionShot.set==='interactions','La válvula no muestra contacto físico contextual.');

  const finale=await page.evaluate(()=>{
    const t=window.__ZT_TEST__,g=t.game;t.startFrontier(8);g.frontier.start();t.showFrontierBoss('recover');g.frontier.boss.vulnerable=true;g.frontier.damageBoss(999);g.frontier.endingTimer=3.4;g.frontier.draw(g.ctx);return{state:g.state,kind:g.player.interactionKind,timer:g.player.interactingTimer,rita:g.frontier.rita.state,image:g.canvas.toDataURL('image/png')};
  });
  fs.writeFileSync(path.join(out,'07-grand-finale.png'),Buffer.from(finale.image.split(',')[1],'base64'));delete finale.image;
  assert(finale.state==='level8Ending'&&finale.kind==='celebrate'&&finale.rita==='victory','La gran final no activa el cierre conjunto de Zana y Rita.');

  const mobile=await browser.newContext({viewport:{width:844,height:390},deviceScaleFactor:1,hasTouch:true,isMobile:true,serviceWorkers:'block'});
  const mobilePage=await mobile.newPage();mobilePage.on('pageerror',(error)=>errors.push(`mobile: ${error.message}`));
  await mobilePage.goto('http://127.0.0.1:4177/?qa=v14-mobile',{waitUntil:'load'});await mobilePage.click('#pressStart');await mobilePage.waitForTimeout(900);await mobilePage.screenshot({path:path.join(out,'08-mobile-map.png')});
  await mobilePage.evaluate(()=>{const t=window.__ZT_TEST__,g=t.game;t.startFrontier(5);g.frontier.start();g.enemies.forEach((enemy)=>enemy.defeated=true);});await mobilePage.waitForTimeout(250);await mobilePage.screenshot({path:path.join(out,'09-mobile-gameplay.png')});
  const touch=await mobilePage.evaluate(()=>({visible:!document.getElementById('touchControls').classList.contains('is-hidden'),stick:!!document.querySelector('.touch-stick'),actions:document.querySelectorAll('.touch-actions [data-action]').length,start:!!document.querySelector('.touch-start')}));
  assert(touch.visible&&touch.stick&&touch.actions>=4&&touch.start,'La interfaz móvil no conserva stick, cuatro acciones y START.');
  await mobile.close();

  assert(errors.length===0,`Errores de navegador: ${errors.join(' | ')}`);
  await browser.close();
  const result={ok:failures.length===0,failures,errors,freshMap,level4Audit,arsenalAudit,frontier,touch,screenshots:fs.readdirSync(out).map((name)=>path.join(out,name))};
  process.stdout.write(JSON.stringify(result,null,2));if(failures.length)process.exitCode=1;
})().catch((error)=>{console.error(error);process.exitCode=1;});
