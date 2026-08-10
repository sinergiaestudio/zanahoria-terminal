async (page) => {
  const failures=[];
  const consoleErrors=[];
  const assert=(condition,message)=>{if(!condition)failures.push(message);};
  page.on('console',(message)=>{if(message.type()==='error')consoleErrors.push(message.text());});
  page.on('pageerror',(error)=>consoleErrors.push(error.message));
  await page.setViewportSize({width:1440,height:900});
  await page.reload({waitUntil:'networkidle'});

  const cold=await page.evaluate(()=>({state:window.__ZT_TEST__.game.state,level2Requested:window.__ZT_TEST__.game.level2.artRequested,level3Requested:window.__ZT_TEST__.game.level3.artRequested}));
  assert(cold.state==='title','La carga limpia no abrió la portada.');
  assert(!cold.level2Requested&&!cold.level3Requested,'La portada precargó arte de niveles futuros.');

  const level1=await page.evaluate(()=>window.__ZT_TEST__.showBossAction('recover',3));
  assert(level1.boss.active&&level1.boss.vulnerable&&level1.boss.visualFrame===7,'Don Bigotes perdió su ventana final o animación vulnerable.');

  const level2Intro=await page.evaluate(()=>{const t=window.__ZT_TEST__;t.startLevel2();t.skipLevel2(4);t.game.player.x=12120;window.advanceTime(34);return t.game.getTextState();});
  assert(level2Intro.state==='level2BossIntro'&&!level2Intro.boss.active,'La Interventora no presenta su expediente antes del combate.');
  const level2Boss=await page.evaluate(()=>{const l=window.__ZT_TEST__.game.level2;l.updateBossIntro(4.1);l.updateBossIntro(4.1);return l.getState();});
  assert(level2Boss.state==='level2'&&level2Boss.boss.active,'La presentación de Interventora no desembocó en combate.');

  const campaignTransition=await page.evaluate(()=>{const g=window.__ZT_TEST__.game;g.campaignLevel=2;g.state='victory';g.ui.showVictory(g);return{button:document.getElementById('continueLevel2').textContent,progress:document.querySelectorAll('#campaignProgress .complete').length};});
  assert(campaignTransition.button.includes('NIVEL 03')&&campaignTransition.progress===2,'El interludio no muestra dos niveles superados y el destino 03.');
  await page.locator('#continueLevel2').click();
  assert((await page.evaluate(()=>window.__ZT_TEST__.game.state))==='level3Intro','Continuar desde Nivel 2 no abrió el Nivel 3.');

  const echo=await page.evaluate(()=>window.__ZT_TEST__.showLevel3Echo());
  assert(echo.puzzles.echoGate&&echo.puzzles.plates.every((plate)=>plate.active),'El Eco no resolvió la compuerta de dos placas.');

  const garden=await page.evaluate(()=>{const g=window.__ZT_TEST__.game,l=g.level3;l.debugSkip(1);for(const node of l.growNodes){for(let i=0;i<2;i++){g.bullets.acquire({x:node.x+50,y:node.y+40,vx:0,vy:0,w:18,h:8,life:1,owner:'player',damage:1.5,color:'#91f8ff',kind:'dew',parried:false,pierce:0});l.updateInteractiveShots();}}return l.getState();});
  assert(garden.puzzles.grown===3&&garden.puzzles.echoGate,'El Cronorregador no cultivó las tres plataformas.');

  const irrigation=await page.evaluate(()=>{const g=window.__ZT_TEST__.game,l=g.level3;l.debugSkip(2);for(const valve of l.valves){for(let i=0;i<2;i++){g.bullets.acquire({x:valve.x+50,y:valve.y+50,vx:0,vy:0,w:18,h:8,life:1,owner:'player',damage:1.5,color:'#91f8ff',kind:'dew',parried:false,pierce:0});l.updateInteractiveShots();}}return l.getState();});
  assert(irrigation.puzzles.valves===3&&irrigation.puzzles.currentGate,'Las válvulas no abrieron la salida del canal.');

  const harvest=await page.evaluate(()=>{const t=window.__ZT_TEST__;t.skipLevel3(4);window.advanceTime(500);return t.game.getTextState();});
  assert(harvest.harvester.active&&harvest.worldWidth===19800,'La persecución no inició o el Nivel 3 no conserva 19.800 px.');
  await page.waitForFunction(()=>window.__ZT_TEST__.game.level3.art.harvester?.naturalWidth>0);

  const ending=await page.evaluate(()=>{const g=window.__ZT_TEST__.game,l=g.level3;l.debugBoss('exposed');l.boss.hp=1;g.bullets.acquire({x:l.boss.x+100,y:l.boss.y+120,vx:0,vy:0,w:18,h:8,life:1,owner:'player',damage:1.5,color:'#91f8ff',kind:'dew',parried:false,pierce:0});l.updateBoss(1/60);return l.getState();});
  assert(ending.state==='level3Ending'&&ending.boss.hp===0,'Madre Micelia no entró en cierre al recibir daño con el núcleo abierto.');
  await page.evaluate(()=>window.advanceTime(7000));
  const final=await page.evaluate(()=>({state:window.__ZT_TEST__.game.state,level:window.__ZT_TEST__.game.campaignLevel,continueHidden:document.getElementById('continueLevel2').classList.contains('is-hidden'),progress:document.querySelectorAll('#campaignProgress .complete').length}));
  assert(final.state==='victory'&&final.level===3&&final.continueHidden&&final.progress===3,'El final de campaña no cerró los tres niveles.');
  assert(consoleErrors.length===0,`Errores de consola: ${consoleErrors.join(' | ')}`);

  return {failures,consoleErrors,cold,level1:level1.boss,level2Intro:level2Intro.state,level2Boss:level2Boss.boss,campaignTransition,echo:echo.puzzles,garden:garden.puzzles,irrigation:irrigation.puzzles,harvest:harvest.harvester,ending:ending.state,final};
}
