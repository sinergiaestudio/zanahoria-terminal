# ImageGen · Nivel 4 · Canal Cero

Modo utilizado: **ImageGen integrado de Codex**. Las fuentes PNG se generaron con fondo uniforme para poder limpiar el chroma y normalizar cada actor a una celda estable de 2048×1024. Los fondos se convirtieron a WebP y los tres conectores se construyeron mediante mezcla determinista entre panoramas contiguos; no se usó ImageGen para inventar esos conectores.

## Archivos finales y fuentes

| Recurso de runtime | Fuente ImageGen |
|---|---|
| `assets/images/level4-backlot-v1.webp` | `C:\Users\ariel\.codex\generated_images\019fe2bf-3339-7153-b82c-25c8a9d8c297\exec-f0c9bd49-6c5a-4405-a3f7-d65cc3d1ee8d.png` |
| `assets/images/level4-sponsors-elevator-v1.webp` | `C:\Users\ariel\.codex\generated_images\019fe2bf-3339-7153-b82c-25c8a9d8c297\exec-336f4555-83d4-48ab-86b8-000b08564c91.png` |
| `assets/images/level4-billboard-skyway-v1.webp` | `C:\Users\ariel\.codex\generated_images\019fe2bf-3339-7153-b82c-25c8a9d8c297\exec-10e727aa-69b6-4fa9-baf2-ad073c400ba6.png` |
| `assets/images/level4-master-control-v1.webp` | `C:\Users\ariel\.codex\generated_images\019fe2bf-3339-7153-b82c-25c8a9d8c297\exec-85ec7f28-0ce3-40ef-b5f0-ec1a7e8c253c.png` |
| `assets/sprites/level4-enemies-v1.png` | `C:\Users\ariel\.codex\generated_images\019fe2bf-3339-7153-b82c-25c8a9d8c297\exec-a947c895-54dc-43f7-a9d6-3a42e987ed17.png` |
| `assets/sprites/level4-boss-v1.png` | `C:\Users\ariel\.codex\generated_images\019fe2bf-3339-7153-b82c-25c8a9d8c297\exec-8ad5c001-d0be-47de-8d87-575b6e9533aa.png` |
| `assets/sprites/level4-props-v1.png` | `C:\Users\ariel\.codex\generated_images\019fe2bf-3339-7153-b82c-25c8a9d8c297\exec-6aab98e0-9017-4602-873f-8771fb796abc.png` |
| `assets/sprites/level4-zana-v1.png` | `C:\Users\ariel\.codex\generated_images\019fe2bf-3339-7153-b82c-25c8a9d8c297\exec-5d745f55-ff4d-4f4c-94aa-6fa106c8f9e5.png` |
| `assets/sprites/level4-rita-v1.png` | `C:\Users\ariel\.codex\generated_images\019fe2bf-3339-7153-b82c-25c8a9d8c297\exec-ccaa799d-c5e3-4da7-a11e-99d8f4e5e252.png` |

Conectores derivados: `level4-backlot-sponsors-bridge-v1.webp`, `level4-elevator-skyway-bridge-v1.webp` y `level4-skyway-control-bridge-v1.webp`.

## Prompts exactos

### Fondo 1

```text
Use case: stylized-concept
Asset type: production panoramic side-scrolling 2D game background, first act of a new level
Input image: style and finish reference only. Do not reuse its architecture, palette, biological forms, composition, or objects.
Primary request: create an entirely new cyberpunk broadcast backlot called Canal Cero, the propaganda studio that issued a citywide morning detox order.
Scene/backdrop: a huge subterranean television freight dock flowing naturally into an exposed fake luxury-kitchen set. Left side has loading bays, film reels, wardrobe cages full of grotesque smiling vegetable masks and broken teleprompters. Center reveals scaffolding, articulated studio lights, camera tracks and painted fake windows. Right side transitions into rotating stage flats and a corridor of practical effects machinery.
Style/medium: premium hand-painted 2D run-and-gun background, crisp expressive ink contours, dense artisanal detail, grotesque satirical production design, cinematic but readable.
Composition/framing: wide horizontal side view, continuous traversable floor across the entire image at a consistent lower baseline, no pits, no floating bars, no foreground obstruction in the playable middle band. Clear silhouettes for characters. Strong depth from layered rigging and parallax-ready architecture.
Lighting/mood: theatrical spotlights, dirty tungsten bulbs, live red tally lights and cyan transmission glow; energetic, illicit, backstage atmosphere.
Color palette: oxidized cream, sulfur yellow, lipstick red, broadcast cyan, bruised violet and dark iron. Avoid the green garden palette and train/reactor palette of the reference.
Materials/textures: battered plywood sets, painted foam marble, velvet curtains, coiled cables, brass camera rails, wet sealed concrete.
Constraints: no characters, no enemies, no readable text, no logos, no watermark, no UI, no grid, no gutters, no split panels. Original environment only.
```

### Fondo 2

```text
Use case: stylized-concept
Asset type: production panoramic side-scrolling 2D game background, continuous second act
Input image: the immediately preceding Canal Cero background. Preserve its camera height, floor baseline, line quality, material realism and theatrical color language, but create entirely new architecture and objects.
Primary request: continue naturally to the right from the backlot into the Corridor of Sponsors and the colossal Audience Elevator.
Scene/backdrop: the left edge begins with rotating stage flats and coiled broadcast cables that visually continue the prior image. The center becomes a satirical sponsor gauntlet made from monumental unlabeled product plinths, hollow smile arches, retractable velvet partitions and camera cranes. The right third opens into a gigantic transparent freight elevator inside a broadcast tower, with stacked audience balconies, mechanical applause hands, counterweights, moving light rings and the night city far below.
Style/medium: premium hand-painted 2D run-and-gun game background, expressive ink contours, highly finished grotesque cyberpunk stagecraft.
Composition/framing: wide horizontal side view, uninterrupted traversable floor along the same lower baseline as the reference, broad playable middle band, no pits and no floating platform bars. Layered scenery designed for parallax. The right side must clearly read as a climb/elevator destination without changing the side-view camera.
Lighting/mood: alternating warm sponsor spotlights, aggressive red tally lamps, cool cyan elevator shafts and violet city haze.
Color palette: oxidized cream, sulfur yellow, lipstick red, broadcast cyan, bruised violet and black iron.
Materials/textures: velvet, brushed brass, painted resin, dirty glass, rubber cable, steel counterweights.
Constraints: no characters, no enemies, no readable text or logos, no UI, no watermark, no grid, no split panels, no garden, no train, no containers, no reused subject matter.
```

### Fondo 3

```text
Use case: stylized-concept
Asset type: production panoramic side-scrolling 2D game background, continuous high-altitude third act
Input image: previous Canal Cero sponsor/elevator background. Preserve camera height, floor baseline, handcrafted line work and broadcast color identity. Continue from its right-side glass elevator, without copying its objects.
Primary request: reveal the elevator reaching the exterior Billboard Skyway, then flowing into the back side of a gigantic mobile holographic billboard.
Scene/backdrop: at the left, the glass lift doors open onto a high broadcast gantry. Across the center, the player travels on the broad maintenance deck inside a colossal articulated advertising screen, surrounded by servo ribs, rotating projection fans, folded translucent display membranes and enormous unlabelled light shutters. At the right, the structure narrows into the entrance of the master-control crown, with antenna dishes and signal cables framing the skyline. Far below, a rain-soaked cyberpunk city streams with traffic lights and storm clouds.
Style/medium: premium hand-painted 2D run-and-gun game background, crisp expressive ink, cinematic detail, original grotesque industrial spectacle.
Composition/framing: wide horizontal side view, one broad uninterrupted maintenance deck following the same lower floor baseline. No gaps, no small floating bars. Keep the middle gameplay band readable. Layer the distant city, billboard mechanics and near cables for parallax.
Lighting/mood: dangerous open-air wind, violet storm, cyan projection glow, amber maintenance lamps and pulsing red live indicators.
Color palette: broadcast cyan, hot amber, lipstick red, violet storm, oxidized cream, black steel.
Materials/textures: rain-polished grating, translucent projection film, riveted screen ribs, servo joints, thick signal cable.
Constraints: no characters, no enemies, no readable text or logos, no UI, no watermark, no split panels, no containers, no train, no vegetation. This is a new setting, not a reuse.
```

### Fondo 4

```text
Use case: stylized-concept
Asset type: production panoramic side-scrolling 2D game background, master-control and final boss act
Input image: previous Billboard Skyway background. Preserve camera height, lower floor baseline, line quality and broadcast lighting. Continue from its right-side antenna crown, but invent new interior architecture.
Primary request: create the heart of Canal Cero, flowing from a panoramic master-control room into a colossal circular live-broadcast arena for a final boss.
Scene/backdrop: on the left, a curved master-control gallery with banks of sculptural analogue monitors, physical edit reels, waveform sculptures, mechanical iris shutters and suspended operator booths. In the center, cables and camera tracks converge through an immense aperture. On the right, they open into a grand circular television stage with concentric rotating floor rings, three giant blank framed screens, a halo of studio lights and a towering blender-shaped broadcast throne built into the architecture. The arena should feel able to transform between cooking show, weather show and game show formats.
Style/medium: premium hand-painted 2D run-and-gun game environment, crisp expressive ink, grotesque satirical cyberpunk television spectacle, exceptional finishing.
Composition/framing: wide horizontal side view, continuous solid floor across the same lower baseline, generous clear combat arena on the right, readable silhouette zones, no pits and no floating platform bars. Deep layered control room and audience architecture.
Lighting/mood: live red signal, cyan scan light, hot amber stage lamps, ivory key light, violet city glow; escalating final-act grandeur.
Color palette: lipstick red, broadcast cyan, hot amber, oxidized ivory, violet shadow and black steel.
Materials/textures: curved smoked glass, brass edit reels, glossy stage resin, battered velvet, painted metal, rotating ring mechanisms.
Constraints: no characters, no enemies, no readable text or logos, no UI, no watermark, no split panels, no vegetation, no train, no shipping containers. Do not depict the boss itself; reserve clear arena space for a separate animated sprite.
```

### Enemigos

```text
Use case: stylized-concept
Asset type: production 4x2 animated enemy sprite sheet for a 2D run-and-gun game
Input image: style, rendering quality and outline weight reference only. Do not reuse any creature, pose, silhouette, color scheme or biological design.
Primary request: create four entirely new enemy families for the Canal Cero cyberpunk television level. Strict grid: four columns and two rows. Each column is one enemy. Top row is idle/patrol, bottom row is its clearly different telegraphed attack.
Column 1: CAMARÓGRAFO CÍCLOPE, a squat rolling television camera robot on three articulated legs, one huge expressive red lens, cable tail. Attack pose extends its lens and projects a rectangular capture beam.
Column 2: APLAUSÓMETRO, a grotesque speaker cabinet on spring legs with two oversized mechanical ivory applause gloves. Attack pose slams/claps both hands together, producing a visible compressed shock ring.
Column 3: CENSOR TIJERA, a flying black-and-brass scissors drone with ribbon-like strips and one warning eye. Attack pose dives forward with blades open and a clear red anticipation trail.
Column 4: INFLUENCER NABO, an arrogant pale turnip performer in an absurd metallic show coat carrying a ring-light shield and microphone mace. Attack pose plants the ring light forward and throws a sharp broadcast pulse.
Style/medium: premium hand-painted expressive 2D game sprites, grotesque humorous cyberpunk television design, crisp ink contour, Metal-Slug-like production density without copying existing IP, readable silhouettes and exaggerated anticipation.
Composition/framing: exactly eight isolated full-body sprites, centered one per equal cell, consistent ground baseline for grounded enemies, generous 12 percent safe padding. Flying enemy stays centered within its cells. No overlap between cells.
Background: perfectly uniform solid #00FF00 chroma key, no shadows, gradients, texture, floor plane or lighting variation. Do not use #00FF00 in any enemy.
Constraints: no grid lines, no dividers, no text, no labels, no watermark, no cropped hands, cables, blades, ring light or effects, no detached fragments from neighboring cells.
```

### Doña Blenda

```text
Use case: stylized-concept
Asset type: production 4x2 animated final-boss sprite sheet for a 2D run-and-gun game
Input image: rendering quality, sprite density and outline-weight reference only. Do not reuse its creature, plant anatomy, silhouettes, poses, palette or effects.
Primary request: create DOÑA BLENDA, LA CONDUCTORA CERO, an entirely original giant cyberpunk television-host blender diva who authored the city's morning detox order.
Character design: a towering art-deco chrome blender body, expressive porcelain broadcast-mask face with cruel glamorous eyebrows, transparent glass torso containing a hot-pink signal core and swirling blades, four articulated camera/light arms, a microphone sceptre, piston high-heel legs, red tally lamps and extravagant ivory-and-red studio drapery. Grotesque, funny, imperious and unmistakably a live-TV host, not a plant, animal or ordinary robot.
Strict 4x2 sequence, one full boss pose per equal cell:
1 poised host idle with microphone;
2 cooking-show attack, glass blades spinning and one arm sweeping a cleaver-like utensil;
3 weather-show attack, antenna crown raised and branching cyan lightning telegraphed above;
4 game-show attack, enormous buzzer mallet and prize-wheel halo;
5 violent format-change/glitch pose with four arms fanned and three small icon plates (pan, cloud, star) but no text;
6 vacuum-commercial attack, torso vortex open and intake cone clearly visible;
7 exposed vulnerability pose, outer glass cracked open and hot-pink signal core fully visible;
8 defeated/final pose, slumped with broken tally lights and arms lowered.
Style/medium: premium hand-painted expressive 2D run-and-gun boss art, crisp ink contours, layered metal and glass, exaggerated squash and theatrical anticipation, exceptional arcade production quality without copying any existing IP.
Composition/framing: exactly eight isolated complete poses, centered one per cell, consistent body axis, foot baseline and overall scale. 10 percent safe padding. Effects must remain inside their own cell.
Background: perfectly uniform solid #00FF00 chroma key, no shadows, gradients, texture, floor plane or lighting variation. Do not use #00FF00 in the boss.
Constraints: no grid lines, no dividers, no text, no logos, no watermark, no cropped arms, heels, antenna, glass or effects, no overlapping cells, no detached fragments from neighboring poses.
```

### Objetos

```text
Use case: stylized-concept
Asset type: production 4x2 interactive prop sprite sheet for a 2D run-and-gun television-studio level
Input image: material, palette and production-design reference only. Create isolated new gameplay props, not a background.
Primary request: eight readable Canal Cero objects, one centered in each equal cell.
Top row, left to right:
1 idle DIRECTOR CUE CONSOLE, a waist-high brass-and-black control desk with one large ivory hand lever, three physical reel wheels and a dark tally lamp;
2 idle CAPTURE PRISM, a sturdy floor projector with a triangular glass lens, closed iris and clear target silhouette;
3 CATERING CAPSULE, a compact theatrical food trolley carrying one glowing hot orange broth flask and a medical cross-shaped arrangement made from utensils, no text;
4 BILLBOARD STUNT BOARD, a wide low hoverboard built from a torn holographic sign frame, hand grips and four amber thrusters.
Bottom row, left to right:
5 the same director console activated, lever pulled, cyan reels spinning and red tally lamp lit;
6 the same capture prism overloaded, iris open with a contained hot-pink broadcast orb and cyan refraction rays;
7 PREMIUM EDIT REEL collectible, a floating ornate brass film reel with star-shaped center, cyan sparks and a clear complete silhouette;
8 the stunt board in high-speed state, fins extended, thrusters blazing amber/cyan and wind streaks inside the cell.
Style/medium: premium hand-painted 2D game props, expressive ink contours, grotesque cyberpunk television stagecraft, strong silhouettes, dense but readable arcade detail.
Composition/framing: strict 4x2 grid, exactly one isolated complete object per equal cell, centered, consistent scale where states match, 12 percent safe padding. No overlaps.
Background: perfectly uniform solid #00FF00 chroma key, no shadow, texture, gradient or floor plane. Do not use #00FF00 in the objects.
Constraints: no visible grid or dividers, no readable text, no labels, no logos, no watermark, no cropped handles, light rays, wheels, thrusters or effects, no detached neighboring fragments.
```

### Zana

```text
Use case: stylized-concept
Asset type: production 4x2 player-character action sprite sheet for Level 4 of a 2D run-and-gun game
Input image: exact Zana identity reference. Preserve her carrot body proportions, face, huge swept green leaves, orange texture, black short cyberpunk jacket with magenta piping and oversized worn cream sneakers.
Primary request: equip Zana with a completely new weapon, the EDITORA PRISMA: a compact shoulder-height camera-rifle made from a black broadcast camera, brass edit reel, triangular cyan glass lens and hot-pink tally lamp. It must be visibly different from her old pistol.
Strict 4x2 pose sequence:
1 alert idle, Editora Prisma lowered but clearly visible;
2 fast running pose carrying the camera-rifle;
3 horizontal firing pose, triangular cyan/magenta frame-projectile leaving the lens;
4 capture/parry pose, weapon held forward projecting a large rectangular cyan viewfinder shield;
5 airborne diagonal firing pose with leaves and jacket reacting;
6 physically pulling a studio cue-console lever with both hands, weapon slung safely behind;
7 CORTE DEL DIRECTOR super pose, Zana braced while a bold circular edit-reel halo and four framed light shards radiate from the camera-rifle;
8 confident completion pose, one foot on a broken teleprompter and weapon on shoulder.
Style/medium: exact same premium hand-painted expressive 2D run-and-gun art as the identity reference, crisp contour, grotesque humor, lively squash and secondary motion, production-ready animation.
Composition/framing: exactly eight isolated complete full-body poses, centered one per equal cell, consistent character scale and body axis, common foot baseline for grounded poses, 12 percent safe padding. All leaves, shoes, weapon and effects remain inside their cell.
Background: perfectly uniform solid #0000FF chroma key with no gradient, shadows, texture or floor. Do not use pure #0000FF in Zana or her weapon.
Constraints: no grid lines, no dividers, no text, no labels, no watermark, no old pistol, no cropped leaves, feet, weapon, shield or effects, no neighboring fragments.
```

### Rita

```text
Use case: stylized-concept
Asset type: production 4x2 ally action sprite sheet for Level 4 of a 2D run-and-gun game
Input image: exact Rita Remolacha identity reference. Preserve her compact burgundy beet body, pale cyan glowing eyes, black leafy crown, black cyberpunk coat and armor, dark boots, elegance and dangerous dry attitude.
Primary request: give Rita a new Canal Cero broadcast-sabotage kit: her cyan energy spear can unfold into a boom-microphone signal pole, a sharp black-and-cyan clapper blade and a spotlight hacking fork.
Strict 4x2 action sequence:
1 alert field-director idle holding the folded signal pole;
2 fast low run with coat and leaves reacting;
3 cutting a thick broadcast cable with the clapper blade, clear sparks;
4 physically rotating a heavy studio spotlight with both hands;
5 hijacking a camera console, one hand on controls and cyan data arc from the pole;
6 rescuing/pulling a frightened offscreen performer toward safety, strong braced silhouette without depicting another character;
7 airborne finishing attack, signal pole transformed into a broad cyan waveform spear;
8 final codirector victory pose, pole planted and one hand holding a snapped red tally lamp.
Style/medium: exact premium hand-painted expressive 2D run-and-gun art of the identity reference, crisp contours, lively secondary motion, elegant and forceful body language, production-ready.
Composition/framing: exactly eight isolated complete full-body poses, centered one per equal cell, consistent scale and body axis, common foot baseline where grounded, 12 percent safe padding. Effects remain inside their own cell.
Background: perfectly uniform solid #FFFF00 chroma key, no gradient, shadows, texture or floor. Do not use pure #FFFF00 in Rita or equipment.
Constraints: no grid lines, no dividers, no text, no labels, no watermark, no passive standing-only repetition, no cropped leaves, coat, boots, pole or sparks, no neighboring fragments.
```
