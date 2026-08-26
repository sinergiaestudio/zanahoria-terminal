const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

(async()=>{
  const browser=await chromium.launch({headless:true});
  const failures=[],errors=[],assert=(condition,message)=>{if(!condition)failures.push(message);};
  const out=path.resolve('output','qa-v17');fs.mkdirSync(out,{recursive:true});
  const context=await browser.newContext({viewport:{width:1440,height:900},deviceScaleFactor:1,serviceWorkers:'block'});
  const page=await context.newPage();
  page.on('console',(message)=>{if(message.type()==='error')errors.push(message.text());});
  page.on('pageerror',(error)=>errors.push(error.message));
  await page.goto('http://127.0.0.1:4177/?qa=v17',{waitUntil:'load'});
  await page.waitForFunction(()=>window.__ZT_TEST__?.game?.art?.zanaArsenal?.complete);

  const weaponProfiles=await page.evaluate(()=>{
    const g=window.__ZT_TEST__.game;g.beginIntro('normal',false);g.startPlaying();g.input.reset();g.enemies.forEach((enemy)=>enemy.defeated=true);
    return Array.from({length:7},(_,tier)=>{
      g.setWeaponTier(tier,false);g.bullets.clear();const p=g.player;p.energy=100;p.shootCooldown=0;p.guarding=false;p.vx=0;p.aimX=1;p.aimY=0;g.playerShoot();
      const bullets=g.bullets.items.filter((item)=>item.active);
      return{tier:tier+1,id:g.weapon.id,role:g.weapon.role,kind:g.weapon.kind,count:bullets.length,cooldown:g.weapon.cooldown,damage:g.weapon.damage,volley:Number((g.weapon.damage*bullets.length).toFixed(2)),life:g.weapon.life,speed:g.weapon.speed,pierce:g.weapon.pierce||0,explosion:g.weapon.explosionRadius||0,burn:g.weapon.burn||0};
    });
  });
  assert(new Set(weaponProfiles.map((item)=>item.kind)).size===7,'Las siete armas no poseen siete firmas de proyectil distintas.');
  assert(weaponProfiles.map((item)=>item.count).join(',')==='1,2,3,1,3,1,7','La cantidad por disparo no diferencia 1/2/3/cohete/llama/rayo/onda.');
  assert(new Set(weaponProfiles.map((item)=>item.cooldown)).size===7,'Las siete armas repiten cadencia.');
  assert(weaponProfiles[3].explosion>=190&&weaponProfiles[4].burn>0&&weaponProfiles[5].pierce>=9&&weaponProfiles[6].explosion>=220,'Cohete, llama, rayo u onda carecen de su propiedad especial.');
  assert(weaponProfiles.every((item)=>item.role),'El HUD no puede explicar la función de alguna arma.');

  const downgrade=await page.evaluate(()=>{
    const g=window.__ZT_TEST__.game,rows=[];
    for(let tier=0;tier<7;tier++){g.setWeaponTier(tier,false);g.player.health=g.player.maxHealth;g.player.invulnerable=0;g.player.defeated=false;g.damagePlayer(1,g.player.x+200,'QA IMPACTO');rows.push({from:tier,to:g.weaponTier});}
    return rows;
  });
  for(const row of downgrade)assert(row.to===Math.max(0,row.from-2),`Impacto desde rango ${row.from+1}: bajó a ${row.to+1}, no dos rangos.`);

  const level4Rewards=await page.evaluate(()=>{const t=window.__ZT_TEST__,g=t.game;t.startLevel4();const rewards=g.level4.pickups.reduce((acc,item)=>{acc[item.reward]=(acc[item.reward]||0)+1;return acc;},{});return{rewards,pacing:g.level4.getState().pacing};});
  assert(level4Rewards.rewards.upgrade>=6,'El Nivel 4 no ofrece los seis ascensos necesarios para llegar al máximo.');
  assert(level4Rewards.pacing.directorSprint>=100&&level4Rewards.pacing.elevatorSeconds<12,'El Nivel 4 conserva los tramos muertos y el ascensor largo.');

  const lateLevels=[];
  for(const level of [5,6,7,8]){
    const audit=await page.evaluate((level)=>{
      const t=window.__ZT_TEST__,g=t.game;t.startFrontier(level);g.frontier.start();g.input.reset();
      const state=g.frontier.getState(),enemy=g.frontier.enemies.find((item)=>item.type==='frontierAir');g.frontier.enemies.forEach((item)=>{item.defeated=item!==enemy;});enemy.defeated=false;enemy.x=g.player.x+420;enemy.originX=enemy.x;enemy.timer=0;enemy.state='telegraph';g.bullets.clear();g.frontier.updateEnemies(.016);const enemyShot=g.bullets.items.find((item)=>item.active)?.kind||'';
      g.frontier.enemies.forEach((item)=>item.defeated=true);const patterns=[];for(let i=0;i<3;i++){g.frontier.boss.active=true;g.frontier.boss.state='idle';g.frontier.boss.timer=0;g.frontier.updateBoss(.016);patterns.push(g.frontier.boss.pattern);g.frontier.boss.timer=0;g.frontier.updateBoss(.016);}
      g.setWeaponTier(0,false);for(const item of g.frontier.pickups.filter((entry)=>entry.reward==='upgrade')){item.collected=false;g.player.x=item.x;g.player.y=item.y;g.updateCollectibles();}
      g.frontier.debugSkip(2);g.frontier.draw(g.ctx);
      return{level,state,enemyShot,patterns,tierAfterPickups:g.weaponTier,mechanisms:g.frontier.mechanisms.length,image:g.canvas.toDataURL('image/png')};
    },level);
    fs.writeFileSync(path.join(out,`level-${level}-challenge.png`),Buffer.from(audit.image.split(',')[1],'base64'));delete audit.image;lateLevels.push(audit);
    assert(audit.state.worldWidth>=15000&&audit.state.worldWidth<=17000,`El Nivel ${level} no quedó en la nueva duración concentrada.`);
    assert(audit.state.pickups.upgrades===6&&audit.tierAfterPickups===6,`El Nivel ${level} no permite alcanzar el poder VII con exploración.`);
    assert(new Set(audit.patterns).size===3,`El jefe del Nivel ${level} repite su mismo ataque.`);
    assert(audit.state.challenge.name,`El Nivel ${level} no declara su mecánica propia.`);
  }
  assert(new Set(lateLevels.map((item)=>item.enemyShot)).size===4,'Los enemigos aéreos tardíos siguen disparando lo mismo.');
  assert(new Set(lateLevels.map((item)=>item.patterns.join('|'))).size===4,'Los cuatro jefes tardíos siguen compartiendo secuencia.');
  assert(new Set(lateLevels.map((item)=>item.state.challenge.name)).size===4,'Los niveles tardíos no tienen desafíos propios.');

  for(const level of [5,6,7,8]){
    await page.evaluate((level)=>{const t=window.__ZT_TEST__,g=t.game;t.startFrontier(level);g.frontier.start();t.showFrontierBoss('idle');g.frontier.boss.timer=0;g.frontier.updateBoss(.016);g.frontier.draw(g.ctx);},level);
    await page.screenshot({path:path.join(out,`level-${level}-boss-pattern.png`)});
  }

  const mobile=await browser.newContext({viewport:{width:844,height:390},deviceScaleFactor:1,hasTouch:true,isMobile:true,serviceWorkers:'block'});
  const mobilePage=await mobile.newPage(),mobileErrors=[];mobilePage.on('console',(message)=>{if(message.type()==='error')mobileErrors.push(message.text());});mobilePage.on('pageerror',(error)=>mobileErrors.push(error.message));
  await mobilePage.goto('http://127.0.0.1:4177/?qa=v17-mobile',{waitUntil:'load'});await mobilePage.waitForFunction(()=>window.__ZT_TEST__?.game);
  const mobileState=await mobilePage.evaluate(()=>{const t=window.__ZT_TEST__,g=t.game;t.startFrontier(8);g.frontier.start();g.setWeaponTier(6,false);g.player.powerUpFlash=0;g.player.x=620;g.player.y=616-g.player.h;g.draw();return{touch:!document.getElementById('touchControls').classList.contains('is-hidden'),actions:document.querySelectorAll('.touch-actions [data-action]').length,weapon:{tier:g.weaponTier+1,shots:g.weapon.spread.length,kind:g.weapon.kind}};});
  await mobilePage.screenshot({path:path.join(out,'mobile-level-8-power-vii.png')});await mobile.close();
  assert(mobileState.touch&&mobileState.actions>=4,'La revisión móvil perdió stick o acciones.');
  assert(mobileState.weapon.tier===7&&mobileState.weapon.shots===7,'El Poder VII no se expone correctamente en móvil.');
  assert(errors.length===0&&mobileErrors.length===0,`Errores de navegador: ${[...errors,...mobileErrors].join(' | ')}`);

  await browser.close();
  const result={ok:failures.length===0,failures,errors:[...errors,...mobileErrors],weaponProfiles,downgrade,level4Rewards,lateLevels,mobile:mobileState,screenshots:fs.readdirSync(out).map((name)=>path.join(out,name))};
  process.stdout.write(JSON.stringify(result,null,2));if(failures.length)process.exitCode=1;
})().catch((error)=>{console.error(error);process.exitCode=1;});
