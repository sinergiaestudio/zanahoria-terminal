async (page) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const failures = [];
  const consoleErrors = [];
  page.on('console', (message) => { if (message.type() === 'error') consoleErrors.push(message.text()); });
  page.on('pageerror', (error) => consoleErrors.push(error.message));
  const assert = (condition, message) => { if (!condition) failures.push(message); };
  const readState = async () => JSON.parse(await page.evaluate(() => window.render_game_to_text()));
  const freeze = async () => page.evaluate(() => { window.__ZT_TEST__.game.state = 'qa'; window.__ZT_TEST__.game.draw(); });

  await page.reload({ waitUntil: 'networkidle' });
  await page.evaluate(() => window.__ZT_TEST__.showInterlude(1));
  let state = await readState();
  assert(state.state === 'interlude' && state.interlude?.to === 1, 'El informe de progreso no abrió al pasar al tramo 2.');
  assert(state.weapon.id === 'tesla', 'El interludio no anticipó el arma del siguiente tramo.');
  await page.screenshot({ path: 'output/playwright/35-interlude-progress-v4.png' });
  await page.evaluate(() => window.advanceTime(800));
  await page.keyboard.press('a');
  await page.evaluate(() => window.advanceTime(34));
  state = await readState();
  assert(state.state === 'playing' && state.segment === 'LA VEREDA', 'A no continuó desde el interludio hacia el tramo siguiente.');

  await page.evaluate(() => window.__ZT_TEST__.showEncounter(2));
  state = await readState();
  assert(state.encounter?.id === 'auction' && state.encounter.wave === 1 && state.encounter.alive === 2, 'La subasta chatarrera no inició su primera oleada.');
  await freeze();
  await page.screenshot({ path: 'output/playwright/36-combat-setpiece-v4.png' });
  const encounterResult = await page.evaluate(() => {
    const game = window.__ZT_TEST__.game;
    game.state = 'playing';
    const defeatWave = () => game.enemies.forEach((enemy) => { if (enemy.encounterId === 'auction') enemy.defeated = true; });
    defeatWave(); game.updateEncounters(.01); game.updateEncounters(1);
    const secondWave = game.getTextState().encounter;
    defeatWave(); game.updateEncounters(.01); game.updateEncounters(1);
    return { secondWave, final: game.getTextState() };
  });
  assert(encounterResult.secondWave?.wave === 2, 'El encuentro no progresó a una segunda oleada.');
  assert(encounterResult.final.encountersCompleted.includes('auction') && encounterResult.final.encounter === null, 'El cierre del encuentro no liberó la zona.');
  assert(encounterResult.final.player.energy === 100, 'La recompensa de encuentro no restauró la carga.');

  await page.evaluate(() => window.__ZT_TEST__.showBossAction('idle', 1));
  await freeze();
  let idleBoss = await readState();
  assert([0, 1].includes(idleBoss.boss.visualFrame), 'El reposo de Don Bigotes no usa sus cuadros de respiración.');
  await page.screenshot({ path: 'output/playwright/37-boss-idle-v4.png' });

  await page.evaluate(() => window.__ZT_TEST__.showBossAction('telegraph', 2));
  await freeze();
  let telegraphBoss = await readState();
  assert(telegraphBoss.boss.state === 'telegraph' && telegraphBoss.boss.nextAttack === 'slam' && telegraphBoss.boss.visualFrame === 2, 'El golpe sísmico no tiene anticipación y pose propias.');
  await page.screenshot({ path: 'output/playwright/38-boss-telegraph-v4.png' });

  await page.evaluate(() => window.__ZT_TEST__.showBossAction('recover', 3));
  await freeze();
  let vulnerableBoss = await readState();
  assert(vulnerableBoss.boss.vulnerable === true && vulnerableBoss.boss.visualFrame === 7, 'La apertura del núcleo no usa la pose vulnerable.');
  await page.screenshot({ path: 'output/playwright/39-boss-vulnerable-v4.png' });

  const bossCombat = await page.evaluate(() => {
    const game = window.__ZT_TEST__.game;
    window.__ZT_TEST__.showBossAction('slam', 2);
    game.boss.vy = 40;
    game.updateBoss(1 / 30);
    const shockwaves = [];
    game.bullets.forEachActive((bullet) => { if (bullet.kind === 'shockwave') shockwaves.push({ vx: bullet.vx, owner: bullet.owner }); });
    window.__ZT_TEST__.showBossAction('recover', 2);
    const beforeOpen = game.boss.hp; game.damageBoss(10); const openDamage = beforeOpen - game.boss.hp;
    game.boss.hurt = 0; game.boss.state = 'idle'; game.boss.vulnerable = false; const beforeArmor = game.boss.hp; game.damageBoss(10); const armorDamage = beforeArmor - game.boss.hp;
    return { shockwaves, openDamage, armorDamage };
  });
  assert(bossCombat.shockwaves.length === 2 && bossCombat.shockwaves[0].vx * bossCombat.shockwaves[1].vx < 0, 'El golpe sísmico no emitió dos ondas opuestas.');
  assert(bossCombat.openDamage > bossCombat.armorDamage * 2, 'La ventana cyan no recompensa claramente el ataque.');

  await page.setViewportSize({ width: 844, height: 390 });
  await page.evaluate(() => window.__ZT_TEST__.showInterlude(3));
  await page.screenshot({ path: 'output/playwright/40-mobile-interlude-v4.png' });
  const canvasBox = await page.locator('#gameCanvas').boundingBox();
  assert(canvasBox && canvasBox.width > 600 && canvasBox.height > 300, 'El informe no conserva un área legible en pantalla compacta.');

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.reload({ waitUntil: 'networkidle' });
  const reloaded = await readState();
  assert(reloaded.state === 'title', 'La recarga limpia no volvió a la portada.');
  assert(await page.getByRole('button', { name: /PRESIONÁ START/ }).isVisible(), 'Start no apareció después de recargar.');
  await page.keyboard.press('t');
  assert(await page.getByRole('button', { name: /INICIAR FUGA/ }).isVisible(), 'T no abrió el menú principal desde la portada.');
  await page.keyboard.press('t');
  let coldStart = await readState();
  assert(coldStart.state === 'intro', 'T no inició la secuencia narrativa desde el menú.');
  await page.evaluate(() => window.advanceTime(11800));
  coldStart = await readState();
  assert(coldStart.state === 'playing' && coldStart.segment === 'LA VERDULERÍA', 'La secuencia inicial no desembocó en una partida controlable.');
  await page.reload({ waitUntil: 'networkidle' });
  assert(consoleErrors.length === 0, `Errores de consola: ${consoleErrors.join(' | ')}`);

  return {
    failures,
    consoleErrors,
    encounterResult,
    idleBoss: idleBoss.boss,
    telegraphBoss: telegraphBoss.boss,
    vulnerableBoss: vulnerableBoss.boss,
    bossCombat,
    coldStart: { state: coldStart.state, segment: coldStart.segment },
    screenshots: ['35-interlude-progress-v4.png','36-combat-setpiece-v4.png','37-boss-idle-v4.png','38-boss-telegraph-v4.png','39-boss-vulnerable-v4.png','40-mobile-interlude-v4.png']
  };
}
