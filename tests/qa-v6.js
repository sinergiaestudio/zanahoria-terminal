async (page) => {
  const failures=[];
  const consoleErrors=[];
  const assert=(condition,message)=>{if(!condition)failures.push(message);};
  page.on('console',(message)=>{if(message.type()==='error')consoleErrors.push(message.text());});
  page.on('pageerror',(error)=>consoleErrors.push(error.message));
  await page.setViewportSize({width:1440,height:900});
  await page.reload({waitUntil:'networkidle'});

  const l2=await page.evaluate(async()=>{
    const t=window.__ZT_TEST__,g=t.game;t.startLevel2();t.skipLevel2(2);
    await Promise.all(Object.values(g.level2.art).map((image)=>image.decode?.().catch(()=>{})));
    const level=g.level2,initial=level.sequenceIndex;
    level.trySequenceNode(0,-1,false);level.trySequenceNode(0,-1,false);
    const afterTwo={index:level.sequenceIndex,mistakes:level.sequenceMistakes};
    level.trySequenceNode(0,-1,false);
    return{initial,afterTwo,afterThree:{index:level.sequenceIndex,solved:level.nodes[0].solved},art:Object.fromEntries(Object.entries(level.art).map(([key,image])=>[key,image.naturalWidth]))};
  });
  assert(l2.initial===0&&l2.afterTwo.index===0&&l2.afterTwo.mistakes===2,'NSN perdió progreso o no registró intentos legibles.');
  assert(l2.afterThree.index===1&&l2.afterThree.solved,'Rita no tendió el puente de seguridad tras tres intentos NSN.');
  assert(['customs','greenhouse','engine'].every((key)=>l2.art[key]>0),'Nivel 2 no cargó sus tres escenarios nuevos.');

  const l3=await page.evaluate(async()=>{
    const t=window.__ZT_TEST__,g=t.game;t.startLevel3();t.skipLevel3(0);
    await Promise.all(Object.values(g.level3.art).map((image)=>image.decode?.().catch(()=>{})));
    const level=g.level3,p=g.player;p.x=2500;p.y=616-p.h;p.onGround=true;
    for(let i=0;i<210&&!level.gateEchoOpen;i++){level.updatePuzzles(1/60);level.updateRita(1/60);}
    level.updatePuzzles(1/60);
    const assist={open:level.gateEchoOpen,method:level.gateEchoMethod,plates:level.plates.map((plate)=>({player:plate.player,echo:plate.echo,rita:plate.rita,active:plate.active})),rita:level.getState().rita};
    level.debugSkip(4);level.updateHarvester(1/60);const before=level.harvester.x;
    for(const sprout of level.chaseSprouts){for(let i=0;i<2;i++){g.bullets.acquire({x:sprout.x+39,y:sprout.y+40,vx:0,vy:0,w:18,h:8,life:1,owner:'player',damage:1.5,color:'#91f8ff',kind:'dew',parried:false,pierce:0});level.updateInteractiveShots();}}
    return{assist,chase:{grown:level.chaseSprouts.filter((node)=>node.grown).length,before,after:level.harvester.x,platforms:level.platforms.filter((platform)=>platform.kind==='leaf').length},art:Object.fromEntries(Object.entries(level.art).map(([key,image])=>[key,image.naturalWidth]))};
  });
  assert(l3.assist.open&&l3.assist.method==='rita','Rita no ofrece la solución cooperativa de las dos placas.');
  assert(l3.chase.grown===3&&l3.chase.after<l3.chase.before-400&&l3.chase.platforms>=3,'Los brotes de persecución no crean atajos ni frenan la cosechadora.');
  assert(['canal','antenna','harvest'].every((key)=>l3.art[key]>0),'Nivel 3 no cargó sus tres escenarios nuevos.');

  const campaign=await page.evaluate(()=>{const g=window.__ZT_TEST__.game;g.campaignLevel=2;g.state='victory';g.ui.showVictory(g);return{brief:document.getElementById('campaignBrief').textContent,progress:document.querySelectorAll('#campaignProgress .complete').length,button:document.getElementById('continueLevel2').textContent};});
  assert(campaign.progress===2&&campaign.button.includes('NIVEL 03')&&campaign.brief.includes('MADRE MICELIA'),'El interludio no explica el avance general hacia el nivel 3.');
  assert(consoleErrors.length===0,`Errores de consola: ${consoleErrors.join(' | ')}`);
  return{failures,consoleErrors,l2,l3,campaign};
}
