const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

(async()=>{
  const browser=await chromium.launch({headless:true});
  const context=await browser.newContext({viewport:{width:1440,height:900},deviceScaleFactor:1,serviceWorkers:'block'});
  const page=await context.newPage(),failures=[],errors=[],assert=(ok,message)=>{if(!ok)failures.push(message);};
  const out=path.resolve('output','qa-v15');fs.mkdirSync(out,{recursive:true});
  page.on('console',(message)=>{if(message.type()==='error')errors.push(message.text());});page.on('pageerror',(error)=>errors.push(error.message));
  await page.goto('http://127.0.0.1:4177/?qa=v15',{waitUntil:'load'});await page.waitForFunction(()=>window.__ZT_TEST__?.game?.art?.zanaArsenal?.complete&&window.__ZT_TEST__.game.art.zanaLocomotion?.complete);
  const startLevel=async(level)=>page.evaluate((level)=>{const t=window.__ZT_TEST__,g=t.game;if(level===1){g.beginIntro('normal',false);g.startPlaying();}else if(level===2){t.startLevel2();g.level2.start();}else if(level===3){t.startLevel3();g.level3.start();}else if(level===4){t.startLevel4();g.level4.start();}else{t.startFrontier(level);g.frontier.start();}g.input.reset();g.player.invulnerable=0;return g.state;},level);
  await startLevel(1);
  const arsenal=[];
  for(let tier=0;tier<7;tier++){
    await page.evaluate((tier)=>{const g=window.__ZT_TEST__.game,p=g.player;g.setWeaponTier(tier,false);p.powerUpFlash=0;p.powerDownFlash=0;p.specialFlash=0;p.interactingTimer=0;p.hurtTimer=0;p.guarding=false;p.crouching=false;p.shootFlash=0;p.onGround=true;p.vx=280;p.animTime=0;g.camera.x=0;},tier);
    const frames=[];for(let frame=0;frame<4;frame++){const pose=await page.evaluate((frame)=>{const g=window.__ZT_TEST__.game,p=g.player;p.vx=280;p.onGround=true;p.animTime=frame/11+.002;g.drawGeneratedPlayer(g.ctx);return{tier:g.weaponTier,weaponFrame:p.visualFrame,set:p.visualSet,pose:p.visualPose,motion:p.visualMotionFrame,height:p.visualHeight,bottom:p.visualBottom-(p.y+p.h)};},frame);frames.push(pose);}
    if(tier===0){assert(new Set(frames.map((item)=>item.weaponFrame)).size>=3&&frames.every((item)=>item.set==='locomotion'),'Arma 1: la locomoción base no alterna cuadros.');}
    else{assert(new Set(frames.map((item)=>item.pose)).size>=3,`Arma ${tier+1}: correr no alterna cuadros visibles.`);assert(frames.every((item)=>item.weaponFrame===tier&&item.set==='arsenal-animated'),`Arma ${tier+1}: el arma no persiste en la locomoción.`);}
    arsenal.push(frames);
    if([0,3,6].includes(tier)){const data=await page.evaluate(()=>{const g=window.__ZT_TEST__.game,p=g.player;p.vx=280;p.onGround=true;p.animTime=.19;g.draw();return g.canvas.toDataURL('image/png');});fs.writeFileSync(path.join(out,`weapon-${tier+1}-running.png`),Buffer.from(data.split(',')[1],'base64'));}
  }
  const runningBodyPixels=await page.evaluate(()=>{const g=window.__ZT_TEST__.game,p=g.player,samples=[];g.setWeaponTier(1,false);p.powerUpFlash=0;p.powerDownFlash=0;p.specialFlash=0;p.interactingTimer=0;p.hurtTimer=0;p.guarding=false;p.crouching=false;p.shootFlash=0;p.onGround=true;p.vx=280;g.enemies.forEach((item)=>item.defeated=true);g.camera.x=0;p.x=620;p.y=616-p.h;for(let frame=0;frame<4;frame++){p.animTime=frame/11+.002;g.draw();const pixels=g.ctx.getImageData(590,475,120,145).data;let opaque=0,orange=0;for(let i=0;i<pixels.length;i+=4){if(pixels[i+3]>220)opaque++;if(pixels[i]>150&&pixels[i]>pixels[i+1]*1.25&&pixels[i+1]>45)orange++;}samples.push({frame,opaque,orange});}return samples;});
  assert(new Set(runningBodyPixels.map((item)=>item.orange)).size>=3,'El cuerpo de carrera queda tapado por una pose fija del arsenal.');
  const states=await page.evaluate(()=>{const g=window.__ZT_TEST__.game,p=g.player,matrix=[];for(let tier=0;tier<7;tier++){g.setWeaponTier(tier,false);p.powerUpFlash=0;p.powerDownFlash=0;p.specialFlash=0;p.interactingTimer=0;const sample=(name,setup)=>{p.hurtTimer=0;p.guarding=false;p.crouching=false;p.shootFlash=0;p.onGround=true;p.vx=0;p.vy=0;setup();g.drawGeneratedPlayer(g.ctx);return{tier,name,set:p.visualSet,pose:p.visualPose,weapon:p.visualFrame,height:p.visualHeight};};matrix.push(...[sample('idle',()=>{}),sample('run',()=>{p.vx=280;}),sample('jump',()=>{p.onGround=false;p.vy=-350;}),sample('fall',()=>{p.onGround=false;p.vy=420;}),sample('shoot',()=>{p.shootFlash=.15;}),sample('guard',()=>{p.guarding=true;}),sample('crouch',()=>{p.crouching=true;})]);}return matrix;});
  assert(states.length===49,'La matriz no cubre las 7 armas en los 7 estados principales.');
  assert(states.filter((item)=>item.tier>0).every((item)=>item.set==='arsenal-animated'&&item.weapon===item.tier&&item.height===230),'Alguna arma mejorada desaparece o cambia de escala en un estado de Zana.');
  assert(states.filter((item)=>item.tier===0).every((item)=>['locomotion','actions'].includes(item.set)),'El arma inicial pierde sus animaciones base.');
  const contact=[];
  for(let level=1;level<=8;level++){
    await startLevel(level);
    const results=await page.evaluate((level)=>{const g=window.__ZT_TEST__.game,p=g.player,list=level===1?g.enemies:level===2?g.level2.enemies:level===3?g.level3.enemies:level===4?g.level4.enemies:g.frontier.enemies,airTypes=['pigeon','fiscal','eel','wasp','censor','frontierAir'],samples=[];const enemies=[...new Map(list.filter((item)=>!item.defeated).map((item)=>[item.type,item])).values()];for(const enemy of enemies){p.health=p.maxHealth;p.invulnerable=0;p.hurtTimer=0;p.guarding=false;p.parryTimer=0;p.x=enemy.x+(enemy.w-p.w)/2;p.y=enemy.y+(enemy.h-p.h)/2;p.onGround=!airTypes.includes(enemy.type);enemy.cooldown=0;const before=p.health;g.resolvePlayerEnemyBodies([enemy],airTypes);samples.push({level,type:enemy.type,before,after:p.health,damage:g.lastDamage.label,invulnerable:p.invulnerable});}return samples;},level);
    for(const result of results)assert(result.after===result.before-1&&result.invulnerable>0,`Nivel ${level}: ${result.type} toca a Zana pero no provoca daño.`);contact.push(...results);
  }
  await startLevel(1);
  const live=await page.evaluate(()=>{const g=window.__ZT_TEST__.game,p=g.player,e=g.enemies.find((item)=>item.type==='roach');g.enemies.forEach((item)=>item.defeated=item!==e);g.setWeaponTier(3,false);p.powerUpFlash=0;p.powerDownFlash=0;p.invulnerable=0;p.health=p.maxHealth;p.x=620;p.y=616-p.h;p.onGround=true;e.defeated=false;e.x=p.x+130;e.originX=e.x;e.y=616-e.h;e.state='hurt';e.hurt=99;e.timer=99;e.cooldown=0;const startX=p.x,before=p.health;let maxX=p.x,runVisual=null;g.input.press('right','qa-live');for(let i=0;i<120;i++){g.step(g.fixedStep);maxX=Math.max(maxX,p.x);if(!runVisual&&p.vx>100&&p.health===before){g.drawGeneratedPlayer(g.ctx);runVisual={pose:p.visualPose,set:p.visualSet,weapon:p.visualFrame};}}g.input.release('right','qa-live');g.draw();return{startX,maxX,endX:p.x,before,after:p.health,runVisual,damage:g.lastDamage.label,tierAfter:g.weaponTier};});
  assert(live.maxX>live.startX+20,'La entrada real de movimiento no desplaza a Zana.');assert(live.after<live.before,'El enemigo no provoca daño dentro del bucle jugable normal.');assert(live.runVisual?.set==='arsenal-animated'&&live.runVisual.weapon===3&&live.runVisual.pose.startsWith('run-'),'El arma IV desaparece durante la entrada real de carrera.');assert(live.tierAfter===0,'El golpe enemigo no devuelve el arsenal al arma inicial.');
  assert(errors.length===0,`Errores de navegador: ${errors.join(' | ')}`);await browser.close();
  const result={ok:failures.length===0,failures,errors,arsenal,states,contact,live,screenshots:fs.readdirSync(out).map((name)=>path.join(out,name))};process.stdout.write(JSON.stringify(result,null,2));if(failures.length)process.exitCode=1;
})().catch((error)=>{console.error(error);process.exitCode=1;});
