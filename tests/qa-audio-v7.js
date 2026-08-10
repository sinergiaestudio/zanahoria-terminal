async (page) => {
  const failures=[];
  const consoleErrors=[];
  const assert=(condition,message)=>{if(!condition)failures.push(message);};
  page.on('console',(message)=>{if(message.type()==='error')consoleErrors.push(message.text());});
  page.on('pageerror',(error)=>consoleErrors.push(error.message));
  await page.reload({waitUntil:'domcontentloaded'});

  const cold=await page.evaluate(()=>window.__ZT_TEST__.game.audio.getMusicState());
  assert(cold.requested==='intro'&&cold.loaded.length===0,'La portada descargó música antes de la primera interacción.');

  await page.locator('#pressStart').click();await page.waitForTimeout(900);
  const intro=await page.evaluate(()=>window.__ZT_TEST__.game.audio.getMusicState());
  assert(!intro.paused&&intro.currentTime>0&&intro.source.endsWith('/intro.mp3'),'La intro no comenzó después de habilitar audio.');

  await page.locator('#startGame').click();await page.waitForTimeout(1300);
  const level1=await page.evaluate(()=>window.__ZT_TEST__.game.audio.getMusicState());
  assert(!level1.paused&&level1.source.endsWith('/level1-verduleria.mp3'),'Nivel 1 no seleccionó su canción.');

  await page.evaluate(()=>window.__ZT_TEST__.startLevel2());await page.waitForTimeout(1300);
  const level2=await page.evaluate(()=>window.__ZT_TEST__.game.audio.getMusicState());
  assert(!level2.paused&&level2.source.endsWith('/level2-mercado-lluvia.mp3'),'Nivel 2 no seleccionó su canción.');

  await page.evaluate(()=>window.__ZT_TEST__.startLevel3());await page.waitForTimeout(1300);
  const level3=await page.evaluate(()=>window.__ZT_TEST__.game.audio.getMusicState());
  assert(!level3.paused&&level3.source.endsWith('/level3-contenedores.mp3'),'Nivel 3 no seleccionó su canción.');

  await page.evaluate(()=>window.__ZT_TEST__.game.returnToTitle());await page.waitForTimeout(260);
  const fade=await page.evaluate(()=>Object.fromEntries([...window.__ZT_TEST__.game.audio.recordedStates].map(([id,state])=>[id,{gain:state.gain,target:state.target,paused:state.audio.paused}])));
  assert(fade.intro.gain>0&&fade.intro.gain<1&&fade.level3.gain>0&&fade.level3.gain<1&&!fade.intro.paused&&!fade.level3.paused,'El cambio de pista no produjo un fundido cruzado.');
  await page.waitForTimeout(1200);
  const settled=await page.evaluate(()=>({music:window.__ZT_TEST__.game.audio.getMusicState(),old:window.__ZT_TEST__.game.audio.recordedStates.get('level3').audio.paused}));
  assert(settled.music.requested==='intro'&&!settled.music.paused&&settled.old,'La pista anterior no se detuvo al terminar el fundido.');

  const muted=await page.evaluate(()=>{const audio=window.__ZT_TEST__.game.audio;audio.setMuted(true);return audio.getMusicState();});
  assert(muted.muted&&muted.volume===0,'Silenciar no apagó la banda sonora grabada.');
  await page.evaluate(()=>window.__ZT_TEST__.game.audio.setMuted(false));
  assert(consoleErrors.length===0,`Errores de consola: ${consoleErrors.join(' | ')}`);
  return{failures,consoleErrors,cold,intro,level1,level2,level3,fade,settled,muted};
}
