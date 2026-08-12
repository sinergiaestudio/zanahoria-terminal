const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

(async()=>{
  const browser=await chromium.launch({headless:true});
  const failures=[],errors=[],assert=(condition,message)=>{if(!condition)failures.push(message);};
  const out=path.resolve('output','qa-v12');fs.mkdirSync(out,{recursive:true});
  const context=await browser.newContext({viewport:{width:1440,height:900},deviceScaleFactor:1});
  const page=await context.newPage();
  page.on('console',(message)=>{if(message.type()==='error')errors.push(message.text());});
  page.on('pageerror',(error)=>errors.push(error.message));
  await page.goto('http://127.0.0.1:4177/?qa=v12',{waitUntil:'load'});
  await page.click('#pressStart');
  await page.waitForFunction(()=>window.__ZT_TEST__?.game?.art?.zanaActions?.complete&&window.__ZT_TEST__?.game?.art?.zanaArsenal?.complete);

  const map=await page.evaluate(()=>{
    const {game,ui}=window.__ZT_TEST__;game.completedLevels.clear();game.unlockedLevels=new Set([1,2,3,4]);ui.showWorldMap(game);
    const nodes=[...document.querySelectorAll('.map-node')].map((node)=>{const r=node.getBoundingClientRect();return{level:Number(node.dataset.levelSelect||node.dataset.futureLevel),future:node.classList.contains('future'),x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2),disabled:node.disabled};});
    return{nodes,current:document.querySelectorAll('[data-level-select]').length,future:document.querySelectorAll('[data-future-level]').length,paths:document.querySelectorAll('.campaign-route-rail path').length,background:getComputedStyle(document.getElementById('worldMapScreen')).backgroundImage,brief:document.getElementById('worldMapBrief').textContent};
  });
  assert(map.nodes.length===8&&map.current===8&&map.future===0,'El mapa no muestra los ocho niveles jugables de la campaña completa.');
  assert(map.nodes.filter((node)=>node.level>=5).every((node)=>node.disabled),'Los destinos posteriores al Nivel 4 deben permanecer bloqueados hasta progresar.');
  assert(map.paths===3&&map.background.includes('campaign-path-v3.webp'),'El selector no usa la nueva ruta continua.');
  assert(new Set(map.nodes.map((node)=>`${node.x}:${node.y}`)).size===8,'Hay nodos de campaña superpuestos.');
  await page.screenshot({path:path.join(out,'01-campaign-path-eight-destinations.png')});

  const poseAudit=await page.evaluate(()=>{
    const {game}=window.__ZT_TEST__;game.beginIntro('normal',false);game.startPlaying();
    game.enemies.forEach((enemy)=>enemy.defeated=true);game.camera.x=0;
    const p=game.player;p.x=500;p.onGround=true;p.vx=0;p.vy=0;p.facing=1;p.y=game.checkpoint.y;p.invulnerable=0;
    const reset=()=>{p.interactingTimer=0;p.hurtTimer=0;p.guarding=false;p.specialFlash=0;p.shootFlash=0;p.crouching=false;p.grapple=null;p.powerUpFlash=0;p.powerDownFlash=0;p.onGround=true;p.vx=0;p.vy=0;game.weaponTier=0;};
    const sample=(name,setup)=>{reset();setup();game.drawGeneratedPlayer(game.ctx);return{name,set:p.visualSet,frame:p.visualFrame,scale:p.visualScale,height:p.visualHeight,body:p.visualBodyHeight,bottomOffset:p.visualBottom-(p.y+p.h)};};
    const states=[
      sample('idle',()=>{}),
      sample('run',()=>{p.vx=260;}),
      sample('jump',()=>{p.onGround=false;p.vy=-300;}),
      sample('shoot',()=>{p.shootFlash=.2;}),
      sample('guard',()=>{p.guarding=true;}),
      sample('interact',()=>{p.interactingTimer=.2;}),
      sample('special',()=>{p.specialFlash=.2;}),
      sample('crouch',()=>{p.crouching=true;})
    ];
    const arsenal=[];
    for(let tier=0;tier<7;tier++)arsenal.push(sample(`arsenal-${tier+1}`,()=>{game.weaponTier=tier;p.shootFlash=.2;if(tier===6)p.powerUpFlash=.2;}));
    return{states,arsenal};
  });
  const uprightActions=poseAudit.states.filter((pose)=>['shoot','guard','interact','special'].includes(pose.name)),idle=poseAudit.states.find((pose)=>pose.name==='idle');
  assert(uprightActions.every((pose)=>Math.abs(pose.height-230)<=2&&pose.body===230)&&Math.abs(idle.height-230)<=4&&idle.body===230,'Las poses erguidas no comparten la escala corporal canónica.');
  assert(poseAudit.states.every((pose)=>pose.bottomOffset===4),'Alguna pose base no conserva la misma línea de piso.');
  assert(poseAudit.states.filter((pose)=>['idle','run','jump'].includes(pose.name)).every((pose)=>Math.abs(pose.scale-.7)<.0001),'La locomoción cambia de escala entre cuadros.');
  assert(poseAudit.states.find((pose)=>pose.name==='crouch').height===210,'Agacharse no conserva la reducción prevista por postura.');
  assert(poseAudit.arsenal.every((pose)=>pose.body===230&&pose.height===230&&Math.abs(pose.bottomOffset-4)<=3),'Algún nivel de arma cambia el cuerpo o despega a Zana del piso.');
  assert(poseAudit.arsenal.filter((pose)=>pose.set==='arsenal-animated').length===6,'El arsenal mejorado no permanece integrado en el modelo completo animado de Zana.');

  const capturePose=async(name,setup)=>{
    const data=await page.evaluate((state)=>{const g=window.__ZT_TEST__.game,p=g.player;p.interactingTimer=0;p.hurtTimer=0;p.guarding=false;p.specialFlash=0;p.shootFlash=0;p.crouching=false;p.grapple=null;p.powerUpFlash=0;p.powerDownFlash=0;p.onGround=true;p.vx=0;p.vy=0;g.weaponTier=0;if(state==='shoot')p.shootFlash=.3;if(state==='guard')p.guarding=true;if(state==='arsenal'){g.weaponTier=3;p.shootFlash=.3;}g.draw();return g.canvas.toDataURL('image/png');},setup);
    fs.writeFileSync(path.join(out,`02-zana-${name}.png`),Buffer.from(data.split(',')[1],'base64'));
  };
  await capturePose('idle','idle');await capturePose('shoot','shoot');await capturePose('guard','guard');await capturePose('arsenal','arsenal');

  const level4=await page.evaluate(()=>{const t=window.__ZT_TEST__,g=t.game;t.startLevel4();g.level4.start();const p=g.player;p.y=g.checkpoint.y;p.onGround=true;p.vx=0;p.shootFlash=0;p.guarding=true;g.level4.drawPlayer(g.ctx);return{height:p.visualHeight,scale:p.visualScale,body:p.visualBodyHeight,bottomOffset:p.visualBottom-(p.y+p.h),set:p.visualSet};});
  assert(Math.abs(level4.height-230)<.0001&&level4.body===230&&level4.bottomOffset===4&&level4.set==='level4-action','El atlas exclusivo del Nivel 4 no respeta la escala corporal o la línea de piso de Zana.');

  await context.close();
  const mobile=await browser.newContext({viewport:{width:915,height:412},screen:{width:915,height:412},isMobile:true,hasTouch:true,deviceScaleFactor:1,userAgent:'Mozilla/5.0 (Linux; Android 14; Mobile) AppleWebKit/537.36 Chrome/126 Mobile Safari/537.36'});
  const phone=await mobile.newPage();phone.on('console',(message)=>{if(message.type()==='error')errors.push(message.text());});phone.on('pageerror',(error)=>errors.push(error.message));
  await phone.goto('http://127.0.0.1:4177/?qa=v12-mobile',{waitUntil:'load'});await phone.click('#pressStart');
  const mobileMap=await phone.evaluate(()=>{const t=window.__ZT_TEST__;t.ui.showWorldMap(t.game);const stage=document.querySelector('.game-stage').getBoundingClientRect();const nodes=[...document.querySelectorAll('.map-node')].map((node)=>{const r=node.getBoundingClientRect();return{left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width};});return{stage,nodes};});
  assert(mobileMap.nodes.length===8&&mobileMap.nodes.every((node)=>node.left>=mobileMap.stage.left&&node.right<=mobileMap.stage.right&&node.top>=mobileMap.stage.top&&node.bottom<=mobileMap.stage.bottom),'Algún destino sale del mapa en teléfono horizontal.');
  assert(mobileMap.nodes.every((node)=>node.width<=78),'Los nodos del mapa vuelven a tapar el escenario en teléfono.');
  await phone.screenshot({path:path.join(out,'03-mobile-campaign-path.png'),fullPage:true});
  await mobile.close();

  assert(errors.length===0,`Errores de navegador: ${errors.join(' | ')}`);
  await browser.close();
  const result={ok:failures.length===0,failures,errors,map,poseAudit,level4,mobileMap,screenshots:fs.readdirSync(out).map((name)=>path.join(out,name))};
  process.stdout.write(JSON.stringify(result,null,2));if(failures.length)process.exitCode=1;
})().catch((error)=>{console.error(error);process.exitCode=1;});
