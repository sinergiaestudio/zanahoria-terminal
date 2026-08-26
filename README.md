<div align="center">

<img src="assets/images/ui/title-overhaul-v2.webp" alt="Zana y Rita corriendo por la ciudad nocturna de Zanahoria Terminal" width="100%">

# ZT-AE

### Zanahoria Terminal · Amor en Escabeche

**Un videojuego de acción y plataformas creado en familia.**<br>
Ocho niveles, una ciudad vegetal en peligro y una zanahoria que decidió escapar.

[**JUGAR ONLINE**](https://sinergiaestudio.github.io/ZT-AE/) · [Ver la campaña](#la-campaña) · [Aprender con el proyecto](#un-juego-para-aprender-haciendo)

![HTML5 Canvas](https://img.shields.io/badge/HTML5-Canvas-ff6b35?style=flat-square)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-f7df1e?style=flat-square&logo=javascript&logoColor=111)
![Mobile](https://img.shields.io/badge/Móvil-Listo-22d3ee?style=flat-square)
![PWA](https://img.shields.io/badge/PWA-Instalable-a3e635?style=flat-square)
![License](https://img.shields.io/badge/Licencia-MIT-f472b6?style=flat-square)

</div>

> [!IMPORTANT]
> **Idea original y mérito especial: Yaco Gómez.** ZT-AE nació de su imaginación y de sus ganas de aprender cómo se crea un videojuego. Ariel Marcelo Gómez lo acompañó en el proceso de transformar esa idea en personajes, historia, código, pruebas y una publicación abierta para todos.

## Una fuga con ocho destinos

Zana descubre que la verdulería es apenas la primera pieza de una maquinaria que quiere convertir la ciudad en un desayuno perfecto. Junto a Rita deberá escapar, descubrir quién mueve los hilos y atravesar mercados, trenes, jardines mecánicos, estudios de televisión y fábricas imposibles.

ZT-AE combina combate arcade, plataformas, exploración, acertijos físicos, acciones cooperativas y jefes de varias fases. Está inspirado por la energía de los grandes juegos de acción 2D, pero construye un universo propio: vegetales rebeldes, maquinaria oxidada y una metrópolis de neón bajo la lluvia.

<table>
  <tr>
    <td width="50%"><img src="assets/images/background-street.png" alt="Mercado nocturno y ciudad de neón"></td>
    <td width="50%"><img src="assets/images/level3-garden-v2.webp" alt="Jardín mecánico del tercer nivel"></td>
  </tr>
  <tr>
    <td align="center"><strong>La ciudad bajo la lluvia</strong><br><sub>Mercados, tejados, callejones y rutas alternativas.</sub></td>
    <td align="center"><strong>El Jardín que Recuerda</strong><br><sub>Agua, poleas, ecos y plataformas cultivables.</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="assets/images/level4-billboard-skyway-v1.webp" alt="Canal Cero sobre la ciudad"></td>
    <td width="50%"><img src="assets/images/level8-nucleo-manana-v1.webp" alt="Núcleo de la Mañana al amanecer"></td>
  </tr>
  <tr>
    <td align="center"><strong>Canal Cero</strong><br><sub>Televisión en vivo, montaje y sabotaje de señal.</sub></td>
    <td align="center"><strong>La gran final</strong><br><sub>El Núcleo de la Mañana y el destino de la ciudad.</sub></td>
  </tr>
</table>

## Qué ofrece el juego

| Campaña | Combate | Formas de jugar |
|---|---|---|
| 8 niveles conectados por un mapa animado | 7 grados de armamento con propiedades diferentes | Teclado, gamepad y controles táctiles |
| Escenarios ilustrados y desplazamiento 1:1 | Disparo direccional, defensa, súper e interacción | Stick móvil configurable y multipulsación |
| Enemigos, mecanismos y jefe propios por misión | Mejoras progresivas y pérdida máxima de 2 rangos | PWA instalable y modo horizontal |
| Rutas, alturas, secretos y acertijos físicos | Rita coopera, combate, cura y resuelve tareas | Dificultad Normal/Fácil y movimiento reducido |

Además incluye tres vidas iniciales, vidas ocultas, curación, checkpoints, combos, coleccionables, introducción opcional, música original por capítulo, pausa, selector clandestino de niveles y final completo.

## Jugar ahora

La versión pública funciona directamente en el navegador:

### [▶ Abrir Zanahoria Terminal](https://sinergiaestudio.github.io/ZT-AE/)

Para jugar localmente no hace falta instalar dependencias:

1. Descargá o cloná el repositorio.
2. Abrí `index.html` con el navegador.
3. Presioná `T`, `Enter` o **Start**.

También podés levantar un servidor estático:

```powershell
npx.cmd --yes http-server -p 4177 -c-1
```

Luego abrí `http://127.0.0.1:4177/`.

## Controles

| Acción | Teclado | Gamepad | Teléfono |
|---|---|---|---|
| Movimiento y puntería | Flechas | Stick o cruceta | Stick analógico |
| Salto y salto diagonal | `↑` / `↑` + `←` `→` | Dirección superior | Stick superior/diagonal |
| Súper de misión | `A` | Botón principal | A |
| Disparo direccional | Dirección + `S` | Dirección + botón secundario | Stick + B |
| Acción contextual / defensa | `D` | Botón 3 u hombro | C |
| Agarrar, soltar y operar | `W` | Botón superior | W |
| Start / pausa | `T` / `Escape` | Start / Select | Start |

El salto tiene altura variable, coyote time y memoria de pulsación. El teclado y el stick reconocen ocho direcciones reales para saltar y disparar en diagonal.

## La campaña

<img src="assets/images/ui/campaign-path-v3.webp" alt="Mapa completo con la progresión de los ocho niveles" width="100%">

| Nivel | Destino | Idea central | Jefe |
|---:|---|---|---|
| 01 | **La Verdulería** | Fuga, combate urbano y rutas a distintas alturas | Don Bigotes |
| 02 | **Expreso Fermentado** | Polaridad, carga magnética y vigilancia | La Interventora pH |
| 03 | **Jardín que Recuerda** | Ecos temporales, cultivo, agua y poleas | Madre Micelia |
| 04 | **Canal Cero** | Captura, montaje y sabotaje televisivo | Doña Blenda |
| 05 | **Puerto Salmuera** | Mareas, válvulas y navegación | Almirante Vinagre |
| 06 | **Torre Fermento** | Presión, vapor y conducción de burbujas | Abad Burbuja |
| 07 | **Distrito Licuadora** | Cintas reversibles, cargas y vórtices | Ingeniero Centrífugo |
| 08 | **Núcleo de la Mañana** | Relevos, rescates y asalto final | Rey Détox · Extractor Cero |

Cada capítulo introduce su propio lenguaje de juego. No se limita a cambiar el fondo: modifica el recorrido, el uso del escenario, las propiedades del arma, el comportamiento de Rita y la forma de derrotar al jefe.

<details>
<summary><strong>Ver los sistemas particulares de cada nivel</strong></summary>

- **La Verdulería:** 16.835 píxeles de mundo, cinco zonas, seis combates de distrito, plataformas, rutas altas y bajas y un Don Bigotes de tres fases.
- **Expreso Fermentado:** pulso Norte/Sur, carga física, señales de tren, aduana secuencial e infiltración bajo escáneres.
- **Jardín que Recuerda:** Eco Germinal, plataformas cultivables, corrientes de agua, válvulas, sogas, poleas y persecución de cosechadora.
- **Canal Cero:** audiencia dinámica, mesas de dirección, ascensor de formatos, cartel móvil, cámaras y captura de ataques.
- **Puerto Salmuera:** marea cíclica, refugios altos, válvulas que invierten el agua y un esquife controlable.
- **Torre Fermento:** presión acumulativa, vapor por carriles y una burbuja conducible en ocho direcciones.
- **Distrito Licuadora:** cintas transportadoras reversibles, traslado de motores y combate contra corrientes centrífugas.
- **Núcleo de la Mañana:** acciones alternadas entre Zana y Rita, liberación de prisioneros y tres prismas antes del enfrentamiento final.

</details>

## Arsenal progresivo

Las armas no cambian al azar. Cada núcleo aumenta un rango y transforma de manera visible y jugable la potencia de Zana y Rita:

1. Tiro preciso.
2. Ráfaga doble.
3. Escopeta triple.
4. Cohete explosivo.
5. Llama con quemadura.
6. Rayo perforante.
7. Onda suprema multicolor.

Cada rango cambia cantidad de proyectiles, cadencia, daño, alcance, efecto especial y pose del personaje. Recibir daño reduce como máximo dos rangos, lo que permite alcanzar y conservar las armas superiores durante una partida normal.

## Un juego para aprender haciendo

Este repositorio también es la bitácora de un proceso compartido entre padre e hijo: pasar de una idea imaginada por Yaco a un juego que se puede abrir, jugar, probar, corregir y publicar.

**Yaco Gómez aporta la idea original, la curiosidad y el impulso creativo que dieron origen a Zana y su mundo.** El objetivo del proyecto es que pueda aprender viendo cómo cada decisión —un personaje, una regla, una animación o un error— termina convertida en una experiencia real.

El código queda disponible públicamente para que otras familias, estudiantes y personas curiosas puedan jugarlo, estudiarlo y usarlo como punto de partida para sus propios experimentos.

## Tecnología y arquitectura

- HTML5 Canvas a 1280 × 720 con escalado responsivo 16:9.
- JavaScript y CSS sin frameworks, backend, claves ni servicios pagos.
- Ejecución directa por `file://` y publicación estática en GitHub Pages.
- Bucle fijo a 60 Hz, colisiones, cámara anticipada y pools de proyectiles.
- Carga diferida de arte y música para no descargar toda la campaña al inicio.
- Web Audio API como respaldo para efectos y música procedural.
- Service Worker, manifiesto PWA y caché progresiva.
- Hooks deterministas de QA: `window.render_game_to_text()` y `window.advanceTime(ms)`.

<details>
<summary><strong>Ver estructura del repositorio</strong></summary>

```text
ZT-AE/
├── index.html                  # Canvas, menús, HUD y accesibilidad
├── assets/
│   ├── images/                 # Fondos, transiciones, mapa e historia
│   ├── sprites/                # Zana, Rita, enemigos, jefes y mecanismos
│   └── audio/                  # Banda sonora optimizada
├── css/styles.css              # Interfaz y adaptación responsiva
├── js/
│   ├── audio.js                # Música y efectos
│   ├── input.js                # Teclado, touch y gamepad
│   ├── entities.js             # Entidades y pools
│   ├── game.js                 # Física, Nivel 1 y campaña
│   ├── level2.js               # Expreso y polaridad
│   ├── level3.js               # Eco, cultivo y corrientes
│   ├── level4.js               # Canal Cero
│   ├── level5plus.js           # Niveles 5–8 y final
│   └── main.js                 # Arranque y configuración
├── tests/                      # Validaciones deterministas
├── manifest.webmanifest
├── sw.js
└── LICENSE
```

</details>

## Música y accesibilidad

La banda sonora incluye una pieza de introducción y temas dedicados a los tres primeros niveles; las etapas posteriores combinan variaciones por misión con capas procedurales de combate. Los MP3 fueron normalizados y optimizados para web, y se descargan sólo cuando hacen falta.

El juego ofrece alto contraste, navegación por teclado, focos visibles, control separado de música y efectos, reducción de movimiento y vibración, pausa automática, objetivos táctiles amplios, controles multipulsación y aviso de orientación horizontal.

## Créditos

**Idea original y aprendizaje:** Yaco Gómez<br>
**Desarrollo, acompañamiento y producción:** Ariel Marcelo Gómez<br>
**Creación compartida:** Ariel Marcelo Gómez + Yaco Gómez

Gracias a cada persona que juegue, explore el código o use este proyecto para animarse a crear algo propio.

## Licencia

ZT-AE se publica bajo la [licencia MIT](LICENSE). Podés jugarlo, estudiarlo y reutilizar el código respetando sus términos.

<div align="center">

**El amor es rojo. La ciudad también.**

[Jugar](https://sinergiaestudio.github.io/ZT-AE/) · [Volver arriba](#zt-ae)

</div>
