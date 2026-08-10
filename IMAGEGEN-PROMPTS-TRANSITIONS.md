# ImageGen · conectores continuos de niveles 2 y 3

Modo usado: **ImageGen integrado**. Las nueve imágenes se generaron como fondos nuevos y luego se convirtieron a WebP de 1672×941 para el runtime. No se utilizó búsqueda web ni arte de terceros.

## Instrucción común

> Create a premium 16:9 environment-only background plate for a hand-inked 1990s arcade run-and-gun game. Strict side-on gameplay view, horizon and floor perspective compatible with the supplied adjacent scene descriptions. The left edge must visually continue the first named environment and the right edge must naturally become the second; make the middle a believable architectural transition, not a collage, split screen, crossfade, portal, frame, or hard seam. Dense cyberpunk biopunk detail, wet reflective metal, readable foreground lane, layered depth, cinematic lighting, crisp inked contours. No characters, enemies, HUD, interface, title, labels, readable text, watermark, borders, isolated floating platforms, or blank areas. The camera never pans inside this image: it will be placed as one fixed world-space panel and move exactly 1:1 with the player camera.

## Nivel 2

### Estación → tren

> Apply the common instruction. Left edge: the cathedral-scale magnetic railway station, cyan rails, amber lamps, hanging clocks and fermentation tanks. Right edge: the roof of the airborne Expreso Fermentado at dawn, signal gantries, turbines and distant vertical farms. In the middle, build a continuous departure throat where the station platform rises into the first armored train car; match rail height, floor line, cyan/amber light direction and deep-indigo skyline.

Archivo: `assets/images/transitions/level2-station-train.webp`.

### Tren → aduana

> Apply the common instruction. Left edge: racing magnetic train roof above the city, copper coils, wind and dawn clouds. Right edge: interior biotechnological customs hall with glass inspection vats, polarity relays, acid-lime conduits and service bridges. Use an enclosed customs docking tube as the middle transition: exterior gantries progressively become inspection arches while the playable roof becomes a broad metal catwalk at the same floor height.

Archivo: `assets/images/transitions/level2-train-customs.webp`.

### Aduana → invernadero

> Apply the common instruction. Left edge: bureaucratic flavor customs, magnetic locks, vinegar tanks and dark aubergine machinery. Right edge: lush surveillance greenhouse, wet glass, giant leaves, hydroponic roots and acid-green scanner lights. In the middle, let inspection glass and pH pipes become irrigation walls and botanical service ducts; preserve a continuous lower catwalk and a turquoise/lime light gradient.

Archivo: `assets/images/transitions/level2-customs-greenhouse.webp`.

### Invernadero → motor

> Apply the common instruction. Left edge: humid clandestine greenhouse with glass roofs, roots and scanner towers. Right edge: enormous fermentation engine room, botanical turbines, rotating coils and glowing pressure chambers. The middle must show roots physically entering machines and irrigation pipes thickening into engine conduits; retain the same wet metal floor and move from lime/turquoise to amber/cyan without a sudden cut.

Archivo: `assets/images/transitions/level2-greenhouse-engine.webp`.

## Nivel 3

### Archivo → jardín

> Apply the common instruction. Left edge: ancient cybernetic seed archive with circular vault doors, specimen drawers and cold cyan lamps. Right edge: inverted memory garden with hanging soil, enormous leaves, luminous roots and impossible but readable botanical architecture. In the middle, open the archive wall into a conservatory where drawers sprout vines and brass data conduits become roots; keep the lower traversal surface unbroken.

Archivo: `assets/images/transitions/level3-archive-garden.webp`.

### Jardín → canal

> Apply the common instruction. Left edge: inverted garden, suspended vegetation, magenta flowers and wet stone. Right edge: vertical irrigation canal with turquoise water lifts, pipes, sluice gates and strong upward currents. Make the center a terraced aqueduct where roots wrap around pumps and the garden floor descends into a reinforced canal ledge; show water direction clearly through architecture, bubbles and light.

Archivo: `assets/images/transitions/level3-garden-canal.webp`.

### Canal → antenas

> Apply the common instruction. Left edge: enclosed vertical irrigation canal, waterfalls, valves and blue-green reflections. Right edge: night forest of obsolete broadcast antennas overgrown by fungal vines, violet signal light and distant city towers. In the middle, transform tall water pipes into antenna masts and sluice braces into lattice towers; the same continuous ledge exits the canal and becomes a rain-soaked maintenance deck.

Archivo: `assets/images/transitions/level3-canal-antenna.webp`.

### Antenas → cosecha

> Apply the common instruction. Left edge: overgrown antenna forest with dishes, cables, violet signal haze and hanging roots. Right edge: industrial automatic-harvest corridor with dangerous crop rails, cutting machinery, amber alarms and compressed perspective suggesting pursuit. Use a believable agricultural broadcast control yard in the middle: antennas feed guidance cables into harvest machines while the floor becomes a reinforced conveyor-side roadway.

Archivo: `assets/images/transitions/level3-antenna-harvest.webp`.

### Cosecha → núcleo

> Apply the common instruction. Left edge: brutal moving harvest industry, crop conveyors, cutters, pistons and amber hazard light. Right edge: cathedral-like fungal core chamber of Madre Micelia, cyan bioluminescent heart, root arches and deep purple organic machinery. In the middle, let conveyor belts carry roots into a processing nave where steel ribs progressively become living mycelial ribs; preserve the wet floor line and make the light travel from amber through magenta into cyan.

Archivo: `assets/images/transitions/level3-harvest-core.webp`.

## Integración

Cada conector se dibuja una sola vez en coordenadas fijas del mundo entre dos escenas principales. No usa `background-position`, paneo interno, fundido temporal ni intercambio por porcentaje de avance. La cámara recorta ese mundo continuo, por lo que fondo, piso, personaje y mecanismos recorren exactamente la misma distancia aparente.
