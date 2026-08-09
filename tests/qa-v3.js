async (page) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const failures = [];
  const consoleErrors = [];
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('pageerror', (error) => consoleErrors.push(error.message));

  const assert = (condition, message) => { if (!condition) failures.push(message); };
  const readState = async () => JSON.parse(await page.evaluate(() => window.render_game_to_text()));
  const clearUi = async () => page.evaluate(() => {
    const game = window.__ZT_TEST__.game;
    game.ui.ids.toast.classList.remove('show');
    game.ui.ids.subtitle.classList.remove('show');
    game.ui.ids.segmentCard.classList.remove('show');
  });
  const prime = async (x = 320) => page.evaluate((playerX) => {
    const game = window.__ZT_TEST__.game;
    game.state = 'playing';
    game.showSegment(0, true);
    game.enemies.forEach((enemy) => { enemy.defeated = true; });
    game.player.x = playerX;
    game.player.y = 524;
    game.player.vx = 0;
    game.player.vy = 0;
    game.player.onGround = true;
    game.player.health = game.player.maxHealth;
    game.player.invulnerable = 0;
    game.player.aimX = 1;
    game.player.aimY = 0;
    game.player.guarding = false;
    game.player.landSquash = 0;
    game.player.hurtTimer = 0;
    game.player.shootFlash = 0;
    game.player.shootCooldown = 0;
    game.bullets.clear();
    game.camera.x = Math.max(0, playerX - 310);
    game.ui.showGameplay(true);
    game.draw();
  }, x);

  await page.reload({ waitUntil: 'networkidle' });
  await prime();
  await clearUi();
  const baseline = await readState();
  assert(baseline.progress.worldWidth === 15015, `El mundo no mide 15015 px: ${baseline.progress.worldWidth}.`);
  assert(baseline.progress.enemyCount === 27, `La misión no contiene 27 enemigos: ${baseline.progress.enemyCount}.`);

  await page.keyboard.down('ArrowUp');
  await page.evaluate(() => window.advanceTime(100));
  await page.keyboard.up('ArrowUp');
  const jumping = await readState();
  assert(jumping.player.y < 520 && jumping.player.grounded === false, 'Flecha arriba no inició un salto limpio.');
  await page.screenshot({ path: 'output/playwright/29-jump-clean-v3.png' });

  await prime();
  await clearUi();
  await page.keyboard.press('s');
  await page.evaluate(() => window.advanceTime(34));
  const shooting = await readState();
  const shot = shooting.projectiles.find((projectile) => projectile.owner === 'player');
  assert(Boolean(shot), 'S no creó el proyectil del jugador.');
  assert(shooting.player.grounded === true, 'Disparar alteró el contacto con el piso.');
  assert(shooting.player.muzzle.y < shooting.player.y + 15, `La boca del arma quedó demasiado baja (${shooting.player.muzzle.y}).`);
  assert(shot && Math.abs(shot.y - shooting.player.muzzle.y) < 10, 'El proyectil no nació a la altura visual del cañón.');
  await page.screenshot({ path: 'output/playwright/30-shoot-aligned-v3.png' });

  await prime();
  await clearUi();
  await page.keyboard.down('d');
  await page.evaluate(() => window.advanceTime(17));
  const guarding = await readState();
  assert(guarding.player.guarding === true, 'D no sostuvo el escudo.');
  assert(guarding.player.grounded === true && guarding.player.y === 524, 'El escudo desplazó a Zana del piso.');
  await page.screenshot({ path: 'output/playwright/31-guard-grounded-v3.png' });
  await page.keyboard.up('d');

  await page.evaluate(() => {
    const game = window.__ZT_TEST__.game;
    game.state = 'playing';
    game.showSegment(2, true);
    game.player.x = 6000;
    game.player.y = 524;
    game.player.onGround = true;
    game.player.invulnerable = 0;
    game.camera.x = 5480;
    game.ui.ids.toast.classList.remove('show');
    game.ui.ids.subtitle.classList.remove('show');
    game.ui.ids.segmentCard.classList.remove('show');
    game.draw();
  });
  await page.screenshot({ path: 'output/playwright/32-floor-v3.png' });

  await page.evaluate(() => {
    const game = window.__ZT_TEST__.game;
    game.state = 'playing';
    game.showSegment(4, true);
    game.enemies.forEach((enemy) => { enemy.defeated = true; });
    game.player.x = 14500;
    game.player.y = 524;
    game.player.onGround = true;
    game.player.invulnerable = 0;
    game.camera.x = 13500;
    Object.assign(game.boss, { active: true, x: 13794, y: 376, hp: game.boss.maxHp });
    game.bossTriggered = true;
    game.ui.ids.toast.classList.remove('show');
    game.ui.ids.subtitle.classList.remove('show');
    game.ui.ids.segmentCard.classList.remove('show');
    game.draw();
  });
  const lateMission = await readState();
  assert(lateMission.progress.completion > 90, 'No se pudo recorrer el tramo nuevo de la misión extendida.');
  await page.screenshot({ path: 'output/playwright/33-long-mission-v3.png' });

  await page.reload({ waitUntil: 'networkidle' });
  const reloaded = await readState();
  assert(reloaded.state === 'title', 'La recarga limpia no volvió a la portada.');
  assert(await page.getByRole('button', { name: /PRESIONÁ START/ }).isVisible(), 'Start no apareció después de recargar.');
  assert(consoleErrors.length === 0, `Errores de consola: ${consoleErrors.join(' | ')}`);

  return {
    failures,
    consoleErrors,
    baseline,
    jumping,
    shooting,
    guarding,
    lateMission,
    screenshots: [
      '29-jump-clean-v3.png',
      '30-shoot-aligned-v3.png',
      '31-guard-grounded-v3.png',
      '32-floor-v3.png',
      '33-long-mission-v3.png'
    ]
  };
}
