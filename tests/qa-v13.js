const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

(async()=>{
  const browser=await chromium.launch({headless:true});
  const failures=[],errors=[],assert=(condition,message)=>{if(!condition)failures.push(message);};
  const close=(a,b,t=.0001)=>Math.abs(a-b)<=t;
  const out=path.resolve('output','qa-v13');fs.mkdirSync(out,{recursive:true});
  const context=await browser.newContext({viewport:{width:1440,height:900},deviceScaleFactor:1});
  const page=await context.newPage();
  page.on('console',(message)=>{if(message.type()==='error')errors.push(message.text());});
  page.on('pageerror',(error)=>errors.push(error.message));
  await page.goto('http://127.0.0.1:4177/?qa=v13',{waitUntil:'load'});await page.click('#pressStart');
  await page.waitForFunction(()=>{const a=window.__ZT_TEST__?.game?.art;return a?.zanaLocomotion?.complete&&a?.zanaActions?.complete&&a?.zanaArsenal?.complete;});

  const globalAudit=await page.evaluate(()=>{
    const {game:g}=window.__ZT_TEST__;g.beginIntro('normal',false);g.startPlaying();g.camera.x=0;
    const p=g.player,oldShadow=window.ZT.draw.shadow;window.ZT.draw.shadow=()=>{};
    const reset=()=>{g.state='playing';g.weaponTier=0;p.x=130-p.w/2;p.y=245-p.h-4;p.onGround=true;p.vx=0;p.vy=0;p.animTime=0;p.facing=1;p.aimY=0;p.interactingTimer=0;p.hurtTimer=0;p.guarding=false;p.specialFlash=0;p.shootFlash=0;p.crouching=false;p.grapple=null;p.landSquash=0;p.powerUpFlash=0;p.powerDownFlash=0;p.invulnerable=0;};
    const renderSheet=(variants)=>{const cols=4,cw=260,ch=270,rows=Math.ceil(variants.length/cols),canvas=document.createElement('canvas');canvas.width=cols*cw;canvas.height=rows*ch;const ctx=canvas.getContext('2d'),metrics=[];
      variants.forEach((variant,index)=>{const col=index%cols,row=Math.floor(index/cols);ctx.save();ctx.translate(col*cw,row*ch);ctx.fillStyle='#24262c';ctx.fillRect(0,0,cw,ch);ctx.strokeStyle='#687180';ctx.strokeRect(.5,.5,cw-1,ch-1);ctx.strokeStyle='rgba(199,255,57,.45)';ctx.beginPath();ctx.moveTo(12,245.5);ctx.lineTo(cw-12,245.5);ctx.stroke();reset();variant.setup();g.drawGeneratedPlayer(ctx);ctx.fillStyle='#fff5d9';ctx.font='700 12px Segoe UI';ctx.fillText(variant.name,10,18);ctx.fillStyle='#45e7ff';ctx.font='700 10px Segoe UI';ctx.fillText(`${p.visualSet} f${p.visualFrame} · s${p.visualScale.toFixed(3)} · h${p.visualHeight.toFixed(1)}`,10,34);ctx.restore();metrics.push({name:variant.name,set:p.visualSet,frame:p.visualFrame,scale:p.visualScale,height:p.visualHeight,body:p.visualBodyHeight,bottom:p.visualBottom-(p.y+p.h)});});return{metrics,image:canvas.toDataURL('image/png')};};
    const locomotion=renderSheet([
      {name:'idle A',setup:()=>{p.animTime=.01;}},{name:'idle B',setup:()=>{p.animTime=1.1;}},{name:'run 1',setup:()=>{p.vx=260;p.animTime=.01;}},{name:'run 2',setup:()=>{p.vx=260;p.animTime=.1;}},
      {name:'run 3',setup:()=>{p.vx=260;p.animTime=.19;}},{name:'jump up',setup:()=>{p.onGround=false;p.vy=-300;}},{name:'jump down',setup:()=>{p.onGround=false;p.vy=300;}},{name:'grapple',setup:()=>{p.grapple={id:'audit'};}}
    ]);
    const actions=renderSheet([
      {name:'crouch',setup:()=>{p.crouching=true;}},{name:'shoot',setup:()=>{p.shootFlash=.2;}},{name:'shoot up',setup:()=>{p.shootFlash=.2;p.aimY=-.8;}},{name:'shoot down',setup:()=>{p.shootFlash=.2;p.aimY=.8;}},
      {name:'guard',setup:()=>{p.guarding=true;}},{name:'hurt',setup:()=>{p.hurtTimer=.2;}},{name:'special',setup:()=>{p.specialFlash=.2;}},{name:'interact',setup:()=>{p.interactingTimer=.2;}}
    ]);
    const arsenalVariants=Array.from({length:7},(_,tier)=>({name:`weapon ${tier+1}`,setup:()=>{g.weaponTier=tier;p.powerUpFlash=.2;}}));
    arsenalVariants.push({name:'power down',setup:()=>{p.powerDownFlash=.2;}});const arsenal=renderSheet(arsenalVariants);
    window.ZT.draw.shadow=oldShadow;return{locomotion,actions,arsenal};
  });
  for(const [name,data] of Object.entries(globalAudit)){fs.writeFileSync(path.join(out,`01-global-${name}.png`),Buffer.from(data.image.split(',')[1],'base64'));delete data.image;}
  assert(new Set(globalAudit.locomotion.metrics.map((item)=>item.frame)).size===8,'La auditoría no cubrió los ocho cuadros de locomoción.');
  assert(globalAudit.locomotion.metrics.every((item)=>item.set==='locomotion'&&close(item.scale,.7)&&item.bottom===4&&item.body===230),'La locomoción global cambia de escala, cuerpo o línea de piso.');
  assert(JSON.stringify(globalAudit.actions.metrics.map((item)=>item.frame))===JSON.stringify([0,1,2,3,4,5,6,7]),'La auditoría no cubrió las ocho acciones globales.');
  assert(globalAudit.actions.metrics.every((item)=>item.set==='actions'&&item.body===230&&item.bottom===4),'Alguna acción global altera el cuerpo o la línea de piso.');
  const actionExpected=[210,230,230,230,230,230,230,230];assert(globalAudit.actions.metrics.every((item,index)=>close(item.height,actionExpected[index])),'Alguna acción global perdió su calibración anatómica.');
  assert(globalAudit.arsenal.metrics.every((item)=>item.set==='arsenal'&&close(item.scale,230/316)&&item.body===230&&item.bottom===4),'El arsenal cambia de escala entre armas.');

  const levelBaselines=[];
  for(const level of [1,2,3,4]){
    const baseline=await page.evaluate((n)=>{const t=window.__ZT_TEST__,g=t.game;if(n===1){g.beginIntro('normal',false);g.startPlaying();}else if(n===2){t.startLevel2();g.level2.start();}else if(n===3){t.startLevel3();g.level3.start();}else{t.startLevel4();g.level4.start();}const p=g.player;p.onGround=true;p.vx=0;p.shootFlash=0;p.guarding=false;p.specialFlash=0;p.powerUpFlash=0;p.powerDownFlash=0;p.animTime=0;if(n===4)g.level4.drawPlayer(g.ctx);else g.drawGeneratedPlayer(g.ctx);return{level:n,set:p.visualSet,frame:p.visualFrame,scale:p.visualScale,height:p.visualHeight,body:p.visualBodyHeight,bottom:p.visualBottom-(p.y+p.h)};},level);levelBaselines.push(baseline);
  }
  assert(levelBaselines.every((item)=>Math.abs(item.height-230)<=4&&item.body===230&&item.bottom===4),'Zana no conserva la referencia corporal y el mismo piso entre los cuatro niveles.');

  await page.waitForFunction(()=>window.__ZT_TEST__.game.level4.art.zana?.complete);
  const level4Audit=await page.evaluate(()=>{
    const t=window.__ZT_TEST__,g=t.game,oldShadow=window.ZT.draw.shadow;window.ZT.draw.shadow=()=>{};t.startLevel4();g.level4.start();g.camera.x=0;const p=g.player;
    const variants=[
      {name:'idle',setup:()=>{}},{name:'run',setup:()=>{p.vx=260;}},{name:'shoot I',setup:()=>{p.shootFlash=.2;}},{name:'guard',setup:()=>{p.guarding=true;}},
      {name:'jump',setup:()=>{p.onGround=false;p.vy=-280;}},{name:'interact',setup:()=>{p.interactingTimer=.2;}},{name:'special',setup:()=>{p.specialFlash=.2;}},{name:'weapon II',setup:()=>{g.weaponTier=1;p.shootFlash=.2;}},
      {name:'weapon III',setup:()=>{g.weaponTier=2;p.shootFlash=.2;}},{name:'weapon IV',setup:()=>{g.weaponTier=3;p.shootFlash=.2;}},{name:'weapon V',setup:()=>{g.weaponTier=4;p.shootFlash=.2;}},{name:'weapon VI',setup:()=>{g.weaponTier=5;p.shootFlash=.2;}},
      {name:'weapon VII',setup:()=>{g.weaponTier=6;p.shootFlash=.2;}},{name:'ending',setup:()=>{g.state='level4Ending';}}
    ];
    const cols=5,cw=280,ch=290,canvas=document.createElement('canvas');canvas.width=cols*cw;canvas.height=Math.ceil(variants.length/cols)*ch;const ctx=canvas.getContext('2d'),metrics=[];
    const reset=()=>{g.state='level4';g.weaponTier=0;p.x=140-p.w/2;p.y=260-p.h-4;p.onGround=true;p.vx=0;p.vy=0;p.animTime=0;p.facing=1;p.aimY=0;p.interactingTimer=0;p.hurtTimer=0;p.guarding=false;p.specialFlash=0;p.shootFlash=0;p.crouching=false;p.grapple=null;p.landSquash=0;p.powerUpFlash=0;p.powerDownFlash=0;p.invulnerable=0;};
    variants.forEach((variant,index)=>{const col=index%cols,row=Math.floor(index/cols);ctx.save();ctx.translate(col*cw,row*ch);ctx.fillStyle='#24262c';ctx.fillRect(0,0,cw,ch);ctx.strokeStyle='#687180';ctx.strokeRect(.5,.5,cw-1,ch-1);ctx.strokeStyle='rgba(199,255,57,.45)';ctx.beginPath();ctx.moveTo(12,260.5);ctx.lineTo(cw-12,260.5);ctx.stroke();reset();variant.setup();g.level4.drawPlayer(ctx);ctx.fillStyle='#fff5d9';ctx.font='700 12px Segoe UI';ctx.fillText(variant.name,10,18);ctx.fillStyle='#45e7ff';ctx.font='700 10px Segoe UI';ctx.fillText(`${p.visualSet} f${p.visualFrame} · s${p.visualScale.toFixed(3)} · h${p.visualHeight.toFixed(1)}`,10,34);ctx.restore();metrics.push({name:variant.name,set:p.visualSet,frame:p.visualFrame,scale:p.visualScale,height:p.visualHeight,body:p.visualBodyHeight,bottom:p.visualBottom-(p.y+p.h)});});window.ZT.draw.shadow=oldShadow;return{metrics,image:canvas.toDataURL('image/png')};
  });
  fs.writeFileSync(path.join(out,'02-level4-all-live-variants.png'),Buffer.from(level4Audit.image.split(',')[1],'base64'));delete level4Audit.image;
  const custom=level4Audit.metrics.filter((item)=>item.set==='level4'),transitions=level4Audit.metrics.filter((item)=>item.set!=='level4');
  assert(new Set(custom.map((item)=>item.frame)).size===7&&[0,1,2,3,4,5,7].every((frame)=>custom.some((item)=>item.frame===frame)),'No se auditaron todas las poses efectivas del atlas del Nivel 4.');
  assert(custom.every((item)=>close(item.scale,230/301)&&item.body===230&&item.bottom===4),'El atlas del Nivel 4 altera la escala anatómica o el piso entre poses.');
  assert(transitions.every((item)=>item.body===230&&item.bottom===4),'Una transición del Nivel 4 hacia acciones o arsenal global cambia cuerpo o piso.');

  const liveScene=await page.evaluate(()=>{const t=window.__ZT_TEST__,g=t.game;t.startLevel4();g.level4.start();g.state='level4';g.camera.x=0;const p=g.player;p.x=650;p.y=616-p.h;p.onGround=true;p.vx=0;p.shootFlash=0;p.guarding=false;p.specialFlash=0;p.powerUpFlash=0;p.powerDownFlash=0;p.animTime=.01;g.level4.draw(g.ctx);return g.canvas.toDataURL('image/png');});
  fs.writeFileSync(path.join(out,'03-level4-live-scene.png'),Buffer.from(liveScene.split(',')[1],'base64'));
  assert(errors.length===0,`Errores de navegador: ${errors.join(' | ')}`);await browser.close();
  const result={ok:failures.length===0,failures,errors,levelBaselines,globalAudit,level4Audit,screenshots:fs.readdirSync(out).map((name)=>path.join(out,name))};process.stdout.write(JSON.stringify(result,null,2));if(failures.length)process.exitCode=1;
})().catch((error)=>{console.error(error);process.exitCode=1;});
