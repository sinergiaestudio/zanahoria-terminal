(function () {
  'use strict';

  const ZT = window.ZT = window.ZT || {};
  const { clamp, lerp, approach, overlap, roundedRect } = ZT.math;
  const W = 1280;
  const H = 720;
  const FLOOR = 616;
  const WORLD_WIDTH = 22800;

  const SECTORS = [
    { x: 0, name: 'DEPÓSITO DE IDENTIDADES', kicker: 'NIVEL 04 · 01 / TODA SONRISA TIENE BISAGRA', objective: 'Tomá la Editora Prisma. W acciona la mesa de dirección y abre el decorado.', theme: 'broadcast' },
    { x: 3200, name: 'HOGAR MODELO EN LLAMAS', kicker: 'NIVEL 04 · 02 / FELICIDAD, TOMA 38', objective: 'Cambiá focos y decorados con W. Variá disparo, captura y ayuda de Rita para subir audiencia.', theme: 'broadcast' },
    { x: 6400, name: 'PASEO DE PATROCINADORES', kicker: 'NIVEL 04 · 03 / TODO MENOS EL PRODUCTO', objective: 'Saboteá dos emisiones. La puerta también abre con una audiencia de 45%.', theme: 'sponsor' },
    { x: 9600, name: 'ASCENSOR DE AUDIENCIA', kicker: 'NIVEL 04 · 04 / CUARENTA PISOS DE APLAUSOS', objective: 'Sobreviví tres formatos. W en la consola corta cada tanda y Rita neutraliza una por su cuenta.', theme: 'elevator' },
    { x: 12600, name: 'CARTEL VIVO', kicker: 'NIVEL 04 · 05 / LA CIUDAD MIRA HACIA ARRIBA', objective: 'El cartel avanza solo. Dispará a los blancos o leé las compuertas: saltá o agachate.', theme: 'skyway' },
    { x: 15800, name: 'CONTROL MAESTRO', kicker: 'NIVEL 04 · 06 / LA VERDAD NECESITA OPERADORES', objective: 'Liberá tres señales con W. Después de la primera, Rita tomará otra consola.', theme: 'control' },
    { x: 19000, name: 'CANAL CERO EN VIVO', kicker: 'NIVEL 04 · 07 / DETOX PARA TODA LA CIUDAD', objective: 'Capturá ataques con C o saturá el escudo. Cuando una cámara diga LISTA, activala con W.', theme: 'blenda' }
  ];

  const BACKGROUND_PANELS = [
    { x: 0, w: 3200, key: 'backlot' },
    { x: 3200, w: 3200, key: 'backlotSponsors' },
    { x: 6400, w: 3200, key: 'sponsors' },
    { x: 9600, w: 3000, key: 'elevatorSkyway' },
    { x: 12600, w: 3200, key: 'skyway' },
    { x: 15800, w: 3200, key: 'skywayControl' },
    { x: 19000, w: 3800, key: 'control' }
  ];

  const ATLAS_BOUNDS = {
    enemies: [
      { x: 69, y: 139, w: 373, h: 337 }, { x: 74, y: 89, w: 362, h: 387 },
      { x: 73, y: 160, w: 364, h: 316 }, { x: 49, y: 80, w: 414, h: 396 },
      { x: 43, y: 148, w: 425, h: 328 }, { x: 82, y: 118, w: 347, h: 358 },
      { x: 57, y: 170, w: 397, h: 306 }, { x: 30, y: 117, w: 452, h: 359 }
    ],
    boss: [
      { x: 85, y: 54, w: 341, h: 422 }, { x: 78, y: 43, w: 355, h: 433 },
      { x: 74, y: 30, w: 364, h: 446 }, { x: 64, y: 53, w: 383, h: 425 },
      { x: 71, y: 58, w: 369, h: 418 }, { x: 43, y: 76, w: 425, h: 400 },
      { x: 70, y: 64, w: 371, h: 412 }, { x: 115, y: 53, w: 282, h: 423 }
    ],
    props: [
      { x: 66, y: 126, w: 380, h: 350 }, { x: 95, y: 130, w: 323, h: 346 },
      { x: 86, y: 119, w: 340, h: 357 }, { x: 38, y: 224, w: 436, h: 252 },
      { x: 60, y: 136, w: 391, h: 340 }, { x: 69, y: 118, w: 375, h: 358 },
      { x: 96, y: 124, w: 319, h: 352 }, { x: 30, y: 191, w: 452, h: 285 }
    ],
    zana: [
      { x: 130, y: 176, w: 252, h: 301 }, { x: 113, y: 179, w: 285, h: 298 },
      { x: 52, y: 196, w: 407, h: 281 }, { x: 66, y: 209, w: 378, h: 268 },
      { x: 76, y: 154, w: 358, h: 323 }, { x: 77, y: 179, w: 357, h: 298 },
      { x: 49, y: 159, w: 413, h: 318 }, { x: 111, y: 142, w: 290, h: 335 }
    ],
    zanaMotion: [
      { x: 41, y: 73, w: 316, h: 370 }, { x: 18, y: 92, w: 312, h: 351 },
      { x: 14, y: 112, w: 328, h: 332 }, { x: 23, y: 123, w: 337, h: 321 },
      { x: 30, y: 35, w: 332, h: 313 }, { x: 46, y: 82, w: 360, h: 316 },
      { x: 0, y: 7, w: 348, h: 344 }, { x: 0, y: 91, w: 334, h: 306 }
    ],
    rita: [
      { x: 114, y: 127, w: 283, h: 349 }, { x: 79, y: 182, w: 354, h: 293 },
      { x: 58, y: 163, w: 397, h: 313 }, { x: 71, y: 130, w: 369, h: 346 },
      { x: 56, y: 130, w: 399, h: 346 }, { x: 50, y: 165, w: 411, h: 310 },
      { x: 29, y: 180, w: 453, h: 296 }, { x: 94, y: 108, w: 324, h: 368 }
    ]
  };

  const ENEMY_NAMES = {
    camera: 'CAMARÓGRAFO CÍCLOPE',
    applause: 'APLAUSÓMETRO',
    censor: 'CENSOR TIJERA',
    influencer: 'INFLUENCER NABO'
  };

  class LevelFour {
    constructor(game) {
      this.game = game;
      this.art = {};
      this.artRequested = false;
      this.reset();
    }

    loadArt() {
      if (this.artRequested) return;
      this.artRequested = true;
      const sources = {
        backlot: 'assets/images/level4-backlot-v1.webp',
        backlotSponsors: 'assets/images/level4-backlot-sponsors-bridge-v1.webp',
        sponsors: 'assets/images/level4-sponsors-elevator-v1.webp',
        elevatorSkyway: 'assets/images/level4-elevator-skyway-bridge-v1.webp',
        skyway: 'assets/images/level4-billboard-skyway-v1.webp',
        skywayControl: 'assets/images/level4-skyway-control-bridge-v1.webp',
        control: 'assets/images/level4-master-control-v1.webp',
        enemies: 'assets/sprites/level4-enemies-v1.png',
        boss: 'assets/sprites/level4-boss-v1.png',
        props: 'assets/sprites/level4-props-v1.png',
        zana: 'assets/sprites/level4-zana-v1.png',
        zanaMotion: 'assets/sprites/level4-zana-motion-v2.png',
        rita: 'assets/sprites/level4-rita-v1.png'
      };
      Object.entries(sources).forEach(([key, src]) => {
        const image = new Image();
        image.decoding = 'async';
        image.src = src;
        this.art[key] = image;
      });
    }

    reset() {
      this.time = 0;
      this.sector = 0;
      this.introStep = 0;
      this.introTimer = 0;
      this.bossIntroStep = 0;
      this.bossIntroTimer = 0;
      this.endingTimer = 0;
      this.bossTriggered = false;
      this.checkpointStage = 0;
      this.audience = 8;
      this.lastStyle = '';
      this.styleRepeat = 0;
      this.styleChain = [];
      this.styleFlash = 0;
      this.directedScenes = 0;
      this.sponsorsCut = 0;
      this.masterFreed = 0;
      this.gateAssist = 0;
      this.ratingDecayDelay = 0;
      this.flowBoost = 0;
      this.weapon = {
        id: 'prismEditor', label: 'EDITORA PRISMA', color: '#59efff', cooldown: .17,
        cost: 5.5, speed: 1020, damage: 1.7, life: 1.45, kind: 'frame', spread: [0], pierce: 1
      };
      this.platforms = this.buildPlatforms();
      this.enemies = this.buildEnemies();
      this.cueConsoles = [
        { x: 2780, y: FLOOR - 118, active: false, used: false, role: 'ABRIR DECORADO', gate: 0 },
        { x: 4330, y: FLOOR - 118, active: false, used: false, role: 'GIRAR COCINA', gate: 1 },
        { x: 5570, y: FLOOR - 118, active: false, used: false, role: 'CAMBIAR LUZ', gate: 1 },
        { x: 7050, y: FLOOR - 118, active: false, used: false, role: 'CORTAR PATROCINIO', gate: 2 },
        { x: 8420, y: FLOOR - 118, active: false, used: false, role: 'DAR PLANO A RITA', gate: 2 },
        { x: 11180, y: FLOOR - 118, active: false, used: false, role: 'CORTAR TANDA', gate: 3 }
      ];
      this.stagePieces = [
        { x: 3540, y: 506, w: 350, h: 110, targetY: 506, console: 1, kind: 'stageBlock' },
        { x: 4760, y: 392, w: 420, h: 224, targetY: 392, console: 1, kind: 'stageBlock' },
        { x: 5700, y: 492, w: 310, h: 124, targetY: 492, console: 2, kind: 'stageBlock' },
        { x: 7380, y: 468, w: 360, h: 148, targetY: 468, console: 3, kind: 'sponsorBlock' },
        { x: 8610, y: 384, w: 390, h: 232, targetY: 384, console: 4, kind: 'sponsorBlock' }
      ];
      this.platforms.push(...this.stagePieces);
      this.spotlights = [
        { x: 3720, radius: 112, phase: .2, period: 4.1, active: false, telegraph: false, console: 1 },
        { x: 5150, radius: 128, phase: 1.5, period: 4.6, active: false, telegraph: false, console: 2 },
        { x: 7240, radius: 118, phase: 2.1, period: 4.2, active: false, telegraph: false, console: 3 },
        { x: 8750, radius: 132, phase: .8, period: 4.8, active: false, telegraph: false, console: 4 }
      ];
      this.catering = [
        { x: 2050, y: FLOOR - 96, used: false }, { x: 5950, y: FLOOR - 96, used: false },
        { x: 9050, y: FLOOR - 96, used: false }, { x: 15350, y: FLOOR - 96, used: false },
        { x: 18400, y: FLOOR - 96, used: false }
      ];
      this.pickups = [
        [760, 432], [1840, 350], [3460, 425], [5200, 320], [6740, 420], [8170, 330],
        [10080, 410], [11620, 345], [13180, 390], [14820, 320], [16680, 405], [18120, 340]
      ].map(([x, y], index) => ({
        x, y, w: 34, h: 42, index, collected: false,
        reward: [1,3,5,7,9,11].includes(index) ? 'upgrade' : index === 6 ? 'life' : 'health'
      }));
      this.elevator = { started: false, complete: false, progress: 0, round: 0, cueShield: 0, ritaCut: false };
      this.ride = { active: false, complete: false, x: 12580, speed: 330, flash: 0 };
      this.focusTargets = [
        { x: 13280, y: 345, hits: 0, open: false }, { x: 14050, y: 445, hits: 0, open: false },
        { x: 14820, y: 335, hits: 0, open: false }, { x: 15500, y: 430, hits: 0, open: false }
      ];
      this.rideGates = [
        { x: 13570, type: 'low', hit: false }, { x: 14330, type: 'high', hit: false },
        { x: 15100, type: 'low', hit: false }, { x: 15720, type: 'high', hit: false }
      ];
      this.masterConsoles = [
        { x: 16300, y: FLOOR - 118, active: false, actor: '' },
        { x: 17410, y: FLOOR - 118, active: false, actor: '' },
        { x: 18420, y: FLOOR - 118, active: false, actor: '' }
      ];
      this.bossCameras = [
        { x: 19800, y: FLOOR - 124, ready: false, active: false },
        { x: 20420, y: FLOOR - 124, ready: false, active: false },
        { x: 21520, y: FLOOR - 124, ready: false, active: false }
      ];
      this.truthBuffer = 0;
      this.readyFeedTimer = 0;
      this.bossHazards = [];
      this.boss = {
        x: 20700, y: FLOOR - 390, w: 270, h: 390, hp: 230, maxHp: 230, phase: 1,
        active: false, state: 'dormant', timer: 1.2, format: 0, attackDone: false,
        vulnerable: false, vulnerableTimer: 0, hurt: 0, frame: 0, finalFeed: false
      };
      this.rita = {
        x: 110, y: FLOOR - 108, w: 58, h: 108, vx: 0, vy: 0, dir: 1,
        state: 'idle', frame: 0, timer: 0, cooldown: 0, healCooldown: 0,
        onGround: true, target: null, assistTarget: null, masterTimer: 0, active: true
      };
    }

    buildPlatforms() {
      return [
        { x: 0, y: FLOOR, w: WORLD_WIDTH, h: 104, kind: 'studioGround' },
        { x: 780, y: 500, w: 330, h: 116, kind: 'backlotBlock' },
        { x: 1600, y: 405, w: 390, h: 211, kind: 'backlotBlock' },
        { x: 2350, y: 510, w: 260, h: 106, kind: 'backlotBlock' },
        { x: 6630, y: 485, w: 310, h: 131, kind: 'sponsorBlock' },
        { x: 7900, y: 420, w: 350, h: 196, kind: 'sponsorBlock' },
        { x: 9180, y: 505, w: 270, h: 111, kind: 'sponsorBlock' },
        { x: 16380, y: 470, w: 300, h: 146, kind: 'controlBlock' },
        { x: 17780, y: 410, w: 330, h: 206, kind: 'controlBlock' }
      ];
    }

    makeEnemy(type, x, y, extra = {}) {
      const config = {
        camera: [82, 78, 7], applause: [76, 86, 6], censor: [78, 58, 5], influencer: [78, 92, 8]
      }[type];
      return Object.assign({
        type, x, y, w: config[0], h: config[1], originX: x, originY: y,
        hp: config[2], maxHp: config[2], dir: -1, vx: 0, vy: 0, state: 'patrol',
        timer: .7 + Math.random() * .8, cooldown: 0, hurt: 0, defeated: false,
        blocking: false, reflectsShots: type === 'influencer', attackDone: false, line: false,
        ratingLatched: false
      }, extra);
    }

    buildEnemies() {
      const list = [];
      const add = (type, x, y, extra) => list.push(this.makeEnemy(type, x, y, extra));
      [1120, 3660, 6750, 10100, 11850, 13050, 16480, 18050, 19780].forEach((x, i) => add('camera', x, FLOOR - 78, { dir: i % 2 ? 1 : -1 }));
      [2050, 4520, 7420, 10450, 11600, 13780, 16950, 18520, 20320].forEach((x, i) => add('applause', x, FLOOR - 86, { dir: i % 2 ? -1 : 1 }));
      [2700, 5250, 8250, 9900, 11220, 14450, 17150, 18800, 20800].forEach((x, i) => add('censor', x, 265 + (i % 3) * 62, { originY: 265 + (i % 3) * 62 }));
      [3050, 5900, 8850, 10800, 12150, 15150, 17650, 18750, 21800].forEach((x, i) => add('influencer', x, FLOOR - 92, { dir: i % 2 ? 1 : -1 }));
      return list;
    }

    begin() {
      const g = this.game;
      const carryTier = g.weaponTier || 0;
      this.loadArt();
      this.reset();
      g.campaignLevel = 4;
      g.collectibleTotal = this.pickups.length;
      g.specialName = 'CORTE DEL DIRECTOR';
      g.player = g.makePlayer();
      g.player.x = 180;
      g.player.y = FLOOR - g.player.h;
      g.player.onGround = true;
      g.platforms = this.platforms;
      g.enemies = this.enemies;
      g.crates = [];
      g.collectibles = [];
      g.hazards = [];
      g.setWeaponTier(carryTier, false);
      g.gameTime = 0;
      g.kills = 0;
      g.collected = 0;
      g.combo = 1;
      g.comboTimer = 0;
      g.checkpoint = { active: false, x: 180, y: FLOOR - g.player.h };
      g.boss.active = false;
      g.rita = this.rita;
      g.rita.weaponTier = carryTier;
      g.bullets.clear();
      g.particles.clear();
      g.camera.x = 0;
      g.lastDamage = { timer: 0, label: '', x: 0 };
      g.state = 'level4Intro';
      g.ui.showGameplay(false);
      g.ui.showBoss(false);
      g.audio.useProceduralTheme?.('broadcast');
      g.audio.setTheme('broadcast');
      g.input.reset();
    }

    respawn(fromGameOver = false) {
      const g = this.game;
      if (fromGameOver && !g.infiniteLives) g.lives = 3;
      const special = g.player.specialCharge || 0;
      const tier = g.weaponTier || 0;
      const spawn = g.checkpoint.active ? g.checkpoint : { x: 180, y: FLOOR - 92 };
      g.player = g.makePlayer();
      g.player.retries = g.lives;
      g.player.specialCharge = special;
      g.player.x = spawn.x;
      g.player.y = spawn.y;
      g.player.onGround = true;
      g.player.invulnerable = 1.8;
      this.rita.x = g.player.x - 110;
      this.rita.y = FLOOR - this.rita.h;
      this.rita.vx = 0;
      this.rita.vy = 0;
      this.rita.state = 'idle';
      this.rita.onGround = true;
      this.rita.weaponTier = tier;
      g.setWeaponTier(tier, false);
      if (g.player.x >= 12600 && g.player.x < 15800) {
        this.ride.active = true;
        this.ride.x = Math.max(12600, g.player.x - 180);
      }
      g.bullets.clear();
      g.camera.x = clamp(g.player.x - 320, 0, WORLD_WIDTH - W);
      g.state = 'level4';
      g.ui.showGameplay(true);
      g.ui.showGameOver(false);
      g.ui.showPause(false);
      g.ui.updateHud(g);
      this.showSector(this.sectorForX(g.player.x), true);
      g.ui.toast(`${g.infiniteLives ? 'VIDAS ∞' : `VIDAS ${g.lives}`} · ${g.checkpoint.active ? 'SEÑAL RECUPERADA' : 'DEPÓSITO DE IDENTIDADES'}`, 1.8);
      g.canvas.focus();
      g.input.reset();
    }

    start() {
      const g = this.game;
      g.state = 'level4';
      g.ui.showGameplay(true);
      this.showSector(0, true);
      g.ui.subtitle('RITA', 'La orden de licuarte salió de acá. Intentemos responder sin pedir derecho a réplica.', 3.4);
      g.canvas.focus();
    }

    sectorForX(x) {
      let index = 0;
      for (let i = 0; i < SECTORS.length; i++) if (x >= SECTORS[i].x) index = i;
      return index;
    }

    showSector(index, immediate = false) {
      this.sector = clamp(index, 0, SECTORS.length - 1);
      const data = SECTORS[this.sector];
      this.game.ui.segment(data, this.sector, immediate);
      this.game.audio.setTheme(data.theme);
    }

    updateIntro(dt) {
      const g = this.game;
      this.introTimer += dt;
      const next = g.input.takePressed('jump') || g.input.takePressed('special') || g.input.takePressed('shoot') || g.input.takePressed('start') || this.introTimer > 4.2;
      if (!next) return;
      this.introStep++;
      this.introTimer = 0;
      g.audio.sfx('menu');
      if (this.introStep > 2) this.start();
    }

    step(dt) {
      const g = this.game;
      if (g.state === 'level4Intro') { this.updateIntro(dt); return; }
      if (g.state === 'level4BossIntro') { this.updateBossIntro(dt); return; }
      if (g.state === 'level4Ending') { this.updateEnding(dt); return; }
      if (g.state !== 'level4') return;
      if (g.input.takePressed('pause') || g.input.takePressed('start')) { g.pause(); return; }

      this.time += dt;
      g.gameTime += dt;
      this.styleFlash = Math.max(0, this.styleFlash - dt);
      this.ratingDecayDelay = Math.max(0, this.ratingDecayDelay - dt);
      this.gateAssist = Math.max(0, this.gateAssist - dt);
      this.rita.cooldown = Math.max(0, this.rita.cooldown - dt);
      this.rita.healCooldown = Math.max(0, this.rita.healCooldown - dt);
      this.boss.hurt = Math.max(0, this.boss.hurt - dt);
      this.ride.flash = Math.max(0, this.ride.flash - dt);
      const interactPressed = g.input.takePressed('interact');

      this.updateStagePieces(dt);
      g.updatePlayer(dt);
      const nearbyThreat=this.enemies.some((enemy)=>!enemy.defeated&&Math.abs(enemy.x-g.player.x)<560),nearbyTask=this.cueConsoles.some((console)=>!console.used&&Math.abs(console.x-g.player.x)<420);
      this.flowBoost=!this.boss.active&&!this.ride.active&&!(this.elevator.started&&!this.elevator.complete)&&g.player.onGround&&!nearbyThreat&&!nearbyTask&&Math.abs(g.player.vx)>260?105:0;
      if(this.flowBoost)g.player.x+=Math.sign(g.player.vx)*this.flowBoost*dt;
      g.player.x = clamp(g.player.x, 0, WORLD_WIDTH - g.player.w);
      this.updateInteractions(interactPressed);
      this.updateSpotlights();
      this.updateElevator(dt);
      this.updateRide(dt);
      g.updateBullets(dt);
      this.updateCapturedFrames();
      this.updateShotTargets();
      this.updateEnemies(dt);
      g.resolvePlayerEnemyBodies(this.enemies, ['censor']);
      this.updateRita(dt);
      this.updatePickups();
      this.updateProgression(dt);
      if (this.boss.active) this.updateBoss(dt);
      this.updateBossHazards(dt);
      this.updateAudience(dt);
      this.updateCamera(dt);
      g.particles.update(dt);
      g.comboTimer -= dt;
      g.lastDamage.timer = Math.max(0, g.lastDamage.timer - dt);
      if (g.comboTimer <= 0) g.combo = approach(g.combo, 1, dt * 2.5);
      g.ui.updateHud(g);
      this.updateBossHud();
    }

    updateStagePieces(dt) {
      for (const piece of this.stagePieces) {
        const console = this.cueConsoles[piece.console];
        const raised = console?.active;
        const target = raised ? Math.max(330, piece.targetY - 92) : piece.targetY;
        piece.y = approach(piece.y, target, 150 * dt);
      }
    }

    updateInteractions(pressed) {
      if (!pressed) return;
      const g = this.game;
      const p = g.player;
      const center = p.x + p.w / 2;
      let best = null;
      const consider = (type, item, distance) => {
        if (distance > 145 || (best && distance >= best.distance)) return;
        best = { type, item, distance };
      };
      this.cueConsoles.forEach((item) => consider('cue', item, Math.abs(center - item.x)));
      this.catering.filter((item) => !item.used).forEach((item) => consider('catering', item, Math.abs(center - item.x)));
      this.masterConsoles.filter((item) => !item.active).forEach((item) => consider('master', item, Math.abs(center - item.x)));
      this.bossCameras.filter((item) => item.ready && !item.active).forEach((item) => consider('bossFeed', item, Math.abs(center - item.x)));
      if (!best) {
        g.audio.sfx('empty');
        g.ui.toast('W · NO HAY NADA QUE OPERAR ACÁ', .85);
        return;
      }
      p.interactionKind = best.type === 'catering' ? 'beacon' : 'console';
      p.interactingTimer = .72;
      if (best.type === 'cue') this.activateCue(best.item);
      else if (best.type === 'catering') this.useCatering(best.item);
      else if (best.type === 'master') this.activateMaster(best.item, 'ZANA');
      else this.activateBossFeed(best.item, 'ZANA');
    }

    activateCue(console) {
      const g = this.game;
      console.active = !console.active;
      if (!console.used) {
        console.used = true;
        this.directedScenes++;
        if (console.gate === 2) this.sponsorsCut++;
      }
      if (console.gate === 3) this.elevator.cueShield = 3.5;
      this.addStyle('dirección', 11);
      this.rita.state = console.gate === 2 ? 'spotlight' : 'hack';
      this.rita.timer = .8;
      g.audio.sfx('cut');
      g.particles.burst(console.x, console.y + 32, console.active ? '#59efff' : '#ffb24c', 20, 250, 'star');
      g.ui.toast(`W · ${console.role} · ${console.active ? 'EN VIVO' : 'REARMADO'}`, 1.35);
    }

    useCatering(item) {
      const g = this.game;
      item.used = true;
      const healed = g.restoreHealth(2);
      g.player.energy = Math.min(100, g.player.energy + 40);
      g.gainSpecial(22);
      this.addStyle('catering', 6);
      g.ui.toast(`CATERING CLANDESTINO · ${healed ? `SALUD +${healed} · ` : ''}CARGA +40`, 1.4);
    }

    activateMaster(item, actor) {
      if (item.active) return;
      const g = this.game;
      item.active = true;
      item.actor = actor;
      this.masterFreed = this.masterConsoles.filter((console) => console.active).length;
      this.addStyle(actor === 'RITA' ? 'rita' : 'dirección', 12);
      g.addScore(900);
      g.audio.sfx('cut');
      g.particles.burst(item.x, item.y + 45, actor === 'RITA' ? '#ff4f9d' : '#59efff', 25, 290, 'star');
      g.ui.toast(`${actor} · SEÑAL LIBERADA ${this.masterFreed}/3`, 1.45);
    }

    activateBossFeed(item, actor) {
      if (!item.ready || item.active) return;
      const g = this.game;
      item.active = true;
      item.ready = false;
      const count = this.bossCameras.filter((camera) => camera.active).length;
      this.truthBuffer = 0;
      this.readyFeedTimer = 0;
      this.boss.vulnerable = true;
      this.boss.vulnerableTimer = count >= 3 ? 999 : 6.5;
      this.boss.finalFeed = count >= 3;
      this.boss.state = 'exposed';
      this.boss.timer = this.boss.vulnerableTimer;
      this.rita.state = 'cable';
      this.rita.timer = 1.1;
      this.addStyle(actor === 'RITA' ? 'rita' : 'dirección', 16);
      g.addScore(1600);
      g.audio.sfx('cut');
      g.addTrauma(.55);
      g.particles.burst(item.x, item.y + 44, '#ff4f9d', 34, 390, 'star');
      g.ui.toast(count >= 3 ? 'SEÑAL COMPLETA · EL NÚCLEO YA NO PUEDE CORTAR A PUBLICIDAD' : `CÁMARA ${count}/3 · NÚCLEO ABIERTO 6.5 s`, 2.1);
    }

    addStyle(action, amount) {
      if (action === this.lastStyle) this.styleRepeat++;
      else { this.styleRepeat = 0; this.lastStyle = action; }
      const factor = Math.max(.25, 1 - this.styleRepeat * .24);
      this.audience = clamp(this.audience + amount * factor, 0, 100);
      this.ratingDecayDelay = 4;
      this.styleFlash = .55;
      this.styleChain.push(action);
      if (this.styleChain.length > 4) this.styleChain.shift();
    }

    updateAudience(dt) {
      if (this.ratingDecayDelay <= 0 && !this.boss.active) this.audience = Math.max(0, this.audience - dt * .45);
      const variety = new Set(this.styleChain).size;
      if (variety >= 4) {
        this.audience = clamp(this.audience + 4, 0, 100);
        this.styleChain.length = 0;
        this.game.gainSpecial(8);
        this.game.ui.toast('MONTAJE VARIADO · AUDIENCIA +4 · SÚPER +8%', 1.15);
      }
    }

    updateSpotlights() {
      const g = this.game;
      for (const light of this.spotlights) {
        if (this.cueConsoles[light.console]?.active) {
          light.active = false;
          light.telegraph = false;
          continue;
        }
        const cycle = (this.time + light.phase) % light.period;
        light.telegraph = cycle > .45 && cycle < 1.25;
        light.active = cycle >= 1.25 && cycle < 2.05;
        if (light.active && Math.abs(g.player.x + g.player.w / 2 - light.x) < light.radius * .55) {
          g.damagePlayer(1, light.x, 'FOCO DE EXPOSICIÓN');
          this.audience = Math.max(0, this.audience - 7);
        }
      }
    }

    updateElevator(dt) {
      const g = this.game;
      const e = this.elevator;
      e.cueShield = Math.max(0, e.cueShield - dt);
      if (!e.started && g.player.x >= 9700) {
        e.started = true;
        g.ui.toast('ASCENSOR EN VIVO · 3 TANDAS · W CORTA UNA TANDA', 2);
      }
      if (!e.started || e.complete) return;
      e.progress += dt;
      const nextRound = Math.min(3, Math.floor(e.progress / 3.6) + 1);
      if (nextRound !== e.round) {
        e.round = nextRound;
        g.audio.sfx('applause');
        this.addStyle('resistencia', 5);
        g.ui.toast(`PISO ${e.round * 13} · FORMATO ${e.round}/3`, 1.2);
      }
      if (!e.ritaCut && e.progress > 6.5) {
        e.ritaCut = true;
        this.rita.state = 'cable';
        this.rita.timer = 1.1;
        this.addStyle('rita', 10);
        g.ui.subtitle('RITA', 'Yo corto la tanda. Vos intentá no convertirte en contenido.', 2.5);
      }
      if (e.progress >= 11.4) {
        e.complete = true;
        g.addScore(2200);
        g.audio.sfx('checkpoint');
        g.ui.toast('PISO 40 · ASCENSOR LIBERADO', 2);
      }
    }

    updateRide(dt) {
      const g = this.game;
      const p = g.player;
      const ride = this.ride;
      if (!ride.active && !ride.complete && p.x >= 12620) {
        ride.active = true;
        ride.x = 12580;
        g.ui.toast('CARTEL VIVO · AUTOPILOTO · B BLANCOS · ↑/↓ COMPUERTAS', 2.2);
      }
      if (!ride.active) return;
      ride.x += ride.speed * dt;
      const minX = ride.x + 100;
      const maxX = ride.x + 900;
      if (p.x < minX) p.x = minX;
      if (p.x > maxX) p.x = maxX;
      for (const gate of this.rideGates) {
        if (gate.hit || Math.abs(p.x + p.w / 2 - gate.x) > 46) continue;
        const safe = gate.type === 'high' ? p.crouching : (!p.onGround && p.y + p.h < FLOOR - 48);
        const target = this.focusTargets[this.rideGates.indexOf(gate)];
        if (safe || target?.open) continue;
        gate.hit = true;
        ride.flash = .5;
        g.damagePlayer(1, gate.x, gate.type === 'high' ? 'COMPUERTA ALTA · AGACHATE' : 'COMPUERTA BAJA · SALTÁ');
      }
      if (ride.x >= 15730) {
        ride.active = false;
        ride.complete = true;
        p.x = Math.max(p.x, 15820);
        this.addStyle('conducción', 15);
        g.addScore(2600);
        g.audio.sfx('checkpoint');
        g.ui.toast('CARTEL SECUESTRADO · LA CIUDAD VIO LA TOMA COMPLETA', 2);
      }
    }

    updateCapturedFrames() {
      const g = this.game;
      g.bullets.forEachActive((bullet) => {
        if (!bullet.parried || bullet.l4Counted) return;
        bullet.l4Counted = true;
        this.truthBuffer = clamp(this.truthBuffer + 1, 0, 3);
        this.addStyle('captura', 9);
        g.gainSpecial(7);
        g.audio.sfx('camera');
      });
      if (this.boss.active) this.armBossFeed();
    }

    updateShotTargets() {
      const g = this.game;
      g.bullets.forEachActive((bullet) => {
        if (bullet.owner !== 'player') return;
        for (const target of this.focusTargets) {
          if (target.open || !overlap({ x: bullet.x - 8, y: bullet.y - 8, w: bullet.w + 16, h: bullet.h + 16 }, { x: target.x - 34, y: target.y - 34, w: 68, h: 68 })) continue;
          bullet.active = false;
          target.hits++;
          if (target.hits >= 2) {
            target.open = true;
            this.addStyle('encuadre', 8);
            g.addScore(500);
            g.audio.sfx('camera');
            g.particles.burst(target.x, target.y, '#59efff', 20, 250, 'star');
          }
          return;
        }
        if (this.boss.active && bullet.active && overlap({ x: bullet.x - 8, y: bullet.y - 5, w: bullet.w + 16, h: bullet.h + 10 }, this.boss)) {
          bullet.active = false;
          if (this.boss.vulnerable) this.damageBoss(bullet.damage);
          else {
            this.truthBuffer = clamp(this.truthBuffer + .25, 0, 3);
            this.game.audio.sfx('parry');
            this.game.particles.burst(bullet.x, bullet.y, '#ff4f9d', 7, 150, 'star');
          this.armBossFeed();
          }
        }
      });
      for (const enemy of this.enemies) {
        if (enemy.defeated || enemy.hurt <= 0 || enemy.ratingLatched) continue;
        enemy.ratingLatched = true;
        this.addStyle('disparo', 2.3);
      }
      for (const enemy of this.enemies) if (enemy.hurt <= 0) enemy.ratingLatched = false;
    }

    updateEnemies(dt) {
      const g = this.game;
      const p = g.player;
      for (const enemy of this.enemies) {
        if (enemy.defeated) continue;
        enemy.hurt -= dt;
        enemy.cooldown -= dt;
        enemy.timer -= dt;
        if (Math.abs(enemy.x - p.x) > 1250) continue;
        const dx = p.x - enemy.x;
        enemy.dir = Math.sign(dx) || enemy.dir;
        if (enemy.hurt > 0) continue;
        if (enemy.type === 'camera') this.updateCameraEnemy(enemy, dx, dt);
        else if (enemy.type === 'applause') this.updateApplause(enemy, dx, dt);
        else if (enemy.type === 'censor') this.updateCensor(enemy, dx, dt);
        else this.updateInfluencer(enemy, dx, dt);
        if (!enemy.defeated && overlap(enemy, p) && enemy.state !== 'telegraph' && enemy.cooldown <= 0) {
          if (p.parryTimer > 0) {
            g.parrySuccess(enemy);
            g.damageEnemy(enemy, 3);
            this.addStyle('captura', 7);
          } else {
            g.damagePlayer(1, enemy.x, ENEMY_NAMES[enemy.type]);
            enemy.cooldown = 1;
          }
        }
      }
    }

    updateCameraEnemy(enemy, dx, dt) {
      const g = this.game;
      if (enemy.state === 'telegraph') {
        if (enemy.timer <= 0) {
          enemy.state = 'focus'; enemy.timer = .42; enemy.attackDone = false; g.audio.sfx('camera');
        }
      } else if (enemy.state === 'focus') {
        if (!enemy.attackDone && enemy.timer < .18) {
          enemy.attackDone = true;
          if (Math.abs(dx) < 480 && Math.abs(g.player.y + 45 - (enemy.y + 35)) < 150) {
            g.damagePlayer(1, enemy.x, 'ENCUADRE FORZOSO');
            g.player.vx *= .15;
          }
        }
        if (enemy.timer <= 0) { enemy.state = 'patrol'; enemy.timer = 1.15; }
      } else if (Math.abs(dx) < 540 && enemy.timer <= 0) {
        enemy.state = 'telegraph'; enemy.timer = .55; g.enemyLine(enemy, 'Sonreí. El consentimiento está fuera de cuadro.');
      } else {
        enemy.x += enemy.dir * 34 * dt;
        if (Math.abs(enemy.x - enemy.originX) > 110) enemy.dir *= -1;
      }
    }

    updateApplause(enemy, dx, dt) {
      const g = this.game;
      if (enemy.state === 'telegraph') {
        if (enemy.timer <= 0) {
          enemy.state = 'clap'; enemy.timer = .32;
          [-1, 1].forEach((dir) => g.bullets.acquire({
            x: enemy.x + enemy.w / 2, y: FLOOR - 46, w: 30, h: 18, vx: dir * 430, vy: 0,
            life: 2, owner: 'enemy', damage: 1, color: '#ffb24c', kind: 'sound', parried: false
          }));
          g.audio.sfx('applause');
        }
      } else if (enemy.state === 'clap') {
        if (enemy.timer <= 0) { enemy.state = 'patrol'; enemy.timer = 1.2; }
      } else if (Math.abs(dx) < 460 && enemy.timer <= 0) {
        enemy.state = 'telegraph'; enemy.timer = .48; g.enemyLine(enemy, '¡Aplauso obligatorio!');
      } else {
        enemy.x += enemy.dir * 28 * dt;
        if (Math.abs(enemy.x - enemy.originX) > 95) enemy.dir *= -1;
      }
    }

    updateCensor(enemy, dx, dt) {
      const g = this.game;
      if (enemy.state === 'telegraph') {
        if (enemy.timer <= 0) {
          enemy.state = 'dive'; enemy.timer = .72; enemy.vx = clamp(dx * 1.7, -580, 580); enemy.vy = 340;
        }
      } else if (enemy.state === 'dive') {
        enemy.x += enemy.vx * dt; enemy.y += enemy.vy * dt;
        if (enemy.timer <= 0) { enemy.state = 'recover'; enemy.timer = .65; }
      } else if (enemy.state === 'recover') {
        enemy.y = lerp(enemy.y, enemy.originY, dt * 4);
        if (enemy.timer <= 0) { enemy.state = 'patrol'; enemy.timer = 1.2; }
      } else {
        enemy.x += Math.sin(this.time * 1.2 + enemy.originX) * 22 * dt;
        enemy.y = enemy.originY + Math.sin(this.time * 2 + enemy.originX) * 34;
        if (Math.abs(dx) < 500 && enemy.timer <= 0) { enemy.state = 'telegraph'; enemy.timer = .4; }
      }
    }

    updateInfluencer(enemy, dx, dt) {
      const g = this.game;
      if (enemy.state === 'broadcast') {
        if (!enemy.attackDone && enemy.timer < .35) {
          enemy.attackDone = true;
          g.bullets.acquire({
            x: enemy.x + enemy.w / 2, y: enemy.y + 40, w: 22, h: 14,
            vx: enemy.dir * 470, vy: -20, life: 2.4, owner: 'enemy', damage: 1,
            color: '#ff4f9d', kind: 'pulse', parried: false
          });
          g.audio.sfx('camera');
        }
        if (enemy.timer <= 0) { enemy.state = 'patrol'; enemy.timer = 1; }
      } else if (enemy.blocking) {
        if (enemy.timer <= 0) { enemy.blocking = false; enemy.state = 'patrol'; enemy.timer = .75; }
      } else if (Math.abs(dx) < 500 && enemy.timer <= 0) {
        if (Math.random() < .45) { enemy.blocking = true; enemy.state = 'ring'; enemy.timer = .8; }
        else { enemy.state = 'broadcast'; enemy.timer = .65; enemy.attackDone = false; }
        g.enemyLine(enemy, 'Mi opinión viene con aro de luz.');
      } else {
        enemy.x += enemy.dir * 38 * dt;
        if (Math.abs(enemy.x - enemy.originX) > 120) enemy.dir *= -1;
      }
    }

    updateRita(dt) {
      const g = this.game;
      const r = this.rita;
      const p = g.player;
      r.weaponTier = g.weaponTier;
      r.timer = Math.max(0, r.timer - dt);
      if (r.timer > 0) return;

      if (this.sector === 5 && this.masterFreed > 0 && this.masterFreed < 3) {
        const target = this.masterConsoles.find((console) => !console.active);
        if (target) {
          const dx = target.x - (r.x + r.w / 2);
          r.dir = Math.sign(dx) || r.dir;
          r.state = Math.abs(dx) > 80 ? 'run' : 'hack';
          r.x += clamp(dx, -330, 330) * dt;
          r.y = FLOOR - r.h;
          if (Math.abs(dx) <= 80 && r.cooldown <= 0) {
            r.cooldown = 2.2;
            r.timer = 1;
            this.activateMaster(target, 'RITA');
          }
          return;
        }
      }

      const readyFeed = this.bossCameras.find((camera) => camera.ready && !camera.active);
      if (this.boss.active && readyFeed && this.readyFeedTimer > 10) {
        const dx = readyFeed.x - (r.x + r.w / 2);
        r.dir = Math.sign(dx) || r.dir;
        r.state = Math.abs(dx) > 90 ? 'run' : 'hack';
        r.x += clamp(dx, -350, 350) * dt;
        if (Math.abs(dx) <= 90) this.activateBossFeed(readyFeed, 'RITA');
        return;
      }

      if (p.health <= 2 && r.healCooldown <= 0 && Math.abs(r.x - p.x) < 340) {
        r.state = 'rescue'; r.timer = .9; r.healCooldown = 18;
        const healed = g.restoreHealth(1);
        g.gainSpecial(10);
        if (healed) g.ui.toast('RITA · RETOQUE DE EMERGENCIA · SALUD +1', 1.3);
        return;
      }

      const target = this.enemies
        .filter((enemy) => !enemy.defeated && Math.abs(enemy.x - p.x) < 620)
        .sort((a, b) => Math.abs(a.x - r.x) - Math.abs(b.x - r.x))[0];
      if (target && r.cooldown <= 0) {
        const dx = target.x - r.x;
        r.dir = Math.sign(dx) || r.dir;
        if (Math.abs(dx) > 180) {
          r.state = 'run'; r.x += clamp(dx, -290, 290) * dt;
        } else {
          r.state = 'attack'; r.timer = .48; r.cooldown = Math.max(.46, 1.05 - g.weaponTier * .08);
          g.damageEnemy(target, 2.8 + g.weaponTier * .48);
          this.addStyle('rita', 5.5);
          g.particles.burst(target.x + target.w / 2, target.y + target.h / 2, '#59efff', 14, 230, 'star');
        }
        r.y = target.type === 'censor' ? clamp(target.y + 30, 260, FLOOR - r.h) : FLOOR - r.h;
        return;
      }

      if (this.boss.active && this.boss.vulnerable && r.cooldown <= 0) {
        r.state = 'attack'; r.timer = .58; r.cooldown = Math.max(.62, 1.2 - g.weaponTier * .08);
        this.damageBoss(4.5 + g.weaponTier * .58, true);
        this.addStyle('rita', 4);
        return;
      }

      const desired = p.x - 120;
      const dx = desired - r.x;
      r.dir = Math.sign(dx) || p.facing || 1;
      r.state = Math.abs(dx) > 85 ? 'run' : 'idle';
      r.x += clamp(dx, -310, 310) * dt;
      r.y = FLOOR - r.h;
      r.onGround = true;
    }

    updatePickups() {
      const g = this.game;
      for (const item of this.pickups) {
        if (item.collected || !overlap(g.player, item)) continue;
        item.collected = true;
        g.collected++;
        let result = '';
        if (item.reward === 'life') {
          g.addLife();
          result = 'VIDA +1';
        } else if (item.reward === 'upgrade') {
          const previous = g.weaponTier;
          g.upgradeWeapon();
          result = g.weaponTier > previous ? `ARMA ${g.weaponTier + 1}/7` : 'SÚPER +25%';
          if (g.weaponTier === previous) g.gainSpecial(25);
        } else {
          const healed = g.restoreHealth(2);
          g.gainSpecial(10);
          result = healed ? 'SALUD +2' : 'SÚPER +10%';
        }
        const charge = g.gainSpecial(8);
        this.addStyle('colección', 5);
        g.addScore(650);
        g.audio.sfx('collect');
        g.particles.burst(item.x + 17, item.y + 21, '#ffb24c', 18, 260, 'star');
        g.ui.toast(`ROLLO PREMIUM ${g.collected}/${g.collectibleTotal} · ${result} · SÚPER +${Math.round(charge)}%`, 1.45);
      }
    }

    updateProgression(dt) {
      const g = this.game;
      const p = g.player;
      const index = this.sectorForX(p.x);
      if (index !== this.sector) this.showSector(index, false);

      const gate0 = this.cueConsoles[0].used;
      const gate1 = this.directedScenes >= 3 || this.audience >= 28;
      const gate2 = this.sponsorsCut >= 2 || this.audience >= 45;
      const gate3 = this.elevator.complete;
      const gate4 = this.ride.complete || !this.ride.active && p.x >= 15800;
      const gate5 = this.masterFreed >= 3;
      const locks = [
        { x: 3150, open: gate0, label: 'W · MESA DE DIRECCIÓN' },
        { x: 6350, open: gate1, label: '3 TOMAS O AUDIENCIA 28%' },
        { x: 9520, open: gate2, label: '2 PATROCINIOS O AUDIENCIA 45%' },
        { x: 12540, open: gate3, label: 'ASCENSOR · 3 TANDAS' },
        { x: 15800, open: gate4, label: 'CARTEL EN MOVIMIENTO' },
        { x: 18920, open: gate5, label: '3 SEÑALES · W' }
      ];
      for (const lock of locks) {
        if (lock.open || p.x + p.w < lock.x) continue;
        p.x = lock.x - p.w;
        p.vx = Math.min(0, p.vx);
        this.gateAssist += dt;
        if (this.gateAssist > 1.2) {
          this.gateAssist = -1.8;
          g.ui.toast(lock.label, 1.25);
        }
      }

      if (p.x > 9650 && this.checkpointStage < 1) {
        this.checkpointStage = 1;
        g.checkpoint = { active: true, x: 9700, y: FLOOR - p.h };
        g.audio.sfx('checkpoint');
        g.ui.toast('CHECKPOINT · ASCENSOR DE AUDIENCIA', 1.8);
      }
      if (p.x > 15820 && this.checkpointStage < 2) {
        this.checkpointStage = 2;
        g.checkpoint = { active: true, x: 15840, y: FLOOR - p.h };
        g.audio.sfx('checkpoint');
        g.ui.toast('CHECKPOINT · CONTROL MAESTRO', 1.8);
      }
      if (p.x > 19040 && !this.bossTriggered) this.triggerBossIntro();
    }

    triggerBossIntro() {
      const g = this.game;
      this.bossTriggered = true;
      this.bossIntroStep = 0;
      this.bossIntroTimer = 0;
      g.state = 'level4BossIntro';
      g.player.vx = 0;
      g.ui.showGameplay(false);
      g.ui.showBoss(false);
      g.audio.setTheme('blenda');
      g.audio.sfx('bossRoar');
      g.input.reset();
    }

    updateBossIntro(dt) {
      const g = this.game;
      this.bossIntroTimer += dt;
      const next = g.input.takePressed('jump') || g.input.takePressed('special') || g.input.takePressed('shoot') || g.input.takePressed('start') || this.bossIntroTimer > 4;
      if (!next) return;
      this.bossIntroStep++;
      this.bossIntroTimer = 0;
      g.audio.sfx('menu');
      if (this.bossIntroStep > 1) this.startBoss();
    }

    startBoss() {
      const g = this.game;
      this.boss.active = true;
      this.boss.state = 'format';
      this.boss.timer = 1.1;
      this.boss.format = 0;
      this.boss.attackDone = false;
      g.player.x = Math.max(g.player.x, 19800);
      g.player.y = FLOOR - g.player.h;
      g.player.onGround = true;
      this.rita.x = g.player.x - 130;
      this.rita.y = FLOOR - this.rita.h;
      g.state = 'level4';
      g.ui.showGameplay(true);
      g.ui.showBoss(true);
      g.audio.setTheme('blenda');
      g.ui.subtitle('DOÑA BLENDA', 'La audiencia pidió algo fresco. Vos sos naranja. Casi sirve.', 3);
      g.input.reset();
    }

    updateBoss(dt) {
      const g = this.game;
      const p = g.player;
      const boss = this.boss;
      boss.phase = boss.hp > 155 ? 1 : boss.hp > 70 ? 2 : 3;
      boss.timer -= dt;
      boss.vulnerableTimer -= dt;
      p.x = clamp(p.x, 19040, WORLD_WIDTH - p.w - 40);

      if (boss.vulnerable) {
        boss.state = 'exposed';
        if (!boss.finalFeed && boss.vulnerableTimer <= 0) {
          boss.vulnerable = false;
          boss.state = 'format';
          boss.timer = .9;
          boss.format = (boss.format + 1) % 3;
          g.ui.toast('CORTE COMERCIAL · CAPTURÁ OTRA TOMA', 1.3);
        }
        return;
      }

      if (boss.state === 'format') {
        if (boss.timer <= 0) {
          boss.state = 'telegraph'; boss.timer = .85; boss.attackDone = false;
          g.audio.sfx('camera');
        }
      } else if (boss.state === 'telegraph') {
        if (boss.timer <= 0) {
          this.launchBossFormat();
          boss.state = boss.phase === 3 && boss.format === 0 ? 'vacuum' : 'attack';
          boss.timer = boss.state === 'vacuum' ? 1.8 : 1.05;
        }
      } else if (boss.state === 'vacuum') {
        const pull = Math.sign(boss.x - p.x) * 520 * dt;
        p.vx += pull;
        if (boss.timer <= 0) { boss.state = 'recover'; boss.timer = .75; }
      } else if (boss.state === 'attack') {
        if (boss.timer <= 0) { boss.state = 'recover'; boss.timer = .72; }
      } else if (boss.state === 'recover' && boss.timer <= 0) {
        boss.format = (boss.format + 1) % 3;
        boss.state = 'format';
        boss.timer = .72;
      }
      this.armBossFeed(dt);
    }

    launchBossFormat() {
      const g = this.game;
      const p = g.player;
      const boss = this.boss;
      if (boss.format === 0) {
        const count = boss.phase === 1 ? 2 : 3;
        const direction = Math.sign(p.x - boss.x) || -1;
        for (let i = 0; i < count; i++) {
          g.bullets.acquire({
            x: boss.x + 30, y: FLOOR - 62 - i * 18, w: 30, h: 18,
            vx: direction * (390 + i * 85), vy: -40 + i * 20, life: 3.4, owner: 'enemy', damage: 1,
            color: '#ffb24c', kind: 'pan', parried: false
          });
        }
        g.audio.sfx('applause');
      } else if (boss.format === 1) {
        const count = boss.phase === 1 ? 2 : 4;
        for (let i = 0; i < count; i++) this.bossHazards.push({
          type: 'lightning', x: clamp(p.x + (i - (count - 1) / 2) * 190, 19100, 22650),
          y: FLOOR, delay: .82 + i * .1, active: .3, hit: false
        });
        g.audio.sfx('bossRoar');
      } else {
        const count = boss.phase === 1 ? 2 : 4;
        for (let i = 0; i < count; i++) this.bossHazards.push({
          type: 'buzzer', x: clamp(p.x + (i - (count - 1) / 2) * 210, 19100, 22650),
          y: FLOOR, delay: .72 + i * .08, active: .42, hit: false
        });
        g.audio.sfx('camera');
      }
    }

    updateBossHazards(dt) {
      const g = this.game;
      const p = g.player;
      for (const hazard of this.bossHazards) {
        hazard.delay -= dt;
        if (hazard.delay > 0) continue;
        hazard.active -= dt;
        const width = hazard.type === 'lightning' ? 82 : 110;
        if (!hazard.hit && hazard.active > 0 && overlap(p, { x: hazard.x - width / 2, y: FLOOR - 190, w: width, h: 190 })) {
          hazard.hit = true;
          g.damagePlayer(1, hazard.x, hazard.type === 'lightning' ? 'PRONÓSTICO OBLIGATORIO' : 'RESPUESTA INCORRECTA');
        }
      }
      this.bossHazards = this.bossHazards.filter((hazard) => hazard.delay > -1.4 && hazard.active > -1);
    }

    armBossFeed(dt = 0) {
      if (!this.boss.active || this.boss.vulnerable) return;
      const ready = this.bossCameras.find((camera) => camera.ready && !camera.active);
      if (ready) { this.readyFeedTimer += dt; return; }
      if (this.truthBuffer < 2) return;
      const next = this.bossCameras.find((camera) => !camera.active);
      if (!next) return;
      next.ready = true;
      this.readyFeedTimer = 0;
      this.game.audio.sfx('checkpoint');
      this.game.ui.toast('CÁMARA LISTA · ACERCATE Y PULSÁ W', 1.6);
    }

    damageBoss(amount, fromRita = false) {
      const g = this.game;
      const boss = this.boss;
      if (!boss.active || !boss.vulnerable || boss.hurt > 0) return;
      const feedCount = this.bossCameras.filter((camera) => camera.active).length;
      const floorHp = feedCount === 1 ? 150 : feedCount === 2 ? 70 : 0;
      boss.hp = Math.max(floorHp, boss.hp - amount * (fromRita ? 1 : 2.5));
      boss.hurt = fromRita ? .08 : .12;
      g.audio.sfx('bossHit');
      g.addTrauma(.2);
      g.addScore(fromRita ? 90 : 140);
      g.particles.burst(boss.x + boss.w / 2, boss.y + 150, fromRita ? '#59efff' : '#ff4f9d', 11, 230, 'star');
      if (boss.hp === floorHp && floorHp > 0) {
        boss.vulnerable = false;
        boss.vulnerableTimer = 0;
        boss.state = 'format';
        boss.format = feedCount % 3;
        boss.timer = .8;
        g.ui.toast(`SEÑAL ${feedCount}/3 AGOTADA · CAPTURÁ LA SIGUIENTE`, 1.45);
      }
      if (boss.hp <= 0) this.finishBoss();
    }

    activateSpecial() {
      const g = this.game;
      const p = g.player;
      for (const enemy of this.enemies) if (!enemy.defeated && Math.abs(enemy.x - p.x) < 850) g.damageEnemy(enemy, 8);
      this.audience = clamp(this.audience + 28, 0, 100);
      this.truthBuffer = clamp(this.truthBuffer + 2, 0, 3);
      this.cueConsoles.forEach((console) => {
        if (Math.abs(console.x - p.x) < 900 && !console.used) {
          console.used = true; console.active = true; this.directedScenes++;
          if (console.gate === 2) this.sponsorsCut++;
        }
      });
      if (this.boss.active) {
        this.armBossFeed();
        if (this.boss.vulnerable) this.damageBoss(18);
      }
      this.rita.state = 'attack';
      this.rita.timer = 1;
      g.restoreHealth(1);
      g.ui.toast('CORTE DEL DIRECTOR · TODO EL CUADRO REESCRITO', 1.8);
      return true;
    }

    finishBoss() {
      const g = this.game;
      this.boss.hp = 0;
      this.boss.active = false;
      this.boss.state = 'defeated';
      this.rita.state = 'victory';
      this.rita.timer = 99;
      g.kills++;
      g.addScore(8500);
      g.audio.sfx('victory');
      g.particles.burst(this.boss.x + this.boss.w / 2, this.boss.y + this.boss.h / 2, '#ffb24c', 70, 560, 'star');
      g.state = 'level4Ending';
      this.endingTimer = 0;
      g.ui.showBoss(false);
      g.audio.setTheme('victory');
      g.player.vx = 0;
    }

    updateEnding(dt) {
      const g = this.game;
      this.endingTimer += dt;
      g.player.vx = 0;
      this.rita.state = this.endingTimer < 2 ? 'cable' : 'victory';
      this.rita.x = lerp(this.rita.x, g.player.x + 105, dt * 2.2);
      g.particles.update(dt);
      if (this.endingTimer > 6.5) {
        g.campaignLevel = 4;
        g.registerLevelComplete(4);
        g.state = 'victory';
        g.ui.showGameplay(false);
        g.ui.showVictory(g);
        g.input.reset();
      }
    }

    updateBossHud() {
      const g = this.game;
      const boss = this.boss;
      if (!boss.active) return;
      const formats = ['COCINA', 'CLIMA', 'CONCURSO'];
      const feedCount = this.bossCameras.filter((camera) => camera.active).length;
      g.ui.showBoss(true);
      g.ui.ids.bossName.textContent = 'DOÑA BLENDA · CONDUCTORA CERO';
      g.ui.ids.bossFill.style.width = `${clamp(boss.hp / boss.maxHp * 100, 0, 100)}%`;
      g.ui.ids.bossPhase.textContent = `FASE ${['I', 'II', 'III'][boss.phase - 1]} · ${boss.vulnerable ? 'NÚCLEO AL AIRE' : `${formats[boss.format]} · SEÑAL ${feedCount}/3`}`;
    }

    updateCamera(dt) {
      const g = this.game;
      const playerCenter = g.player.x + g.player.w / 2;
      const focusX = this.ride.active ? this.ride.x + 470 : this.boss.active ? (playerCenter + this.boss.x + this.boss.w / 2) / 2 : playerCenter;
      const lead = g.reducedMotion || this.boss.active ? 0 : (this.ride.active ? 140 : g.player.facing * 155);
      const target = clamp(focusX - W * (this.boss.active ? .5 : .42) + lead, 0, WORLD_WIDTH - W);
      g.camera.x = g.reducedMotion ? target : lerp(g.camera.x, target, 1 - Math.pow(.001, dt));
      g.camera.trauma = Math.max(0, g.camera.trauma - dt * 1.7);
      if (!g.screenShakeDisabled && g.camera.trauma > 0) {
        const amp = g.camera.trauma * g.camera.trauma * 22;
        g.camera.shakeX = (Math.random() - .5) * amp;
        g.camera.shakeY = (Math.random() - .5) * amp;
      } else { g.camera.shakeX = 0; g.camera.shakeY = 0; }
    }

    draw(ctx) {
      const g = this.game;
      this.drawBackground(ctx);
      ctx.save();
      ctx.translate(g.camera.shakeX, g.camera.shakeY);
      this.drawPlatforms(ctx);
      this.drawSpotlights(ctx);
      this.drawProps(ctx);
      this.drawRide(ctx);
      this.drawEnemies(ctx);
      if (this.boss.active || g.state === 'level4Ending') this.drawBoss(ctx);
      this.drawBossHazards(ctx);
      this.drawRita(ctx);
      this.drawProjectiles(ctx);
      this.drawPlayer(ctx);
      g.drawAimGuide(ctx);
      g.particles.draw(ctx, g.camera);
      ctx.restore();
      if (g.state === 'level4Intro') this.drawIntro(ctx);
      else if (g.state === 'level4BossIntro') this.drawBossIntro(ctx);
      else if (g.state === 'level4Ending') this.drawEnding(ctx);
      if (g.state === 'level4') this.drawMissionHud(ctx);
      g.drawDamageFeedback(ctx);
    }

    drawBackground(ctx) {
      const g = this.game;
      ctx.fillStyle = '#08070d';
      ctx.fillRect(0, 0, W, H);
      for (const panel of BACKGROUND_PANELS) {
        const image = this.art[panel.key];
        const x = panel.x - g.camera.x;
        if (x > W + 20 || x + panel.w < -20 || !image?.complete || !image.naturalWidth) continue;
        ctx.drawImage(image, 0, 0, image.naturalWidth, image.naturalHeight, x, 0, panel.w + 5, H);
      }
      const glow = ctx.createLinearGradient(0, 0, 0, H);
      glow.addColorStop(0, 'rgba(7,5,14,.1)');
      glow.addColorStop(.72, 'rgba(7,5,14,0)');
      glow.addColorStop(1, 'rgba(5,3,9,.32)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);
      this.drawBroadcastAtmosphere(ctx);
    }

    drawBroadcastAtmosphere(ctx) {
      const cam = this.game.camera.x;
      if (this.sector === 3) {
        ctx.save();
        ctx.globalAlpha = .32;
        for (let i = 0; i < 18; i++) {
          const y = ((i * 91 + this.elevator.progress * 190) % 780) - 40;
          ctx.strokeStyle = i % 3 ? '#59efff' : '#ff4f9d';
          ctx.lineWidth = i % 4 === 0 ? 4 : 2;
          ctx.beginPath(); ctx.moveTo(90 + (i % 7) * 180, y); ctx.lineTo(90 + (i % 7) * 180, y + 70); ctx.stroke();
        }
        ctx.restore();
      }
      if (this.sector === 4) {
        ctx.save();
        ctx.strokeStyle = 'rgba(204,232,255,.28)';
        for (let i = 0; i < 42; i++) {
          const x = ((i * 97 - this.time * 780) % 1500) - 100;
          const y = 40 + (i * 53) % 590;
          ctx.lineWidth = 1 + i % 3;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 70, y + 24); ctx.stroke();
        }
        ctx.restore();
      }
      for (let i = 0; i < 12; i++) {
        const wx = i * 1900 + 700;
        const x = wx - cam;
        if (x < -100 || x > W + 100) continue;
        const pulse = .55 + .45 * Math.sin(this.time * 5 + i);
        ctx.fillStyle = `rgba(255,51,82,${.12 + pulse * .16})`;
        ctx.beginPath(); ctx.arc(x, 76 + (i % 3) * 48, 6 + pulse * 4, 0, Math.PI * 2); ctx.fill();
      }
    }

    drawPlatforms(ctx) {
      const cam = this.game.camera.x;
      for (const platform of this.platforms) {
        if (platform.kind === 'studioGround') {
          ctx.save();
          ctx.fillStyle = 'rgba(12,10,15,.55)';
          ctx.fillRect(0, FLOOR - 3, W, H - FLOOR + 3);
          ctx.fillStyle = this.sector === 4 ? '#59efff' : this.sector >= 5 ? '#ff4f9d' : '#ffb24c';
          ctx.globalAlpha = .45;
          ctx.fillRect(0, FLOOR - 4, W, 4);
          ctx.restore();
          continue;
        }
        const x = platform.x - cam;
        if (x > W + 120 || x + platform.w < -120) continue;
        ctx.save();
        const sponsor = platform.kind.includes('sponsor');
        const control = platform.kind.includes('control');
        const accent = sponsor ? '#ffb24c' : control ? '#59efff' : '#ff4f9d';
        const grad = ctx.createLinearGradient(0, platform.y, 0, FLOOR);
        grad.addColorStop(0, 'rgba(122,103,83,.98)');
        grad.addColorStop(.12, 'rgba(35,31,37,.98)');
        grad.addColorStop(1, 'rgba(7,6,10,.98)');
        ctx.fillStyle = grad;
        roundedRect(ctx, x, platform.y, platform.w, FLOOR - platform.y + 18, 8);
        ctx.fill();
        ctx.strokeStyle = accent;
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,245,222,.2)';
        ctx.lineWidth = 2;
        for (let px = x + 28; px < x + platform.w; px += 82) {
          ctx.beginPath(); ctx.moveTo(px, platform.y + 18); ctx.lineTo(px + 22, FLOOR - 8); ctx.stroke();
        }
        ctx.restore();
      }
      this.drawLocks(ctx);
    }

    drawLocks(ctx) {
      const locks = [
        { x: 3150, open: this.cueConsoles[0].used, label: 'W · DIRECCIÓN' },
        { x: 6350, open: this.directedScenes >= 3 || this.audience >= 28, label: '3 TOMAS / 28%' },
        { x: 9520, open: this.sponsorsCut >= 2 || this.audience >= 45, label: '2 CORTES / 45%' },
        { x: 12540, open: this.elevator.complete, label: '3 TANDAS' },
        { x: 18920, open: this.masterFreed >= 3, label: '3 SEÑALES · W' }
      ];
      for (const lock of locks) {
        if (lock.open) continue;
        const x = lock.x - this.game.camera.x;
        if (x < -80 || x > W + 80) continue;
        ctx.save();
        ctx.fillStyle = 'rgba(10,7,15,.92)';
        ctx.strokeStyle = '#ff4f9d';
        ctx.lineWidth = 5;
        ctx.setLineDash([18, 12]);
        ctx.strokeRect(x - 20, 118, 40, FLOOR - 118);
        ctx.setLineDash([]);
        roundedRect(ctx, x - 92, 146, 184, 38, 6);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff2dc';
        ctx.font = '900 11px Segoe UI';
        ctx.textAlign = 'center';
        ctx.fillText(lock.label, x, 171);
        ctx.restore();
      }
    }

    drawSpotlights(ctx) {
      for (const light of this.spotlights) {
        if (!light.telegraph && !light.active) continue;
        const x = light.x - this.game.camera.x;
        if (x < -light.radius || x > W + light.radius) continue;
        ctx.save();
        const color = light.active ? '#ff365f' : '#ffcf75';
        ctx.fillStyle = light.active ? 'rgba(255,54,95,.18)' : 'rgba(255,207,117,.09)';
        ctx.strokeStyle = color;
        ctx.lineWidth = light.active ? 4 : 2;
        ctx.beginPath();
        ctx.moveTo(x - 22, 0); ctx.lineTo(x - light.radius, FLOOR); ctx.lineTo(x + light.radius, FLOOR); ctx.lineTo(x + 22, 0); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(8,6,12,.9)';
        roundedRect(ctx, x - 76, 92, 152, 30, 5); ctx.fill();
        ctx.fillStyle = color; ctx.font = '900 10px Segoe UI'; ctx.textAlign = 'center';
        ctx.fillText(light.active ? 'FOCO ACTIVO · SALÍ' : 'FOCO · ANTICIPACIÓN', x, 112);
        ctx.restore();
      }
    }

    drawProps(ctx) {
      const cam = this.game.camera.x;
      for (const console of this.cueConsoles) {
        const x = console.x - cam;
        if (x < -180 || x > W + 180) continue;
        this.drawSprite(this.art.props, console.active ? 0 : 0, console.active ? 1 : 0, x, FLOOR + 10, 176);
        this.drawInteractionPrompt(ctx, console.x, console.y - 28, `W · ${console.role}`, true);
      }
      for (const item of this.catering) {
        if (item.used) continue;
        const x = item.x - cam;
        if (x < -180 || x > W + 180) continue;
        this.drawSprite(this.art.props, 2, 0, x, FLOOR + 8, 150);
        this.drawInteractionPrompt(ctx, item.x, item.y - 20, 'W · RECUPERAR SALUD', false);
      }
      for (const console of this.masterConsoles) {
        const x = console.x - cam;
        if (x < -180 || x > W + 180) continue;
        this.drawSprite(this.art.props, 0, console.active ? 1 : 0, x, FLOOR + 10, 188, 1, console.actor === 'RITA' ? 'hue-rotate(285deg)' : '');
        if (!console.active) this.drawInteractionPrompt(ctx, console.x, console.y - 28, 'W · LIBERAR SEÑAL', true);
      }
      for (const camera of this.bossCameras) {
        const x = camera.x - cam;
        if (x < -180 || x > W + 180) continue;
        this.drawSprite(this.art.props, 1, camera.active || camera.ready ? 1 : 0, x, FLOOR + 8, 168, 1, camera.ready ? 'drop-shadow(0 0 16px #59efff)' : camera.active ? 'hue-rotate(285deg) brightness(1.2)' : '');
        if (camera.ready && !camera.active) this.drawInteractionPrompt(ctx, camera.x, camera.y - 32, 'W · EMITIR LA VERDAD', true);
      }
      for (const item of this.pickups) {
        if (item.collected) continue;
        const x = item.x - cam;
        if (x < -100 || x > W + 100) continue;
        const bob = Math.sin(this.time * 4 + item.x) * 7;
        const filter = item.reward === 'life' ? 'hue-rotate(70deg) drop-shadow(0 0 13px #9dff4f)' : item.reward === 'upgrade' ? 'hue-rotate(285deg) drop-shadow(0 0 13px #ff4f9d)' : 'drop-shadow(0 0 10px #59efff)';
        this.drawSprite(this.art.props, 2, 1, x + 17, item.y + item.h + bob, 70, 1, filter);
        if (Math.abs(x - (this.game.player.x - cam)) < 190) {
          ctx.save();
          ctx.font = '800 12px system-ui'; ctx.textAlign = 'center';
          ctx.fillStyle = item.reward === 'life' ? '#9dff4f' : item.reward === 'upgrade' ? '#ff75bd' : '#82f5ff';
          ctx.fillText(item.reward === 'life' ? 'VIDA' : item.reward === 'upgrade' ? 'POTENCIA' : 'SALUD', x + 17, item.y - 10 + bob);
          ctx.restore();
        }
      }
      this.drawFocusTargets(ctx);
    }

    drawInteractionPrompt(ctx, worldX, y, label, requireNear) {
      const p = this.game.player;
      if (requireNear && Math.abs(p.x + p.w / 2 - worldX) > 175) return;
      const x = worldX - this.game.camera.x;
      ctx.save();
      ctx.fillStyle = 'rgba(9,7,14,.94)';
      ctx.strokeStyle = '#59efff';
      ctx.lineWidth = 2;
      ctx.font = '900 10px Segoe UI';
      const width = clamp(ctx.measureText(label).width + 34, 142, 238);
      roundedRect(ctx, x - width / 2, y, width, 31, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff2dc'; ctx.textAlign = 'center';
      ctx.fillText(label, x, y + 20);
      ctx.restore();
    }

    drawRide(ctx) {
      if (!this.ride.active) return;
      const x = this.ride.x - this.game.camera.x + 470;
      this.drawSprite(this.art.props, 3, 1, x, FLOOR + 55, 900, 1, this.ride.flash > 0 ? 'brightness(1.8) saturate(.5)' : 'drop-shadow(0 10px 8px rgba(3,4,8,.8))');
      for (const gate of this.rideGates) {
        const gx = gate.x - this.game.camera.x;
        if (gx < -120 || gx > W + 120) continue;
        const target = this.focusTargets[this.rideGates.indexOf(gate)];
        if (target?.open) continue;
        ctx.save();
        const pulse = .58 + Math.sin(this.time * 8 + gate.x * .01) * .14;
        ctx.strokeStyle = '#ff597c';
        ctx.lineWidth = 4;
        ctx.shadowColor = '#ff365f';
        ctx.shadowBlur = 15;
        if (gate.type === 'high') {
          // Compuerta aérea: piezas articuladas legibles, sin un bloque negro opaco.
          ctx.fillStyle = 'rgba(27,19,36,.78)';
          roundedRect(ctx, gx - 52, 84, 104, 34, 12); ctx.fill(); ctx.stroke();
          for (let i = -1; i <= 1; i++) {
            const bladeX = gx + i * 28;
            const bladeBottom = FLOOR - 118 + Math.sin(this.time * 5 + i) * 5;
            ctx.fillStyle = 'rgba(255,62,113,.13)';
            ctx.beginPath();
            ctx.moveTo(bladeX - 10, 116);
            ctx.lineTo(bladeX + 10, 116);
            ctx.lineTo(bladeX + 17, bladeBottom - 24);
            ctx.lineTo(bladeX, bladeBottom);
            ctx.lineTo(bladeX - 17, bladeBottom - 24);
            ctx.closePath();
            ctx.fill(); ctx.stroke();
          }
          ctx.globalAlpha = pulse;
          ctx.strokeStyle = '#59efff'; ctx.lineWidth = 2;
          for (let y = 145; y < FLOOR - 126; y += 34) {
            ctx.beginPath(); ctx.moveTo(gx - 46, y); ctx.lineTo(gx + 46, y); ctx.stroke();
          }
        } else {
          // Trampa baja: aros de pistón con huecos visibles y telegráficos.
          for (let i = 0; i < 3; i++) {
            const radius = 34 + i * 16;
            ctx.globalAlpha = 1 - i * .2;
            ctx.beginPath();
            ctx.arc(gx, FLOOR + 2, radius, Math.PI, Math.PI * 2);
            ctx.stroke();
          }
          ctx.globalAlpha = pulse;
          ctx.strokeStyle = '#59efff'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(gx - 54, FLOOR - 12); ctx.lineTo(gx + 54, FLOOR - 12); ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 8;
        ctx.fillStyle = 'rgba(12,9,20,.72)';
        roundedRect(ctx, gx - 70, gate.type === 'high' ? FLOOR - 110 : FLOOR - 132, 140, 27, 12); ctx.fill();
        ctx.strokeStyle = 'rgba(255,89,124,.72)'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = '#fff2dc'; ctx.font = '900 10px Segoe UI'; ctx.textAlign = 'center';
        ctx.fillText(gate.type === 'high' ? '↓ · AGACHATE' : '↑ · SALTÁ', gx, gate.type === 'high' ? FLOOR - 92 : FLOOR - 114);
        ctx.restore();
      }
    }

    drawFocusTargets(ctx) {
      for (const target of this.focusTargets) {
        if (target.open) continue;
        const x = target.x - this.game.camera.x;
        if (x < -100 || x > W + 100) continue;
        const pulse = 1 + Math.sin(this.time * 6 + target.x) * .1;
        ctx.save(); ctx.translate(x, target.y); ctx.scale(pulse, pulse);
        ctx.strokeStyle = target.hits ? '#ffb24c' : '#59efff'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-42, 0); ctx.lineTo(42, 0); ctx.moveTo(0, -42); ctx.lineTo(0, 42); ctx.stroke();
        ctx.fillStyle = 'rgba(8,6,12,.88)'; roundedRect(ctx, -47, 48, 94, 25, 5); ctx.fill();
        ctx.fillStyle = '#fff2dc'; ctx.font = '900 9px Segoe UI'; ctx.textAlign = 'center'; ctx.fillText(`B · ${target.hits}/2`, 0, 65);
        ctx.restore();
      }
    }

    drawEnemies(ctx) {
      const widths = { camera: 210, applause: 195, censor: 200, influencer: 205 };
      const cols = { camera: 0, applause: 1, censor: 2, influencer: 3 };
      for (const enemy of this.enemies) {
        if (enemy.defeated) continue;
        const x = enemy.x - this.game.camera.x;
        if (x < -190 || x > W + 190) continue;
        const attack = !['patrol', 'hurt', 'recover'].includes(enemy.state) || enemy.blocking;
        this.drawSprite(this.art.enemies, cols[enemy.type], attack ? 1 : 0, x + enemy.w / 2, enemy.y + enemy.h + 14, widths[enemy.type], enemy.dir || -1, enemy.hurt > 0 ? 'brightness(1.8) saturate(.45)' : 'drop-shadow(0 7px 5px rgba(3,4,8,.78))');
        if (enemy.state === 'telegraph') {
          ctx.save(); ctx.strokeStyle = '#ffb24c'; ctx.lineWidth = 3; ctx.setLineDash([9, 7]);
          ctx.beginPath(); ctx.arc(x + enemy.w / 2, enemy.y + enemy.h / 2, 52 + Math.sin(this.time * 10) * 8, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
        }
      }
    }

    drawBoss(ctx) {
      const boss = this.boss;
      const x = boss.x - this.game.camera.x;
      let frame = 0;
      if (this.game.state === 'level4Ending' || boss.state === 'defeated') frame = 7;
      else if (boss.vulnerable || boss.state === 'exposed') frame = 6;
      else if (boss.state === 'vacuum') frame = 5;
      else if (boss.state === 'format') frame = 4;
      else if (boss.format === 0) frame = 1;
      else if (boss.format === 1) frame = 2;
      else if (boss.format === 2) frame = 3;
      boss.frame = frame;
      ZT.draw.shadow(ctx, x + boss.w / 2, FLOOR + 6, 170, .38);
      this.drawSprite(this.art.boss, frame % 4, Math.floor(frame / 4), x + boss.w / 2, FLOOR + 10, 455, -1, boss.hurt > 0 ? 'brightness(1.85) saturate(.5)' : boss.vulnerable ? 'drop-shadow(0 0 18px #ff4f9d)' : 'drop-shadow(0 10px 7px rgba(2,3,6,.82))');
      if (boss.state === 'telegraph') {
        const colors = ['#ffb24c', '#59efff', '#ff4f9d'];
        ctx.save(); ctx.strokeStyle = colors[boss.format]; ctx.lineWidth = 6; ctx.setLineDash([18, 10]);
        ctx.beginPath(); ctx.arc(x + boss.w / 2, boss.y + 165, 150 + Math.sin(this.time * 10) * 14, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      }
    }

    drawBossHazards(ctx) {
      for (const hazard of this.bossHazards) {
        const x = hazard.x - this.game.camera.x;
        if (x < -130 || x > W + 130) continue;
        ctx.save();
        const live = hazard.delay <= 0 && hazard.active > 0;
        ctx.fillStyle = live ? 'rgba(255,54,95,.32)' : 'rgba(255,178,76,.12)';
        ctx.strokeStyle = live ? '#ff365f' : '#ffb24c';
        ctx.lineWidth = live ? 6 : 3;
        ctx.beginPath(); ctx.ellipse(x, FLOOR - 6, hazard.type === 'lightning' ? 48 : 62, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        if (live) {
          if (hazard.type === 'lightning') {
            ctx.beginPath(); ctx.moveTo(x - 20, 80); ctx.lineTo(x + 8, 260); ctx.lineTo(x - 12, 260); ctx.lineTo(x + 28, FLOOR); ctx.stroke();
          } else {
            ctx.fillRect(x - 42, 88, 84, FLOOR - 94);
          }
        }
        ctx.restore();
      }
    }

    drawPlayer(ctx) {
      const g = this.game;
      const p = g.player;
      if (p.defeated && g.state !== 'level4Ending') return;
      if (p.interactingTimer > 0) {
        // La pose contextual muestra a Zana operando el objeto real: consola,
        // palanca, baliza, etc. El prop se oculta mientras dura el contacto.
        g.drawGeneratedPlayer(ctx);
        return;
      }
      if (g.weaponTier > 0 || p.specialFlash > 0 || p.powerUpFlash > 0) {
        g.drawGeneratedPlayer(ctx);
        return;
      }
      const useActionAtlas = p.guarding || p.parryTimer > 0 || p.shootFlash > 0;
      let frame = 0;
      let atlas = this.art.zanaMotion;
      let bounds = ATLAS_BOUNDS.zanaMotion;
      if (useActionAtlas) {
        atlas = this.art.zana;
        bounds = ATLAS_BOUNDS.zana;
        frame = p.guarding || p.parryTimer > 0 ? 3 : 2;
      } else if (g.state === 'level4Ending') frame = 1;
      else if (!p.onGround) frame = p.vy < -40 ? 6 : 7;
      else if (Math.abs(p.vx) > 35) frame = 2 + (Math.floor(this.time * 11) % 4);
      else frame = Math.floor(this.time * 2.4) % 2;
      const x = p.x - g.camera.x + p.w / 2;
      const bound = bounds[frame];
      // Cada pose ocupa exactamente la misma altura visual y conserva el eje de piso.
      const targetHeight = 230;
      const visualScale = targetHeight / bound.h;
      const bottom = p.y + p.h + 4;
      ZT.draw.atlasFrame(ctx, atlas, {
        cols: 4, rows: 2, frame, bounds, x, bottom,
        width: bound.w * visualScale, flip: p.facing || 1,
        filter: p.invulnerable > 0 && Math.floor(p.invulnerable * 16) % 2 ? 'brightness(1.5) saturate(.65)' : ''
      });
      p.visualFrame = frame;
      p.visualSet = useActionAtlas ? 'level4-action' : 'level4-motion-v2';
      p.visualScale = visualScale;
      p.visualHeight = targetHeight;
      p.visualBodyHeight = 230;
      p.visualBottom = bottom;
    }

    drawRita(ctx) {
      const r = this.rita;
      const x = r.x - this.game.camera.x + r.w / 2;
      if (x < -190 || x > W + 190) return;
      if (r.state === 'attack' || r.state === 'rescue') {
        this.game.drawGeneratedRita(ctx);
        return;
      }
      const frames = { idle: 0, run: 1, cable: 2, spotlight: 3, hack: 4, rescue: 5, attack: 6, victory: 7 };
      const frame = frames[r.state] ?? 0;
      r.frame = frame;
      ZT.draw.atlasFrame(ctx, this.art.rita, {
        cols: 4, rows: 2, frame, bounds: ATLAS_BOUNDS.rita, x, bottom: r.y + r.h + 12,
        width: frame === 4 ? 270 : 245, flip: r.dir || 1,
        filter: 'drop-shadow(0 7px 5px rgba(2,3,7,.72))'
      });
      if (r.state === 'cable' && this.boss.active) {
        ctx.save(); ctx.strokeStyle = '#59efff'; ctx.lineWidth = 5; ctx.setLineDash([14, 8]);
        ctx.beginPath(); ctx.moveTo(x, r.y + 50); ctx.lineTo(this.boss.x - this.game.camera.x + this.boss.w / 2, this.boss.y + 165); ctx.stroke(); ctx.restore();
      }
    }

    drawProjectiles(ctx) {
      const g = this.game;
      g.bullets.forEachActive((bullet) => {
        const x = bullet.x - g.camera.x;
        if (x < -100 || x > W + 100) return;
        if (bullet.kind === 'frame') {
          ctx.save(); ctx.translate(x, bullet.y); ctx.rotate(Math.atan2(bullet.vy, bullet.vx));
          ctx.strokeStyle = bullet.parried ? '#ffb24c' : '#59efff'; ctx.fillStyle = 'rgba(255,79,157,.24)'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(15, 0); ctx.lineTo(-9, -9); ctx.lineTo(-4, 0); ctx.lineTo(-9, 9); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();
        } else if (bullet.kind === 'sound') {
          ctx.save(); ctx.strokeStyle = bullet.parried ? '#59efff' : '#ffb24c'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(x, bullet.y, 18 + Math.sin(this.time * 14) * 5, -.9, .9); ctx.stroke(); ctx.restore();
        } else if (bullet.kind === 'pulse' || bullet.kind === 'pan') {
          ctx.save(); ctx.translate(x, bullet.y); ctx.strokeStyle = bullet.parried ? '#59efff' : '#ff4f9d'; ctx.fillStyle = 'rgba(255,79,157,.26)'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(0, 0, bullet.kind === 'pan' ? 15 : 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
        } else ZT.draw.projectile(ctx, bullet, g.camera);
      });
    }

    drawMissionHud(ctx) {
      const g = this.game;
      const feedCount = this.bossCameras.filter((camera) => camera.active).length;
      ctx.save();
      ctx.fillStyle = 'rgba(10,7,15,.88)';
      ctx.strokeStyle = this.styleFlash > 0 ? '#ffb24c' : '#59efff';
      ctx.lineWidth = 1.5;
      roundedRect(ctx, 20, 150, 306, 112, 8); ctx.fill(); ctx.stroke();
      ctx.textAlign = 'left';
      ctx.fillStyle = '#fff2dc'; ctx.font = '900 12px Segoe UI'; ctx.fillText('CANAL CERO · EN VIVO', 36, 176);
      ctx.fillStyle = 'rgba(255,255,255,.16)'; roundedRect(ctx, 36, 190, 274, 15, 7); ctx.fill();
      const ratingColor = this.audience >= 70 ? '#ffb24c' : this.audience >= 35 ? '#59efff' : '#ff4f9d';
      ctx.fillStyle = ratingColor; roundedRect(ctx, 36, 190, 274 * this.audience / 100, 15, 7); ctx.fill();
      ctx.fillStyle = '#fff2dc'; ctx.font = '900 10px Segoe UI'; ctx.fillText(`AUDIENCIA ${Math.round(this.audience)}% · VARIÁ ACCIONES`, 36, 222);
      ctx.fillStyle = 'rgba(255,242,220,.66)'; ctx.font = '750 9px Segoe UI';
      const status = this.boss.active
        ? `VERDAD ${this.truthBuffer.toFixed(1)}/2 · CÁMARAS ${feedCount}/3`
        : this.sector === 3
          ? `ASCENSOR ${Math.min(3, this.elevator.round)}/3 · W CORTA TANDA`
          : this.sector === 4
            ? `BLANCOS ${this.focusTargets.filter((target) => target.open).length}/4 · CARTEL AUTO`
            : this.sector === 5
              ? `SEÑALES ${this.masterFreed}/3 · RITA OPERA`
              : `TOMAS ${this.directedScenes} · CORTES ${this.sponsorsCut}`;
      ctx.fillText(status, 36, 244);
      ctx.restore();
    }

    drawIntro(ctx) {
      const panels = [
        { tag: '03:58 · LA ORDEN ORIGINAL SIGUE AL AIRE', title: 'NIVEL 04 · CANAL CERO', body: 'Madre Micelia devolvió una memoria concreta: la etiqueta “licuar antes de las 08:00” salió de este estudio. La fuga era contenido desde el principio.', color: '#ffb24c' },
        { tag: 'ARMA DE MONTAJE · NO CONFUNDIR CON UNA OPINIÓN', title: 'EDITORA PRISMA', body: 'B dispara cuadros que atraviesan. C captura y devuelve ataques. Variar disparo, captura, dirección y ayuda de Rita aumenta la audiencia y abre rutas.', color: '#59efff' },
        { tag: 'EMISIÓN CONJUNTA · DOS OPERADORAS SIN CONTRATO', title: 'W DIRIGE EL MUNDO', body: 'Accioná mesas, cortá tandas, recuperá catering, liberá señales y emití la verdad. Rita trabaja en paralelo: si te trabás, ella no espera permiso.', color: '#ff4f9d' }
      ];
      this.game.drawCinematicCard(ctx, panels[this.introStep], panels.length);
    }

    drawBossIntro(ctx) {
      const panels = [
        { tag: 'CONDUCTORA · EDITORA · ELECTRODOMÉSTICO EJECUTIVO', title: 'DOÑA BLENDA', body: 'Cocina el relato, pronostica obediencia y reparte premios que nadie pidió. También firmó la orden detox de Zana con una sonrisa de porcelana.', color: '#ff4f9d' },
        { tag: 'NO ES UNA BARRA DE VIDA CON PATAS', title: 'CAPTURÁ · EMITÍ · ROMPÉ', body: 'C devuelve sus ataques; B también satura la señal. Cuando una cámara marque LISTA, activala con W. Rita cortará el cable y el núcleo quedará al aire.', color: '#59efff' }
      ];
      this.game.drawCinematicCard(ctx, panels[this.bossIntroStep], panels.length);
    }

    drawEnding(ctx) {
      const alpha = clamp(this.endingTimer / 1.4, 0, .78);
      ctx.save(); ctx.fillStyle = `rgba(8,5,13,${alpha})`; ctx.fillRect(0, 0, W, H);
      if (this.endingTimer > 1.1) {
        ctx.textAlign = 'center'; ctx.fillStyle = '#ffb24c'; ctx.font = '900 58px Impact';
        ctx.fillText('LA VERDAD SALIÓ SIN PATROCINADOR', W / 2, 210);
        ctx.fillStyle = '#fff2dc'; ctx.font = '600 18px Segoe UI';
        ctx.fillText('Zana mira a cámara. Rita corta la transmisión después del beso. Profesionalismo primero.', W / 2, 252);
        ctx.fillStyle = '#59efff'; ctx.font = '900 14px Segoe UI';
        ctx.fillText('SIGUIENTE EMISIÓN: LA CIUDAD ENTERA', W / 2, 298);
      }
      ctx.restore();
    }

    drawSprite(image, col, row, x, bottom, width, flip = 1, filter = '') {
      const bounds = image === this.art.enemies ? ATLAS_BOUNDS.enemies : image === this.art.boss ? ATLAS_BOUNDS.boss : image === this.art.props ? ATLAS_BOUNDS.props : null;
      return ZT.draw.atlasFrame(this.game.ctx, image, { cols: 4, rows: 2, frame: row * 4 + col, bounds, x, bottom, width, flip, filter });
    }

    getState() {
      const g = this.game;
      return {
        level: 4, state: g.state, sector: this.sector, name: SECTORS[this.sector].name,
        objective: SECTORS[this.sector].objective,
        player: { x: Math.round(g.player.x), y: Math.round(g.player.y), health: g.player.health, energy: Math.round(g.player.energy), special: Math.round(g.player.specialCharge || 0), lives: g.lives, infiniteLives: g.infiniteLives },
        weapon: { tier: g.weaponTier + 1, label: g.weapon.label },
        audience: Math.round(this.audience), style: { last: this.lastStyle, repeat: this.styleRepeat, chain: [...this.styleChain] },
        direction: { scenes: this.directedScenes, sponsors: this.sponsorsCut, master: this.masterFreed },
        elevator: { started: this.elevator.started, complete: this.elevator.complete, round: this.elevator.round, progress: Number(this.elevator.progress.toFixed(1)), ritaCut: this.elevator.ritaCut },
        ride: { active: this.ride.active, complete: this.ride.complete, x: Math.round(this.ride.x), targets: this.focusTargets.filter((target) => target.open).length },
        collectibles: `${g.collected}/${g.collectibleTotal}`,
        enemiesAlive: this.enemies.filter((enemy) => !enemy.defeated).reduce((acc, enemy) => { acc[enemy.type] = (acc[enemy.type] || 0) + 1; return acc; }, {}),
        rita: { state: this.rita.state, frame: this.rita.frame, x: Math.round(this.rita.x), cooldown: Number(this.rita.cooldown.toFixed(2)), weaponTier: this.rita.weaponTier + 1 },
        boss: { active: this.boss.active, state: this.boss.state, hp: Math.round(this.boss.hp), phase: this.boss.phase, format: ['cocina', 'clima', 'concurso'][this.boss.format], vulnerable: this.boss.vulnerable, truth: Number(this.truthBuffer.toFixed(2)), feeds: this.bossCameras.map((camera) => ({ ready: camera.ready, active: camera.active })), frame: this.boss.frame },
        backgroundMode: 'continuous-seven-panel-world-strip',
        background: BACKGROUND_PANELS.find((panel) => g.player.x >= panel.x && g.player.x < panel.x + panel.w)?.key || 'control',
        art: Object.fromEntries(Object.entries(this.art).map(([key, image]) => [key, image.naturalWidth || 0])),
        worldWidth: WORLD_WIDTH,
        completion: Number((g.player.x / WORLD_WIDTH * 100).toFixed(1)),
        pacing: { directorSprint: 105, elevatorSeconds: 11.4, activeBoost: this.flowBoost }
      };
    }

    debugSkip(index = 0) {
      const g = this.game;
      if (!['level4', 'level4Intro'].includes(g.state)) this.begin();
      this.start();
      const sector = clamp(Number(index) || 0, 0, 6);
      this.sector = sector;
      g.player.x = SECTORS[sector].x + 260;
      g.player.y = FLOOR - g.player.h;
      g.player.onGround = true;
      g.player.health = g.player.maxHealth;
      g.player.invulnerable = 99;
      g.player.defeated = false;
      g.bullets.clear();
      g.camera.x = clamp(g.player.x - 420, 0, WORLD_WIDTH - W);
      if (sector > 0) { this.cueConsoles[0].used = true; this.cueConsoles[0].active = true; }
      if (sector > 1) { this.directedScenes = 3; this.audience = 50; }
      if (sector > 2) { this.sponsorsCut = 2; this.elevator.started = true; }
      if (sector > 3) { this.elevator.complete = true; this.elevator.round = 3; this.elevator.progress = 17; }
      if (sector > 4) { this.ride.active = false; this.ride.complete = true; this.ride.x = 15740; }
      if (sector > 5) this.masterConsoles.forEach((console) => { console.active = true; console.actor = 'DEBUG'; });
      this.masterFreed = this.masterConsoles.filter((console) => console.active).length;
      this.showSector(sector, true);
      ['toast', 'subtitle', 'segmentCard'].forEach((key) => g.ui.ids[key]?.classList.remove('show'));
      g.lastDamage.timer = 0;
      this.draw(g.ctx);
      return this.getState();
    }

    debugElevator() {
      this.debugSkip(3);
      this.elevator.started = true;
      this.elevator.progress = 8;
      this.elevator.round = 2;
      this.game.player.x = 10800;
      this.game.camera.x = 10180;
      this.draw(this.game.ctx);
      return this.getState();
    }

    debugRide() {
      this.debugSkip(4);
      this.ride.active = true;
      this.ride.complete = false;
      this.ride.x = 13220;
      this.game.player.x = 13520;
      this.game.camera.x = 12880;
      this.draw(this.game.ctx);
      return this.getState();
    }

    debugBoss(state = 'telegraph') {
      this.debugSkip(6);
      const g = this.game;
      this.bossTriggered = true;
      this.startBoss();
      this.boss.state = state;
      this.boss.timer = 99;
      this.boss.hp = state === 'exposed' ? 120 : 210;
      this.boss.phase = this.boss.hp > 155 ? 1 : this.boss.hp > 70 ? 2 : 3;
      this.boss.vulnerable = state === 'exposed';
      this.boss.vulnerableTimer = this.boss.vulnerable ? 99 : 0;
      if (state === 'exposed') { this.bossCameras[0].active = true; this.bossCameras[1].active = true; }
      g.player.x = 20020;
      g.camera.x = 19580;
      this.draw(g.ctx);
      return this.getState();
    }
  }

  ZT.LevelFour = LevelFour;
  ZT.levelFourConstants = { WORLD_WIDTH, SECTORS };
})();
