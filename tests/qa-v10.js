const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

(async()=>{
  const browser=await chromium.launch({headless:true});
  const failures=[],errors=[],assert=(condition,message)=>{if(!condition)failures.push(message);};
  const out=path.resolve('output','qa-v10');fs.mkdirSync(out,{recursive:true});
  const context=await browser.newContext({viewport:{width:1440,height:900},deviceScaleFactor:1});
  const page=await context.newPage();
  page.on('console',(message)=>{if(message.type()==='error')errors.push(message.text());});
  page.on('pageerror',(error)=>errors.push(error.message));
  await page.goto('http://127.0.0.1:4177/?qa=v10',{waitUntil:'load'});

  const initial=await page.evaluate(async()=>{
    const t=window.__ZT_TEST__;t.startLevel4();
    await Promise.all(Object.values(t.game.level4.art).map((image)=>image.decode?.().catch(()=>{})));
    t.game.level4.draw(t.game.ctx);
    return t.game.level4.getState();
  });
  assert(initial.level===4&&initial.state==='level4Intro','El cuarto nivel no inicia en su dossier narrativo.');
  assert(initial.worldWidth===22800,'El mundo del Nivel 4 no mide 22.800 px.');
  assert(Object.values(initial.art).every((width)=>width>0),'Algún fondo o atlas del Nivel 4 no decodificó.');
  assert(initial.backgroundMode==='continuous-seven-panel-world-strip','El fondo no informa la tira continua de siete paneles.');
  await page.screenshot({path:path.join(out,'01-level4-dossier.png')});

  const opening=await page.evaluate(()=>{
    const t=window.__ZT_TEST__,g=t.game;t.skipLevel4(0);
    const level=g.level4,p=g.player,console=level.cueConsoles[0];
    p.x=console.x-p.w/2;p.y=616-p.h;p.onGround=true;g.camera.x=2250;
    return level.getState();
  });
  await page.keyboard.press('KeyW');await page.waitForTimeout(140);
  const directed=await page.evaluate(()=>{const g=window.__ZT_TEST__.game,l=g.level4;return{used:l.cueConsoles[0].used,active:l.cueConsoles[0].active,scenes:l.directedScenes,state:l.getState(),ground:l.platforms.find((p)=>p.kind==='studioGround')};});
  assert(directed.used&&directed.active&&directed.scenes===1,'W no abre el primer decorado ni registra la toma.');
  assert(directed.ground.x===0&&directed.ground.w===22800,'El Nivel 4 no conserva un piso físico continuo.');
  await page.screenshot({path:path.join(out,'02-backlot-direction.png')});

  const style=await page.evaluate(()=>{
    const l=window.__ZT_TEST__.game.level4;l.audience=10;l.styleChain=[];l.lastStyle='';l.styleRepeat=0;
    l.addStyle('disparo',10);const first=l.audience;l.addStyle('disparo',10);const second=l.audience;
    l.addStyle('captura',5);l.addStyle('dirección',5);l.addStyle('rita',5);const beforeBonus=l.audience;l.updateAudience(0);return{first,second,beforeBonus,afterBonus:l.audience,chain:l.styleChain};
  });
  assert(style.second-style.first<10,'Repetir una acción no reduce su recompensa de audiencia.');
  assert(style.afterBonus>=style.beforeBonus+4,'El montaje variado no concede el bono de audiencia.');

  const elevator=await page.evaluate(()=>{const t=window.__ZT_TEST__,g=t.game;t.showLevel4Elevator();g.level4.updateElevator(9);g.level4.draw(g.ctx);return g.level4.getState();});
  assert(elevator.elevator.started&&elevator.elevator.round>=2,'El Ascensor de Audiencia no inicia sus tandas.');
  await page.screenshot({path:path.join(out,'03-audience-elevator.png')});
  const elevatorDone=await page.evaluate(()=>{const g=window.__ZT_TEST__.game;g.level4.updateElevator(10);return g.level4.getState().elevator;});
  assert(elevatorDone.complete&&elevatorDone.ritaCut,'El ascensor no completa tres formatos o Rita no corta la tanda.');

  const ride=await page.evaluate(()=>{const t=window.__ZT_TEST__,g=t.game;t.showLevel4Ride();g.level4.draw(g.ctx);return g.level4.getState();});
  assert(ride.ride.active&&!ride.ride.complete,'El Cartel Vivo no entra en movimiento.');
  await page.screenshot({path:path.join(out,'04-living-billboard.png')});

  await page.evaluate(()=>{const t=window.__ZT_TEST__,g=t.game;t.skipLevel4(5);const l=g.level4,p=g.player,first=l.masterConsoles[0];l.rita.x=first.x-140;l.rita.y=616-l.rita.h;p.x=first.x-p.w/2;p.y=616-p.h;p.onGround=true;g.camera.x=15730;});
  await page.keyboard.press('KeyW');await page.waitForTimeout(100);await page.evaluate(()=>window.advanceTime(5200));
  const master=await page.evaluate(()=>{const g=window.__ZT_TEST__.game;g.level4.draw(g.ctx);return g.level4.getState();});
  assert(master.direction.master>=2,'Rita no toma una consola de Control Maestro después de Zana.');
  assert(['run','hack','idle','attack'].includes(master.rita.state),'Rita no informa una acción propia en Control Maestro.');
  await page.screenshot({path:path.join(out,'05-rita-codirector.png')});

  const boss=await page.evaluate(()=>{const t=window.__ZT_TEST__,g=t.game;t.showLevel4Boss('telegraph');g.level4.truthBuffer=2;window.advanceTime(500);g.level4.draw(g.ctx);return g.level4.getState();});
  assert(boss.boss.active&&boss.boss.feeds.some((feed)=>feed.ready),'Doña Blenda no arma una cámara al saturar la señal.');
  await page.screenshot({path:path.join(out,'06-dona-blenda-format.png')});
  const exposed=await page.evaluate(()=>{const g=window.__ZT_TEST__.game,l=g.level4,camera=l.bossCameras.find((item)=>item.ready&&!item.active);g.player.x=camera.x-g.player.w/2;g.player.y=616-g.player.h;g.camera.x=clampForTest(camera.x-620,0,21520);function clampForTest(v,a,b){return Math.max(a,Math.min(b,v));}return l.getState();});
  await page.keyboard.press('KeyW');await page.waitForTimeout(120);
  const feed=await page.evaluate(()=>{const g=window.__ZT_TEST__.game;g.level4.draw(g.ctx);return g.level4.getState().boss;});
  assert(feed.vulnerable&&feed.feeds.filter((item)=>item.active).length===1,'W no emite la toma ni expone el núcleo de Doña Blenda.');
  await page.screenshot({path:path.join(out,'07-dona-blenda-exposed.png')});

  const completed=await page.evaluate(()=>{const g=window.__ZT_TEST__.game,l=g.level4;l.bossCameras.forEach((camera)=>{camera.active=true;camera.ready=false;});l.boss.active=true;l.boss.vulnerable=true;l.boss.finalFeed=true;l.boss.hp=1;l.damageBoss(1);window.advanceTime(7000);return{state:g.state,level:g.campaignLevel,heading:document.getElementById('victoryHeading').textContent,progress:document.getElementById('campaignProgress').textContent};});
  assert(completed.state==='victory'&&completed.level===4,'El cierre de Doña Blenda no termina la campaña en Nivel 4.');
  assert(completed.heading.includes('VERDAD')&&completed.progress.includes('DOÑA BLENDA'),'La pantalla final no integra la historia y el cuarto jefe.');
  await page.screenshot({path:path.join(out,'09-campaign-complete.png')});

  await context.close();
  const mobile=await browser.newContext({viewport:{width:915,height:412},screen:{width:915,height:412},isMobile:true,hasTouch:true,deviceScaleFactor:1,userAgent:'Mozilla/5.0 (Linux; Android 14; Mobile) AppleWebKit/537.36 Chrome/126 Mobile Safari/537.36'});
  const phone=await mobile.newPage();phone.on('console',(message)=>{if(message.type()==='error')errors.push(message.text());});phone.on('pageerror',(error)=>errors.push(error.message));
  await phone.goto('http://127.0.0.1:4177/?qa=v10-mobile',{waitUntil:'load'});await phone.evaluate(async()=>{const t=window.__ZT_TEST__;t.startLevel4();await Promise.all(Object.values(t.game.level4.art).map((image)=>image.decode?.().catch(()=>{})));t.skipLevel4(0);});
  const layout=await phone.evaluate(()=>{const stage=document.querySelector('.game-stage').getBoundingClientRect(),dock=document.getElementById('touchControls').getBoundingClientRect(),actions=[...document.querySelectorAll('#touchControls [data-action]')].map((node)=>{const r=node.getBoundingClientRect();return{action:node.dataset.action,width:r.width,height:r.height};});return{stageBottom:stage.bottom,dockTop:dock.top,actions};});
  const actionButtons=layout.actions.filter((entry)=>entry.action!=='start');
  assert(layout.dockTop>=layout.stageBottom-1,'El dock móvil invade el lienzo del Nivel 4.');
  assert(actionButtons.length===4&&actionButtons.some((entry)=>entry.action==='interact'),'El Nivel 4 móvil no conserva A/B/C/W.');
  assert(actionButtons.every((entry)=>entry.width>=50&&entry.height>=50),'Algún botón móvil del Nivel 4 mide menos de 50 px.');
  await phone.screenshot({path:path.join(out,'08-mobile-level4.png'),fullPage:true});
  await mobile.close();
  assert(errors.length===0,`Errores de navegador: ${errors.join(' | ')}`);
  await browser.close();
  const result={ok:failures.length===0,failures,errors,initial:{state:initial.state,worldWidth:initial.worldWidth,art:initial.art},directed:{used:directed.used,scenes:directed.scenes},style,elevator:elevatorDone,ride:ride.ride,master:{freed:master.direction.master,rita:master.rita},boss:feed,completed,layout,screenshots:fs.readdirSync(out).map((name)=>path.join(out,name))};
  process.stdout.write(JSON.stringify(result,null,2));if(failures.length)process.exitCode=1;
})().catch((error)=>{console.error(error);process.exitCode=1;});
