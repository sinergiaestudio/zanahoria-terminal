const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

(async()=>{
  const browser=await chromium.launch({headless:true});
  const context=await browser.newContext({viewport:{width:1440,height:900},deviceScaleFactor:1,serviceWorkers:'block'});
  const page=await context.newPage(),failures=[],errors=[],assert=(ok,message)=>{if(!ok)failures.push(message);};
  const out=path.resolve('output','qa-v16');fs.mkdirSync(out,{recursive:true});
  page.on('console',(message)=>{if(message.type()==='error')errors.push(message.text());});page.on('pageerror',(error)=>errors.push(error.message));
  await page.goto('http://127.0.0.1:4177/?qa=v16',{waitUntil:'load'});
  await page.waitForFunction(()=>window.__ZT_TEST__?.game?.art?.zanaArsenal?.complete&&window.__ZT_TEST__.game.art.zanaLocomotion?.complete);
  await page.evaluate(()=>{const t=window.__ZT_TEST__,g=t.game;g.beginIntro('normal',false);g.startPlaying();g.input.reset();g.enemies.forEach((enemy)=>enemy.defeated=true);g.camera.x=0;g.player.x=520;g.player.y=616-g.player.h;g.player.facing=1;});

  const matrix=await page.evaluate(()=>{
    const g=window.__ZT_TEST__.game,p=g.player,rows=[];
    const reset=()=>{p.hurtTimer=0;p.guarding=false;p.crouching=false;p.shootFlash=0;p.specialFlash=0;p.powerUpFlash=0;p.powerDownFlash=0;p.interactingTimer=0;p.grapple=null;p.onGround=true;p.vx=0;p.vy=0;p.aimX=1;p.aimY=0;p.animTime=.002;};
    const sample=(tier,name,setup)=>{reset();g.setWeaponTier(tier,false);p.powerUpFlash=0;setup();g.drawGeneratedPlayer(g.ctx);const muzzle=g.getMuzzlePoint(p,{x:p.aimX,y:p.aimY});return{tier,name,set:p.visualSet,pose:p.visualPose,weapon:p.visualFrame,motion:p.visualMotionFrame,height:p.visualHeight,aimX:p.aimX,aimY:p.aimY,muzzleX:Math.round(muzzle.x-(p.x+p.w/2)),muzzleY:Math.round(muzzle.y-p.y)};};
    for(let tier=0;tier<7;tier++){
      rows.push(sample(tier,'idle',()=>{}));
      for(let frame=0;frame<4;frame++)rows.push(sample(tier,`run-${frame}`,()=>{p.vx=280;p.animTime=frame/11+.002;}));
      rows.push(sample(tier,'idle-shoot',()=>{p.shootFlash=.15;}));
      for(let frame=0;frame<4;frame++)rows.push(sample(tier,`run-shoot-${frame}`,()=>{p.vx=280;p.shootFlash=.15;p.animTime=frame/11+.002;}));
      rows.push(sample(tier,'jump',()=>{p.onGround=false;p.vy=-390;}));
      rows.push(sample(tier,'jump-shoot',()=>{p.onGround=false;p.vy=-390;p.shootFlash=.15;}));
      rows.push(sample(tier,'fall',()=>{p.onGround=false;p.vy=430;}));
      rows.push(sample(tier,'fall-shoot',()=>{p.onGround=false;p.vy=430;p.shootFlash=.15;}));
      rows.push(sample(tier,'crouch',()=>{p.crouching=true;}));
      rows.push(sample(tier,'crouch-shoot',()=>{p.crouching=true;p.shootFlash=.15;}));
      rows.push(sample(tier,'run-up-shoot',()=>{p.vx=280;p.shootFlash=.15;p.aimX=.707;p.aimY=-.707;}));
      rows.push(sample(tier,'jump-up-shoot',()=>{p.onGround=false;p.vy=-390;p.shootFlash=.15;p.aimX=.707;p.aimY=-.707;}));
      rows.push(sample(tier,'fall-down-shoot',()=>{p.onGround=false;p.vy=430;p.shootFlash=.15;p.aimX=.707;p.aimY=.707;}));
      rows.push(sample(tier,'guard',()=>{p.guarding=true;}));
      rows.push(sample(tier,'hurt',()=>{p.hurtTimer=.3;}));
      rows.push(sample(tier,'grapple',()=>{p.grapple={x:p.x+70,y:p.y-130};p.onGround=false;p.vy=40;}));
    }
    return rows;
  });
  assert(matrix.length===154,'La matriz no cubre 22 estados para cada una de las 7 armas.');
  for(const row of matrix){
    if(row.name.startsWith('run-shoot-'))assert(row.pose?.startsWith('run-')&&row.pose.endsWith('-shoot'),`Arma ${row.tier+1}: disparar corriendo reemplaza la carrera (${row.pose}).`);
    if(!['guard','hurt','grapple'].includes(row.name))assert(row.set==='arsenal-animated'&&row.weapon===row.tier,`Arma ${row.tier+1}/${row.name}: el equipo no acompaña el cuerpo.`);
    assert(row.height>170&&row.height<=235,`Arma ${row.tier+1}/${row.name}: escala corporal fuera de rango (${row.height}).`);
    if(!['guard','hurt','grapple'].includes(row.name)){const diagonal=Math.abs(row.aimY)>.2;assert(row.muzzleX>(diagonal?50:110)&&row.muzzleY>-130&&row.muzzleY<175,`Arma ${row.tier+1}/${row.name}: cañón desalineado (${row.muzzleX}, ${row.muzzleY}).`);}
  }

  for(let tier=0;tier<7;tier++){
    const data=await page.evaluate((tier)=>{const g=window.__ZT_TEST__.game,p=g.player;g.setWeaponTier(tier,false);p.powerUpFlash=0;p.powerDownFlash=0;p.hurtTimer=0;p.guarding=false;p.specialFlash=0;p.interactingTimer=0;p.grapple=null;p.onGround=true;p.crouching=false;p.vx=280;p.vy=0;p.aimX=1;p.aimY=0;p.shootFlash=.15;p.animTime=.19;g.draw();return{png:g.canvas.toDataURL('image/png'),pose:p.visualPose,set:p.visualSet,weapon:p.visualFrame};},tier);
    assert(data.pose?.startsWith('run-')&&data.pose.endsWith('-shoot'),`Captura arma ${tier+1}: no conserva carrera y disparo.`);
    fs.writeFileSync(path.join(out,`weapon-${tier+1}-run-shoot.png`),Buffer.from(data.png.split(',')[1],'base64'));
  }

  for(const shooting of [false,true]){
    const sheet=await page.evaluate((shooting)=>{const g=window.__ZT_TEST__.game,p=g.player,tileW=260,tileH=250,sheet=document.createElement('canvas');sheet.width=tileW*7;sheet.height=tileH*4;const c=sheet.getContext('2d');for(let tier=0;tier<7;tier++){for(let frame=0;frame<4;frame++){g.setWeaponTier(tier,false);p.powerUpFlash=0;p.powerDownFlash=0;p.hurtTimer=0;p.guarding=false;p.specialFlash=0;p.interactingTimer=0;p.grapple=null;p.x=520;p.y=616-p.h;p.onGround=true;p.crouching=false;p.vx=280;p.vy=0;p.aimX=1;p.aimY=0;p.shootFlash=shooting?.15:0;p.animTime=frame/11+.002;g.camera.x=0;g.draw();const center=p.x-g.camera.x+p.w/2,bottom=p.y+p.h+4;c.drawImage(g.canvas,center-tileW/2,bottom-tileH,tileW,tileH,tier*tileW,frame*tileH,tileW,tileH);c.fillStyle='rgba(5,5,12,.78)';c.fillRect(tier*tileW+8,frame*tileH+8,92,25);c.fillStyle='#fff';c.font='700 14px sans-serif';c.fillText(`ARMA ${tier+1} · F${frame+1}`,tier*tileW+14,frame*tileH+26);}}return sheet.toDataURL('image/png');},shooting);
    fs.writeFileSync(path.join(out,shooting?'all-weapons-run-shoot-cycle.png':'all-weapons-run-cycle.png'),Buffer.from(sheet.split(',')[1],'base64'));
  }

  const stateSheet=await page.evaluate(()=>{const g=window.__ZT_TEST__.game,p=g.player,names=['idle','run-shoot','jump-shoot','jump-up-shoot','fall-down-shoot','crouch-shoot','guard','hurt'],tileW=260,tileH=250,sheet=document.createElement('canvas');sheet.width=tileW*7;sheet.height=tileH*names.length;const c=sheet.getContext('2d');for(let tier=0;tier<7;tier++){for(let index=0;index<names.length;index++){const name=names[index];g.setWeaponTier(tier,false);p.powerUpFlash=0;p.powerDownFlash=0;p.hurtTimer=0;p.guarding=false;p.specialFlash=0;p.interactingTimer=0;p.grapple=null;p.x=520;p.y=616-p.h;p.onGround=true;p.crouching=false;p.vx=0;p.vy=0;p.aimX=1;p.aimY=0;p.shootFlash=0;p.animTime=.19;if(name.includes('run'))p.vx=280;if(name.includes('jump')){p.onGround=false;p.vy=-390;}if(name.includes('fall')){p.onGround=false;p.vy=430;}if(name.includes('crouch'))p.crouching=true;if(name.includes('shoot'))p.shootFlash=.15;if(name.includes('up')){p.aimX=.707;p.aimY=-.707;}if(name.includes('down')){p.aimX=.707;p.aimY=.707;}if(name==='guard')p.guarding=true;if(name==='hurt')p.hurtTimer=.3;g.camera.x=0;g.draw();const center=p.x-g.camera.x+p.w/2,bottom=p.y+p.h+4;c.drawImage(g.canvas,center-tileW/2,bottom-tileH,tileW,tileH,tier*tileW,index*tileH,tileW,tileH);c.fillStyle='rgba(5,5,12,.82)';c.fillRect(tier*tileW+7,index*tileH+7,190,25);c.fillStyle='#fff';c.font='700 13px sans-serif';c.fillText(`A${tier+1} · ${name.toUpperCase()}`,tier*tileW+13,index*tileH+25);}}return sheet.toDataURL('image/png');});
  fs.writeFileSync(path.join(out,'all-weapons-state-matrix.png'),Buffer.from(stateSheet.split(',')[1],'base64'));

  await page.evaluate(()=>{const g=window.__ZT_TEST__.game,p=g.player;g.setWeaponTier(0,false);p.powerUpFlash=0;p.powerDownFlash=0;p.energy=100;p.x=420;p.y=616-p.h;p.onGround=true;p.vx=0;p.shootCooldown=0;p.animTime=0;g.input.reset();});
  await page.keyboard.down('ArrowRight');await page.keyboard.down('KeyS');await page.waitForTimeout(260);
  const live=await page.evaluate(()=>{const g=window.__ZT_TEST__.game,p=g.player;g.drawGeneratedPlayer(g.ctx);return{x:p.x,vx:p.vx,pose:p.visualPose,set:p.visualSet,shoot:p.shootFlash,muzzle:{x:p.muzzleX,y:p.muzzleY},bullets:g.bullets.items.filter((item)=>item.active).length};});
  await page.keyboard.up('KeyS');await page.keyboard.up('ArrowRight');
  assert(live.x>430&&live.vx>80,'La combinación real Flecha derecha + S no mueve a Zana.');
  assert(live.pose?.startsWith('run-')&&live.pose.endsWith('-shoot')&&live.set==='arsenal-animated','La pistola base vuelve a una pose quieta al disparar corriendo.');
  assert(live.bullets>0,'La combinación real de carrera y disparo no crea proyectiles.');

  const mobile=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1,serviceWorkers:'block'}),mobilePage=await mobile.newPage(),mobileErrors=[];
  mobilePage.on('console',(message)=>{if(message.type()==='error')mobileErrors.push(message.text());});mobilePage.on('pageerror',(error)=>mobileErrors.push(error.message));
  await mobilePage.goto('http://127.0.0.1:4177/?qa=v16-mobile',{waitUntil:'load'});await mobilePage.waitForFunction(()=>window.__ZT_TEST__?.game?.art?.zanaArsenal?.complete);
  const mobileResult=await mobilePage.evaluate(()=>{const t=window.__ZT_TEST__,g=t.game;g.beginIntro('normal',false);g.startPlaying();g.enemies.forEach((enemy)=>enemy.defeated=true);g.setWeaponTier(5,false);const p=g.player;p.powerUpFlash=0;p.x=520;p.y=616-p.h;p.onGround=true;p.vx=280;p.shootFlash=.15;p.aimX=1;p.aimY=0;p.animTime=.19;g.draw();return{pose:p.visualPose,set:p.visualSet,weapon:p.visualFrame,controls:getComputedStyle(document.querySelector('.touch-controls')).display};});
  assert(mobileResult.pose?.startsWith('run-')&&mobileResult.pose.endsWith('-shoot')&&mobileResult.weapon===5,'En móvil, el arma VI no conserva carrera y disparo.');
  assert(mobileResult.controls!=='none','Los controles táctiles no aparecen en móvil horizontal.');
  assert(errors.length===0&&mobileErrors.length===0,`Errores de navegador: ${[...errors,...mobileErrors].join(' | ')}`);
  await mobile.close();await browser.close();
  const result={ok:failures.length===0,failures,errors:[...errors,...mobileErrors],states:matrix.length,live,mobile:mobileResult,screenshots:fs.readdirSync(out).map((name)=>path.join(out,name))};process.stdout.write(JSON.stringify(result,null,2));if(failures.length)process.exitCode=1;
})().catch((error)=>{console.error(error);process.exitCode=1;});
