(function () {
  'use strict';
  const ZT = window.ZT = window.ZT || {};
  const { clamp, lerp, approach, overlap, seeded, roundedRect } = ZT.math;
  const W = 1280;
  const H = 720;
  const FLOOR = 616;
  const LEVEL_SCALE = 1.85;
  const sx = (value) => Math.round(value * LEVEL_SCALE);
  const WORLD_WIDTH = sx(9100);

  const SEGMENTS = [
    { x: 0, name: 'LA VERDULERÍA', kicker: '01 / EXISTENCIA EN OFERTA', objective: 'Rompé la persiana y escapá del jugo detox.', theme: 'shop' },
    { x: sx(1500), name: 'LA VEREDA', kicker: '02 / CIUDAD SIN GARANTÍA', objective: 'Cruzá la vereda y esquivá la mafia aérea.', theme: 'street' },
    { x: sx(3100), name: 'MERCADO NOCTURNO', kicker: '03 / OFERTAS QUE VENCEN HOY', objective: 'Encontrá una ruta entre la chatarra y activá el checkpoint.', theme: 'street' },
    { x: sx(5100), name: 'CALLEJÓN DE CONTENEDORES', kicker: '04 / NO ALIMENTAR LOS DRONES', objective: 'Sobreviví a la jauría mecánica.', theme: 'street' },
    { x: sx(7000), name: 'DON BIGOTES Y RITA', kicker: '05 / AMOR CON CLAÚSULAS', objective: 'Llegá hasta Rita. Intentá no hacer el ridículo.', theme: 'boss' }
  ];

  const WEAPONS = [
    { id:'peeler', label:'PELAPAPAS MK-II', color:'#ff4fd8', cooldown:.13, cost:5, speed:980, damage:1, life:1.3, kind:'peel', spread:[0], pierce:0 },
    { id:'tesla', label:'TENEDOR TESLA', color:'#45e7ff', cooldown:.24, cost:9, speed:860, damage:2, life:1.45, kind:'tesla', spread:[0], pierce:0 },
    { id:'scatter', label:'ESCABECHE-3', color:'#c7ff39', cooldown:.31, cost:12, speed:790, damage:1, life:.78, kind:'seed', spread:[-.16,0,.16], pierce:0 },
    { id:'lance', label:'BROCHETA RAIL', color:'#ff914d', cooldown:.4, cost:14, speed:1220, damage:3, life:1.35, kind:'lance', spread:[0], pierce:2 },
    { id:'heart', label:'PULSO CORAZÓN', color:'#ff2f8a', cooldown:.18, cost:8, speed:930, damage:2, life:1.5, kind:'heart', spread:[0], pierce:1 }
  ];

  const WEAPON_NOTES = [
    'Cadencia alta · alcance directo · ideal para abrir la fuga.',
    'Impacto eléctrico · encadena daño entre objetivos cercanos.',
    'Tres semillas por disparo · domina pasillos y plataformas.',
    'Perfora enemigos y cobertura · recompensa la puntería.',
    'Proyectil emocional perforante · diseñado para el duelo final.'
  ];

  const ENCOUNTER_DEFS = [
    { id:'stocktake', trigger:sx(640), left:sx(420), right:sx(900), title:'INVENTARIO HOSTIL', reward:'RUTA ALTA + 600', waves:[['roach','roach'],['roach','pigeon','roach']] },
    { id:'shutter', trigger:sx(1120), left:sx(940), right:sx(1460), title:'PERSIANA EN CUARENTENA', reward:'CARGA COMPLETA + 750', waves:[['roach','roach','roach'],['roach','roach','pigeon']] },
    { id:'toll', trigger:sx(2700), left:sx(2380), right:sx(3020), title:'PEAJE DE LAS PALOMAS', reward:'BONO AÉREO + 900', waves:[['pigeon','pigeon'],['pigeon','pigeon','roach']] },
    { id:'auction', trigger:sx(4700), left:sx(4380), right:sx(5020), title:'SUBASTA CHATARRERA', reward:'NÚCLEO EXPUESTO + 1100', waves:[['rat','rat'],['rat','pigeon','rat']] },
    { id:'eviction', trigger:sx(6700), left:sx(6350), right:sx(6960), title:'JAURÍA DE DESALOJO', reward:'ACCESO AL CONTENEDOR + 1400', waves:[['dog','dog'],['dog','rat','dog'],['dog','pigeon','rat','dog']] },
    { id:'lastblock', trigger:sx(7450), left:sx(7160), right:sx(7750), title:'ÚLTIMA CUADRA SIN SALIDA', reward:'RITA LOCALIZADA + 1800', waves:[['rat','dog','pigeon'],['dog','dog','rat'],['pigeon','dog','rat','dog']] }
  ];

  const BACKGROUND_PLATES = [
    { key:'shop', flip:false, tint:'rgba(255,107,26,.04)' },
    { key:'street', flip:false, tint:'rgba(69,231,255,.03)' },
    { key:'street', flip:true, tint:'rgba(255,47,138,.035)' },
    { key:'arena', flip:false, tint:'rgba(69,231,255,.035)' },
    { key:'arena', flip:true, tint:'rgba(255,47,138,.04)' },
    { key:'street', flip:false, tint:'rgba(199,255,57,.025)' },
    { key:'shop', flip:true, tint:'rgba(255,145,77,.025)' },
    { key:'arena', flip:false, tint:'rgba(69,231,255,.03)' },
    { key:'street', flip:true, tint:'rgba(255,47,138,.03)' },
    { key:'arena', flip:true, tint:'rgba(199,255,57,.025)' },
    { key:'street', flip:false, tint:'rgba(69,231,255,.025)' }
  ];

  const ARSENAL_TIERS = [
    { id:'single', label:'PELAPAPAS I · PRECISIÓN', role:'PRECISO · 1 IMPACTO', color:'#ff7c38', cooldown:.22, cost:2.6, speed:1080, damage:1.15, life:1.45, kind:'peel', spread:[0], pierce:0 },
    { id:'double', label:'PELAPAPAS II · RÁFAGA DOBLE', role:'RÁPIDO · 2 IMPACTOS', color:'#45e7ff', cooldown:.14, cost:2.8, speed:1120, damage:1.05, life:1.35, kind:'peelTwin', spread:[-.045,.045], pierce:0 },
    { id:'triple', label:'ESCABECHE III · DISPERSIÓN', role:'ESCOPETA · 3 PERDIGONES', color:'#c7ff39', cooldown:.3, cost:5.2, speed:960, damage:1.8, life:.78, kind:'seed', spread:[-.18,0,.18], pierce:0 },
    { id:'rocket', label:'ZANACOETE IV · DEMOLICIÓN', role:'COHETE · EXPLOSIÓN 190', color:'#ff9a35', cooldown:.64, cost:10, speed:700, damage:8.5, life:1.9, kind:'rocket', spread:[0], pierce:0, explosionRadius:190 },
    { id:'flame', label:'LLAMA DE SALMUERA V · QUEMADURA', role:'LLAMA · CORTA Y CONTINUA', color:'#ff4f93', cooldown:.06, cost:1.05, speed:610, damage:.82, life:.42, kind:'flame', spread:[-.09,0,.09], pierce:1, burn:.85 },
    { id:'beam', label:'RAYO DESTRUCTIVO VI · PERFORACIÓN', role:'RAYO · ATRAVIESA 9 BLANCOS', color:'#59efff', cooldown:.7, cost:13, speed:1780, damage:12, life:.58, kind:'beam', spread:[0], pierce:9 },
    { id:'nova', label:'ONDA SUPREMA VII · CATACLISMO', role:'ONDA · ABANICO EXPLOSIVO', color:'#fff07a', cooldown:.82, cost:18, speed:920, damage:6.4, life:1.28, kind:'nova', spread:[-.3,-.2,-.1,0,.1,.2,.3], pierce:2, explosionRadius:220 }
  ];
  const TIER_ROMAN=['I','II','III','IV','V','VI','VII'];

  const ZANA_LOCOMOTION_BOUNDS=[
    {x:109,y:133,w:293,h:327},{x:133,y:137,w:245,h:323},{x:94,y:162,w:324,h:304},{x:83,y:171,w:345,h:295},
    {x:89,y:192,w:333,h:274},{x:151,y:166,w:209,h:279},{x:112,y:211,w:288,h:255},{x:120,y:24,w:271,h:315}
  ];
  const ZANA_ACTION_BOUNDS=[
    {x:51,y:135,w:410,h:333},{x:51,y:106,w:410,h:362},{x:51,y:92,w:410,h:376},{x:80,y:48,w:351,h:420},
    {x:58,y:48,w:395,h:420},{x:51,y:84,w:410,h:384},{x:51,y:110,w:410,h:358},{x:51,y:82,w:410,h:386}
  ];
  const ZANA_ARSENAL_BOUNDS=[
    {x:77,y:65,w:334,h:316},{x:47,y:66,w:362,h:313},{x:50,y:67,w:368,h:313},{x:6,y:71,w:405,h:308},
    {x:28,y:77,w:414,h:284},{x:29,y:57,w:414,h:308},{x:3,y:0,w:427,h:372},{x:32,y:60,w:390,h:307}
  ];
  // Recortes que contienen solamente el arma de cada pose del arsenal.
  // Los destellos quedan fuera: el fogonazo se dibuja sólo mientras se dispara.
  const ZANA_WEAPON_RIGS=[
    {x:260,y:190,w:130,h:84,drawW:112,anchorShift:-4,angle:-.01},
    {x:246,y:190,w:110,h:74,drawW:104,angle:-.01},
    {x:246,y:188,w:130,h:88,drawW:132,angle:-.012},
    {x:260,y:188,w:178,h:112,drawW:180,anchorShift:-18,angle:-.016},
    {x:250,y:194,w:155,h:108,drawW:166,anchorShift:-16,angle:-.014},
    {x:250,y:190,w:165,h:112,drawW:184,anchorShift:-16,angle:-.014},
    {sourceFrame:5,x:250,y:190,w:165,h:112,drawW:190,anchorShift:-16,angle:-.014}
  ];
  // La pistola base viene pintada dentro de cada cuadro. Cuando Zana equipa
  // otra arma se recorta esa zona y se conserva intacta la animación corporal.
  const ZANA_LOCOMOTION_BODY_CLIP=[.69,.7,.72,.73,.7,.69,.68,1];
  const ZANA_WEAPON_ANCHORS=[
    {x:37,y:-91},{x:39,y:-91},{x:42,y:-86},{x:46,y:-84},
    {x:42,y:-78},{x:38,y:-79},{x:39,y:-62},{x:0,y:0}
  ];
  const ZANA_WEAPON_MUZZLE_FACTOR=[.92,.9,.91,.94,.92,.93,.94];
  // Las hojas de locomoción y arsenal fueron dibujadas a escala interna estable.
  // Mantener un único factor evita agrandar poses agachadas para llenar el recorte.
  const ZANA_LOCOMOTION_SCALE=.7;
  const ZANA_ARSENAL_SCALE=230/316;
  // La hoja de acciones mezcla generaciones con escalas distintas; estos altos
  // calibran la anatomía contra el cuerpo canónico sin deformar la postura.
  const ZANA_ACTION_HEIGHTS=[210,230,230,230,230,230,230,230];
  const RITA_LOCOMOTION_BOUNDS=[
    {x:109,y:133,w:294,h:319},{x:150,y:131,w:211,h:321},{x:97,y:187,w:317,h:271},{x:85,y:209,w:342,h:249},
    {x:97,y:174,w:318,h:284},{x:160,y:135,w:192,h:303},{x:111,y:174,w:290,h:284},{x:152,y:24,w:207,h:328}
  ];
  const RITA_ACTION_BOUNDS=[
    {x:51,y:176,w:410,h:292},{x:51,y:201,w:410,h:267},{x:51,y:226,w:410,h:242},{x:51,y:116,w:410,h:352},
    {x:51,y:290,w:410,h:178},{x:51,y:117,w:410,h:351},{x:51,y:206,w:410,h:262},{x:66,y:48,w:379,h:420}
  ];
  const ZANA_INTERACTION_BOUNDS=[
    {x:8,y:82,w:366,h:430},{x:13,y:99,w:371,h:375},{x:0,y:114,w:384,h:360},{x:0,y:103,w:366,h:376},
    {x:10,y:0,w:314,h:425},{x:1,y:49,w:383,h:373},{x:0,y:45,w:384,h:381},{x:-152,y:43,w:536,h:398}
  ];

  const SIGNS = [
    { x: sx(1650), y: 210, w: 240, h: 82, a: 'ORGÁNICO', b: 'SIN PRUEBAS', color: '#c7ff39' },
    { x: sx(2230), y: 125, w: 210, h: 92, a: 'ALQUILER', b: 'PARA FRUTAS', color: '#ff2f8a' },
    { x: sx(2910), y: 240, w: 190, h: 66, a: 'SONRÍA', b: 'LO GRABAMOS', color: '#45e7ff' },
    { x: sx(3460), y: 145, w: 260, h: 84, a: 'NFTOMATE', b: 'VALOR NUTRITIVO 0', color: '#ff914d' },
    { x: sx(4250), y: 230, w: 220, h: 74, a: 'BIO-LUJO', b: 'PAGÁ POR RESPIRAR', color: '#c7ff39' },
    { x: sx(5280), y: 125, w: 235, h: 85, a: 'GENTRIFÍCATE', b: 'AHORA EN CUOTAS', color: '#ff2f8a' },
    { x: sx(6150), y: 210, w: 210, h: 75, a: 'DRON AMIGO', b: 'NO CORRA', color: '#45e7ff' },
    { x: sx(7180), y: 165, w: 260, h: 92, a: 'BIGOTES', b: 'SEGURIDAD PRIVADA', color: '#ff5a76' }
  ];

  class Game {
    constructor(canvas, input, audio, ui) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.ctx.imageSmoothingEnabled = true;
      this.input = input;
      this.audio = audio;
      this.ui = ui;
      this.state = 'title';
      this.difficulty = 'normal';
      this.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.screenShakeDisabled = false;
      this.lastTime = 0;
      this.accumulator = 0;
      this.fixedStep = 1 / 60;
      this.time = 0;
      this.art = {};
      this.lives = 3;
      this.infiniteLives = false;
      this.weaponTier = 0;
      this.completedLevels = new Set();
      this.unlockedLevels = new Set([1]);
      this.lowPowerMode = matchMedia('(pointer: coarse)').matches || navigator.hardwareConcurrency <= 4;
      this.loadArt();
      this.camera = { x: 0, y: 0, shakeX: 0, shakeY: 0, trauma: 0 };
      this.particles = new ZT.ParticlePool(260);
      this.bullets = new ZT.ObjectPool(150, () => ({ x: 0, y: 0, w: 14, h: 8, vx: 0, vy: 0, life: 0, owner: 'player', damage: 1, color: '#45e7ff', kind: 'peel', parried: false, pierce:0, explosionRadius:0, exploded:false }));
      this.bindVisibility();
      this.resetWorld();
      this.level2 = new ZT.LevelTwo(this);
      this.level3 = new ZT.LevelThree(this);
      this.level4 = new ZT.LevelFour(this);
      this.frontier = new ZT.FrontierLevel(this);
      requestAnimationFrame((t) => this.loop(t));
    }

    bindVisibility() {
      document.addEventListener('visibilitychange', () => {
        if (document.hidden && (this.state === 'playing' || /^level[2-8]$/.test(this.state))) this.pause();
        this.lastTime = performance.now();
      });
    }

    loadArt() {
      const sources = {
        shop: 'assets/images/background-shop.png',
        street: 'assets/images/background-street.png',
        arena: 'assets/images/background-arena.png',
        ground: 'assets/images/ground-strip-v2-clean.png',
        zana: 'assets/sprites/zana-animation-v4-clean.png',
        zanaLocomotion: 'assets/sprites/zana-locomotion-v5-normalized.png',
        zanaActions: 'assets/sprites/zana-actions-v5-normalized.png',
        enemyAnim: 'assets/sprites/enemy-animation-v2-clean.png',
        bossAnim: 'assets/sprites/boss-actions-v2-clean.png',
        props: 'assets/sprites/props-sheet.png',
        mechanisms: 'assets/sprites/mechanisms-v2-clean.png',
        ritaAnim: 'assets/sprites/rita-actions-v2-clean.png',
        ritaLocomotion: 'assets/sprites/rita-locomotion-v3-normalized.png',
        ritaActions: 'assets/sprites/rita-actions-v3-normalized.png',
        zanaInteractions: 'assets/sprites/zana-interactions-v1.png',
        zanaArsenal: 'assets/sprites/arsenal/zana-arsenal-v2.png',
        ritaArsenal: 'assets/sprites/arsenal/rita-arsenal-v2.png'
      };
      Object.entries(sources).forEach(([key, src]) => {
        if (this.art[key]) return;
        const image = new Image();
        image.decoding = 'async';
        image.src = src;
        this.art[key] = image;
      });
    }

    makePlayer() {
      const maxHealth = this.difficulty === 'easy' ? 7 : 5;
      return {
        x: 175, y: FLOOR - 92, w: 50, h: 92, vx: 0, vy: 0, facing: 1, onGround: true,
        health: maxHealth, maxHealth, energy: 100, specialCharge: 0, specialMax: 100, specialFlash: 0, retries: this.lives,
        coyote: .1, jumpBuffer: 0, shootBuffer: 0, shootCooldown: 0, shootFlash: 0, guardTimer: 0,
        parryTimer: 0, invulnerable: 0, hurtTimer: 0, landSquash: 0, guarding: false,
        crouching: false, aimX: 1, aimY: 0, muzzleX: 0, muzzleY: 0,
        defeated: false, prevY: FLOOR - 92, animTime: 0, idleTime: 0, grapple: null, interactingTimer: 0,
        weaponTier:this.weaponTier||0, powerUpFlash:0, powerDownFlash:0
      };
    }

    resetWorld() {
      this.player = this.makePlayer();
      this.platforms = this.buildPlatforms();
      this.enemies = this.buildEnemies();
      this.crates = this.buildCrates();
      this.collectibles = this.buildCollectibles();
      this.hazards = this.buildHazards();
      this.boss = { x: sx(8360), y: FLOOR - 240, w: 190, h: 240, vx: 0, vy: 0, dir: -1, hp: 170, maxHp: 170, phase: 1, lastPhase: 1, state: 'dormant', stateAge: 0, timer: 1.5, rageTimer: 2.6, onGround: true, hurt: 0, attackDone: false, eyeCharge: 0, active: false, ritaWindow: false, attackCycle: 0, nextAttack: 'pounce', vulnerable: false, armorToast: 0 };
      this.rita = { x: sx(8860), y: FLOOR - 108, w: 55, h: 108, dir: -1, active: false, attackTimer: 0, assistCooldown: 0, state:'idle', joined: false };
      this.bullets.clear();
      this.particles.clear();
      this.score = 0;
      this.combo = 1;
      this.comboTimer = 0;
      this.kills = 0;
      this.collected = 0;
      this.collectibleTotal = 12;
      this.campaignLevel = 1;
      this.weaponIndex = 0;
      this.weaponTier = 0;
      this.weapon = ARSENAL_TIERS[0];
      this.specialName = 'TORMENTA PELAPAPAS';
      this.lastDamage = { timer:0, label:'', x:0 };
      this.gameTime = 0;
      this.segmentIndex = -1;
      this.interlude = { active:false, timer:0, from:0, to:0 };
      this.serviceLifts=[
        {x:sx(930),w:sx(150),y:520,baseY:520,highY:345,targetY:520,kind:'serviceLift',label:'MONTACAJAS'},
        {x:sx(3470),w:sx(150),y:520,baseY:520,highY:325,targetY:520,kind:'serviceLift',label:'ELEVADOR DE PUESTO'},
        {x:sx(5880),w:sx(150),y:520,baseY:520,highY:315,targetY:520,kind:'serviceLift',label:'GRÚA DE CONTENEDOR'}
      ];
      this.platforms.push(...this.serviceLifts);
      this.encounters = this.buildEncounters();
      this.activeEncounter = null;
      this.checkpoint = { active: false, x: 175, y: FLOOR - 92 };
      this.tutorialSeen = new Set();
      this.blenderPhase = 0;
      this.chaseTriggered = false;
      this.bossTriggered = false;
      this.endingTimer = 0;
      this.cinematicStep = 0;
      this.cinematicTimer = 0;
      this.camera.x = 0; this.camera.y = 0; this.camera.trauma = 0;
      if(this.ui.ids.bossName)this.ui.ids.bossName.textContent='DON BIGOTES';
      this.ui.updateHud(this);
    }

    buildHazards() {
      return [
        { type:'laser', x:sx(2492), y:FLOOR-210, w:76, h:210, phase:0, period:3.4, active:false, label:'BARRERA LÁSER' },
        { type:'steam', x:sx(5578), y:FLOOR-118, w:82, h:118, phase:1.35, period:3.8, active:false, label:'VAPOR INDUSTRIAL' },
        { type:'saw', x:sx(6480), y:FLOOR-44, w:88, h:44, phase:.55, period:3.1, active:false, label:'SIERRA DE RECICLAJE' }
      ];
    }

    buildPlatforms() {
      const platforms = [
        { x: 0, y: FLOOR, w: 1180, h: 110, kind: 'ground' },
        { x: 1270, y: FLOOR, w: 1250, h: 110, kind: 'sidewalk' },
        { x: 2600, y: FLOOR, w: 1600, h: 110, kind: 'market' },
        { x: 4290, y: FLOOR, w: 1300, h: 110, kind: 'market' },
        { x: 5680, y: FLOOR, w: 1420, h: 110, kind: 'alley' },
        { x: 7180, y: FLOOR, w: 1920, h: 110, kind: 'arena' },
        { x: 280, y: 494, w: 230, h: 24, kind: 'shelf' }, { x: 620, y: 420, w: 220, h: 24, kind: 'shelf' },
        { x: 890, y: 515, w: 180, h: 23, kind: 'shelf' }, { x: 1190, y: 536, w: 135, h: 20, kind: 'awning' },
        { x: 1540, y: 515, w: 260, h: 20, kind: 'awning' }, { x: 1890, y: 450, w: 230, h: 22, kind: 'awning' },
        { x: 2200, y: 520, w: 210, h: 22, kind: 'car' }, { x: 2500, y: 545, w: 150, h: 20, kind: 'crate' },
        { x: 2830, y: 505, w: 240, h: 22, kind: 'stall' }, { x: 3200, y: 430, w: 230, h: 22, kind: 'stall' },
        { x: 3570, y: 515, w: 190, h: 22, kind: 'moving', baseY: 515, range: 95, speed: 1.15, phase: 0 },
        { x: 3900, y: 400, w: 190, h: 22, kind: 'moving', baseY: 445, range: 75, speed: .9, phase: 2.1 },
        { x: 4380, y: 500, w: 260, h: 22, kind: 'stall' }, { x: 4740, y: 425, w: 220, h: 22, kind: 'stall' },
        { x: 5150, y: 520, w: 230, h: 24, kind: 'container' }, { x: 5470, y: 458, w: 180, h: 22, kind: 'container' },
        { x: 5830, y: 510, w: 230, h: 24, kind: 'container' }, { x: 6190, y: 430, w: 210, h: 22, kind: 'container' },
        { x: 6570, y: 510, w: 190, h: 22, kind: 'container' }, { x: 6920, y: 455, w: 210, h: 22, kind: 'container' },
        { x: 7560, y: 485, w: 190, h: 20, kind: 'container' }, { x: 8660, y: 470, w: 190, h: 20, kind: 'container' },
        { x: 2700, y: FLOOR, w: 76, h: 18, kind: 'launch' }, { x: 2805, y: 455, w: 175, h: 20, kind: 'route' },
        { x: 3015, y: 355, w: 175, h: 20, kind: 'route' }, { x: 3255, y: 305, w: 190, h: 20, kind: 'route' },
        { x: 4650, y: FLOOR, w: 76, h: 18, kind: 'launch' }, { x: 4760, y: 365, w: 180, h: 20, kind: 'route' },
        { x: 5000, y: 300, w: 200, h: 20, kind: 'route' }, { x: 5310, y: 350, w: 185, h: 20, kind: 'route' },
        { x: 6020, y: FLOOR, w: 76, h: 18, kind: 'launch' }, { x: 6135, y: 360, w: 180, h: 20, kind: 'route' },
        { x: 6385, y: 300, w: 195, h: 20, kind: 'route' }, { x: 6680, y: 350, w: 185, h: 20, kind: 'route' }
      ];
      return platforms.map((platform)=>Object.assign({},platform,{x:sx(platform.x),w:sx(platform.w)}));
    }

    makeEnemy(type, x, y, extra) {
      const dims = type === 'pigeon' ? [54, 44] : type === 'dog' ? [78, 62] : type === 'rat' ? [65, 58] : [52, 36];
      const hp = type === 'dog' ? 5 : type === 'rat' ? 4 : type === 'pigeon' ? 2 : 2;
      return Object.assign({ type, x, y, w:dims[0], h:dims[1], originX:x, hp, maxHp:hp, dir:-1, vx:0, vy:0, state:'patrol', timer:.6+seeded(x)*1.5, cooldown:0, hurt:0, defeated:false, blocking:false, variant:seeded(x)>.5, line:false, encounterId:null, entranceTimer:0 },extra);
    }

    buildEncounters() {
      return ENCOUNTER_DEFS.map((definition,index)=>Object.assign({},definition,{index,triggered:false,complete:false,wave:-1,waveTimer:0,clearTimer:0}));
    }

    buildEnemies() {
      const list = [];
      const add = (type,x,y,extra) => list.push(this.makeEnemy(type,x,y,extra));
      [470,720,980,1200,1390].forEach((x, i) => add('roach', sx(x), FLOOR - 36, { dir: i % 2 ? -1 : 1 }));
      [1610,1860,2120,2380,2630,2890].forEach((x, i) => add('pigeon', sx(x), 285 + (i % 3) * 62, { originY: 285 + (i % 3) * 62 }));
      [3140,3380,3650,3970,4280,4580,4890].forEach((x, i) => add('rat', sx(x), FLOOR - 58, { dir: i % 2 ? 1 : -1 }));
      [5200,5450,5710,5980,6250,6510,6780,7070,7380].forEach((x, i) => add('dog', sx(x), FLOOR - 62, { dir: i % 2 ? 1 : -1 }));
      return list;
    }

    buildCrates() {
      const rewards=['upgrade','health','upgrade','life','upgrade','health','upgrade','upgrade','life','upgrade'];
      return [620,1080,1740,2440,2940,3660,4520,5340,6030,6760].map((x, i) => ({ x:sx(x), y: FLOOR - (i % 3 === 0 ? 66 : 54), w: i % 3 === 0 ? 66 : 54, h: i % 3 === 0 ? 66 : 54, hp: i % 3 === 0 ? 3 : 2, hit: 0, destroyed: false, kind: i % 2 ? 'wood' : 'neon', reward:rewards[i] }));
    }

    buildCollectibles() {
      const spots = [[410,445],[790,370],[1370,540],[1750,455],[2080,390],[2880,445],[3320,370],[3980,335],[4600,440],[5900,450],[6300,360],[7060,390]];
      return spots.map(([x,y], i) => ({ x:sx(x), y, w: 24, h: 32, index: i, collected: false, reward:i%4===2?'upgrade':'nutrient' }));
    }

    beginIntro(difficulty,newCampaign=true) {
      this.difficulty = difficulty || this.difficulty;
      if(newCampaign){this.lives=3;this.completedLevels.clear();this.unlockedLevels=new Set([1]);this.persistCampaignProgress();}
      this.loadArt();
      this.resetWorld();
      this.state = 'intro';
      this.cinematicStep = 0;
      this.cinematicTimer = 0;
      this.audio.setMusicTrack('level1');this.audio.unlock(); this.audio.setTheme('shop'); this.audio.sfx('start');
      this.ui.showGameplay(false);
      this.input.reset();
    }

    beginLevel2() {
      this.level2.begin();
    }

    beginLevel3() {
      this.level3.begin();
    }

    beginLevel4() {
      this.level4.begin();
    }

    beginFrontierLevel(level) {
      this.frontier.begin(level);
    }

    startLevel(level,{cheat=false}={}) {
      const target=clamp(Number(level)||1,1,8);
      if(!cheat&&!this.unlockedLevels.has(target))return false;
      if(this.lives<=0)this.lives=3;
      this.weaponTier=0;
      if(target===1)this.beginIntro(this.difficulty,false);
      else if(target===2)this.beginLevel2();
      else if(target===3)this.beginLevel3();
      else if(target===4)this.beginLevel4();
      else this.beginFrontierLevel(target);
      return true;
    }

    registerLevelComplete(level=this.campaignLevel) {
      const value=clamp(Number(level)||1,1,8);this.completedLevels.add(value);this.unlockedLevels.add(1);
      if(this.completedLevels.has(1)){this.unlockedLevels.add(2);this.unlockedLevels.add(3);}
      if(this.completedLevels.has(2)&&this.completedLevels.has(3))this.unlockedLevels.add(4);
      if(this.completedLevels.has(4))this.unlockedLevels.add(5);
      if(this.completedLevels.has(5))this.unlockedLevels.add(6);
      if(this.completedLevels.has(6))this.unlockedLevels.add(7);
      if(this.completedLevels.has(7))this.unlockedLevels.add(8);
      this.persistCampaignProgress();return this.getCampaignProgress();
    }

    getCampaignProgress(){return{completed:[...this.completedLevels].sort(),unlocked:[...this.unlockedLevels].sort()};}
    persistCampaignProgress(){try{localStorage.setItem('zt-campaign',JSON.stringify(this.getCampaignProgress()));}catch{/* almacenamiento opcional */}}
    loadCampaignProgress(){try{const saved=JSON.parse(localStorage.getItem('zt-campaign')||'{}');this.completedLevels=new Set((saved.completed||[]).filter((n)=>n>=1&&n<=8));this.unlockedLevels=new Set((saved.unlocked||[1]).filter((n)=>n>=1&&n<=8));this.unlockedLevels.add(1);}catch{this.completedLevels=new Set();this.unlockedLevels=new Set([1]);}return this.getCampaignProgress();}

    startPlaying() {
      this.state = 'playing';
      this.ui.showGameplay(true);
      this.audio.setTheme('shop');
      this.showSegment(0, true);
      this.ui.subtitle('ZANA', 'Orgánica, sí. Pacífica, no.', 2.7);
      this.canvas.focus();
    }

    pause() {
      if (this.state !== 'playing' && !/^level[2-8]$/.test(this.state)) return;
      this.resumeState = this.state;
      this.state = 'paused';
      this.ui.showPause(true);
      this.input.reset();
    }

    resume() {
      if (this.state !== 'paused') return;
      this.state = this.resumeState || (this.campaignLevel>=2?`level${this.campaignLevel}`:'playing'); this.ui.showPause(false); this.canvas.focus(); this.input.reset();
    }

    returnToTitle() {
      this.state = 'title'; this.audio.setMusicTrack('intro');this.audio.setTheme('menu'); this.resetWorld(); this.ui.showTitle(); this.input.reset();
    }

    restartLevel() {
      this.lives=3;this.setWeaponTier(0,false);
      if(this.campaignLevel>=5){this.beginFrontierLevel(this.campaignLevel);return;}
      if(this.campaignLevel===4){this.beginLevel4();return;}
      if(this.campaignLevel===3){this.beginLevel3();return;}
      if(this.campaignLevel===2){this.beginLevel2();return;}
      this.resetWorld(); this.state = 'playing'; this.ui.showGameplay(true); this.showSegment(0, true); this.canvas.focus();
    }

    restartCheckpoint() {
      if(this.state==='gameover')this.lives=3;
      if(this.campaignLevel>=5){this.frontier.respawn(this.state==='gameover');return;}
      if(this.campaignLevel===4){this.level4.respawn(this.state==='gameover');return;}
      if(this.campaignLevel===3){this.level3.respawn(this.state==='gameover');return;}
      if(this.campaignLevel===2){this.level2.respawn(this.state==='gameover');return;}
      const saved = { score: this.score, collected: this.collected, gameTime: this.gameTime, checkpoint: Object.assign({}, this.checkpoint) };
      this.player = this.makePlayer();
      this.player.x = saved.checkpoint.active ? saved.checkpoint.x : 175;
      this.player.y = saved.checkpoint.active ? saved.checkpoint.y : FLOOR - this.player.h;
      this.player.retries=this.lives;
      this.score = saved.score; this.collected = saved.collected; this.gameTime = saved.gameTime;
      this.checkpoint = saved.checkpoint;
      this.bullets.clear(); this.camera.x = clamp(this.player.x - 300, 0, WORLD_WIDTH - W);
      this.state = 'playing'; this.ui.showGameplay(true); this.ui.showGameOver(false); this.ui.showPause(false); this.ui.updateHud(this); this.canvas.focus();
    }

    loop(now) {
      const delta = Math.min(.1, this.lastTime ? (now - this.lastTime) / 1000 : 0);
      this.lastTime = now;
      this.accumulator += delta;
      this.input.pollGamepad();
      let simulated = false;
      while (this.accumulator >= this.fixedStep) {
        this.step(this.fixedStep);
        this.accumulator -= this.fixedStep;
        simulated = true;
      }
      this.draw();
      if (simulated) this.input.endFrame();
      this.audio.update();
      requestAnimationFrame((t) => this.loop(t));
    }

    step(dt) {
      this.time += dt;
      if (this.state === 'title' || this.state === 'paused' || this.state === 'gameover' || this.state === 'victory') return;
      if (/^level[5-8](Intro|BossIntro|Ending)?$/.test(this.state)) { this.frontier.step(dt); return; }
      if (this.state === 'level4' || this.state === 'level4Intro' || this.state === 'level4BossIntro' || this.state === 'level4Ending') { this.level4.step(dt); return; }
      if (this.state === 'level2' || this.state === 'level2Intro' || this.state === 'level2BossIntro' || this.state === 'level2Ending') { this.level2.step(dt); return; }
      if (this.state === 'level3' || this.state === 'level3Intro' || this.state === 'level3BossIntro' || this.state === 'level3Ending') { this.level3.step(dt); return; }
      if (this.state === 'intro') { this.updateIntro(dt); return; }
      if (this.state === 'bossIntro') { this.updateBossIntro(dt); return; }
      if (this.state === 'interlude') { this.updateInterlude(dt); return; }
      if (this.state === 'ending') { this.updateEnding(dt); return; }
      if (this.state !== 'playing') return;
      if (this.input.takePressed('pause') || this.input.takePressed('start')) { this.pause(); return; }
      this.gameTime += dt;
      this.updateMovingPlatforms();
      this.updateServiceLifts(dt);
      this.updatePlayer(dt);
      this.updateLevelOneInteraction(this.input.takePressed('interact'));
      this.updateEncounters(dt);
      this.updateHazards(dt);
      this.updateBullets(dt);
      this.updateEnemies(dt);
      this.resolvePlayerEnemyBodies(this.enemies);
      if (this.boss.active) this.updateBoss(dt);
      this.updateCollectibles();
      this.updateCrates(dt);
      this.updateProgression();
      this.updateCamera(dt);
      this.particles.update(dt);
      this.comboTimer -= dt;
      this.lastDamage.timer = Math.max(0, this.lastDamage.timer - dt);
      if (this.comboTimer <= 0) this.combo = approach(this.combo, 1, dt * 2.5);
      this.ui.updateHud(this);
    }

    updateIntro(dt) {
      this.cinematicTimer += dt;
      if (this.input.takePressed('jump') || this.input.takePressed('up') || this.input.takePressed('special') || this.input.takePressed('start') || this.cinematicTimer > 3.8) {
        this.cinematicStep++; this.cinematicTimer = 0; this.audio.sfx('menu');
        if (this.cinematicStep > 2) this.startPlaying();
      }
    }

    beginInterlude(nextIndex) {
      if(this.interlude.active||nextIndex<=0||nextIndex>=SEGMENTS.length)return;
      this.interlude={active:true,timer:0,from:Math.max(0,this.segmentIndex),to:nextIndex,kills:this.kills,collectibles:this.collected,score:this.score,time:this.gameTime};
      this.segmentIndex=nextIndex;this.weaponIndex=nextIndex;this.weapon=WEAPONS[nextIndex]||WEAPONS[0];
      this.state='interlude';this.player.vx=0;this.player.vy=0;this.audio.setTheme('menu');this.audio.sfx('checkpoint');this.ui.showGameplay(false);this.ui.showBoss(false);this.input.reset();
      this.ui.announce(`Tramo ${nextIndex} completado. Próximo destino: ${SEGMENTS[nextIndex].name}.`);
    }

    updateInterlude(dt) {
      this.interlude.timer+=dt;
      const continuePressed=this.input.takePressed('jump')||this.input.takePressed('up')||this.input.takePressed('special')||this.input.takePressed('shoot')||this.input.takePressed('start');
      if((this.interlude.timer>.7&&continuePressed)||this.interlude.timer>9.5)this.finishInterlude();
    }

    finishInterlude() {
      if(!this.interlude.active)return;const next=this.interlude.to;this.interlude.active=false;this.state='playing';this.ui.showGameplay(true);this.showSegment(next,true);this.audio.sfx('start');this.ui.toast(`NUEVA ARMA · ${this.weapon.label}`,2.4);this.canvas.focus();this.input.reset();
    }

    updateBossIntro(dt) {
      this.cinematicTimer += dt;
      if (this.input.takePressed('jump') || this.input.takePressed('up') || this.input.takePressed('special') || this.input.takePressed('start') || this.cinematicTimer > 2.6) {
        this.cinematicStep++; this.cinematicTimer = 0;
        if (this.cinematicStep > 1) {
          this.state = 'playing'; this.boss.active = true; this.boss.state = 'idle';
          this.enemies.forEach((enemy) => { if (enemy.x > sx(7000)) enemy.defeated = true; });
          this.audio.setTheme('boss'); this.ui.showBoss(true); this.ui.subtitle('DON BIGOTES', 'Este callejón tiene dueño. Y arena sanitaria premium.', 3.2);
        }
      }
    }

    updateEnding(dt) {
      this.endingTimer += dt;
      this.rita.active = true;
      if (this.endingTimer < 1.2) {
        this.rita.state='run';
        this.player.vx = approach(this.player.vx, 0, 900 * dt);
        this.rita.x = lerp(this.rita.x, this.player.x + 95, dt * 2.5);
      } else if (this.endingTimer < 3.5) {
        this.rita.state='victory';
        this.player.facing = 1; this.rita.dir = -1;
        if (!this.rita.joined) { this.rita.joined = true; this.ui.subtitle('RITA', '¿Viniste a rescatarme?  ·  ZANA: No. Pero puedo fingir que era el plan.', 3.3); }
      } else if (this.endingTimer < 6.4) {
        this.rita.state='run';
        this.player.vx = 250; this.rita.dir = 1; this.rita.x += 245 * dt; this.player.x += this.player.vx * dt;
        if (Math.floor(this.endingTimer * 6) % 2 === 0) this.particles.acquire({ x: this.player.x + 20, y: FLOOR - 5, vx: -70, vy: -80, life: .35, maxLife: .35, size: 4, color: '#c7ff39', gravity: 140, drag: .98, shape: 'square', rotation: 0, spin: 2 });
      } else this.finishVictory();
      this.updateCamera(dt);
      this.particles.update(dt);
    }

    updateMovingPlatforms() {
      this.platforms.forEach((p) => {
        if (p.kind === 'moving') p.y = p.baseY + Math.sin(this.time * p.speed + p.phase) * p.range;
      });
    }

    getActiveWorldWidth() {
      if (this.campaignLevel >= 5 && this.frontier) return this.frontier.config.world;
      if (this.campaignLevel === 4 && this.level4) return ZT.levelFourConstants.WORLD_WIDTH;
      if (this.campaignLevel === 3 && this.level3) return ZT.levelThreeConstants.WORLD_WIDTH;
      if (this.campaignLevel === 2 && this.level2) return ZT.levelTwoConstants.WORLD_WIDTH;
      return WORLD_WIDTH;
    }

    updatePlayer(dt) {
      const p = this.player;
      p.prevY = p.y;
      p.animTime=(p.animTime||0)+dt;p.shootCooldown -= dt; p.shootFlash -= dt; p.specialFlash=Math.max(0,(p.specialFlash||0)-dt);p.powerUpFlash=Math.max(0,(p.powerUpFlash||0)-dt);p.powerDownFlash=Math.max(0,(p.powerDownFlash||0)-dt); p.invulnerable -= dt; p.hurtTimer -= dt; p.interactingTimer=Math.max(0,(p.interactingTimer||0)-dt);p.landSquash = Math.max(0, p.landSquash - dt * 4); p.parryTimer -= dt;
      p.energy = Math.min(100, p.energy + (p.guarding ? 4 : 14) * dt);
      const jumpButtonPressed = this.input.takePressed('jump'); const upPressed = this.input.takePressed('up');
      const jumpButtonReleased = this.input.takeReleased('jump'); const upReleased = this.input.takeReleased('up');
      const jumpPressed = jumpButtonPressed || upPressed;
      const jumpReleased = jumpButtonReleased || upReleased;
      if (jumpPressed) p.jumpBuffer = .16; else p.jumpBuffer -= dt;
      if (this.input.takePressed('shoot')) p.shootBuffer = .12; else p.shootBuffer -= dt;
      if (p.onGround) p.coyote = .11; else p.coyote -= dt;

      const left = this.input.isDown('left'); const right = this.input.isDown('right');
      const up = this.input.isDown('up'); const down = this.input.isDown('down');
      const axis = (right ? 1 : 0) - (left ? 1 : 0);
      p.idleTime=axis?0:(p.idleTime||0)+dt;
      if(this.input.takePressed('special'))this.activateSpecial();
      p.guarding = this.input.isDown('guard') && p.onGround && p.energy > 0;
      p.crouching = down && p.onGround && !p.guarding;
      if (this.input.takePressed('guard')) p.parryTimer = .17;
      const maxSpeed = p.guarding ? 75 : p.crouching ? 110 : 330;
      if (axis) { p.vx = approach(p.vx, axis * maxSpeed, (p.onGround ? 1550 : 920) * dt); p.facing = axis; }
      else p.vx = approach(p.vx, 0, (p.onGround ? 1850 : 260) * dt);

      let aimX = axis;
      let aimY = up ? -1 : down && !p.onGround ? 1 : 0;
      if (!aimX && !aimY) aimX = p.facing || 1;
      if (!aimX && aimY) aimX = 0;
      const aimLength = Math.hypot(aimX,aimY) || 1;
      p.aimX = aimX / aimLength; p.aimY = aimY / aimLength;

      if (p.jumpBuffer > 0 && p.coyote > 0 && !p.guarding) {
        p.vy = -690; p.onGround = false; p.coyote = 0; p.jumpBuffer = 0; this.audio.sfx('jump');
        this.particles.burst(p.x + p.w/2, p.y + p.h, '#c7ff39', 5, 85, 'circle');
      }
      if (jumpReleased && p.vy < -220) p.vy *= .56;
      if (down && !p.onGround && !this.input.isDown('shoot')) p.vy = Math.max(p.vy, 520);
      if (p.shootBuffer > 0 || this.input.isDown('shoot')) this.playerShoot();

      p.x += p.vx * dt;
      if (this.campaignLevel===1 && this.boss.active) p.x = clamp(p.x, sx(7520), sx(8980) - p.w);
      else p.x = clamp(p.x, 0, this.getActiveWorldWidth() - p.w);
      p.vy += (down && !this.input.isDown('shoot') ? 2250 : 1870) * dt;
      p.vy = Math.min(p.vy, 920);
      p.y += p.vy * dt;
      this.resolvePlayerPlatforms();

      if (p.y > H + 250) this.damagePlayer(99, p.x - 30);
      if (p.guarding) { p.energy = Math.max(0, p.energy - 3 * dt); if (p.energy <= 0) p.guarding = false; }
    }

    updateHazards() {
      const p=this.player;
      for(const hazard of this.hazards){
        const cycle=(this.time+hazard.phase)%hazard.period;
        hazard.telegraph=cycle>.55&&cycle<1.15;
        hazard.active=cycle>=1.15&&cycle<2.05;
        if(hazard.active&&overlap(p,hazard))this.damagePlayer(1,hazard.x+hazard.w/2,hazard.label);
      }
    }

    resolvePlayerPlatforms() {
      const p = this.player;
      const prevBottom = p.prevY + p.h;
      const nextBottom = p.y + p.h;
      let landed = null;
      if (p.vy >= 0) {
        for (const platform of this.platforms) {
          if (p.x + p.w > platform.x + 5 && p.x < platform.x + platform.w - 5 && prevBottom <= platform.y + Math.max(10, Math.abs(p.vy) * this.fixedStep) && nextBottom >= platform.y) {
            if (!landed || platform.y < landed.y || (platform.y === landed.y && platform.kind === 'launch')) landed = platform;
          }
        }
      }
      if (landed) {
        const wasAir = !p.onGround && p.vy > 180;
        p.y = landed.y - p.h; p.vy = 0; p.onGround = true;
        if (landed.kind === 'launch') {
          p.vy = -860; p.onGround = false; p.coyote = 0; p.landSquash = .6;
          this.audio.sfx('launch'); this.particles.burst(p.x+p.w/2, landed.y, '#45e7ff', 16, 240, 'star');
          this.ui.toast('IMPULSOR · RUTA ALTA', 1.1); return;
        }
        if (wasAir) { p.landSquash = 1; this.audio.sfx('land'); this.particles.burst(p.x+p.w/2, p.y+p.h, '#cfc1dc', 7, 95, 'circle'); }
      } else p.onGround = false;
    }

    playerShoot() {
      const p = this.player, weapon=this.weapon||ARSENAL_TIERS[0];
      if (p.shootCooldown > 0 || p.guarding) return;
      if (p.energy < weapon.cost) { if (p.shootBuffer>0) this.audio.sfx('empty'); p.shootBuffer=0;p.shootCooldown=.16;return; }
      p.energy -= weapon.cost; p.shootCooldown = weapon.cooldown; p.shootFlash = .18; p.shootBuffer=0;
      const aim={x:p.aimX||p.facing||1,y:p.aimY||0};
      const muzzle=this.getMuzzlePoint(p,aim);p.muzzleX=muzzle.x;p.muzzleY=muzzle.y;
      weapon.spread.forEach((offset)=>{
        const base=Math.atan2(aim.y,aim.x)+offset, vx=Math.cos(base)*weapon.speed+p.vx*.12, vy=Math.sin(base)*weapon.speed;
        const long=weapon.kind==='lance'||weapon.kind==='beam',wide=weapon.kind==='nova';
        this.bullets.acquire({x:muzzle.x,y:muzzle.y,w:wide?54:long?48:weapon.kind==='rocket'?30:weapon.kind==='seed'?11:17,h:wide?34:long?12:weapon.kind==='rocket'?18:8,vx,vy,life:weapon.life,maxLife:weapon.life,owner:'player',damage:weapon.damage,color:weapon.color,kind:weapon.kind,polarity:weapon.polarity||0,parried:false,pierce:weapon.pierce,explosionRadius:weapon.explosionRadius||0,burn:weapon.burn||0,exploded:false,tier:this.weaponTier});
      });
      this.audio.sfx('shoot',weapon.id);
      this.particles.burst(muzzle.x,muzzle.y,weapon.color,weapon.kind==='nova'?18:weapon.kind==='flame'?8:5,weapon.kind==='beam'?260:weapon.kind==='rocket'?190:115,'star');
    }

    updateServiceLifts(dt){
      const p=this.player;for(const lift of this.serviceLifts||[]){const oldY=lift.y,standing=p&&p.onGround&&p.x+p.w>lift.x+6&&p.x<lift.x+lift.w-6&&Math.abs(p.y+p.h-oldY)<13;lift.y=approach(lift.y,lift.targetY,185*dt);if(standing){p.y+=lift.y-oldY;p.prevY=p.y;p.onGround=true;}}
    }

    updateLevelOneInteraction(pressed){
      if(!pressed||this.campaignLevel!==1||this.state!=='playing')return;const p=this.player,near=(this.serviceLifts||[]).find((lift)=>Math.abs(p.x+p.w/2-(lift.x+lift.w/2))<145&&Math.abs(p.y+p.h-lift.y)<150);
      if(near){near.targetY=Math.abs(near.targetY-near.highY)<8?near.baseY:near.highY;p.interactingTimer=.7;this.audio.sfx('checkpoint');this.ui.toast(`W · ${near.label} · ${near.targetY===near.highY?'SUBIENDO':'BAJANDO'}`,1.2);return;}
      const crate=this.crates.find((item)=>!item.destroyed&&Math.abs(p.x+p.w/2-(item.x+item.w/2))<92);
      if(crate){crate.hp=0;this.damageCrate(crate);p.interactingTimer=.65;this.ui.toast('W · ESCONDITE FORZADO',.9);return;}
      this.ui.toast('W · BUSCÁ ELEVADORES, CAJONES Y PALANCAS MARCADAS',1.2);
    }

    setWeaponTier(tier,announce=false,source='MEJORA') {
      const next=clamp(Math.round(Number(tier)||0),0,ARSENAL_TIERS.length-1),previous=this.weaponTier||0,polarity=this.weapon?.polarity;
      this.weaponTier=next;this.weapon=Object.assign({},ARSENAL_TIERS[next]);if(polarity!=null)this.weapon.polarity=polarity;
      if(this.player){this.player.weaponTier=next;if(next>previous)this.player.powerUpFlash=1.1;else if(next<previous)this.player.powerDownFlash=.75;}
      if(this.rita)this.rita.weaponTier=next;
      if(announce){const label=next===ARSENAL_TIERS.length-1?'PODER SUPREMO':`ARSENAL ${TIER_ROMAN[next]}`;this.ui.toast(`${source} · ${label} · ${this.weapon.label} · ${this.weapon.role}`,2.25);this.audio.sfx(next>previous?'launch':'hit');this.addTrauma(next>previous?.42:.2);}
      this.ui.updateHud(this);return next;
    }

    upgradeWeapon(source='NÚCLEO DESCUBIERTO') {
      if(this.weaponTier>=ARSENAL_TIERS.length-1){this.player.energy=100;this.gainSpecial(24);this.ui.toast(`${source} · ARSENAL AL MÁXIMO · CARGA + SÚPER`,1.6);return false;}
      const next=this.setWeaponTier(this.weaponTier+1,true,source),p=this.player,color=ARSENAL_TIERS[next].color;
      p.invulnerable=Math.max(p.invulnerable,.8);p.energy=100;this.particles.burst(p.x+p.w/2,p.y+p.h/2,color,34+next*3,330+next*22,'star');return true;
    }

    resetWeaponOnHit() {
      if((this.weaponTier||0)<=0)return false;const previous=this.weaponTier,next=Math.max(0,previous-2),drop=previous-next;this.setWeaponTier(next,false);this.player.powerDownFlash=.9;this.ui.toast(`IMPACTO · BAJA ${drop} ${drop===1?'RANGO':'RANGOS'} · ${TIER_ROMAN[previous]} → ${TIER_ROMAN[next]} · ${this.weapon.label}`,1.75);return true;
    }

    addLife(amount=1,source='SEMILLA DE VIDA') {
      const value=Math.max(1,Math.round(amount));this.lives=Math.min(9,this.lives+value);this.audio.sfx('checkpoint');this.particles.burst(this.player.x+this.player.w/2,this.player.y+24,'#c7ff39',28,290,'star');this.ui.toast(`${source} · VIDA +${value} · TOTAL ${this.lives}`,1.8);this.ui.updateHud(this);return this.lives;
    }

    explodePlayerProjectile(b) {
      if(!b||b.exploded||!b.explosionRadius)return;b.exploded=true;const radius=b.explosionRadius;
      this.particles.burst(b.x,b.y,'#ff9a35',34,390,'star');this.addTrauma(.46);this.audio.sfx('launch');
      for(const enemy of this.enemies){if(enemy.defeated)continue;const d=Math.hypot(enemy.x+enemy.w/2-b.x,enemy.y+enemy.h/2-b.y);if(d<radius)this.damageEnemy(enemy,Math.max(1,b.damage*(1-d/radius)*.8));}
      if(this.campaignLevel===1&&this.boss.active&&Math.hypot(this.boss.x+this.boss.w/2-b.x,this.boss.y+this.boss.h/2-b.y)<radius+this.boss.w*.3)this.damageBoss(b.damage*.65);
    }

    gainSpecial(amount) {
      const p=this.player;if(!p||p.defeated)return 0;const before=p.specialCharge||0;p.specialCharge=clamp(before+amount,0,p.specialMax||100);
      if(before<100&&p.specialCharge>=100){this.audio.sfx('checkpoint');this.ui.toast(`${this.specialName} · LISTO · A PARA ACTIVAR`,1.8);}
      return p.specialCharge-before;
    }

    restoreHealth(amount=1,announce=false) {
      const p=this.player;if(!p||p.defeated||p.health>=p.maxHealth)return 0;const before=p.health;p.health=Math.min(p.maxHealth,p.health+amount);const healed=p.health-before;
      if(healed){this.audio.sfx('collect');this.particles.burst(p.x+p.w/2,p.y+p.h/2,'#c7ff39',14,190,'star');if(announce)this.ui.toast(`NUTRIENTE · SALUD +${healed}`,1.2);}
      return healed;
    }

    activateSpecial(force=false) {
      const p=this.player;if(!p||p.defeated)return false;
      if(!force&&(p.specialCharge||0)<(p.specialMax||100)){this.audio.sfx('empty');this.ui.toast(`SÚPER EN CARGA · ${Math.round(p.specialCharge||0)}%`,.9);return false;}
      p.specialCharge=0;p.specialFlash=1.1;p.invulnerable=Math.max(p.invulnerable,1.35);this.audio.sfx('launch');this.addTrauma(.58);this.particles.burst(p.x+p.w/2,p.y+p.h/2,this.campaignLevel===4?'#59efff':this.campaignLevel===3?'#91f8ff':this.campaignLevel===2?'#ff9a35':'#ff2f8a',34,410,'star');
      if(this.campaignLevel>=5&&this.frontier){this.frontier.activateSpecial();return true;}
      if(this.campaignLevel===4&&this.level4){this.level4.activateSpecial();return true;}
      if(this.campaignLevel===3&&this.level3){this.level3.activateSpecial();return true;}
      if(this.campaignLevel===2&&this.level2){this.level2.activateSpecial();return true;}
      for(let i=0;i<18;i++){const angle=i/18*Math.PI*2,speed=620+(i%3)*95;this.bullets.acquire({x:p.x+p.w/2,y:p.y+34,w:24,h:10,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:1.15,owner:'player',damage:6,color:i%2?'#ff2f8a':'#c7ff39',kind:'special',polarity:0,parried:false,pierce:2});}
      for(const enemy of this.enemies)if(!enemy.defeated&&Math.abs(enemy.x-p.x)<720)this.damageEnemy(enemy,7);
      if(this.boss.active&&this.boss.vulnerable)this.damageBoss(14);
      this.ui.toast('TORMENTA PELAPAPAS · ÁREA DESPEJADA',1.7);return true;
    }

    getMuzzlePoint(p,aim) {
      const cx=p.x+p.w/2,dir=aim.x?Math.sign(aim.x):(p.facing||1),levelWeaponOffset=this.campaignLevel>=5?this.campaignLevel-5:0,arsenalFrame=clamp((this.weaponTier||0)+levelWeaponOffset,0,6);
      // Las armas mejoradas se dibujan articuladas sobre las manos. El proyectil
      // debe nacer en ese mismo cañón, incluso al correr, agacharse o saltar.
      if(arsenalFrame>=0){
        const moving=p.onGround&&Math.abs(p.vx)>45,motionTime=p.animTime||this.time,runCycle=Math.floor(motionTime*11)%4;
        let frame=0;
        if(p.grapple)frame=7;
        else if(!p.onGround)frame=p.vy<0?5:6;
        else if(p.crouching)frame=6;
        else if(moving)frame=[2,3,4,3][runCycle];
        else frame=Math.floor(motionTime*2.05/2)%2;
        const rig=ZANA_WEAPON_RIGS[arsenalFrame],anchor=ZANA_WEAPON_ANCHORS[frame];
        if(rig&&anchor&&frame!==7){
          const length=rig.drawW*(ZANA_WEAPON_MUZZLE_FACTOR[arsenalFrame]||.92),bottom=p.y+p.h+4,ax=cx+dir*(anchor.x+(rig.anchorShift||0)),ay=bottom+anchor.y;
          return{x:ax+aim.x*length,y:ay+aim.y*length};
        }
      }
      let x,y;
      if(this.campaignLevel>=5){
        if(aim.y<-.2){x=cx+dir*(Math.abs(aim.x)>.2?88:48);y=p.y+16;}
        else if(aim.y>.2){x=cx+dir*(Math.abs(aim.x)>.2?90:48);y=p.y+68;}
        else{x=cx+dir*(92+(this.weaponTier||0)*4);y=p.y+43;}
        return {x,y};
      }
      if(this.campaignLevel===4){
        if(aim.y<-.2){x=cx+dir*(Math.abs(aim.x)>.2?94:54);y=p.y+18;}
        else if(aim.y>.2){x=cx+dir*(Math.abs(aim.x)>.2?96:54);y=p.y+70;}
        else{x=cx+dir*104;y=p.y+43;}
        return {x,y};
      }
      if(aim.y<-.2){x=cx+dir*(Math.abs(aim.x)>.2?105:62);y=p.y-32;}
      else if(aim.y>.2){x=cx+dir*(Math.abs(aim.x)>.2?108:62);y=p.y+34;}
      else{x=cx+dir*116;y=p.y-7;}
      return {x,y};
    }

    updateBullets(dt) {
      for(const e of this.enemies){
        if(e.defeated||!(e.burnTimer>0))continue;e.burnTimer=Math.max(0,e.burnTimer-dt);e.burnTick=(e.burnTick||0)-dt;
        if(e.burnTick<=0){e.burnTick=.18;this.damageEnemy(e,.32);this.particles.burst(e.x+e.w/2,e.y+e.h*.55,'#ff4f93',4,80,'star');}
      }
      this.bullets.forEachActive((b) => {
        b.life -= dt; b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.owner !== 'player') b.vy += (b.kind === 'can' || b.kind === 'trash' || b.kind === 'foam') ? 490 * dt : 0;
        if (b.life <= 0 || b.y > H + 250 || b.x < -100 || b.x > this.getActiveWorldWidth() + 100) { if(b.owner==='player')this.explodePlayerProjectile(b);b.active = false; return; }
        if (b.owner === 'player') {
          for (const e of this.enemies) {
            if (!e.defeated && overlap({x:b.x-7,y:b.y-4,w:b.w,h:b.h},this.getEnemyHitbox(e))) {
              if ((e.type === 'rat' || e.reflectsShots) && e.blocking && Math.sign(b.vx) === -e.dir) {
                b.vx *= -1; b.owner = 'enemy'; b.color = '#ff2f8a'; this.audio.sfx('parry'); e.blocking = false; e.timer = .6;
              } else {
                if(b.kind==='tesla')this.chainTesla(e,b.damage);
                if(b.burn){e.burnTimer=Math.max(e.burnTimer||0,b.burn);e.burnTick=Math.min(e.burnTick||.16,.16);}
                this.damageEnemy(e,b.damage);this.explodePlayerProjectile(b);
                if(b.pierce>0){b.pierce--;b.x+=Math.sign(b.vx)*(e.w+20);}else b.active=false;
              }
              return;
            }
          }
          if (b.active && this.campaignLevel===1 && this.boss.active && this.boss.hp > 0 && overlap({x:b.x-7,y:b.y-4,w:b.w,h:b.h}, this.boss)) {
            this.explodePlayerProjectile(b);b.active = false; this.damageBoss(b.damage); return;
          }
          for (const crate of this.crates) {
            if (!crate.destroyed && overlap({x:b.x-7,y:b.y-4,w:b.w,h:b.h},{x:crate.x-38,y:crate.y-88,w:crate.w+76,h:crate.h+88})) { this.explodePlayerProjectile(b);b.active=false; this.damageCrate(crate); return; }
          }
        } else if (overlap({x:b.x-7,y:b.y-7,w:b.w,h:b.h}, this.player)) {
          if (this.player.parryTimer > 0) {
            b.owner='player'; b.vx = Math.abs(b.vx) * this.player.facing || 650*this.player.facing; b.vy=-80; b.color='#c7ff39'; b.parried=true; b.life=1.5;
            this.parrySuccess();
          } else { b.active=false; this.damagePlayer(1,b.x,b.kind==='trash'?'LATA EXTORSIVA':'PROYECTIL ENEMIGO'); }
        }
      });
    }

    chainTesla(primary,damage) {
      let target=null,best=240;
      for(const candidate of this.enemies){if(candidate===primary||candidate.defeated)continue;const d=Math.hypot(candidate.x-primary.x,candidate.y-primary.y);if(d<best){best=d;target=candidate;}}
      if(!target)return;this.damageEnemy(target,Math.max(1,damage-1));this.particles.burst(target.x+target.w/2,target.y+target.h/2,'#45e7ff',12,170,'star');
    }

    getEnemyHitbox(enemy) {
      const padding={roach:[50,90],pigeon:[54,70],rat:[66,110],dog:[76,120]}[enemy.type]||[40,70];
      return {x:enemy.x-padding[0]/2,y:enemy.y-padding[1],w:enemy.w+padding[0],h:enemy.h+padding[1]};
    }

    updateEnemies(dt) {
      const p = this.player;
      for (const e of this.enemies) {
        if (e.defeated) continue;
        e.hurt -= dt; e.cooldown -= dt; e.timer -= dt;
        if (Math.abs(e.x - p.x) > 1200) continue;
        const dx = p.x - e.x;
        e.dir = dx === 0 ? e.dir : Math.sign(dx);
        if (e.hurt > 0) continue;
        if (e.type === 'roach') this.updateRoach(e, dx, dt);
        else if (e.type === 'pigeon') this.updatePigeon(e, dx, dt);
        else if (e.type === 'rat') this.updateRat(e, dx, dt);
        else this.updateDog(e, dx, dt);
        if (!e.defeated && overlap(e,p) && e.state !== 'telegraph' && e.cooldown <= 0) {
          if (p.parryTimer > 0) { this.parrySuccess(e); this.damageEnemy(e, 3); }
          else { this.damagePlayer(1,e.x,{roach:'CUCARACHA MENSAJERA',pigeon:'PALOMA EXTORSIVA',rat:'RATA CHATARRERA',dog:'PERRO DRON'}[e.type]); e.cooldown=1; }
        }
      }
    }

    getEnemyContactLabel(enemy) {
      return {
        roach:'CUCARACHA MENSAJERA',pigeon:'PALOMA EXTORSIVA',rat:'RATA CHATARRERA',dog:'PERRO DRON',
        fiscal:'SELLO FISCAL',canner:'ABRAZO ENLATADOR',mold:'MOHO SIN MATRÍCULA',eel:'ANGUILA CONDUCTORA',
        snail:'CARACOL ARCHIVISTA',wasp:'AVISPA PODADORA',frog:'SAPO SIFÓN',mimic:'SEMILLA MÍMICA',
        camera:'CÁMARA DE VIGILANCIA',applause:'APLAUSO OBLIGATORIO',censor:'CENSOR VOLADOR',influencer:'INFLUENCER DE CHOQUE',
        frontierGround:this.campaignLevel===5?'ADUANA DE SAL':this.campaignLevel===6?'PRESIÓN VIVA':this.campaignLevel===7?'DIENTE INDUSTRIAL':'SELLO DE DESTINO',
        frontierAir:this.campaignLevel===5?'DRON DE SALMUERA':this.campaignLevel===6?'BURBUJA HOSTIL':this.campaignLevel===7?'CUCHILLA CENTRÍFUGA':'VIGÍA DEL NÚCLEO'
      }[enemy?.type]||'CONTACTO ENEMIGO';
    }

    enemyTouchesPlayer(enemy,airborne=false) {
      const p=this.player;if(!p||!enemy||enemy.defeated)return false;
      const pcx=p.x+p.w/2,pcy=p.y+p.h*.56,ecx=enemy.x+enemy.w/2,ecy=enemy.y+enemy.h*.55;
      const groundRadius={roach:54,rat:82,dog:94,canner:82,mold:68,snail:76,frog:78,mimic:72,camera:74,applause:80,influencer:86,frontierGround:76}[enemy.type]||Math.max(44,enemy.w*.58);
      const airRadius={pigeon:[58,58],fiscal:[55,62],eel:[60,58],wasp:[54,56],censor:[55,60],frontierAir:[58,60]}[enemy.type];
      if(airborne||airRadius){const radii=airRadius||[Math.max(46,enemy.w*.55),Math.max(48,enemy.h*.65)];return Math.abs(pcx-ecx)<=42+radii[0]&&Math.abs(pcy-ecy)<=58+radii[1];}
      const vertical=Math.min(p.y+p.h,enemy.y+enemy.h)-Math.max(p.y+8,enemy.y+Math.min(16,enemy.h*.2));
      return vertical>=14&&Math.abs(pcx-ecx)<=p.w*.6+groundRadius+8;
    }

    resolvePlayerEnemyBodies(enemies, airborneTypes=['pigeon','fiscal','eel','wasp']) {
      const p=this.player;if(!p||p.defeated||p.grapple)return;
      const worldWidth=this.getActiveWorldWidth();
      for(const e of enemies||[]){
        if(!e||e.defeated)continue;
        const airborne=airborneTypes.includes(e.type);
        if(this.enemyTouchesPlayer(e,airborne)&&e.cooldown<=0){
          if(p.parryTimer>0){this.parrySuccess(e);this.damageEnemy(e,3);}
          else this.damagePlayer(1,e.x+e.w/2,this.getEnemyContactLabel(e));
          e.cooldown=1.05;
        }
        if(airborne)continue;
        const vertical=Math.min(p.y+p.h,e.y+e.h)-Math.max(p.y+12,e.y+Math.min(18,e.h*.2));
        if(vertical<18)continue;
        const pc=p.x+p.w/2,ec=e.x+e.w/2,visualRadius={roach:54,rat:82,dog:94,canner:82,mold:68,snail:76,frog:78,mimic:72,camera:74,applause:80,influencer:86}[e.type]||Math.max(48,e.w*.62),minDistance=p.w*.62+visualRadius+12,distance=Math.abs(pc-ec);
        if(distance>=minDistance)continue;
        const direction=pc===ec?(p.facing||1):Math.sign(pc-ec),penetration=minDistance-distance;
        p.x+=direction*(penetration*.62+1);e.x-=direction*(penetration*.38+1);e.bodyRepel=.18;
        p.x=clamp(p.x,0,worldWidth-p.w);e.x=clamp(e.x,0,worldWidth-e.w);
        if(p.vx*direction<0)p.vx*=.15;if((e.vx||0)*direction>0)e.vx*=.2;
      }
    }

    updateRoach(e, dx, dt) {
      if (e.state === 'telegraph') {
        if (e.timer <= 0) { e.state='charge'; e.timer=.62; e.vx=e.dir*360; }
      } else if (e.state === 'charge') {
        e.x += e.vx*dt;
        if (e.timer<=0) { e.state='patrol'; e.timer=.8; }
      } else {
        if (Math.abs(dx)<260 && e.timer<=0) { e.state='telegraph';e.timer=.34;this.enemyLine(e,'¡Entrega urgente de dolor!'); }
        else { e.x += e.dir*75*dt; if(Math.abs(e.x-e.originX)>110)e.dir*=-1; }
      }
    }

    updatePigeon(e, dx, dt) {
      e.x += Math.sin(this.time*.9+e.originX)*18*dt;
      e.y = e.originY + Math.sin(this.time*1.8+e.originX)*38;
      if(Math.abs(dx)<520 && e.timer<=0){e.state='telegraph';e.timer=.28;}
      if(e.state==='telegraph'&&e.timer<=0){
        const speedX=clamp(dx*1.2,-280,280);this.bullets.acquire({x:e.x+e.w/2,y:e.y+e.h,vx:speedX,vy:90,w:12,h:12,life:3,owner:'enemy',damage:1,color:'#9a7b56',kind:'trash',parried:false});
        e.state='patrol';e.timer=1.8+seeded(e.x)*.8;this.enemyLine(e,'¡Tasa de vereda!');
      }
    }

    updateRat(e, dx, dt) {
      if(e.state==='attack'){
        e.x+=e.dir*175*dt;if(e.timer<=0){e.state='patrol';e.timer=.8;}
      }else if(e.blocking){if(e.timer<=0){e.blocking=false;e.timer=.7;}}
      else if(Math.abs(dx)<85&&e.timer<=0){e.state='attack';e.timer=.38;}
      else if(Math.abs(dx)<420&&e.timer<=0){e.blocking=true;e.timer=.75;this.enemyLine(e,'Garantía vencida.');}
      else {e.x+=e.dir*42*dt;if(Math.abs(e.x-e.originX)>125)e.dir*=-1;}
    }

    updateDog(e, dx, dt) {
      if(e.state==='telegraph'){
        if(e.timer<=0){e.state='charge';e.timer=.72;e.vx=e.dir*520;}
      }else if(e.state==='charge'){
        e.x+=e.vx*dt;if(e.timer<=0){e.state='recover';e.timer=.7;}
      }else if(e.state==='recover'){
        if(e.timer<=0){e.state='patrol';e.timer=.5;}
      }else if(Math.abs(dx)<470&&Math.sign(dx)===e.dir&&e.timer<=0){
        e.state='telegraph';e.timer=.48;this.enemyLine(e,'OBJETIVO: VERDURA SIN LICENCIA');
      }else{e.x+=e.dir*55*dt;if(Math.abs(e.x-e.originX)>150)e.dir*=-1;}
    }

    enemyLine(e, line) {
      if (e.line || Math.random() > .72) return;
      e.line=true; this.ui.toast(line, 1.4); setTimeout(()=>{e.line=false;},4000);
    }

    damageEnemy(e, amount) {
      e.hp-=amount;e.hurt=.16;e.state='hurt';e.timer=.18;e.blocking=false;
      this.audio.sfx('enemyHit');this.particles.burst(e.x+e.w/2,e.y+e.h/2,e.type==='pigeon'?'#c9d0e6':'#ff7d38',9,190,e.type==='pigeon'?'square':'star');
      this.addTrauma(.14);this.addScore(80);
      if(e.hp<=0){e.defeated=true;this.kills++;this.gainSpecial(3);this.combo=clamp(this.combo+.25,1,5);this.comboTimer=3;this.addScore(Math.round(250*this.combo));this.audio.sfx('defeat');this.particles.burst(e.x+e.w/2,e.y+e.h/2,e.type==='pigeon'?'#e5e8f3':'#c7ff39',16,270,e.type==='pigeon'?'square':'star');}
    }

    damagePlayer(amount, sourceX, sourceLabel) {
      const p=this.player;if(p.invulnerable>0||p.defeated)return;
      if(p.parryTimer>0){this.parrySuccess();return;}
      if(p.guarding&&p.energy>=10){p.energy-=10;p.invulnerable=.18;this.audio.sfx('parry');this.particles.burst(p.x+p.w/2,p.y+p.h/2,'#45e7ff',8,150,'star');return;}
      p.health-=amount;p.hurtTimer=.4;p.invulnerable=1.05;p.vx=(p.x<sourceX?-1:1)*360;p.vy=-350;this.lastDamage={timer:1.15,label:sourceLabel||'IMPACTO ENEMIGO',x:sourceX};this.audio.sfx('hit');this.addTrauma(.48);this.combo=1;this.particles.burst(p.x+p.w/2,p.y+p.h/2,'#ff6b1a',18,260,'star');this.resetWeaponOnHit();
      if(p.health<=0){p.defeated=true;if(!this.infiniteLives)this.lives=Math.max(0,this.lives-1);p.retries=this.lives;this.ui.updateHud(this);setTimeout(()=>{if(this.player!==p)return;if(this.infiniteLives||this.lives>0)this.respawnPlayer();else this.gameOver();},850);}
    }

    parrySuccess(enemy) {
      this.player.parryTimer=0;this.player.invulnerable=.35;this.player.energy=Math.min(100,this.player.energy+18);this.addScore(300);this.combo=clamp(this.combo+.35,1,5);this.comboTimer=3;this.audio.sfx('parry');this.addTrauma(.28);this.ui.toast('PARRY PERFECTO · +300',1.1);
      this.particles.burst(this.player.x+this.player.w/2,this.player.y+this.player.h/2,'#c7ff39',15,240,'star');
      if(enemy)enemy.vx=(enemy.x<this.player.x?-1:1)*300;
    }

    respawnPlayer() {
      if(this.campaignLevel>=5){this.frontier.respawn(false);return;}
      if(this.campaignLevel===4){this.level4.respawn(false);return;}
      if(this.campaignLevel===3){this.level3.respawn(false);return;}
      if(this.campaignLevel===2){this.level2.respawn(false);return;}
      const p=this.player,tier=this.weaponTier||0;p.x=this.checkpoint.active?this.checkpoint.x:175;p.y=this.checkpoint.active?this.checkpoint.y:FLOOR-p.h;p.vx=0;p.vy=0;p.health=p.maxHealth;p.energy=100;p.defeated=false;p.invulnerable=1.5;p.retries=this.lives;this.setWeaponTier(tier,false);this.bullets.clear();this.camera.x=clamp(p.x-260,0,WORLD_WIDTH-W);this.ui.toast(`${this.infiniteLives?'VIDAS ∞':`VIDAS ${this.lives}`} · REINGRESO · ARSENAL ${TIER_ROMAN[tier]}`,2);
    }

    gameOver() { this.state='gameover';this.ui.showGameplay(false);this.ui.showGameOver(true);this.audio.setTheme('menu'); }

    updateCollectibles() {
      for(const item of this.collectibles){if(!item.collected&&overlap(this.player,item)){item.collected=true;this.collected++;const life=item.reward==='life'?this.addLife(1,'SEMILLA ENCURTIDA'):0,healed=this.restoreHealth(item.reward==='nutrient'?1:0),upgraded=item.reward==='upgrade'&&this.upgradeWeapon('MEJORA EN MOVIMIENTO'),charged=this.gainSpecial(item.reward==='life'?8:20);this.addScore(500);this.audio.sfx('collect');this.particles.burst(item.x+12,item.y+16,item.reward==='upgrade'?'#59efff':item.reward==='life'?'#fff07a':'#c7ff39',16,230,'star');if(!upgraded&&!life)this.ui.toast(`ENCURTIDO ${this.collected}/${this.collectibleTotal} · ${healed?'SALUD +1 · ':''}SÚPER +${Math.round(charged)}%`,1.45);}}
    }

    updateCrates(dt) { this.crates.forEach((c)=>{c.hit=Math.max(0,c.hit-dt);}); }
    damageCrate(crate) { crate.hp--;crate.hit=.15;this.addScore(35);this.particles.burst(crate.x+crate.w/2,crate.y+crate.h/2,crate.kind==='neon'?'#ff2f8a':'#b88a55',9,180,'square');if(crate.hp<=0){crate.destroyed=true;this.addScore(150);this.audio.sfx('defeat');this.player.energy=Math.min(100,this.player.energy+20);this.gainSpecial(8);if(crate.reward==='life')this.addLife(1,'SEMILLA OCULTA');else if(crate.reward==='health'){const healed=this.restoreHealth(2,true);if(!healed)this.gainSpecial(20);}else this.upgradeWeapon('NÚCLEO OCULTO');}}
    addScore(points){this.score+=Math.round(points*this.combo);}

    spawnEncounterWave(encounter) {
      const roster=encounter.waves[encounter.wave]||[];
      roster.forEach((type,index)=>{
        const fromRight=index%2===0,spacing=76+index*42,x=fromRight?encounter.right-spacing:encounter.left+spacing;
        const y=type==='pigeon'?245+(index%2)*78:FLOOR-(type==='dog'?62:type==='rat'?58:36);
        const enemy=this.makeEnemy(type,x,y,{originX:x,originY:y,dir:fromRight?-1:1,encounterId:encounter.id,entranceTimer:.5+index*.12,state:(type==='dog'||type==='roach')?'telegraph':'patrol',timer:.45+index*.16});
        this.enemies.push(enemy);this.particles.burst(x+enemy.w/2,y+enemy.h/2,type==='pigeon'?'#dfe8f2':'#ff914d',12,230,'star');
      });
      encounter.clearTimer=0;this.audio.sfx('bossRoar');this.addTrauma(.34);this.ui.toast(`OLEADA ${encounter.wave+1}/${encounter.waves.length} · ${encounter.title}`,2.1);
    }

    updateEncounters(dt) {
      if(!this.activeEncounter){
        const next=this.encounters.find((encounter)=>!encounter.triggered&&!encounter.complete&&this.player.x>=encounter.trigger);
        if(next){next.triggered=true;next.wave=0;this.activeEncounter=next;this.player.vx=0;this.enemies.forEach((enemy)=>{if(!enemy.encounterId&&enemy.x>=next.left-80&&enemy.x<=next.right+80)enemy.defeated=true;});this.spawnEncounterWave(next);this.ui.subtitle('SISTEMA DE DISTRITO',`${next.title}. El acceso continuará cuando mejore la situación laboral de los animales.`,3.2);}
      }
      const encounter=this.activeEncounter;if(!encounter)return;
      this.player.x=clamp(this.player.x,encounter.left+24,encounter.right-this.player.w-24);
      const alive=this.enemies.some((enemy)=>!enemy.defeated&&enemy.encounterId===encounter.id);
      if(alive){encounter.clearTimer=0;return;}
      if(encounter.clearTimer<=0)encounter.clearTimer=.8;else encounter.clearTimer-=dt;
      if(encounter.clearTimer>0)return;
      if(encounter.wave+1<encounter.waves.length){encounter.wave++;this.spawnEncounterWave(encounter);return;}
      encounter.complete=true;this.activeEncounter=null;this.player.energy=100;this.combo=clamp(this.combo+.5,1,5);this.comboTimer=4;this.addScore(750+encounter.index*180);this.audio.sfx('checkpoint');this.addTrauma(.45);this.particles.burst(encounter.right-45,FLOOR-90,'#c7ff39',30,360,'star');this.ui.toast(`ZONA LIBERADA · ${encounter.reward}`,2.8);
    }

    updateProgression() {
      const x=this.player.x;
      let index=0;for(let i=0;i<SEGMENTS.length;i++)if(x>=SEGMENTS[i].x)index=i;
      if(index!==this.segmentIndex){
        this.showSegment(index,false);
      }
      const tutorials=[
        [sx(230),'move','FLECHAS ← ↑ → ↓ · Movimiento, salto y puntería en ocho direcciones.'],[sx(520),'jump','↑ · Combiná ↑+← / ↑+→ para saltar en diagonal.'],[sx(760),'shoot','S / B · Dispará. Mantené una flecha para elegir la dirección.'],[sx(1020),'guard','D / C · Cubrite. Pulsá justo antes del impacto para hacer parry.'],[sx(1320),'interact','W · Abrí escondites, activá elevadores y agarrá mecanismos.'],[sx(2750),'fast','↓+S EN EL AIRE · Fuego diagonal hacia abajo.']
      ];
      tutorials.forEach(([at,key,text])=>{if(x>at&&!this.tutorialSeen.has(key)){this.tutorialSeen.add(key);this.ui.toast(text,3);}});
      if(x>sx(4250)&&!this.checkpoint.active){this.checkpoint={active:true,x:sx(4370),y:FLOOR-this.player.h};this.audio.sfx('checkpoint');this.ui.toast('CHECKPOINT · PUESTO “LA ÚLTIMA OPORTUNIDAD”',3);this.particles.burst(sx(4340),FLOOR-60,'#c7ff39',28,300,'star');}
      if(x>sx(5650)&&!this.chaseTriggered){this.chaseTriggered=true;this.ui.subtitle('SISTEMA URBANO', 'Jauría dron autorizada. Ciudadana vegetal: deje de existir ordenadamente.',3.5);this.enemies.filter(e=>e.type==='dog'&&e.x>sx(5700)).forEach((e,i)=>{e.state='telegraph';e.timer=.5+i*.16;e.dir=-1;});}
      if(x>sx(7720)&&!this.bossTriggered){this.bossTriggered=true;this.state='bossIntro';this.cinematicStep=0;this.cinematicTimer=0;this.audio.sfx('bossRoar');this.addTrauma(.8);this.player.vx=0;}
    }

    showSegment(index, immediate) {
      this.segmentIndex=index;const segment=SEGMENTS[index];this.audio.setTheme(segment.theme);this.ui.segment(segment,index,immediate);this.ui.updateHud(this);
    }

    chooseBossAttack() {
      const b=this.boss,dx=Math.abs(this.player.x-b.x);
      const patterns={1:['pounce','swipe','throw'],2:['charge','slam','throw','swipe'],3:['charge','slam','throw','pounce','swipe']};
      const pattern=patterns[b.phase];let attack=pattern[b.attackCycle%pattern.length];b.attackCycle++;
      if(dx<210&&attack==='pounce')attack='swipe';
      b.nextAttack=attack;b.state='telegraph';b.stateAge=0;b.attackDone=false;b.vulnerable=false;
      b.timer=b.phase===1?.72:b.phase===2?.58:.46;b.eyeCharge=b.timer;
      const calls={charge:'EMBESTIDA',slam:'GOLPE SÍSMICO',throw:'BASURA AÉREA',pounce:'SALTO DE NUEVE VIDAS',swipe:'GARRAZO'};
      this.ui.toast(`DON BIGOTES · ${calls[attack]}`,Math.max(.72,b.timer));
    }

    launchBossAttack() {
      const b=this.boss,p=this.player,dx=p.x-b.x;b.state=b.nextAttack;b.stateAge=0;b.attackDone=false;
      if(b.state==='pounce'||b.state==='slam'){
        b.onGround=false;b.vy=b.state==='slam'?-760:-650;b.vx=clamp(dx*(b.state==='slam'?.78:1.15),-650,650);b.timer=1.8;
      }else if(b.state==='charge'){
        b.timer=b.phase===3?.92:.76;b.vx=b.dir*(b.phase===3?760:650);
      }else if(b.state==='swipe')b.timer=.62;
      else if(b.state==='throw'){
        b.timer=1.12;b.eyeCharge=.7;
        for(let i=0;i<(b.phase===3?5:3);i++)this.bullets.acquire({x:b.x+b.w/2,y:b.y+62,vx:(-290+i*145)+dx*.22,vy:-470-i*28,w:16,h:13,life:4,owner:'enemy',damage:1,color:'#ff2f8a',kind:'can',parried:false});
        this.ui.toast('DON BIGOTES: “Separá residuos, verdura.”',1.25);
      }
    }

    bossRecover(duration=.72) {
      const b=this.boss;b.state='recover';b.stateAge=0;b.timer=duration;b.vx=0;b.vulnerable=true;b.attackDone=false;
      this.ui.toast('NÚCLEO ABIERTO · DAÑO x1.6',duration);
    }

    updateBoss(dt) {
      const b=this.boss,p=this.player;b.hurt-=dt;b.timer-=dt;b.stateAge+=dt;b.armorToast=Math.max(0,b.armorToast-dt);b.eyeCharge=Math.max(0,b.eyeCharge-dt);
      const dx=p.x-b.x;b.dir=dx<0?-1:1;
      const phase=b.hp>118?1:b.hp>58?2:3;
      if(phase!==b.phase){b.phase=phase;b.lastPhase=phase;b.state='phaseShift';b.stateAge=0;b.timer=1.05;b.vulnerable=false;b.vx=0;this.addTrauma(.72);this.audio.sfx('bossRoar');this.particles.burst(b.x+b.w/2,b.y+90,phase===2?'#45e7ff':'#ff2f8a',36,390,'star');this.ui.subtitle('DON BIGOTES',phase===2?'PROTOCOLO TERRITORIAL: GARRAS SIN FRANQUICIA.':'ÚLTIMA VIDA DECLARADA. LAS OTRAS OCHO SON EN NEGRO.',2.7);}
      if(b.phase===3&&!this.rita.active){this.rita.active=true;this.rita.x=clamp(b.x+340,sx(7900),sx(8820));this.rita.y=FLOOR-this.rita.h;this.rita.dir=-1;this.rita.attackTimer=1.8;this.rita.assistCooldown=.7;this.rita.state='run';this.ui.subtitle('RITA','¿Ese es tu plan? Dispararle hasta que desarrolle criterio.',3);}
      if(b.phase===3&&b.state!=='stunned'&&b.state!=='phaseShift'){b.rageTimer-=dt;if(b.rageTimer<=0){b.rageTimer=2.35;[-210,40,260].forEach((offset,index)=>this.bullets.acquire({x:clamp(p.x+offset,sx(7830),sx(8820)),y:72-index*18,vx:index===1?45:-25,vy:250+index*45,w:18,h:18,life:3,owner:'enemy',damage:1,color:'#ff914d',kind:'trash',parried:false}));this.ui.toast('DON BIGOTES · LLUVIA DE EXPEDIENTES',1);this.addTrauma(.25);}}
      if(this.rita.active){const r=this.rita;r.dir=b.x<r.x?-1:1;r.y=FLOOR-r.h;r.assistCooldown=Math.max(0,r.assistCooldown-dt);r.x=lerp(r.x,clamp(b.x+b.dir*285,sx(7890),sx(8840)),dt*2.4);if(b.ritaWindow)r.state='tether';else if(b.vulnerable)r.state='attack';else if(b.state==='telegraph'||b.state==='throw')r.state='parry';else r.state=Math.abs(r.x-(b.x+b.dir*285))>32?'run':'idle';if(r.assistCooldown<=0){let stopped=null;this.bullets.forEachActive((bullet)=>{if(!stopped&&bullet.owner==='enemy'&&Math.abs(bullet.x-r.x)<250){stopped=bullet;bullet.active=false;}});if(stopped){r.state='parry';r.assistCooldown=1.4;this.audio.sfx('parry');this.particles.burst(stopped.x,stopped.y,'#45e7ff',16,250,'star');this.ui.toast('RITA · DESVÍO DE LANZA',.9);}else if(b.vulnerable){r.state='attack';r.assistCooldown=1.8;b.hp=Math.max(12,b.hp-1.2);this.particles.burst(b.x+b.w/2,b.y+100,'#c7ff39',12,240,'star');}}}
      if(this.rita.active&&b.hp<=12&&!b.ritaWindow){this.rita.attackTimer-=dt;this.rita.state='tether';if(this.rita.attackTimer<=0){b.ritaWindow=true;b.state='stunned';b.stateAge=0;b.vulnerable=true;b.timer=3.3;this.rita.attackTimer=99;this.audio.sfx('parry');this.ui.subtitle('RITA','¡Ahora, zanahoria! Tratá de apuntar al gato.',2.7);this.particles.burst(b.x+b.w/2,b.y+70,'#c7ff39',35,360,'star');}}
      if(b.state==='stunned')return;
      if(b.state==='phaseShift'){if(b.timer<=0){b.state='idle';b.stateAge=0;b.timer=.38;}return;}
      if(!b.onGround){
        b.vy+=1500*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
        if(b.y+b.h>=FLOOR){const wasSlam=b.state==='slam';b.y=FLOOR-b.h;b.vy=0;b.vx=0;b.onGround=true;this.addTrauma(wasSlam?.9:.55);this.audio.sfx('land');this.particles.burst(b.x+b.w/2,FLOOR,wasSlam?'#45e7ff':'#9a8c95',wasSlam?34:20,wasSlam?390:260,wasSlam?'star':'circle');if(wasSlam){[-1,1].forEach((dir)=>this.bullets.acquire({x:b.x+b.w/2,y:FLOOR-18,vx:dir*(b.phase===3?690:570),vy:0,w:52,h:24,life:1.75,owner:'enemy',damage:1,color:'#45e7ff',kind:'shockwave',parried:false}));}this.bossRecover(wasSlam?.92:.68);}
        return;
      }
      if(b.state==='telegraph'){if(b.timer<=0)this.launchBossAttack();}
      else if(b.state==='charge'){
        b.x+=b.vx*dt;if(overlap(b,p)&&!b.attackDone){this.damagePlayer(1,b.x,'EMBESTIDA DE DON BIGOTES');b.attackDone=true;}if(b.timer<=0)this.bossRecover(.8);
      }else if(b.state==='swipe'){
        if(!b.attackDone&&b.timer<.3){b.attackDone=true;if(Math.abs(dx)<255&&Math.abs((p.y+p.h)-(b.y+b.h))<130)this.damagePlayer(1,b.x,'GARRAZO NOTARIAL');this.addTrauma(.38);}if(b.timer<=0)this.bossRecover(.64);
      }else if(b.state==='throw'){if(b.timer<=0)this.bossRecover(.82);}
      else if(b.state==='recover'){if(b.timer<=0){b.state='idle';b.stateAge=0;b.timer=.35;b.vulnerable=false;}}
      else if(b.timer<=0)this.chooseBossAttack();
      b.x=clamp(b.x,sx(7810),sx(8830)-b.w);
    }

    damageBoss(amount) {
      const b=this.boss;if(b.hurt>0||b.hp<=0)return;
      if(b.hp<=12&&!b.ritaWindow){b.hurt=.08;this.audio.sfx('parry');this.particles.burst(b.x+b.w/2,b.y+70,'#ff2f8a',6,130,'star');this.ui.toast('Su ego es invulnerable. Rita está pensando.',1.2);return;}
      if(b.ritaWindow){b.hp=0;}else{
        const multiplier=b.vulnerable?1.6:.62;b.hp-=amount*multiplier;
        if(!b.vulnerable&&b.armorToast<=0){b.armorToast=1.6;this.ui.toast('ARMADURA ACTIVA · esperá la apertura cyan',1.35);}
      }
      b.hurt=.09;this.audio.sfx('bossHit');this.addTrauma(.22);this.addScore(120);this.particles.burst(b.x+b.w/2,b.y+90,'#ff6b1a',8,190,'star');
      if(b.hp<=0){b.hp=0;this.kills++;this.addScore(5000);this.audio.sfx('victory');this.particles.burst(b.x+b.w/2,b.y+b.h/2,'#c7ff39',60,500,'star');this.state='ending';this.endingTimer=0;this.boss.active=false;this.ui.showBoss(false);this.audio.setTheme('victory');this.player.vx=0;}
    }

    finishVictory() {
      if(this.state==='victory')return;this.campaignLevel=1;this.registerLevelComplete(1);this.state='victory';this.audio.setTheme('victory');this.ui.showGameplay(false);this.ui.showVictory(this);this.input.reset();
    }

    updateCamera(dt) {
      const lead=this.reducedMotion?0:this.player.facing*165;const target=clamp(this.player.x+this.player.w/2-W*.42+lead,0,WORLD_WIDTH-W);
      this.camera.x=this.reducedMotion?target:lerp(this.camera.x,target,1-Math.pow(.001,dt));
      this.camera.trauma=Math.max(0,this.camera.trauma-dt*1.7);
      if(!this.screenShakeDisabled&&this.camera.trauma>0){const amp=this.camera.trauma*this.camera.trauma*22;this.camera.shakeX=(Math.random()-.5)*amp;this.camera.shakeY=(Math.random()-.5)*amp;}
      else{this.camera.shakeX=0;this.camera.shakeY=0;}
    }
    addTrauma(value){if(!this.screenShakeDisabled)this.camera.trauma=clamp(this.camera.trauma+value,0,1);}

    draw() {
      const ctx=this.ctx;
      const resultState=this.state==='paused'||this.state==='gameover'||this.state==='victory';
      if (/^level[5-8](Intro|BossIntro|Ending)?$/.test(this.state) || (this.campaignLevel>=5&&resultState)) { this.frontier.draw(ctx); return; }
      if (this.state === 'level4' || this.state === 'level4Intro' || this.state === 'level4BossIntro' || this.state === 'level4Ending' || (this.campaignLevel===4&&resultState)) { this.level4.draw(ctx); return; }
      if (this.state === 'level2' || this.state === 'level2Intro' || this.state === 'level2BossIntro' || this.state === 'level2Ending' || (this.campaignLevel===2&&resultState)) { this.level2.draw(ctx); return; }
      if (this.state === 'level3' || this.state === 'level3Intro' || this.state === 'level3BossIntro' || this.state === 'level3Ending' || (this.campaignLevel===3&&resultState)) { this.level3.draw(ctx); return; }
      ctx.clearRect(0,0,W,H);this.drawBackground(ctx);
      ctx.save();ctx.translate(this.camera.shakeX,this.camera.shakeY);
      this.drawWorld(ctx);
      ctx.restore();
      if(this.state==='intro')this.drawIntro(ctx);
      else if(this.state==='bossIntro')this.drawBossIntro(ctx);
      else if(this.state==='interlude')this.drawInterlude(ctx);
      else if(this.state==='ending')this.drawEndingVignette(ctx);
      this.drawDamageFeedback(ctx);
      if(this.state==='paused'){ctx.save();ctx.fillStyle='rgba(9,4,17,.28)';ctx.fillRect(0,0,W,H);ctx.restore();}
    }

    drawBackground(ctx) {
      const index=Math.max(0,this.segmentIndex);const palettes=[['#24113b','#623050'],['#130f36','#3e1d61'],['#141138','#50205d'],['#0b1027','#282348'],['#160d24','#461633']];const pal=palettes[index]||palettes[0];
      const ready=BACKGROUND_PLATES.every((entry)=>this.art[entry.key]?.complete&&this.art[entry.key]?.naturalWidth);
      if(ready){
        const span=1830,parallax=.78,worldCamera=this.camera.x*parallax,first=Math.max(0,Math.floor(worldCamera/span)-1);
        ctx.fillStyle='#080611';ctx.fillRect(0,0,W,H);
        for(let i=first;i<Math.min(BACKGROUND_PLATES.length,first+4);i++){
          const plateSpec=BACKGROUND_PLATES[i],plate=this.art[plateSpec.key],x=i*span-worldCamera,w=span+8;
          if(x>W||x+w<0)continue;ctx.save();
          if(plateSpec.flip){ctx.translate(x+w,0);ctx.scale(-1,1);ctx.drawImage(plate,0,0,plate.naturalWidth,plate.naturalHeight*.91,0,0,w,H);}
          else ctx.drawImage(plate,0,0,plate.naturalWidth,plate.naturalHeight*.91,x,0,w,H);
          ctx.restore();ctx.fillStyle=plateSpec.tint;ctx.fillRect(x,0,w,H);
        }
        const travel=(this.camera.x/(WORLD_WIDTH-W))*W;ctx.fillStyle='rgba(69,231,255,.35)';ctx.fillRect(0,H-5,travel,2);
        const shade=ctx.createLinearGradient(0,0,0,H);shade.addColorStop(0,'rgba(5,4,14,.08)');shade.addColorStop(.68,'rgba(5,4,14,0)');shade.addColorStop(1,'rgba(5,3,10,.24)');ctx.fillStyle=shade;ctx.fillRect(0,0,W,H);
        if(index>0){ctx.strokeStyle='rgba(125,214,255,.32)';ctx.lineWidth=1.4;for(let i=0;i<82;i++){const rx=(seeded(i*33)*W+this.time*270)%W;const ry=(seeded(i*51)*H+this.time*550)%H;ctx.beginPath();ctx.moveTo(rx,ry);ctx.lineTo(rx-9,ry+28);ctx.stroke();}}
        return;
      }
      const grad=ctx.createLinearGradient(0,0,0,H);grad.addColorStop(0,pal[0]);grad.addColorStop(.67,pal[1]);grad.addColorStop(1,'#090711');ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
      if(index===0){this.drawShopInterior(ctx);return;}
      ctx.fillStyle='rgba(255,255,255,.035)';ctx.beginPath();ctx.arc(1030,100,70,0,Math.PI*2);ctx.fill();
      for(let layer=0;layer<3;layer++){
        const par=.08+layer*.1;const baseY=350+layer*55;const width=150-layer*18;const start=Math.floor((this.camera.x*par)/width)-2;
        for(let i=start;i<start+13;i++){
          const wx=i*width;const x=wx-this.camera.x*par;const bh=110+seeded(i*11+layer)*220;ctx.fillStyle=layer===0?'rgba(8,7,23,.42)':layer===1?'rgba(10,7,24,.68)':'rgba(10,7,19,.9)';ctx.fillRect(x,baseY-bh,width-10,bh);
          ctx.fillStyle=layer===2?'rgba(69,231,255,.13)':'rgba(255,255,255,.055)';for(let wy=baseY-bh+18;wy<baseY-14;wy+=24){for(let wx2=x+14;wx2<x+width-22;wx2+=28){if(seeded(i*17+wy+wx2)>.63)ctx.fillRect(wx2,wy,9,4);}}
        }
      }
      const traffic=(this.time*90)%1500;ctx.globalAlpha=.42;for(let i=0;i<4;i++){const x=(i*420+traffic)-220;ctx.fillStyle=i%2?'#ff2f8a':'#45e7ff';ctx.fillRect(x,500+i%2*17,42,3);}ctx.globalAlpha=1;
      SIGNS.forEach((s)=>this.drawSign(ctx,s));
      ctx.strokeStyle='rgba(12,8,18,.78)';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(0,105);for(let x=0;x<W+150;x+=130)ctx.quadraticCurveTo(x+60,140+(x%260?20:0),x+130,112);ctx.stroke();
      const rainFactor=index>=3?1:.4;ctx.strokeStyle='rgba(124,218,255,.26)';ctx.lineWidth=1;for(let i=0;i<80*rainFactor;i++){const rx=(seeded(i*33)*W+this.time*260)%W;const ry=(seeded(i*51)*H+this.time*530)%H;ctx.beginPath();ctx.moveTo(rx,ry);ctx.lineTo(rx-8,ry+25);ctx.stroke();}
    }

    drawShopInterior(ctx) {
      ctx.fillStyle='#2b1834';ctx.fillRect(0,100,W,500);ctx.fillStyle='#42243e';for(let y=140;y<560;y+=82)ctx.fillRect(0,y,W,5);
      for(let x=40;x<W;x+=160){ctx.fillStyle='#6b4550';ctx.fillRect(x,170,120,245);ctx.fillStyle='#2b1b2c';ctx.fillRect(x+8,180,104,218);for(let y=205;y<390;y+=54){ctx.fillStyle=y%108?'#ff6b1a':'#7cb44b';for(let k=0;k<4;k++){ctx.beginPath();ctx.arc(x+23+k*25,y,9,0,Math.PI*2);ctx.fill();}}}
      ctx.fillStyle='#120b1b';ctx.fillRect(1030,130,210,300);ctx.fillStyle='#ff2f8a';ctx.font='900 31px Impact';ctx.textAlign='center';ctx.fillText('DETOX',1135,190);ctx.fillStyle='#c7ff39';ctx.font='700 15px Segoe UI';ctx.fillText('LICUADO DE ZANA',1135,218);ctx.fillStyle='#9199a8';ctx.fillRect(1090,250,90,135);ctx.fillStyle='#45e7ff';ctx.fillRect(1110,268,50,18);
      ctx.textAlign='left';
    }

    drawSign(ctx,s) {
      const x=s.x-this.camera.x*.48;if(x<-s.w||x>W+s.w)return;const blink=Math.sin(this.time*3+s.x)>.9;
      ctx.save();ctx.translate(x,s.y);ctx.rotate((seeded(s.x)-.5)*.05);ctx.shadowColor=s.color;ctx.shadowBlur=blink?3:20;ctx.fillStyle='rgba(8,5,16,.9)';ctx.strokeStyle=s.color;ctx.lineWidth=3;roundedRect(ctx,0,0,s.w,s.h,5);ctx.fill();ctx.stroke();ctx.fillStyle=blink?'rgba(255,255,255,.2)':s.color;ctx.font=`900 ${Math.floor(s.h*.29)}px Impact`;ctx.textAlign='center';ctx.fillText(s.a,s.w/2,s.h*.43);ctx.fillStyle='#fff5d9';ctx.font=`700 ${Math.floor(s.h*.14)}px Segoe UI`;ctx.fillText(s.b,s.w/2,s.h*.72);ctx.restore();
    }

    drawWorld(ctx) {
      this.drawAtmosphere(ctx);
      for(const platform of this.platforms)this.drawPlatform(ctx,platform);
      this.drawRouteMarkers(ctx);
      this.drawHazards(ctx);
      this.drawEncounters(ctx);
      for(const crate of this.crates)if(!crate.destroyed){const sx=crate.x-this.camera.x;if(sx>-120&&sx<W+120&&!this.drawGeneratedCrate(ctx,crate))ZT.draw.crate(ctx,crate,sx,crate.y);}
      for(const item of this.collectibles)if(!item.collected){const sx=item.x-this.camera.x;if(sx>-70&&sx<W+70&&!this.drawGeneratedCollectible(ctx,item))ZT.draw.collectible(ctx,item,sx,item.y,this.time*1000);}
      for(const e of this.enemies)if(!e.defeated){const sx=e.x-this.camera.x;if(sx>-180&&sx<W+180&&!this.drawGeneratedEnemy(ctx,e))ZT.draw[e.type](ctx,e,sx,e.y,this.time*1000);}
      if((this.boss.active||this.state==='bossIntro'||this.state==='ending')&&this.boss.hp>0){if(!this.drawGeneratedBoss(ctx))ZT.draw.boss(ctx,this.boss,this.boss.x-this.camera.x,this.boss.y,this.time*1000);this.drawBossTelegraph(ctx);}
      if(this.rita.active&&this.boss.ritaWindow&&this.boss.hp>0){ctx.save();ctx.strokeStyle='#c7ff39';ctx.lineWidth=7;ctx.shadowColor='#c7ff39';ctx.shadowBlur=22;ctx.setLineDash([18,9]);ctx.beginPath();ctx.moveTo(this.rita.x-this.camera.x+20,this.rita.y+48);ctx.lineTo(this.boss.x-this.camera.x+this.boss.w*.55,this.boss.y+76);ctx.stroke();ctx.restore();}
      if(this.rita.active&&!this.drawGeneratedRita(ctx))ZT.draw.rita(ctx,this.rita,this.rita.x-this.camera.x,this.rita.y,this.time*1000);
      this.bullets.forEachActive((b)=>ZT.draw.projectile(ctx,b,this.camera));
      if(!this.player.defeated||this.state==='ending'){if(!this.drawGeneratedPlayer(ctx))ZT.draw.player(ctx,this.player,this.player.x-this.camera.x,this.player.y,this.time*1000);}
      this.drawAimGuide(ctx);
      this.particles.draw(ctx,this.camera);
      this.drawHazardLabels(ctx);
      this.drawForeground(ctx);
    }

    drawGeneratedPlayer(ctx) {
      const p=this.player,moving=p.onGround&&Math.abs(p.vx)>45,runPhase=(p.animTime||this.time)*11,idlePhase=(p.animTime||this.time)*2.05;
      if(p.interactingTimer>0&&this.art.zanaInteractions?.complete&&this.art.zanaInteractions.naturalWidth){
        const interactionFrames={lever:0,switch:0,valve:1,push:2,console:3,skiff:3,rope:4,bubble:4,carry:5,beacon:6,celebrate:7},frame=interactionFrames[p.interactionKind]??3,bound=ZANA_INTERACTION_BOUNDS[frame],targetHeight=frame===4?245:232,scale=targetHeight/bound.h,x=p.x-this.camera.x+p.w/2,bottom=p.y+p.h+4,width=bound.w*scale;
        ZT.draw.shadow(ctx,x,p.y+p.h+5,Math.max(42,width*.23),frame===4?.1:.3);ZT.draw.atlasFrame(ctx,this.art.zanaInteractions,{cols:4,rows:2,frame,bounds:ZANA_INTERACTION_BOUNDS,x,bottom,width,flip:p.facing||1,filter:'brightness(1.05) saturate(1.06) drop-shadow(0 6px 4px rgba(3,2,8,.72))'});p.visualFrame=frame;p.visualSet='interactions';p.visualScale=scale;p.visualHeight=targetHeight;p.visualBodyHeight=230;p.visualBottom=bottom;return true;
      }
      const arsenal=this.art.zanaArsenal,levelWeaponOffset=this.campaignLevel>=5?this.campaignLevel-5:0,arsenalFrame=p.powerDownFlash>0?7:clamp((this.weaponTier||0)+levelWeaponOffset,0,6),arsenalReady=arsenal&&arsenal.complete&&arsenal.naturalWidth,showArsenal=arsenalReady&&p.hurtTimer<=0&&(arsenalFrame>0||(!p.guarding&&p.specialFlash<=0));
      if(showArsenal){
        // Disparar no cancela la locomoción: correr, saltar o agacharse conserva
        // su cuadro corporal y el arma acompaña las manos con retroceso propio.
        const articulated=p.hurtTimer<=0&&!p.guarding&&p.specialFlash<=0&&p.powerDownFlash<=0;
        if(articulated&&this.drawArsenalLocomotion(ctx,p,arsenalFrame))return true;
        const bound=ZANA_ARSENAL_BOUNDS[arsenalFrame],targetHeight=230,visualScale=targetHeight/bound.h,motionTime=p.animTime||this.time,runCycle=Math.floor(motionTime*12)%4,runWave=Math.sin(motionTime*12),idleWave=Math.sin(motionTime*2.25),facing=p.facing||1;
        let pose='idle',bob=idleWave*2.2,shiftX=idleWave*1.1,rotation=idleWave*.006,scaleX=1-idleWave*.008,scaleY=1+idleWave*.012;
        if(p.hurtTimer>0){pose='hurt';shiftX=Math.sin(motionTime*48)*8;bob=-4;rotation=-facing*.1;scaleX=1.04;scaleY=.96;}
        else if(p.guarding){pose='guard';bob=5;shiftX=-facing*8;rotation=facing*.035;scaleX=1.06;scaleY=.9;}
        else if(p.crouching){pose='crouch';bob=11;shiftX=-facing*4;rotation=facing*.018;scaleX=1.08;scaleY=.86;}
        else if(p.shootFlash>0){pose='shoot';const recoil=clamp(p.shootFlash/.18,0,1);bob=-2;shiftX=-facing*(5+recoil*9);rotation=-facing*(.025+recoil*.035);scaleX=1.035;scaleY=.98;}
        else if(!p.onGround){pose=p.vy<0?'jump-rise':'jump-fall';bob=p.vy<0?-9:-3;shiftX=facing*5;rotation=facing*clamp(p.vy/700,-.11,.1);scaleX=p.vy<0?.95:1.05;scaleY=p.vy<0?1.08:.96;}
        else if(p.landSquash>.12){pose='land';bob=8;scaleX=1.11;scaleY=.88;}
        else if(moving){pose=`run-${runCycle}`;bob=-Math.abs(runWave)*8;shiftX=runWave*4;rotation=-facing*(.065+runWave*.018);scaleX=1+Math.cos(motionTime*24)*.025;scaleY=1-Math.cos(motionTime*24)*.032;}
        if(p.powerUpFlash>0){pose='power-up';bob-=Math.sin(motionTime*18)*5;scaleX*=1.02;scaleY*=1.02;}
        const x=p.x-this.camera.x+p.w/2+shiftX,bottom=p.y+p.h+4+bob,width=bound.w*visualScale,alpha=p.invulnerable>0&&Math.floor(this.time*18)%2===0?.48:1,squash=p.landSquash>0?Math.min(.055,p.landSquash*.055):0;
        ZT.draw.shadow(ctx,p.x-this.camera.x+p.w/2,p.y+p.h+5,arsenalFrame===6?82:moving?62:52,!p.onGround?.12:.34);
        if(moving&&p.onGround){ctx.save();ctx.strokeStyle='rgba(255,240,218,.34)';ctx.lineWidth=4;ctx.lineCap='round';const footY=p.y+p.h-3;for(let i=0;i<2;i++){ctx.beginPath();ctx.arc(x-facing*(30+i*16),footY+2,18+i*6,Math.PI*.15,Math.PI*.82);ctx.stroke();}ctx.fillStyle='rgba(180,151,125,.28)';for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(x-facing*(42+i*13),footY+4-i*3,3+i,0,Math.PI*2);ctx.fill();}ctx.restore();}
        ctx.save();ctx.translate(x,bottom);ctx.rotate(rotation);ctx.scale((1+squash)*scaleX,(1-squash)*scaleY);ctx.translate(-x,-bottom);ZT.draw.atlasFrame(ctx,arsenal,{cols:4,rows:2,frame:arsenalFrame,bounds:ZANA_ARSENAL_BOUNDS,x,bottom,width,flip:facing,alpha,filter:p.powerUpFlash>0?'brightness(1.16) saturate(1.18) drop-shadow(0 0 16px rgba(255,240,122,.75))':p.powerDownFlash>0?'brightness(1.35) saturate(.65)':p.specialFlash>0?'brightness(1.45) saturate(1.25) drop-shadow(0 0 18px #ff3fa4)':'brightness(1.05) saturate(1.06) drop-shadow(0 6px 4px rgba(3,2,8,.72))'});ctx.restore();
        if(p.guarding){ctx.save();ctx.strokeStyle='#59efff';ctx.fillStyle='rgba(89,239,255,.14)';ctx.lineWidth=5;ctx.shadowColor='#59efff';ctx.shadowBlur=18;ctx.beginPath();ctx.ellipse(x+(p.facing||1)*48,p.y+82,32,72,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.restore();}
        p.visualFrame=arsenalFrame;p.visualSet='arsenal-animated';p.visualPose=pose;p.visualMotionFrame=runCycle;p.visualScale=visualScale;p.visualHeight=targetHeight;p.visualBodyHeight=230;p.visualBottom=bottom;return true;
      }
      let image=this.art.zanaLocomotion,bounds=ZANA_LOCOMOTION_BOUNDS,frame=0,action=false;
      let pose='idle';
      if(p.hurtTimer>0){image=this.art.zanaActions;bounds=ZANA_ACTION_BOUNDS;frame=5;action=true;pose='hurt';}
      else if(p.guarding){image=this.art.zanaActions;bounds=ZANA_ACTION_BOUNDS;frame=4;action=true;pose='guard';}
      else if(p.specialFlash>0){image=this.art.zanaActions;bounds=ZANA_ACTION_BOUNDS;frame=6;action=true;pose='special';}
      else if(p.grapple){frame=7;pose='grapple';}
      else if(!p.onGround){frame=p.vy<0?5:6;pose=p.vy<0?'jump-rise':'jump-fall';}
      else if(p.crouching){frame=6;pose='crouch';}
      else if(p.landSquash>.28){frame=6;pose='land';}
      else if(moving){const cycle=Math.floor(runPhase)%4;frame=[2,3,4,3][cycle];pose=`run-${cycle}`;}
      else if(p.shootFlash>0){image=this.art.zanaActions;bounds=ZANA_ACTION_BOUNDS;frame=p.aimY<-.2?2:p.aimY>.2?3:1;action=true;pose=p.aimY<-.2?'shoot-up':p.aimY>.2?'shoot-down':'shoot';}
      else {frame=Math.floor(idlePhase/2)%2;pose='idle';}
      if(p.shootFlash>0&&!action)pose+='-shoot';
      if(!image||!image.complete||!image.naturalWidth)return false;
      const bound=bounds[frame],targetHeight=action?ZANA_ACTION_HEIGHTS[frame]:bound.h*ZANA_LOCOMOTION_SCALE,visualScale=targetHeight/bound.h,width=bound.w*visualScale,x=p.x-this.camera.x+p.w/2,lean=moving?clamp(p.vx/330,-1,1)*-.025:0,squash=p.landSquash>0?Math.min(.065,p.landSquash*.065):0,bottom=p.y+p.h+4,alpha=p.invulnerable>0&&Math.floor(this.time*18)%2===0?.42:1;
      ZT.draw.shadow(ctx,x,p.y+p.h+5,Math.max(38,width*.25)*(1+squash),p.grapple?.12:.34);
      ctx.save();ctx.translate(x,bottom);ctx.rotate(lean*(p.facing||1));ctx.scale(1+squash,1-squash);ctx.translate(-x,-bottom);
      ZT.draw.atlasFrame(ctx,image,{cols:4,rows:2,frame,bounds,x,bottom,width,flip:p.facing||1,alpha,filter:p.specialFlash>0?'brightness(1.65) saturate(1.35) drop-shadow(0 0 14px #c7ff39)':p.hurtTimer>0?'brightness(1.55) saturate(.7)':'brightness(1.08) saturate(1.08) contrast(1.03) drop-shadow(0 5px 3px rgba(3,2,8,.72))'});ctx.restore();
      p.visualFrame=frame;p.visualSet=action?'actions':'locomotion';p.visualPose=pose;p.visualMotionFrame=Math.floor(runPhase)%4;p.visualScale=visualScale;p.visualHeight=targetHeight;p.visualBodyHeight=230;p.visualBottom=bottom;return true;
    }

    drawArsenalLocomotion(ctx,p,arsenalFrame) {
      const locomotion=this.art.zanaLocomotion,arsenal=this.art.zanaArsenal;if(!locomotion?.complete||!locomotion.naturalWidth||!arsenal?.complete||!arsenal.naturalWidth)return false;
      const motionTime=p.animTime||this.time,moving=p.onGround&&Math.abs(p.vx)>45,runCycle=Math.floor(motionTime*11)%4;
      let frame=0,pose='idle';
      if(p.grapple){frame=7;pose='grapple';}
      else if(!p.onGround){frame=p.vy<0?5:6;pose=p.vy<0?'jump-rise':'jump-fall';}
      else if(p.crouching){frame=6;pose='crouch';}
      else if(moving){frame=[2,3,4,3][runCycle];pose=`run-${runCycle}`;}
      else frame=Math.floor(motionTime*2.05/2)%2;
      if(p.shootFlash>0&&frame!==7)pose+='-shoot';
      const bound=ZANA_LOCOMOTION_BOUNDS[frame],height=bound.h*ZANA_LOCOMOTION_SCALE,scale=height/bound.h,width=bound.w*scale,x=p.x-this.camera.x+p.w/2,bob=moving?-Math.abs(Math.sin(motionTime*11))*2:0,bottom=p.y+p.h+4+bob,facing=p.facing||1,lean=moving?-facing*.035:!p.onGround?facing*clamp(p.vy/900,-.06,.06):0,alpha=p.invulnerable>0&&Math.floor(this.time*18)%2===0?.46:1;
      ZT.draw.shadow(ctx,x,p.y+p.h+5,moving?54:46,!p.onGround?.12:.34);
      if(arsenalFrame===6){
        const pulse=1+Math.sin(motionTime*10)*.08;
        ctx.save();ctx.translate(x,p.y+p.h/2);ctx.globalCompositeOperation='lighter';ctx.strokeStyle='rgba(255,240,122,.72)';ctx.lineWidth=4;ctx.shadowColor='#fff07a';ctx.shadowBlur=22;for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(0,0,(55+i*17)*pulse,(102+i*13)*pulse,0,0,Math.PI*2);ctx.stroke();}ctx.strokeStyle='rgba(89,239,255,.6)';ctx.lineWidth=2;for(let i=0;i<7;i++){const a=i/7*Math.PI*2+motionTime*1.8,r=78+Math.sin(motionTime*8+i)*11;ctx.beginPath();ctx.moveTo(Math.cos(a)*r*.55,Math.sin(a)*r);ctx.lineTo(Math.cos(a)*(r+24)*.65,Math.sin(a)*(r+24));ctx.stroke();}ctx.restore();
      }
      // El atlas de locomoción ya trae una pistola. Para un arma mejorada se
      // conserva sólo la parte corporal del cuadro y se dibuja un único equipo.
      const hasRig=arsenalFrame>=0&&arsenalFrame<ZANA_WEAPON_RIGS.length&&frame!==7,cellW=locomotion.naturalWidth/4,cellH=locomotion.naturalHeight/2,col=frame%4,row=Math.floor(frame/4);
      ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,bottom);ctx.rotate(lean);ctx.scale(facing,1);ctx.filter='brightness(1.07) saturate(1.08) drop-shadow(0 5px 3px rgba(3,2,8,.72))';
      if(hasRig){ctx.beginPath();ctx.rect(-width/2,-height,width*ZANA_LOCOMOTION_BODY_CLIP[frame],height+3);ctx.clip();}
      ctx.drawImage(locomotion,col*cellW+bound.x,row*cellH+bound.y,bound.w,bound.h,-width/2,-height,width,height);ctx.restore();
      if(hasRig){
        const rig=ZANA_WEAPON_RIGS[arsenalFrame],sourceFrame=rig.sourceFrame??arsenalFrame,sourceCol=sourceFrame%4,sourceRow=Math.floor(sourceFrame/4),arsenalCellW=arsenal.naturalWidth/4,arsenalCellH=arsenal.naturalHeight/2,weaponScale=rig.drawW/rig.w,weaponH=rig.h*weaponScale,anchor=ZANA_WEAPON_ANCHORS[frame],handBob=moving?Math.sin(motionTime*11)*2.2:0,recoil=p.shootFlash>0?clamp(p.shootFlash/.18,0,1)*9:0,aimAngle=Math.atan2(p.aimY||0,Math.max(.15,Math.abs(p.aimX||1)));
        ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,bottom);ctx.rotate(lean);ctx.scale(facing,1);ctx.translate(anchor.x+(rig.anchorShift||0)-recoil,anchor.y+handBob);ctx.rotate(rig.angle+aimAngle+(moving?-.012:0));ctx.filter=arsenalFrame===6?'brightness(1.25) saturate(1.35) drop-shadow(0 0 15px rgba(255,240,122,.82))':'brightness(1.04) saturate(1.08) drop-shadow(0 4px 3px rgba(3,2,8,.7))';ctx.drawImage(arsenal,sourceCol*arsenalCellW+rig.x,sourceRow*arsenalCellH+rig.y,rig.w,rig.h,0,-weaponH/2,rig.drawW,weaponH);ctx.restore();
      }
      if(moving){ctx.save();ctx.fillStyle='rgba(196,167,139,.28)';for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(x-facing*(34+i*13),p.y+p.h+2-i*2,3+i*1.3,0,Math.PI*2);ctx.fill();}ctx.restore();}
      p.visualFrame=arsenalFrame;p.visualSet='arsenal-animated';p.visualPose=pose;p.visualMotionFrame=runCycle;p.visualScale=scale;p.visualHeight=230;p.visualBodyHeight=230;p.visualBottom=bottom;return true;
    }

    drawPersistentWeaponRig(ctx,p) {
      const tier=clamp(this.weaponTier||0,0,6),dir=p.facing||1,color=this.weapon?.color||'#59efff',x=p.x-this.camera.x+p.w/2+dir*38,y=p.y+(p.crouching?53:44),length=52+tier*6;
      ctx.save();ctx.translate(x,y);ctx.scale(dir,1);ctx.rotate((p.aimY||0)*.62);ctx.shadowColor=color;ctx.shadowBlur=7+tier*2;
      const metal=ctx.createLinearGradient(0,-12,0,12);metal.addColorStop(0,'#9da8b4');metal.addColorStop(.28,'#202934');metal.addColorStop(.72,'#080d14');metal.addColorStop(1,'#65717e');ctx.fillStyle=metal;ctx.strokeStyle='rgba(236,242,244,.72)';ctx.lineWidth=1.4;roundedRect(ctx,-18,-10,length,20,6);ctx.fill();ctx.stroke();
      ctx.fillStyle=color;ctx.globalAlpha=.86;roundedRect(ctx,-7,-6,15+tier*2,12,3);ctx.fill();ctx.globalAlpha=1;ctx.fillStyle='#080b10';ctx.beginPath();ctx.arc(-10,10,8,0,Math.PI*2);ctx.fill();ctx.strokeStyle=color;ctx.stroke();
      const barrelCount=tier<1?1:tier<3?tier+1:tier===3?1:tier===4?2:tier===5?3:4;for(let i=0;i<barrelCount;i++){const by=(i-(barrelCount-1)/2)*5;ctx.fillStyle=i%2?color:'#c4ced7';roundedRect(ctx,length-20,by-2,20+tier*2,4,2);ctx.fill();}
      if(tier===3){ctx.strokeStyle='#ff9a35';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(4,-10);ctx.lineTo(length-2,-10);ctx.stroke();ctx.fillStyle='#ff9a35';ctx.beginPath();ctx.moveTo(length+7,-10);ctx.lineTo(length-2,-16);ctx.lineTo(length-2,-4);ctx.closePath();ctx.fill();}
      if(tier===4){ctx.fillStyle='#ff5d2e';ctx.beginPath();ctx.arc(2,-15,8,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#ffbe55';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(8,-13);ctx.quadraticCurveTo(length*.55,-24,length+5,-2);ctx.stroke();}
      if(tier===5){ctx.strokeStyle='#59efff';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-8,-15);ctx.lineTo(length+12,-7);ctx.moveTo(-8,15);ctx.lineTo(length+12,7);ctx.stroke();}
      if(tier===6){ctx.strokeStyle='#ff3fa4';ctx.lineWidth=4;ctx.beginPath();ctx.arc(length*.45,0,24+Math.sin(this.time*8)*3,0,Math.PI*2);ctx.stroke();ctx.strokeStyle='#59efff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(length*.45,0,31,0,Math.PI*2);ctx.stroke();}
      ctx.restore();
    }

    drawAimGuide(ctx) {
      const p=this.player;if(!(this.state==='playing'||/^level[2-8]$/.test(this.state))||p.guarding)return;const muzzle=this.getMuzzlePoint(p,{x:p.aimX||p.facing,y:p.aimY||0}),mx=muzzle.x-this.camera.x,my=muzzle.y;
      ctx.save();ctx.strokeStyle='rgba(255,79,216,.48)';ctx.lineWidth=1.5;ctx.setLineDash([5,8]);ctx.beginPath();ctx.moveTo(mx,my);ctx.lineTo(mx+(p.aimX||p.facing)*70,my+(p.aimY||0)*70);ctx.stroke();ctx.setLineDash([]);
      if(p.shootFlash>0){ctx.globalCompositeOperation='lighter';ctx.fillStyle=this.weapon.color;ctx.shadowColor=this.weapon.color;ctx.shadowBlur=18;ctx.beginPath();for(let i=0;i<12;i++){const r=i%2?6:16,a=i*Math.PI/6;ctx.lineTo(mx+Math.cos(a)*r,my+Math.sin(a)*r);}ctx.closePath();ctx.fill();}
      ctx.restore();
    }

    drawGeneratedEnemy(ctx,e) {
      const image=this.art.enemyAnim;if(!image||!image.complete||!image.naturalWidth)return false;const spec={roach:[0,158],pigeon:[1,180],rat:[2,202],dog:[3,216]}[e.type];if(!spec)return false;
      const attack=e.state==='telegraph'||e.state==='attack'||e.blocking,move=e.state==='charge'||e.state==='recover'||(!attack&&Math.floor(this.time*7+e.originX*.01)%2===1);const row=e.hurt>0?2:attack?1:move?2:0;
      const [col,width]=spec,frame=row*4+col,bounds=[{x:99,y:135,w:253,h:148},{x:50,y:73,w:270,h:241},{x:48,y:66,w:333,h:221},{x:41,y:94,w:299,h:187},{x:84,y:73,w:274,h:163},{x:34,y:0,w:327,h:313},{x:53,y:33,w:365,h:209},{x:0,y:75,w:338,h:237},{x:26,y:50,w:359,h:154},{x:49,y:0,w:369,h:240},{x:0,y:0,w:418,h:212},{x:0,y:3,w:393,h:204}],x=e.x-this.camera.x+e.w/2,bottom=e.y+e.h+5,flip=e.dir||-1;
      if(e.type!=='pigeon')ZT.draw.shadow(ctx,x,e.y+e.h+4,width*.28,.3);return ZT.draw.atlasFrame(ctx,image,{cols:4,rows:3,frame,bounds,x,bottom,width,flip:flip*(attack?1.04:1),filter:e.hurt>0?'brightness(1.7) saturate(.55)':'brightness(1.05) saturate(1.08) drop-shadow(0 4px 3px rgba(3,2,8,.7))'});
    }

    drawGeneratedBoss(ctx) {
      const image=this.art.bossAnim,b=this.boss;if(!image||!image.complete||!image.naturalWidth)return false;
      let frame=0;
      if(b.state==='idle'||b.state==='dormant')frame=Math.floor(this.time*3)%2;
      else if(b.state==='telegraph'||b.state==='phaseShift')frame=2;
      else if(b.state==='swipe')frame=b.timer>.3?2:3;
      else if(b.state==='pounce'||b.state==='slam')frame=4;
      else if(b.state==='charge')frame=5;
      else if(b.state==='throw')frame=6;
      else if(b.state==='recover'||b.state==='stunned')frame=7;
      b.visualFrame=frame;
      const bounds=[{x:73,y:76,w:365,h:341},{x:30,y:115,w:383,h:302},{x:38,y:52,w:405,h:363},{x:0,y:131,w:397,h:285},{x:30,y:24,w:413,h:326},{x:0,y:11,w:443,h:347},{x:0,y:9,w:394,h:374},{x:21,y:71,w:293,h:312}][frame];
      const cw=image.naturalWidth/4,ch=image.naturalHeight/2,col=frame%4,row=Math.floor(frame/4),scale=frame===7?1.14:1.08,dw=bounds.w*scale,dh=bounds.h*scale,x=b.x-this.camera.x+b.w/2,bottom=b.y+b.h+7,flip=b.dir===-1?1:-1;
      ZT.draw.shadow(ctx,x,b.y+b.h+7,frame===4?165:145,b.onGround?.46:.18);ctx.save();ctx.translate(x,bottom+(frame<2?Math.sin(this.time*5)*2:0));ctx.scale(flip*(b.state==='swipe'?.99:1),b.state==='telegraph'?.98:1);ctx.filter=b.hurt>0?'brightness(1.85) saturate(.5)':'brightness(1.06) saturate(1.08) contrast(1.02) drop-shadow(0 8px 5px rgba(3,2,8,.76))';ctx.drawImage(image,col*cw+bounds.x,row*ch+bounds.y,bounds.w,bounds.h,-dw/2,-dh,dw,dh);ctx.restore();return true;
    }

    drawBossTelegraph(ctx) {
      const b=this.boss;if(!b.active||b.hp<=0)return;const center=b.x-this.camera.x+b.w/2,ground=FLOOR+2;
      ctx.save();ctx.textAlign='center';
      if(b.state==='telegraph'){
        const pulse=.45+.35*Math.sin(this.time*18),attack=b.nextAttack;
        if(attack==='charge'){ctx.fillStyle=`rgba(255,48,79,${.1+pulse*.13})`;ctx.fillRect(0,FLOOR-92,W,92);ctx.strokeStyle='#ff304f';ctx.lineWidth=4;ctx.setLineDash([22,12]);ctx.beginPath();ctx.moveTo(0,FLOOR-8);ctx.lineTo(W,FLOOR-8);ctx.stroke();}
        else if(attack==='pounce'||attack==='slam'){const target=clamp(this.player.x-this.camera.x+this.player.w/2,80,W-80),radius=attack==='slam'?110:72;ctx.fillStyle=`rgba(255,48,79,${.11+pulse*.16})`;ctx.beginPath();ctx.ellipse(target,ground,radius,24,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#ff914d';ctx.lineWidth=4;ctx.setLineDash([12,8]);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#fff5d9';ctx.font='900 12px Segoe UI';ctx.fillText(attack==='slam'?'IMPACTO DOBLE':'ZONA DE CAÍDA',target,FLOOR-34);}
        else if(attack==='swipe'){ctx.strokeStyle=`rgba(255,145,77,${.6+pulse*.35})`;ctx.lineWidth=10;ctx.beginPath();ctx.arc(center,b.y+125,210,b.dir<0?Math.PI*.63:-Math.PI*.36,b.dir<0?Math.PI*1.35:Math.PI*.35);ctx.stroke();}
      }
      if(b.vulnerable||b.state==='stunned'){const pulse=1+Math.sin(this.time*10)*.08;ctx.strokeStyle=b.state==='stunned'?'#c7ff39':'#45e7ff';ctx.lineWidth=5;ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=20;ctx.beginPath();ctx.arc(center,b.y+102,34*pulse,0,Math.PI*2);ctx.stroke();ctx.shadowBlur=0;ctx.fillStyle='rgba(7,5,16,.9)';roundedRect(ctx,center-87,b.y-42,174,30,5);ctx.fill();ctx.fillStyle='#fff5d9';ctx.font='900 12px Segoe UI';ctx.fillText(b.state==='stunned'?'FINISH · NÚCLEO ROJO':'NÚCLEO ABIERTO · x1.6',center,b.y-22);}
      ctx.restore();
    }

    drawGeneratedRita(ctx,actor=this.rita) {
      const r=actor;if(!r)return false;const arsenal=this.art.ritaArsenal,tier=clamp(r.weaponTier==null?this.weaponTier:r.weaponTier,0,6),arsenalFrame=r.state==='heal'?7:r.state==='tether'||r.state==='victory'?6:r.state==='parry'?3:r.state==='airAttack'||r.state==='air'||r.state==='hang'?2:r.state==='attack'?(tier>=5?5:tier>=2?4:0):-1;
      if(arsenalFrame>=0&&arsenal&&arsenal.complete&&arsenal.naturalWidth){const x=r.x-this.camera.x+r.w/2,bottom=r.y+r.h+8,width=arsenalFrame===6?305:arsenalFrame===2?265:250;ZT.draw.shadow(ctx,x,r.y+r.h+5,arsenalFrame===6?66:44,(r.state==='air'||r.state==='hang')?.12:.3);ZT.draw.atlasFrame(ctx,arsenal,{cols:4,rows:2,frame:arsenalFrame,x,bottom,width,flip:r.dir||1,filter:'brightness(1.06) saturate(1.1) drop-shadow(0 0 9px rgba(69,231,255,.48))'});r.frame=arsenalFrame;r.visualSet='arsenal';return true;}
      let image=this.art.ritaLocomotion,bounds=RITA_LOCOMOTION_BOUNDS,frame=0,action=false;
      const actionFrames={attack:0,parry:1,tether:2,heal:3,slide:4,airAttack:5,lever:6,victory:7};
      if(Object.hasOwn(actionFrames,r.state)){image=this.art.ritaActions;bounds=RITA_ACTION_BOUNDS;frame=actionFrames[r.state];action=true;}
      else if(r.state==='hang')frame=7;else if(r.state==='air')frame=(r.vy||0)<0?5:6;else if(r.state==='run')frame=[2,3,4,3][Math.floor(this.time*11+r.x*.01)%4];else frame=Math.floor(this.time*.55)%2;
      if(!image||!image.complete||!image.naturalWidth)return false;const bound=bounds[frame],moving=r.state==='run',phase=this.time*(moving?11:2),bob=moving?Math.abs(Math.sin(phase*Math.PI*.5))*2.2:Math.sin(phase)*1,cellScale=action?.62:.66,x=r.x-this.camera.x+r.w/2,bottom=r.y+r.h+7+bob;
      ZT.draw.shadow(ctx,x,r.y+r.h+5,Math.max(34,bound.w*cellScale*.23),(r.state==='air'||r.state==='hang')?.12:.3);
      ZT.draw.atlasFrame(ctx,image,{cols:4,rows:2,frame,bounds,x,bottom,width:bound.w*cellScale,flip:r.dir||1,rotation:moving?-.018*(r.dir||1):0,filter:r.state==='attack'||r.state==='tether'||r.state==='heal'?'brightness(1.16) saturate(1.18) drop-shadow(0 0 9px rgba(69,231,255,.5))':'brightness(1.05) saturate(1.08) drop-shadow(0 6px 4px rgba(3,2,8,.72))'});r.frame=frame;r.visualSet=action?'actions':'locomotion';return true;
    }

    drawGeneratedCrate(ctx,crate) {
      const image=this.art.props,frame=crate.kind==='neon'?1:0,bounds=[{x:54,y:290,w:364,h:383},{x:0,y:300,w:418,h:377},{x:0,y:289,w:385,h:393},{x:41,y:277,w:321,h:404}],x=crate.x-this.camera.x+crate.w/2,bottom=crate.y+crate.h+2;return ZT.draw.atlasFrame(ctx,image,{cols:4,rows:1,frame,bounds,x,bottom,width:crate.w+8,filter:crate.hit>0?'brightness(1.8) saturate(.6)':''});
    }

    drawGeneratedCollectible(ctx,item) {
      const image=this.art.props,bounds=[{x:54,y:290,w:364,h:383},{x:0,y:300,w:418,h:377},{x:0,y:289,w:385,h:393},{x:41,y:277,w:321,h:404}],x=item.x-this.camera.x+item.w/2,bottom=item.y+item.h+22+Math.sin(this.time*4+item.x*.02)*6;return ZT.draw.atlasFrame(ctx,image,{cols:4,rows:1,frame:2,bounds,x,bottom,width:76,rotation:Math.sin(this.time*2+item.x)*.06,filter:'drop-shadow(0 0 10px rgba(199,255,57,.7))'});
    }

    drawGeneratedCheckpoint(ctx) {
      const image=this.art.props,bounds=[{x:54,y:290,w:364,h:383},{x:0,y:300,w:418,h:377},{x:0,y:289,w:385,h:393},{x:41,y:277,w:321,h:404}],x=sx(4315)-this.camera.x;return ZT.draw.atlasFrame(ctx,image,{cols:4,rows:1,frame:3,bounds,x,bottom:FLOOR+3,width:170,filter:'drop-shadow(0 7px 4px rgba(2,3,8,.72))'});
    }

    drawMechanism(ctx,col,centerX,groundY,targetWidth,alpha) {
      const image=this.art.mechanisms;if(!image||!image.complete||!image.naturalWidth)return false;
      const cw=image.naturalWidth/5;const bounds=[
        {x:43,y:342,w:354,h:223},{x:0,y:284,w:396,h:300},{x:0,y:326,w:397,h:258},
        {x:0,y:273,w:396,h:308},{x:0,y:186,w:346,h:397}
      ][col];const dh=targetWidth*(bounds.h/bounds.w);
      ctx.save();ctx.globalAlpha=alpha==null?1:alpha;ctx.filter='drop-shadow(0 7px 4px rgba(2,3,8,.72))';ctx.drawImage(image,col*cw+bounds.x,bounds.y,bounds.w,bounds.h,centerX-targetWidth/2,groundY-dh,targetWidth,dh);ctx.restore();return true;
    }

    drawPlatform(ctx,p) {
      const x=p.x-this.camera.x;if(x>W+100||x+p.w<-100)return;
      if(['ground','sidewalk','market','alley','arena'].includes(p.kind)){
        const ground=this.art.ground;if(ground&&ground.complete&&ground.naturalWidth){const sourceY=Math.floor(ground.naturalHeight*.55),sourceH=ground.naturalHeight-sourceY,tileH=188,tileW=tileH*(ground.naturalWidth/sourceH);ctx.save();ctx.beginPath();ctx.rect(x,p.y-8,p.w,H-p.y+16);ctx.clip();for(let tx=x;tx<x+p.w;tx+=tileW)ctx.drawImage(ground,0,sourceY,ground.naturalWidth,sourceH,tx,p.y-8,tileW,tileH);ctx.restore();return;}
        const seam=ctx.createLinearGradient(0,p.y-5,0,p.y+10);seam.addColorStop(0,'rgba(110,225,255,.46)');seam.addColorStop(.35,'rgba(24,20,31,.88)');seam.addColorStop(1,'rgba(8,6,13,0)');ctx.fillStyle=seam;ctx.fillRect(x,p.y-4,p.w,15);ctx.strokeStyle='rgba(5,4,10,.9)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,p.y+2);ctx.lineTo(x+p.w,p.y+2);ctx.stroke();return;
      }
      if(p.kind==='launch'){
        if(this.drawMechanism(ctx,0,x+p.w/2,p.y+5,145,1))return;
        ctx.save();ctx.translate(x,p.y);ctx.fillStyle='#101820';ctx.strokeStyle='#7cecff';ctx.lineWidth=3;roundedRect(ctx,0,-15,p.w,15,4);ctx.fill();ctx.stroke();ctx.fillStyle='#45e7ff';ctx.shadowColor='#45e7ff';ctx.shadowBlur=15;for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(12+i*22,-5);ctx.lineTo(21+i*22,-12);ctx.lineTo(30+i*22,-5);ctx.closePath();ctx.fill();}ctx.restore();return;
      }
      const colors={shelf:['#916d43','#251a18'],awning:['#9a3566','#241420'],car:['#3f8694','#101b22'],crate:['#8d633c','#261918'],stall:['#744160','#21141f'],moving:['#43aeb5','#10252a'],container:['#47657c','#121d27'],route:['#7f355e','#1a1525']};const c=colors[p.kind]||['#58616a','#15171c'];
      ctx.save();ctx.globalAlpha=.96;
      const beam=ctx.createLinearGradient(0,p.y-3,0,p.y+19);beam.addColorStop(0,c[0]);beam.addColorStop(.2,'#24242a');beam.addColorStop(.58,c[1]);beam.addColorStop(1,'#08080d');ctx.fillStyle=beam;ctx.fillRect(x,p.y-3,p.w,22);
      ctx.fillStyle='rgba(205,239,244,.38)';ctx.fillRect(x,p.y-3,p.w,2);ctx.fillStyle='rgba(255,47,138,.19)';ctx.fillRect(x,p.y+15,p.w,3);
      ctx.strokeStyle='rgba(4,4,8,.78)';ctx.lineWidth=2;for(let sx=x+18;sx<x+p.w-8;sx+=48){ctx.beginPath();ctx.moveTo(sx,p.y+2);ctx.lineTo(sx+17,p.y+15);ctx.moveTo(sx+17,p.y+2);ctx.lineTo(sx,p.y+15);ctx.stroke();}
      for(let sx=x+12;sx<x+p.w;sx+=54){ctx.fillStyle='#09080d';ctx.beginPath();ctx.arc(sx,p.y+7,3,0,Math.PI*2);ctx.fill();ctx.fillStyle='rgba(217,235,229,.48)';ctx.beginPath();ctx.arc(sx-1,p.y+6,1,0,Math.PI*2);ctx.fill();}
      ctx.strokeStyle='rgba(8,7,12,.88)';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(x+24,p.y+18);ctx.lineTo(x+12,p.y+37);ctx.moveTo(x+p.w-24,p.y+18);ctx.lineTo(x+p.w-12,p.y+37);ctx.stroke();ctx.restore();
    }

    drawRouteMarkers(ctx) {
      const markers=[{x:sx(2660),y:500,a:'RUTA ALTA',b:'IMPULSOR ↑'},{x:sx(4550),y:490,a:'ATAJO',b:'TEJADOS ↗'},{x:sx(5920),y:490,a:'DOS RUTAS',b:'ARRIBA / CALLE'}];
      for(const marker of markers){const x=marker.x-this.camera.x;if(x<-190||x>W+190)continue;
        if(this.drawMechanism(ctx,4,x+75,marker.y+120,150,1)){ctx.save();ctx.textAlign='center';ctx.shadowColor='#45e7ff';ctx.shadowBlur=8;ctx.fillStyle='#081016';ctx.font='900 10px Impact';ctx.fillText(marker.a,x+76,marker.y-25);ctx.fillText(marker.b,x+76,marker.y+20);ctx.restore();continue;}
        ctx.save();ctx.translate(x,marker.y);ctx.fillStyle='rgba(11,8,20,.9)';ctx.strokeStyle='#45e7ff';ctx.lineWidth=2;roundedRect(ctx,0,0,150,49,5);ctx.fill();ctx.stroke();ctx.fillStyle='#fff5d9';ctx.font='900 14px Impact';ctx.textAlign='center';ctx.fillText(marker.a,75,20);ctx.fillStyle='#c7ff39';ctx.font='800 11px Segoe UI';ctx.fillText(marker.b,75,38);ctx.restore();
      }
      for(const lift of this.serviceLifts||[]){const x=lift.x-this.camera.x;if(x<-lift.w-80||x>W+80)continue;ctx.save();ctx.textAlign='center';ctx.fillStyle='rgba(6,7,14,.9)';ctx.strokeStyle='#ffbe7a';ctx.lineWidth=2;roundedRect(ctx,x+lift.w/2-76,lift.y-48,152,30,6);ctx.fill();ctx.stroke();ctx.fillStyle='#fff5d9';ctx.font='900 9px Segoe UI';ctx.fillText(`W · ${lift.label}`,x+lift.w/2,lift.y-29);ctx.strokeStyle='rgba(255,190,122,.45)';ctx.setLineDash([5,8]);ctx.beginPath();ctx.moveTo(x+lift.w/2,lift.highY);ctx.lineTo(x+lift.w/2,lift.baseY);ctx.stroke();ctx.restore();}
    }

    drawEncounters(ctx) {
      const encounter=this.activeEncounter;if(!encounter)return;
      const alive=this.enemies.filter((enemy)=>!enemy.defeated&&enemy.encounterId===encounter.id).length;
      const drawGate=(worldX,label)=>{
        const x=worldX-this.camera.x;if(x<-70||x>W+70)return;const pulse=.6+.4*Math.sin(this.time*13+worldX*.01);
        ctx.save();ctx.translate(x,0);ctx.fillStyle='rgba(6,5,15,.92)';ctx.strokeStyle='#ff304f';ctx.lineWidth=4;roundedRect(ctx,-24,112,48,FLOOR-92,8);ctx.fill();ctx.stroke();
        ctx.globalCompositeOperation=this.lowPowerMode?'source-over':'lighter';ctx.strokeStyle=`rgba(255,47,138,${.48+pulse*.42})`;ctx.shadowColor='#ff2f8a';ctx.shadowBlur=this.lowPowerMode?0:10;ctx.lineWidth=this.lowPowerMode?4:6;for(let y=136;y<FLOOR-24;y+=this.lowPowerMode?56:40){ctx.beginPath();ctx.moveTo(-13,y);ctx.lineTo(13,y+22);ctx.moveTo(13,y);ctx.lineTo(-13,y+22);ctx.stroke();}ctx.globalCompositeOperation='source-over';ctx.shadowBlur=0;
        ctx.rotate(-Math.PI/2);ctx.fillStyle='#fff5d9';ctx.font='900 11px Segoe UI';ctx.textAlign='center';ctx.fillText(label,-360,4);ctx.restore();
      };
      drawGate(encounter.left,'ACCESO BLOQUEADO');drawGate(encounter.right,'OLEADA ACTIVA');
      ctx.save();ctx.textAlign='center';ctx.fillStyle='rgba(7,4,15,.94)';ctx.strokeStyle='#ff2f8a';ctx.lineWidth=3;roundedRect(ctx,W/2-252,116,504,78,8);ctx.fill();ctx.stroke();ctx.fillStyle='#ff914d';ctx.font='900 12px Segoe UI';ctx.fillText(`ENCUENTRO ${encounter.index+1}/${this.encounters.length} · OLEADA ${encounter.wave+1}/${encounter.waves.length}`,W/2,141);ctx.fillStyle='#fff5d9';ctx.font='900 26px Impact';ctx.fillText(encounter.title,W/2,171);ctx.textAlign='right';ctx.font='800 11px Segoe UI';ctx.fillStyle='#c7ff39';ctx.fillText(`${alive} HOSTILES`,W/2+228,187);ctx.restore();
    }

    drawHazards(ctx) {
      if(this.checkpoint.active&&!this.drawGeneratedCheckpoint(ctx)){const x=sx(4315)-this.camera.x;ctx.save();ctx.shadowColor='#c7ff39';ctx.shadowBlur=18;ctx.strokeStyle='#c7ff39';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x,FLOOR);ctx.lineTo(x,FLOOR-100);ctx.stroke();ctx.fillStyle='#c7ff39';ctx.font='900 14px Impact';ctx.fillText('GUARDADO',x+10,FLOOR-76);ctx.shadowBlur=0;ctx.restore();}
      for(const hazard of this.hazards){const x=hazard.x-this.camera.x;if(x>W+160||x+hazard.w<-160)continue;const hot=hazard.active?'#ff304f':hazard.telegraph?'#ffb126':'#40505b';ctx.save();ctx.translate(x,0);
        if(hazard.type==='laser'){
          if(hazard.active){ctx.globalCompositeOperation='lighter';const beam=ctx.createLinearGradient(0,hazard.y,0,FLOOR);beam.addColorStop(0,'rgba(255,48,79,.08)');beam.addColorStop(.5,'rgba(255,48,79,.78)');beam.addColorStop(1,'rgba(255,179,50,.48)');ctx.fillStyle=beam;ctx.fillRect(hazard.w/2-15,hazard.y,30,hazard.h);ctx.strokeStyle='#fff3d6';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(hazard.w/2,hazard.y);ctx.lineTo(hazard.w/2,FLOOR-25);ctx.stroke();ctx.globalCompositeOperation='source-over';}
          if(!this.drawMechanism(ctx,1,hazard.w/2,FLOOR+8,145,1)){ctx.fillStyle='#171820';ctx.strokeStyle='#65717b';roundedRect(ctx,-7,FLOOR-28,hazard.w+14,28,5);ctx.fill();ctx.stroke();}
        }else if(hazard.type==='steam'){
          if(hazard.active){ctx.strokeStyle='rgba(198,246,255,.82)';ctx.shadowColor='#45e7ff';ctx.shadowBlur=18;ctx.lineWidth=13;for(let i=0;i<4;i++){ctx.beginPath();ctx.moveTo(12+i*18,FLOOR-32);ctx.bezierCurveTo(3+i*18,FLOOR-65,30+i*14,FLOOR-90,14+i*18,hazard.y);ctx.stroke();}}
          if(!this.drawMechanism(ctx,2,hazard.w/2,FLOOR+8,190,1)){ctx.fillStyle='#1a2328';ctx.strokeStyle='#718089';roundedRect(ctx,0,FLOOR-18,hazard.w,18,4);ctx.fill();ctx.stroke();}
        }else{
          const sawGround=hazard.active?FLOOR+10:FLOOR+42;if(!this.drawMechanism(ctx,3,hazard.w/2,sawGround,178,hazard.active?1:.62)){ctx.fillStyle='#41464f';ctx.beginPath();ctx.arc(hazard.w/2,FLOOR-30,31,0,Math.PI*2);ctx.fill();}
          if(hazard.active){ctx.strokeStyle=hot;ctx.shadowColor=hot;ctx.shadowBlur=18;ctx.lineWidth=5;ctx.beginPath();ctx.arc(hazard.w/2,FLOOR-57,50,this.time*5,this.time*5+Math.PI*1.25);ctx.stroke();}
        }
        ctx.shadowBlur=0;ctx.globalCompositeOperation='source-over';ctx.restore();
      }
    }

    drawHazardLabels(ctx) {
      for(const hazard of this.hazards){if(!hazard.telegraph&&!hazard.active)continue;const x=hazard.x-this.camera.x+hazard.w/2;if(x<-180||x>W+180)continue;const text=hazard.active?`PELIGRO · ${hazard.label}`:`AVISO · ${hazard.label}`,color=hazard.active?'#ff304f':'#ffb126',y=hazard.y-22;ctx.save();ctx.font='900 11px Segoe UI';ctx.textAlign='center';const width=ctx.measureText(text).width+24;ctx.fillStyle='rgba(9,5,15,.9)';ctx.strokeStyle=color;ctx.lineWidth=2;roundedRect(ctx,x-width/2,y-15,width,24,5);ctx.fill();ctx.stroke();ctx.fillStyle='#fff5d9';ctx.fillText(text,x,y+2);ctx.restore();}
    }

    drawDamageFeedback(ctx) {
      if(!this.lastDamage||this.lastDamage.timer<=0)return;const alpha=clamp(this.lastDamage.timer/.5,0,1),left=this.lastDamage.x<this.player.x;ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle='#ff304f';ctx.lineWidth=10;ctx.strokeRect(5,5,W-10,H-10);ctx.fillStyle='rgba(20,4,12,.82)';roundedRect(ctx,W/2-190,H-78,380,38,6);ctx.fill();ctx.fillStyle='#fff5d9';ctx.font='900 14px Segoe UI';ctx.textAlign='center';ctx.fillText(`${left?'◀':'▶'} DAÑO: ${this.lastDamage.label}`,W/2,H-53);ctx.restore();
    }

    drawAtmosphere(ctx) {
      for(let i=0;i<13;i++){const wx=i*730+340;const x=wx-this.camera.x*.72;if(x<-100||x>W+100)continue;const phase=this.time*.8+i;ctx.globalAlpha=.15;ctx.fillStyle=i%2?'#45e7ff':'#ff2f8a';ctx.beginPath();ctx.ellipse(x,FLOOR-4,95+Math.sin(phase)*15,9,0,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;}
      for(let i=0;i<9;i++){const wx=i*1050+620;const x=wx-this.camera.x;if(x<-80||x>W+80)continue;ctx.strokeStyle='rgba(225,221,236,.16)';ctx.lineWidth=13;ctx.beginPath();ctx.moveTo(x,FLOOR);ctx.bezierCurveTo(x-25,FLOOR-80+Math.sin(this.time+i)*20,x+30,FLOOR-130,x-5,FLOOR-190);ctx.stroke();}
    }

    drawForeground(ctx) {
      if(this.segmentIndex>=1){ctx.strokeStyle='rgba(12,8,18,.8)';ctx.lineWidth=12;ctx.beginPath();ctx.moveTo(-20,680);ctx.quadraticCurveTo(210,645,430,690);ctx.quadraticCurveTo(760,630,1300,675);ctx.stroke();}
      for(let i=0;i<8;i++){const x=((i*233+this.time*55)%1500)-100;const y=650+Math.sin(this.time*2+i)*12;ctx.save();ctx.translate(x,y);ctx.rotate(this.time+i);ctx.globalAlpha=.45;ctx.fillStyle=i%2?'#9a8d72':'#704d64';ctx.fillRect(-7,-3,14,6);ctx.restore();}ctx.globalAlpha=1;
    }

    drawIntro(ctx) {
      const panels=[
        {tag:'03:47 · VERDULERÍA “EL ÚLTIMO PRECIO”',title:'MAÑANA: JUGO DETOX',body:'Zana leyó la etiqueta tres veces. La tercera seguía diciendo “licuar antes de las 08:00”.',color:'#ff6b1a'},
        {tag:'RUMOR DE CAJÓN Nº 12',title:'RITA REMOLACHA',body:'Bordó. Peligrosa. Emocionalmente indisponible. Vista por última vez peleando en el callejón de los contenedores.',color:'#a8195b'},
        {tag:'DECISIÓN NUTRICIONAL IRREVERSIBLE',title:'SALIR. DISPARAR. COQUETEAR.',body:'En ese orden, si el presupuesto alcanza. La persiana está al final de la verdulería.',color:'#c7ff39'}
      ];this.drawCinematicCard(ctx,panels[this.cinematicStep]);
    }

    drawInterlude(ctx) {
      const report=this.interlude,next=SEGMENTS[report.to],weapon=WEAPONS[report.to],seconds=Math.floor(report.time||0),minutes=Math.floor(seconds/60),remaining=seconds%60;
      ctx.save();ctx.fillStyle='rgba(4,3,12,.88)';ctx.fillRect(0,0,W,H);
      const glow=ctx.createRadialGradient(W*.72,H*.28,20,W*.72,H*.28,500);glow.addColorStop(0,'rgba(69,231,255,.15)');glow.addColorStop(1,'rgba(69,231,255,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);
      ctx.fillStyle='rgba(15,10,27,.97)';ctx.strokeStyle='#45e7ff';ctx.lineWidth=3;roundedRect(ctx,105,68,1070,584,12);ctx.fill();ctx.stroke();ctx.fillStyle='#ff6b1a';ctx.fillRect(105,68,15,584);
      ctx.textAlign='left';ctx.fillStyle='#45e7ff';ctx.font='900 13px Segoe UI';ctx.fillText(`INFORME DE FUGA // TRAMO ${report.to} COMPLETADO`,157,110);ctx.fillStyle='#fff5d9';ctx.font='900 42px Impact';ctx.fillText(`PRÓXIMO: ${next.name}`,157,158);ctx.fillStyle='rgba(255,255,255,.65)';ctx.font='600 16px Segoe UI';ctx.fillText(next.objective,157,190);
      const lineY=274,startX=170,endX=1110,step=(endX-startX)/(SEGMENTS.length-1);ctx.strokeStyle='rgba(255,255,255,.18)';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(startX,lineY);ctx.lineTo(endX,lineY);ctx.stroke();ctx.strokeStyle='#45e7ff';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(startX,lineY);ctx.lineTo(startX+step*report.to,lineY);ctx.stroke();
      SEGMENTS.forEach((segment,index)=>{const x=startX+index*step,done=index<report.to,current=index===report.to;ctx.fillStyle=done?'#c7ff39':current?'#45e7ff':'#2d263b';ctx.strokeStyle=current?'#fff5d9':'rgba(255,255,255,.35)';ctx.lineWidth=current?4:2;ctx.beginPath();ctx.arc(x,lineY,current?18:13,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.textAlign='center';ctx.fillStyle=current?'#fff5d9':'rgba(255,255,255,.58)';ctx.font=`${current?'900':'700'} 11px Segoe UI`;ctx.fillText(`${index+1}. ${segment.name}`,x,lineY+43);ctx.fillStyle=done?'#c7ff39':current?'#45e7ff':'#6d6678';ctx.fillText(done?'SUPERADO':current?'OBJETIVO ACTUAL':'BLOQUEADO',x,lineY+61);});
      const stats=[['BAJAS',report.kills],['ENCURTIDOS',`${report.collectibles}/12`],['PUNTAJE',String(report.score).padStart(7,'0')],['TIEMPO',`${minutes}:${String(remaining).padStart(2,'0')}`]];
      stats.forEach(([label,value],index)=>{const x=157+index*158;ctx.textAlign='left';ctx.fillStyle='rgba(255,255,255,.48)';ctx.font='800 10px Segoe UI';ctx.fillText(label,x,391);ctx.fillStyle='#fff5d9';ctx.font='900 24px Impact';ctx.fillText(String(value),x,421);});
      ctx.fillStyle='rgba(5,15,22,.92)';ctx.strokeStyle=weapon.color;ctx.lineWidth=2;roundedRect(ctx,157,458,966,106,8);ctx.fill();ctx.stroke();ctx.textAlign='left';ctx.fillStyle=weapon.color;ctx.font='900 11px Segoe UI';ctx.fillText('NUEVO EQUIPO DE MISIÓN',184,486);ctx.fillStyle='#fff5d9';ctx.font='900 28px Impact';ctx.fillText(weapon.label,184,521);ctx.fillStyle='rgba(255,255,255,.7)';ctx.font='600 14px Segoe UI';ctx.fillText(WEAPON_NOTES[report.to],184,546);
      const countdown=Math.max(0,Math.ceil(9.5-report.timer));ctx.textAlign='right';ctx.fillStyle='#c7ff39';ctx.font='900 14px Segoe UI';ctx.fillText(`A / S / T · CONTINUAR  //  AUTO ${countdown}`,1118,617);ctx.restore();
    }

    drawBossIntro(ctx) {
      const panels=[
        {tag:'PROPIETARIO DEL CONTENEDOR · 9 VIDAS FISCALES',title:'DON BIGOTES',body:'Un gato demasiado grande. Un callejón demasiado chico. Una cláusula de rescisión con garras.',color:'#ff2f8a'},
        {tag:'ZANA · SIN REPRESENTACIÓN LEGAL',title:'“BUSCO UNA REMOLACHA.”',body:'Don Bigotes bosteza. La pelea comienza antes de que alguien pueda completar el formulario.',color:'#c7ff39'}
      ];this.drawCinematicCard(ctx,panels[this.cinematicStep]);
    }

    drawCinematicCard(ctx,data,total=3) {
      const frontierStep=this.campaignLevel>=5
        ? (this.state.endsWith('BossIntro')?this.frontier?.bossIntroStep:this.frontier?.introStep)
        : null;
      const step=(this.campaignLevel===2?this.level2?.introStep:this.campaignLevel===3?this.level3?.introStep:this.campaignLevel===4?this.level4?.introStep:frontierStep??this.cinematicStep)||0,chapter=String((this.campaignLevel||1)).padStart(2,'0');ctx.save();ctx.fillStyle='rgba(4,3,11,.86)';ctx.fillRect(0,0,W,H);const glow=ctx.createRadialGradient(W*.2,H*.48,20,W*.2,H*.48,540);glow.addColorStop(0,`${data.color}2b`);glow.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);
      ctx.fillStyle='rgba(12,8,23,.97)';ctx.beginPath();ctx.moveTo(88,76);ctx.lineTo(1115,76);ctx.lineTo(1192,153);ctx.lineTo(1192,624);ctx.lineTo(165,624);ctx.lineTo(88,547);ctx.closePath();ctx.fill();ctx.strokeStyle=data.color;ctx.lineWidth=3;ctx.stroke();ctx.strokeStyle='rgba(255,255,255,.12)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(110,102);ctx.lineTo(1092,102);ctx.lineTo(1165,175);ctx.lineTo(1165,598);ctx.lineTo(188,598);ctx.lineTo(110,520);ctx.closePath();ctx.stroke();
      ctx.fillStyle=data.color;ctx.fillRect(88,76,18,471);ctx.fillStyle='rgba(255,255,255,.035)';ctx.fillRect(106,76,246,471);ctx.textAlign='left';ctx.fillStyle='rgba(255,255,255,.16)';ctx.font='900 170px Impact';ctx.fillText(chapter,128,290);ctx.fillStyle=data.color;ctx.font='900 11px Segoe UI';ctx.fillText('Z//EXPEDIENTE DE RUTA',145,348);ctx.fillStyle='#fff5d9';ctx.font='900 25px Impact';ctx.fillText(`SECUENCIA ${step+1}/${total}`,145,382);ctx.strokeStyle='rgba(255,255,255,.18)';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(148,420);ctx.lineTo(310,420);ctx.stroke();for(let i=0;i<total;i++){const spacing=total===1?0:162/(total-1);ctx.fillStyle=i<=step?data.color:'#302a3b';ctx.beginPath();ctx.arc(148+i*spacing,420,i===step?10:7,0,Math.PI*2);ctx.fill();}
      ctx.fillStyle=data.color;ctx.font='850 12px Segoe UI';ctx.fillText(data.tag,400,156);ctx.fillStyle='#fff5d9';ctx.font='900 49px Impact';this.wrapText(ctx,data.title,400,224,700,51);ctx.fillStyle='rgba(255,245,217,.76)';ctx.font='650 18px Segoe UI';this.wrapText(ctx,data.body,400,360,690,29);
      ctx.fillStyle='rgba(0,0,0,.28)';ctx.fillRect(352,547,840,77);ctx.fillStyle=data.color;ctx.fillRect(352,547,840,3);ctx.textAlign='left';ctx.fillStyle='rgba(255,255,255,.46)';ctx.font='800 10px Segoe UI';ctx.fillText('ARCHIVO NARRATIVO · LA RUTA SE ACTUALIZA ENTRE MISIONES',384,579);ctx.textAlign='right';ctx.fillStyle='#fff5d9';ctx.font='900 12px Segoe UI';ctx.fillText('A / S / T · CONTINUAR',1150,603);ctx.restore();
    }

    drawEndingVignette(ctx) {
      if(this.endingTimer<1.2){ctx.save();ctx.globalAlpha=1-this.endingTimer/1.2;ctx.fillStyle='#fff5d9';ctx.fillRect(0,0,W,H);ctx.restore();}
      if(this.endingTimer>3.5){ctx.save();const alpha=clamp((this.endingTimer-3.5)/2,0,.72);ctx.fillStyle=`rgba(10,4,18,${alpha})`;ctx.fillRect(0,0,W,H);ctx.fillStyle='#c7ff39';ctx.textAlign='center';ctx.font='900 64px Impact';ctx.fillText('DOS VEGETALES. CERO PERMISOS.',W/2,190);ctx.fillStyle='#fff5d9';ctx.font='600 18px Segoe UI';ctx.fillText('La ciudad apenas pestañea. Ellas no miran atrás.',W/2,230);ctx.restore();}
    }

    wrapText(ctx,text,x,y,maxWidth,lineHeight){const words=text.split(' ');let line='';for(const word of words){const test=line+word+' ';if(ctx.measureText(test).width>maxWidth&&line){ctx.fillText(line,x,y);line=word+' ';y+=lineHeight;}else line=test;}ctx.fillText(line,x,y);}

    getTextState() {
      if(this.campaignLevel>=5&&(this.state.startsWith(`level${this.campaignLevel}`)||['paused','gameover','victory'].includes(this.state)))return this.frontier.getState();
      if(this.state==='level4'||this.state==='level4Intro'||this.state==='level4BossIntro'||this.state==='level4Ending'||(this.campaignLevel===4&&['paused','gameover','victory'].includes(this.state)))return this.level4.getState();
      if(this.state==='level2'||this.state==='level2Intro'||this.state==='level2BossIntro'||this.state==='level2Ending')return this.level2.getState();
      if(this.state==='level3'||this.state==='level3Intro'||this.state==='level3BossIntro'||this.state==='level3Ending')return this.level3.getState();
      const liveBullets=[];this.bullets.forEachActive((b)=>{if(liveBullets.length<10)liveBullets.push({owner:b.owner,kind:b.kind,x:Math.round(b.x),y:Math.round(b.y),vx:Math.round(b.vx),vy:Math.round(b.vy)});});
      return {
        state:this.state,segment:this.segmentIndex>=0?SEGMENTS[this.segmentIndex].name:'PORTADA',objective:this.segmentIndex>=0?SEGMENTS[this.segmentIndex].objective:'Presioná Start',
        player:{x:Math.round(this.player.x),y:Math.round(this.player.y),health:this.player.health,maxHealth:this.player.maxHealth,energy:Math.round(this.player.energy),special:Math.round(this.player.specialCharge||0),specialName:this.specialName,grounded:this.player.onGround,crouching:this.player.crouching,guarding:this.player.guarding,aim:{x:Number(this.player.aimX.toFixed(2)),y:Number(this.player.aimY.toFixed(2))},muzzle:{x:Math.round(this.player.muzzleX),y:Math.round(this.player.muzzleY)},lives:this.lives,infiniteLives:this.infiniteLives,retries:this.player.retries},
        weapon:{id:this.weapon.id,label:this.weapon.label,role:this.weapon.role,projectile:this.weapon.kind,tier:this.weaponTier+1,maxTier:ARSENAL_TIERS.length,cooldown:this.weapon.cooldown,damage:this.weapon.damage,shots:this.weapon.spread.length,pierce:this.weapon.pierce||0,explosionRadius:this.weapon.explosionRadius||0},projectiles:liveBullets,
        hazards:this.hazards.map((h)=>({type:h.type,x:h.x,active:h.active,telegraph:h.telegraph})),
        progress:{score:this.score,combo:Number(this.combo.toFixed(1)),kills:this.kills,collectibles:`${this.collected}/${this.collectibleTotal}`,checkpoint:this.checkpoint.active,time:Number(this.gameTime.toFixed(1)),worldWidth:WORLD_WIDTH,completion:Number((this.player.x/WORLD_WIDTH*100).toFixed(1)),enemyCount:this.enemies.length},
        enemiesAlive:this.enemies.filter(e=>!e.defeated).reduce((acc,e)=>{acc[e.type]=(acc[e.type]||0)+1;return acc;},{}),
        interlude:this.interlude.active?{from:this.interlude.from,to:this.interlude.to,next:SEGMENTS[this.interlude.to].name,timer:Number(this.interlude.timer.toFixed(2))}:null,
        encounter:this.activeEncounter?{id:this.activeEncounter.id,title:this.activeEncounter.title,wave:this.activeEncounter.wave+1,waves:this.activeEncounter.waves.length,alive:this.enemies.filter((e)=>!e.defeated&&e.encounterId===this.activeEncounter.id).length}:null,
        encountersCompleted:this.encounters.filter((encounter)=>encounter.complete).map((encounter)=>encounter.id),
        boss:{triggered:this.bossTriggered,active:this.boss.active,hp:Math.round(this.boss.hp),phase:this.boss.phase,state:this.boss.state,nextAttack:this.boss.nextAttack,vulnerable:this.boss.vulnerable,visualFrame:this.boss.visualFrame||0,ritaActive:this.rita.active,finalWindow:this.boss.ritaWindow},
        campaign:this.getCampaignProgress()
      };
    }

    advanceTime(ms) { const steps=Math.ceil(ms/(this.fixedStep*1000));for(let i=0;i<steps;i++)this.step(this.fixedStep);this.draw();return this.getTextState(); }

    clearDebugUi() {
      ['toast','subtitle','segmentCard'].forEach((key)=>this.ui.ids[key]?.classList.remove('show'));
      this.lastDamage.timer=0;this.player.health=this.player.maxHealth;this.player.invulnerable=0;this.player.hurtTimer=0;this.player.defeated=false;
    }

    debugSkipTo(segment) {
      const index=clamp(Number(segment)||0,0,4);this.state='playing';this.activeEncounter=null;this.encounters.forEach((encounter)=>{if(encounter.trigger<SEGMENTS[index].x){encounter.triggered=true;encounter.complete=true;}});this.player.x=SEGMENTS[index].x+180;this.player.y=FLOOR-this.player.h;this.player.vx=0;this.player.vy=0;this.showSegment(index,true);this.camera.x=clamp(this.player.x-260,0,WORLD_WIDTH-W);if(index===4){this.player.x=sx(7780);this.updateProgression();}this.ui.showGameplay(true);return this.getTextState();
    }

    debugBossHp(hp) { this.boss.hp=clamp(Number(hp),0,this.boss.maxHp);this.boss.phase=this.boss.hp>118?1:this.boss.hp>58?2:3;if(this.boss.hp<=12){this.rita.active=true;this.rita.x=clamp(this.boss.x+300,sx(7900),sx(8820));this.rita.dir=-1;this.rita.attackTimer=.05;}return this.getTextState(); }

    debugInterlude(index=1) {
      const next=clamp(Number(index)||1,1,4);this.state='playing';this.activeEncounter=null;this.encounters.forEach((encounter)=>{if(encounter.trigger<SEGMENTS[next].x){encounter.triggered=true;encounter.complete=true;}});this.segmentIndex=next-1;this.weaponIndex=next-1;this.weapon=WEAPONS[next-1];this.player.x=SEGMENTS[next].x;this.player.y=FLOOR-this.player.h;this.camera.x=clamp(this.player.x-430,0,WORLD_WIDTH-W);this.clearDebugUi();this.beginInterlude(next);this.draw();return this.getTextState();
    }

    debugEncounter(index=0) {
      const target=clamp(Number(index)||0,0,this.encounters.length-1),encounter=this.encounters[target];this.state='playing';this.activeEncounter=null;this.encounters.forEach((item,i)=>{item.triggered=i<target;item.complete=i<target;item.wave=-1;item.clearTimer=0;});this.enemies=this.enemies.filter((enemy)=>!enemy.encounterId);this.player.x=encounter.trigger+8;this.player.y=FLOOR-this.player.h;this.player.vx=0;this.player.vy=0;let segment=0;for(let i=0;i<SEGMENTS.length;i++)if(this.player.x>=SEGMENTS[i].x)segment=i;this.showSegment(segment,true);this.clearDebugUi();this.camera.x=clamp(this.player.x-W*.48,0,WORLD_WIDTH-W);this.updateEncounters(this.fixedStep);this.ui.showGameplay(true);this.draw();return this.getTextState();
    }

    debugBossAction(state='idle',phase=1) {
      const targetPhase=clamp(Number(phase)||1,1,3);this.state='playing';this.activeEncounter=null;this.encounters.forEach((encounter)=>{encounter.triggered=true;encounter.complete=true;});this.enemies.forEach((enemy)=>{if(enemy.x>sx(7000)||enemy.encounterId)enemy.defeated=true;});this.bossTriggered=true;this.boss.active=true;this.boss.phase=targetPhase;this.boss.lastPhase=targetPhase;this.boss.hp=targetPhase===1?120:targetPhase===2?75:35;this.boss.state=state;this.boss.stateAge=0;this.boss.timer=.8;this.boss.onGround=!['pounce','slam'].includes(state);this.boss.vulnerable=state==='recover'||state==='stunned';this.boss.nextAttack=state==='telegraph'?'slam':state;this.boss.x=sx(8360);this.boss.y=FLOOR-this.boss.h;this.player.x=this.boss.x-420;this.player.y=FLOOR-this.player.h;this.player.vx=0;this.player.vy=0;this.camera.x=clamp(this.boss.x-W*.62,0,WORLD_WIDTH-W);this.showSegment(4,true);this.clearDebugUi();this.ui.showBoss(true);this.ui.showGameplay(true);this.draw();return this.getTextState();
    }
  }

  ZT.Game = Game;
  ZT.constants = { W, H, FLOOR, WORLD_WIDTH, SEGMENTS };
})();
