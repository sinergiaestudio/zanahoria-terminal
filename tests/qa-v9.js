const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

(async()=>{
  const browser=await chromium.launch({headless:true});
  const failures=[],errors=[],assert=(condition,message)=>{if(!condition)failures.push(message);};
  const out=path.resolve('output','qa-v9');fs.mkdirSync(out,{recursive:true});
  const context=await browser.newContext({viewport:{width:1440,height:900},deviceScaleFactor:1});
  const page=await context.newPage();page.on('console',(message)=>{if(message.type()==='error')errors.push(message.text());});page.on('pageerror',(error)=>errors.push(error.message));
  await page.goto('http://127.0.0.1:4177/?qa=v9',{waitUntil:'load'});
  const art=await page.evaluate(async()=>{const g=window.__ZT_TEST__.game;await Promise.all(Object.values(g.art).map((image)=>image.decode?.().catch(()=>{})));return{zanaLocomotion:[g.art.zanaLocomotion.naturalWidth,g.art.zanaLocomotion.naturalHeight],zanaActions:[g.art.zanaActions.naturalWidth,g.art.zanaActions.naturalHeight],ritaLocomotion:[g.art.ritaLocomotion.naturalWidth,g.art.ritaLocomotion.naturalHeight],ritaActions:[g.art.ritaActions.naturalWidth,g.art.ritaActions.naturalHeight]};});
  Object.values(art).forEach((size)=>assert(size[0]===2048&&size[1]===1024,'Un atlas normalizado no mide 2048 × 1024.'));

  const separation=await page.evaluate(()=>{const t=window.__ZT_TEST__,g=t.game;t.skipToSegment(0);g.state='playing';const p=g.player,e=g.enemies.find((enemy)=>enemy.type==='roach');p.x=600;p.y=616-p.h;p.onGround=true;e.x=610;e.y=616-e.h;e.defeated=false;g.resolvePlayerEnemyBodies([e]);return{player:p.x,enemy:e.x,distance:Math.abs((p.x+p.w/2)-(e.x+e.w/2)),minimum:(p.w+e.w)/2+14};});
  assert(separation.distance>=separation.minimum-1,'La separación corporal no resolvió la superposición jugador/enemigo.');

  await page.evaluate(async()=>{const t=window.__ZT_TEST__;t.startLevel3();await Promise.all(Object.values(t.game.level3.art).map((image)=>image.decode?.().catch(()=>{})));t.showLevel3Rope();});
  await page.screenshot({path:path.join(out,'rope-approach.png')});
  await page.evaluate(()=>{const g=window.__ZT_TEST__.game,level=g.level3,end=level.ropeEnd(level.ropes[0]);g.player.x=end.x-g.player.w/2;g.player.y=end.y-45;g.player.vx=0;g.player.vy=0;g.player.onGround=false;});
  await page.keyboard.down('KeyW');await page.waitForTimeout(120);await page.keyboard.up('KeyW');
  const attached=await page.evaluate(()=>window.__ZT_TEST__.game.level3.getState());
  assert(Boolean(attached.player.grapple)&&attached.ropes.some((rope)=>rope.attached),'W no agarró la soga cercana.');
  await page.screenshot({path:path.join(out,'zana-hanging.png')});
  await page.keyboard.down('ArrowRight');await page.waitForTimeout(700);await page.keyboard.up('ArrowRight');
  const pumped=await page.evaluate(()=>window.__ZT_TEST__.game.level3.getState());
  assert(Math.abs(pumped.ropes.find((rope)=>rope.attached)?.angle||0)>.15,'El stick no bombeó el balanceo de la soga.');
  await page.keyboard.down('KeyW');await page.waitForTimeout(90);await page.keyboard.up('KeyW');
  const released=await page.evaluate(()=>window.__ZT_TEST__.game.level3.getState());
  assert(!released.player.grapple&&!released.ropes.some((rope)=>rope.attached),'W no soltó la soga.');
  const reach=await page.evaluate(()=>{const level=window.__ZT_TEST__.game.level3,gaps=[[4100,4450],[5180,5510],[6100,6450]];return level.ropes.map((rope,index)=>({reach:Math.sin(1.08)*rope.length,half:(gaps[index][1]-gaps[index][0])/2}));});
  assert(reach.every((entry)=>entry.reach>entry.half),'Alguna soga no alcanza físicamente el otro lado del abismo.');

  const lever=await page.evaluate(()=>{const g=window.__ZT_TEST__.game,level=g.level3,rope=level.ropes[0];g.player.grapple=null;level.activeRope=null;rope.attached=false;g.player.x=rope.leverX-g.player.w/2;g.player.y=616-g.player.h;g.player.onGround=true;return rope.tensioned;});
  await page.keyboard.down('KeyW');await page.waitForTimeout(90);await page.keyboard.up('KeyW');
  const leverAfter=await page.evaluate(()=>{const g=window.__ZT_TEST__.game,rope=g.level3.ropes[0];return{tensioned:rope.tensioned,visual:g.player.visualSet,interacting:g.player.interactingTimer};});
  assert(leverAfter.tensioned!==lever&&leverAfter.interacting>0,'La palanca no reaccionó a W o no activó la pose de interacción.');
  await page.screenshot({path:path.join(out,'lever-interaction.png')});

  await context.close();
  const mobile=await browser.newContext({viewport:{width:915,height:412},screen:{width:915,height:412},isMobile:true,hasTouch:true,deviceScaleFactor:1,userAgent:'Mozilla/5.0 (Linux; Android 14; Mobile) AppleWebKit/537.36 Chrome/126 Mobile Safari/537.36'});
  const phone=await mobile.newPage();phone.on('console',(message)=>{if(message.type()==='error')errors.push(message.text());});phone.on('pageerror',(error)=>errors.push(error.message));
  await phone.goto('http://127.0.0.1:4177/?qa=v9-mobile',{waitUntil:'load'});await phone.evaluate(()=>{window.__ZT_TEST__.startLevel3();window.__ZT_TEST__.skipLevel3(1);});
  const controls=await phone.evaluate(()=>[...document.querySelectorAll('#touchControls [data-action]')].map((node)=>{const rect=node.getBoundingClientRect();return{action:node.dataset.action,width:rect.width,height:rect.height};}));
  const actions=controls.filter((entry)=>entry.action!=='start');assert(actions.length===4&&actions.some((entry)=>entry.action==='interact'),'El dock móvil no presenta los cuatro botones A/B/C/W.');assert(actions.every((entry)=>entry.width>=50&&entry.height>=50),'Algún botón móvil de acción mide menos de 50 px.');
  await phone.locator('[data-action="interact"]').dispatchEvent('pointerdown',{pointerId:71,pointerType:'touch',isPrimary:true});const touchW=await phone.evaluate(()=>window.__ZT_TEST__.game.input.isDown('interact'));await phone.locator('[data-action="interact"]').dispatchEvent('pointerup',{pointerId:71,pointerType:'touch'});assert(touchW,'El botón táctil W no registra la acción interactuar.');
  await phone.screenshot({path:path.join(out,'mobile-abcpw-dock.png'),fullPage:true});
  assert(errors.length===0,`Errores de navegador: ${errors.join(' | ')}`);
  await mobile.close();await browser.close();
  const result={ok:failures.length===0,failures,errors,art,separation,attached:{grapple:attached.player.grapple},pumped:{angle:pumped.ropes.find((rope)=>rope.attached)?.angle},released:{grapple:released.player.grapple},reach,leverAfter,controls,touchW,screenshots:fs.readdirSync(out).map((name)=>path.join(out,name))};
  process.stdout.write(JSON.stringify(result,null,2));if(failures.length)process.exitCode=1;
})().catch((error)=>{console.error(error);process.exitCode=1;});
