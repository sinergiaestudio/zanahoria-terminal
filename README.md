# ZANAHORIA TERMINAL: AMOR EN ESCABECHE

Jugá online: **https://sinergiaestudio.github.io/zanahoria-terminal/**

> **“El amor es rojo. La ciudad también.”**

Videojuego 2D completo para navegador protagonizado por Zana y Rita. La campaña incluye tres niveles extensos: la fuga nocturna hasta Don Bigotes, el Expreso Fermentado con La Interventora pH y El Jardín que Recuerda, una misión mayor basada en duplicación temporal, cultivo del escenario, corrientes, persecución y Madre Micelia.

El proyecto es estático, no usa backend, paquetes, claves, servicios pagos ni recursos remotos. Combina fondos y personajes ilustrados originales con efectos, colisiones y animación en Canvas; cuatro canciones MP3 acompañan la campaña y Web Audio API conserva efectos y música procedural de respaldo.

## Ejecutar

La opción más directa:

1. Abrí la carpeta del juego.
2. Hacé doble clic en `index.html`.
3. Presioná `T`, `Enter` o el botón **Presioná Start**.

También se puede servir desde cualquier servidor estático. Por ejemplo:

```powershell
npx.cmd --yes http-server -p 4177 -c-1
```

Luego abrí `http://127.0.0.1:4177/`.

## Controles

| Acción | Teclado | Gamepad | Táctil |
|---|---|---|---|
| Movimiento / puntería | `←` `↑` `→` `↓` | Stick / cruceta | Stick analógico |
| Salto | `↑` | Arriba | Stick hacia arriba |
| Salto diagonal | `↑` + `←` / `→` | Stick diagonal | Stick diagonal |
| Súper de misión | `A` | Botón principal | Botón A |
| Disparo direccional | Flecha + `S` | Dirección + botón secundario | Stick + botón B |
| Acción contextual | `D` | Botón 3 / hombro | Botón C |
| Nivel 1: cubrir / parry | `D` | Botón 3 / hombro | Botón C |
| Nivel 2: invertir polaridad | `↓` + `D` | Abajo + acción | Abajo + C |
| Nivel 3: grabar/desplegar Eco | `D` | Botón 3 / hombro | Botón C |
| Start / pausa | `T` / `Escape` | Start / Select | Start |

El salto tiene altura variable, coyote time y memoria de pulsación. El stick y el teclado registran ocho direcciones reales para saltar y disparar en diagonal. El parry se activa pulsando defensa justo antes del impacto. Cada misión equipa un arma y un súper propios: **Tormenta Pelapapas**, **Pulso Sobrecargado** y **Floración Cronal**. La barra SÚPER se carga derrotando enemigos y reuniendo cultivos; los cultivos también recuperan un punto de salud.

El Nivel 1 se despliega sobre **16.835 píxeles de mundo**, con cinco zonas, seis combates de distrito, oleadas tardías de tres fases, rutas a distintas alturas, plataformas, peligros visibles y una arena final más exigente. El piso usa una franja ilustrada continua de metal, piedra mojada, desagües y tuberías que acompaña el desplazamiento del nivel.

Al terminar cada tramo aparece un **informe de fuga**: muestra el mapa completo de cinco zonas, lo superado, el objetivo actual, los destinos bloqueados, bajas, coleccionables, puntuación, tiempo y el arma que se incorpora. Se puede continuar con `A`, `S` o `T` y también avanza automáticamente.

## Recorrido

1. **La verdulería:** introducción y tutorial integrado, cucarachas mensajeras y licuadora industrial.
2. **La vereda:** primer panorama de la ciudad, palomas extorsionadoras y plataformas urbanas.
3. **Mercado nocturno:** rutas alta y baja, impulsores, ratas chatarreras, objetos destruibles, plataformas móviles y checkpoint.
4. **Callejón de contenedores:** rutas de calle y tejados, perros dron, lluvia, vapor y persecución.
5. **Don Bigotes y Rita:** jefe de 170 puntos y tres fases con ocho poses ilustradas, zarpazo, salto, carga, lanzamiento, golpe sísmico, lluvia de expedientes, ondas de piso, ventanas de núcleo vulnerable y Rita desviando, atacando y enlazando el núcleo.

## Nivel 2 · El Expreso Fermentado

El segundo nivel tiene **15.015 píxeles propios**, fondos, utilería, arma, cuatro familias enemigas y jefe exclusivos. No reutiliza la estructura de combate del primero.

1. **Estación Cero:** acertijo físico; el pulso magnético atrae o repele carga para abrir la salida.
2. **El Expreso Fermentado:** carrera sobre un tren elevado; las señales obligan a alternar agacharse y saltar.
3. **Aduana de Sabores:** circuito de disparos de polaridad en secuencia `N → S → N`; el relé activo tiene halo, cada estación indica la polaridad y Rita evita que un error bloquee la campaña.
4. **Vivero de Vigilancia:** infiltración bajo escáneres con telegráfica amarilla y barrido verde; la cobertura evita la alarma y Rita sabotea cámaras cuando la vigilancia sube.
5. **La Interventora pH:** jefe de polaridad variable; los disparos opuestos rompen el escudo y abren el núcleo para el ataque coordinado de Rita.

Los enemigos nuevos son Mosquito Fiscal, Enlatador-9, Moho Prófugo y Anguila Conductora. Rita acompaña toda la misión con física de suelo, respiración, carrera, salto, ataque, curación de emergencia, parry, sabotaje, enlace magnético y victoria. El arma exclusiva es el **Electroimán de Salmuera**; `D` emite su pulso contextual y `↓+D` alterna Norte/Sur. Estación, tren, aduana, invernadero y motor están unidos por cuatro ilustraciones puente: cada panel ocupa coordenadas reales del mundo y se desplaza exactamente con la cámara, sin paneo lento interno ni cambios súbitos.

## Nivel 3 · El Jardín que Recuerda

El tercer nivel es el más grande: **19.800 píxeles**, seis sectores, fondos, arma, artefactos, cuatro familias enemigas, persecución animada y jefe exclusivos.

1. **Archivo de Semillas:** el Eco Germinal graba 2,4 segundos de movimiento, repite la ruta y sostiene una placa mientras Zana ocupa otra; si se mantiene una placa, Rita puede ocupar la segunda como solución cooperativa alternativa.
2. **Jardines Invertidos:** los disparos del Cronorregador hacen crecer plataformas y construyen la ruta.
3. **Canal de Riego Vertical:** corrientes con fuerza y dirección propias cambian el salto; tres válvulas controlan la salida.
4. **Bosque de Antenas:** las Semillas Mímicas prefieren copiar y perseguir al Eco, lo que permite distraerlas.
5. **La Cosecha Automática:** una cosechadora botánico-industrial animada persigue a Zana; regar brotes crea atajos en marcha y empuja la máquina hacia atrás.
6. **Madre Micelia:** no tiene escudo convencional. Hay que irrigar tres corazones raíz; Rita corta la red durante una ventana breve y recién entonces el núcleo recibe daño.

Los enemigos son Caracol Archivista, Avispa Podadora, Sapo Sifón y Semilla Mímica. El arma **Cronorregador de Fase** modifica el escenario además de dañar. Rita combate, cura, se desplaza con gravedad y apoyos reales, resuelve enlaces, cultiva un puente de seguridad si detecta un atasco y corta la red micelial. Las placas, plantas y corrientes ahora tienen símbolos, verbos y anticipaciones visuales; ningún acertijo depende sólo de un color o de una frase críptica. Archivo, jardines, canal, antenas, cosecha y núcleo están unidos por cinco ilustraciones puente dibujadas para el recorrido 1:1. Entre niveles, un expediente de campaña muestra los tres jefes, lo superado, la pista narrativa y el próximo destino.

La campaña incluye coleccionables propios por nivel, puntuación, combo, reintentos, dificultades Normal/Fácil, pausa, reinicio de checkpoint, Game Over y pantallas de avance y victoria.

## Banda sonora

- **Intro — Zanahoria Terminal:** portada y menú principal.
- **Zana en la verdulería:** Nivel 1 completo.
- **Zana en Mercado Lluvia:** Nivel 2 completo.
- **Callejón de Contenedores:** Nivel 3 completo.

Los cuatro originales fueron normalizados y optimizados a MP3 estéreo de 112 kbps. El paquete pasó de 22,79 MB a 13,65 MB sin recortar las canciones. La intro se solicita al activar el audio; cada tema de nivel se descarga recién al entrar a su misión, se reproduce en bucle y utiliza un fundido de 1,15 segundos al cambiar. Si el navegador rechaza o no puede decodificar un archivo, el sintetizador procedural continúa automáticamente.

## Accesibilidad

- Textos de alto contraste y estado expresado con texto además de color.
- Navegación de menús con teclado y focos visibles.
- Opción para reducir movimiento de cámara.
- Opción para desactivar vibración de pantalla.
- Volumen general, música y efectos configurables por separado.
- Silencio total y pausa en cualquier momento.
- Respeto automático de `prefers-reduced-motion`.
- Controles táctiles multipulsación en pantallas compatibles.
- Objetivos táctiles de al menos 52 px y áreas seguras para teléfonos con recorte de pantalla.
- Aviso de orientación vertical, botón de pantalla completa y bloqueo horizontal cuando el navegador lo permite.

## Teléfonos y PWA

- La disposición recomendada es horizontal 16:9.
- En horizontal, el stick analógico, A/B/C y Start viven en un dock separado debajo del lienzo: nunca tapan enemigos, mecanismos ni objetivos.
- El stick registra ocho direcciones y A/B/C aceptan varios dedos al mismo tiempo, incluido salto diagonal y disparo direccional.
- En **Opciones** se puede ubicar el stick a la izquierda o a la derecha; la posición inicial es izquierda y la preferencia queda guardada.
- En vertical aparece una pantalla explícita para girar el teléfono; no se ofrece una versión deformada del juego.
- `manifest.webmanifest` habilita instalación como aplicación y declara orientación horizontal.
- `sw.js` conserva la carcasa y almacena cada recurso artístico cuando se usa; los niveles 2 y 3 cargan su arte sólo al comenzar, evitando decodificar toda la campaña en la portada.
- La banda sonora también usa carga diferida: nunca descarga simultáneamente las cuatro canciones en una visita nueva.

## Publicar en GitHub Pages

1. Creá un repositorio nuevo en GitHub.
2. Subí el contenido de esta carpeta a la rama principal, con `index.html` en la raíz.
3. Abrí **Settings → Pages**.
4. En **Build and deployment**, elegí **Deploy from a branch**.
5. Seleccioná la rama principal y la carpeta `/ (root)`.
6. Guardá. GitHub mostrará la URL pública cuando termine el despliegue.

No hace falta cambiar rutas: todos los archivos se referencian de forma relativa.

La carpeta `output/` y las fuentes de chroma `*-key.png` están excluidas mediante `.gitignore`; no son necesarias para ejecutar el juego. Ningún archivo de runtime supera el límite individual de GitHub.

## Estructura

```text
Zanahoria Terminal/
├── index.html          # Canvas, menús, HUD y controles accesibles
├── README.md
├── LICENSE
├── .gitignore
├── .nojekyll          # Evita procesamiento innecesario en GitHub Pages
├── manifest.webmanifest
├── sw.js              # Caché progresiva y modo instalable
├── assets/
│   ├── images/         # Fondos ilustrados de verdulería, ciudad y arena
│   ├── sprites/        # Zana, enemigos, jefe, Rita y utilería
│   └── audio/          # Intro y una canción MP3 optimizada por nivel
├── css/
│   └── styles.css      # Dirección visual, interfaz y responsive
└── js/
    ├── audio.js        # Música y efectos sintetizados
    ├── input.js        # Teclado, touch multipulsación y Gamepad API
    ├── entities.js     # Pools, utilidades y render de respaldo
    ├── game.js         # Física, Nivel 1, IA, cámara, Don Bigotes y campaña
    ├── level2.js       # Nivel 2, polaridad, acertijos, Rita y La Interventora pH
    ├── level3.js       # Eco, cultivo, corrientes, cosechadora y Madre Micelia
    └── main.js         # Arranque, menús, configuración y accesibilidad
```

## Arquitectura y rendimiento

- Canvas interno de 1280×720 con escalado responsivo 16:9.
- Bucle con `requestAnimationFrame` y actualización fija a 60 Hz.
- Física con delta fijo, colisiones por barrido vertical y cámara con anticipación.
- Pools reutilizables para proyectiles y partículas.
- Pausa automática al perder visibilidad.
- Carga diferida de los paquetes artísticos de los niveles 2 y 3 y de cada canción de campaña.
- Banda sonora procedural por misión con percusión, armonías y ambientes diferenciados para tren, riego, jardín, persecución y jefes.
- Caché de aplicación progresiva: no precarga decenas de megabytes que el jugador todavía no visitó.
- Estado de QA legible mediante `window.render_game_to_text()` y avance determinista mediante `window.advanceTime(ms)`.

## Créditos y licencia

Diseño, código, dirección artística, ilustraciones, narrativa, banda sonora suministrada y audio procedural. Autoría: **Ariel Marcelo Gómez**.

Distribuido bajo la licencia MIT incluida en `LICENSE`.
