async (page) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const failures = [];
  const consoleErrors = [];
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('pageerror', (error) => consoleErrors.push(error.message));

  const readState = async () => JSON.parse(await page.evaluate(() => window.render_game_to_text()));
  const assert = (condition, message) => { if (!condition) failures.push(message); };
  const prime = async (x = 175) => page.evaluate((playerX) => {
    const game = window.__ZT_TEST__.game;
    game.state = 'playing';
    game.player.x = playerX;
    game.player.y = 524;
    game.player.vx = 0;
    game.player.vy = 0;
    game.player.onGround = true;
    game.player.health = game.player.maxHealth;
    game.player.retries = 3;
    game.player.defeated = false;
    game.player.invulnerable = 999;
    game.bullets.clear();
    game.camera.x = Math.max(0, playerX - 310);
    game.ui.showGameplay(true);
  }, x);

  await prime(175);
  await page.keyboard.down('ArrowRight');
  await page.keyboard.down('ArrowUp');
  await page.keyboard.press('s');
  await page.waitForTimeout(85);
  const diagonal = await readState();
  assert(diagonal.player.y < 524, 'La combinación ↑+→ no inició un salto diagonal.');
  assert(diagonal.player.aim.x > .6 && diagonal.player.aim.y < -.6, 'La puntería no quedó en diagonal superior derecha.');
  assert(diagonal.projectiles.some((shot) => shot.kind === 'peel' && shot.vx > 0 && shot.vy < 0), 'El disparo diagonal del Pelapapas no salió con vector diagonal.');
  const diagonalShot = diagonal.projectiles.find((shot) => shot.kind === 'peel' && shot.owner === 'player');
  assert(diagonalShot && diagonalShot.x > diagonal.player.muzzle.x && diagonalShot.y < diagonal.player.muzzle.y && Math.abs((diagonalShot.x-diagonal.player.muzzle.x)+(diagonalShot.y-diagonal.player.muzzle.y)) < 28, 'El disparo diagonal no nació en la boca del arma.');
  await page.screenshot({ path: 'output/playwright/22-diagonal-shot-v2.png' });
  await page.keyboard.up('ArrowUp');
  await page.keyboard.up('ArrowRight');

  await prime(175);
  await page.keyboard.press('s');
  await page.waitForTimeout(45);
  const horizontal = await readState();
  assert(horizontal.projectiles.some((shot) => shot.owner === 'player' && shot.vx > 0 && Math.abs(shot.vy) < 4), 'El disparo horizontal no conservó su trayectoria.');
  assert(horizontal.player.muzzle.x > horizontal.player.x + 70, 'El disparo horizontal no nació delante del cañón.');

  await prime(175);
  await page.keyboard.down('d');
  await page.waitForTimeout(45);
  const guarding = await readState();
  assert(guarding.player.guarding === true, 'D no activó la guardia de forma sostenida.');
  await page.keyboard.up('d');

  const expectedWeapons = [
    ['peeler', 'peel'], ['tesla', 'tesla'], ['scatter', 'seed'], ['lance', 'lance'], ['heart', 'heart']
  ];
  const weaponStates = [];
  const weaponProjectiles = [];
  for (let segment = 0; segment < expectedWeapons.length; segment++) {
    await page.evaluate((index) => {
      const game = window.__ZT_TEST__.game;
      game.debugSkipTo(index);
      game.state = 'playing';
      game.player.invulnerable = 999;
      game.player.energy = 100;
      game.player.shootCooldown = 0;
      game.player.guarding = false;
      game.player.aimX = 1;
      game.player.aimY = 0;
      game.bullets.clear();
    }, segment);
    await page.evaluate(() => window.__ZT_TEST__.game.playerShoot());
    await page.waitForTimeout(20);
    const weaponState = await readState();
    weaponStates.push(weaponState.weapon);
    weaponProjectiles.push(weaponState.projectiles.filter((shot) => shot.owner === 'player').map((shot) => shot.kind));
    assert(weaponState.weapon.id === expectedWeapons[segment][0], `La misión ${segment + 1} no equipó el arma correcta.`);
    assert(weaponState.weapon.projectile === expectedWeapons[segment][1], `La misión ${segment + 1} no asignó su proyectil propio.`);
    assert(weaponState.projectiles.some((shot) => shot.owner === 'player' && shot.kind === expectedWeapons[segment][1]), `El arma de la misión ${segment + 1} no disparó su proyectil propio.`);
  }

  const invisibleZone = await page.evaluate(() => {
    const game = window.__ZT_TEST__.game;
    game.state = 'playing';
    game.enemies.forEach((enemy) => { enemy.defeated = true; });
    game.player.x = 1150;
    game.player.y = 524;
    game.player.vx = 0;
    game.player.vy = 0;
    game.player.onGround = true;
    game.player.health = 5;
    game.player.invulnerable = 0;
    game.advanceTime(180);
    return { health: game.player.health, damage: game.lastDamage.label };
  });
  assert(invisibleZone.health === 5, 'Persistió una zona de daño invisible en el primer tramo.');

  await page.evaluate(() => {
    const game = window.__ZT_TEST__.game;
    game.debugSkipTo(2);
    game.state = 'playing';
    game.player.x = 2675;
    game.player.y = 524;
    game.player.invulnerable = 999;
    game.camera.x = 2280;
    game.ui.ids.toast.classList.remove('show');
    game.ui.ids.subtitle.classList.remove('show');
    game.ui.ids.segmentCard.classList.remove('show');
  });
  await page.screenshot({ path: 'output/playwright/23-route-branch-v2.png' });

  await page.evaluate(() => {
    const game = window.__ZT_TEST__.game;
    game.state = 'playing';
    game.player.x = 2320;
    game.player.y = 524;
    game.player.invulnerable = 999;
    game.camera.x = 2070;
    game.time = 1.42;
    game.updateHazards();
    game.draw();
  });
  const hazardState = await readState();
  assert(hazardState.hazards.some((hazard) => hazard.type === 'laser' && hazard.active), 'La barrera láser no entró en fase activa visible.');
  await page.screenshot({ path: 'output/playwright/24-visible-hazard-v2.png' });
  const hazardHit = await page.evaluate(() => {
    const game = window.__ZT_TEST__.game;
    game.player.x = 2500;
    game.player.y = 524;
    game.player.health = 5;
    game.player.invulnerable = 0;
    game.time = 1.42;
    game.updateHazards();
    return { health: game.player.health, label: game.lastDamage.label };
  });
  assert(hazardHit.health === 4 && hazardHit.label === 'BARRERA LÁSER', 'El daño visible no informó correctamente su fuente.');

  await page.evaluate(() => {
    const game = window.__ZT_TEST__.game;
    game.debugSkipTo(3);
    game.state = 'playing';
    game.player.x = 6100;
    game.player.y = 524;
    game.player.invulnerable = 999;
    game.camera.x = 5660;
    game.lastDamage.timer = 0;
    game.ui.ids.toast.classList.remove('show');
    game.ui.ids.subtitle.classList.remove('show');
    game.ui.ids.segmentCard.classList.remove('show');
    game.draw();
  });
  await page.screenshot({ path: 'output/playwright/25-scrolling-container-v2.png' });

  await page.evaluate(() => {
    const game = window.__ZT_TEST__.game;
    game.state = 'playing';
    game.player.x = 5360;
    game.player.y = 524;
    game.player.invulnerable = 999;
    game.camera.x = 5160;
    game.time = 0;
    game.updateHazards();
    game.ui.ids.toast.classList.remove('show');
    game.ui.ids.subtitle.classList.remove('show');
    game.ui.ids.segmentCard.classList.remove('show');
    game.draw();
  });
  await page.screenshot({ path: 'output/playwright/28-steam-hazard-v2.png' });

  await page.setViewportSize({ width: 844, height: 390 });
  await prime(1700);
  const beforeTouch = await readState();
  await page.locator('[data-action="right"]').dispatchEvent('pointerdown', { pointerId: 11, pointerType: 'touch' });
  await page.locator('[data-action="up"]').dispatchEvent('pointerdown', { pointerId: 12, pointerType: 'touch' });
  await page.waitForTimeout(110);
  const touchDiagonal = await readState();
  await page.locator('[data-action="up"]').dispatchEvent('pointerup', { pointerId: 12, pointerType: 'touch' });
  await page.locator('[data-action="right"]').dispatchEvent('pointerup', { pointerId: 11, pointerType: 'touch' });
  assert(touchDiagonal.player.x > beforeTouch.player.x, 'La flecha táctil derecha no movió a Zana.');
  assert(touchDiagonal.player.y < beforeTouch.player.y, 'La combinación táctil ↑+→ no produjo salto diagonal.');
  await page.screenshot({ path: 'output/playwright/26-mobile-controls-v2.png', fullPage: true });

  await page.reload({ waitUntil: 'networkidle' });
  const reloaded = await readState();
  assert(reloaded.state === 'title', 'La recarga limpia no volvió a la portada.');
  assert(await page.getByRole('button', { name: /PRESIONÁ START/ }).isVisible(), 'La portada no mostró el Start tras recargar.');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.keyboard.press('t');
  await page.getByRole('button', { name: /CONTROLES/ }).click();
  assert(await page.getByRole('heading', { name: 'Flechas + ASD. Sin misterio.' }).isVisible(), 'El panel no explicó el nuevo esquema Flechas + ASD.');
  await page.screenshot({ path: 'output/playwright/27-controls-panel-v2.png' });
  assert(consoleErrors.length === 0, `Errores de consola: ${consoleErrors.join(' | ')}`);

  return { failures, consoleErrors, diagonal, horizontal, guarding, weaponStates, weaponProjectiles, invisibleZone, hazardHit, touchDiagonal, screenshots: [
    '22-diagonal-shot-v2.png', '23-route-branch-v2.png', '24-visible-hazard-v2.png',
    '25-scrolling-container-v2.png', '26-mobile-controls-v2.png', '27-controls-panel-v2.png', '28-steam-hazard-v2.png'
  ] };
}
