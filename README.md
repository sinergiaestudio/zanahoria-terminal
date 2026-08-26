# ZANAHORIA TERMINAL: AMOR EN ESCABECHE

Jugá online: **https://sinergiaestudio.github.io/ZT-AE/**

> **Proyecto padre e hijo.** Este juego fue creado por **Ariel Marcelo Gómez junto a su hijo Yaco Gómez** para enseñarle, de manera práctica, cómo se imagina, diseña, programa, prueba y publica un videojuego.

El repositorio queda publicado para que cualquier persona pueda jugarlo, estudiarlo, aprender de su código y crear sus propias variantes conforme a la licencia MIT.

> **“El amor es rojo. La ciudad también.”**

Videojuego 2D completo para navegador protagonizado por Zana y Rita. La campaña incluye ocho niveles extensos: la fuga nocturna hasta Don Bigotes, el Expreso Fermentado, el Jardín que Recuerda, Canal Cero, Puerto Salmuera, Torre Fermento, Distrito Licuadora y el Núcleo de la Mañana. Cada capítulo tiene arma, enemigos, interacción central y jefe propios.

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
| Nivel 4: capturar / parry de señal | `D` | Botón 3 / hombro | Botón C |
| Agarrar / soltar / palancas | `W` | Botón superior | Botón W |
| Start / pausa | `T` / `Escape` | Start / Select | Start |

El salto tiene altura variable, coyote time y memoria de pulsación. El stick y el teclado registran ocho direcciones reales para saltar y disparar en diagonal. El parry se activa pulsando defensa justo antes del impacto. Cada misión conserva un súper propio: **Tormenta Pelapapas**, **Pulso Sobrecargado**, **Floración Cronal** y **Corte del Director**. La barra SÚPER se carga derrotando enemigos y reuniendo cultivos; los nutrientes visibles recuperan hasta dos puntos de salud.

El arsenal ya no cambia al azar. Cada núcleo descubierto lo mejora en una secuencia fija de siete grados: **tiro preciso → ráfaga doble → escopeta triple → cohete explosivo → llama corta con quemadura → rayo perforante → onda suprema multicolor**. Cada grado cambia de forma comprobable la cantidad de proyectiles, cadencia, daño, alcance y propiedad especial, además de la pose de Zana; Rita sincroniza su equipo con el mismo grado. Un impacto baja como máximo **dos rangos** y una reaparición conserva el rango restante. Desde el Nivel 4 hay seis mejoras localizables por misión, de modo que el Poder VII se puede alcanzar jugando y explorando.

El Nivel 1 se despliega sobre **16.835 píxeles de mundo**, con cinco zonas, seis combates de distrito, oleadas tardías de tres fases, rutas a distintas alturas, plataformas, peligros visibles y una arena final más exigente. El piso usa una franja ilustrada continua de metal, piedra mojada, desagües y tuberías que acompaña el desplazamiento del nivel.

Los cambios de sector del Nivel 1 permanecen dentro de la acción mediante un indicador breve; ya no interrumpen la misión con pantallas completas. Al presionar Start se abre primero el **mapa animado de campaña**: anticipa los ocho destinos, comienza por La Verdulería, bifurca entre Expreso y Jardín y después continúa hacia Canal Cero y la cadena que alimenta el Extractor Cero.

La partida comienza con **3 vidas**. Los cajones y objetos ocultos pueden revelar salud, potencia o una vida adicional. Desde el menú, la secuencia `A A A · B B B · C C C · Start` desbloquea el archivo clandestino, el selector directo de niveles y el cheat opcional de vidas infinitas. La portada también ofrece una introducción ilustrada, opcional y saltable, de unos 26 segundos.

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

Los enemigos nuevos son Mosquito Fiscal, Enlatador-9, Moho Prófugo y Anguila Conductora. Rita acompaña toda la misión con física de suelo, respiración, carrera, salto, ataque, curación de emergencia, parry, sabotaje, enlace magnético y victoria. El módulo de misión **Electroimán de Salmuera** agrega polaridad a todos los grados del arsenal; `D` emite el pulso contextual, `↓+D` alterna Norte/Sur y `W` arrastra cargas, puentea el relé activo o desconecta cámaras cercanas. Estación, tren, aduana, invernadero y motor están unidos por cuatro ilustraciones puente: cada panel ocupa coordenadas reales del mundo y se desplaza exactamente con la cámara, sin paneo lento interno ni cambios súbitos.

## Nivel 3 · El Jardín que Recuerda

El tercer nivel es el más grande: **19.800 píxeles**, seis sectores, fondos, arma, artefactos, cuatro familias enemigas, persecución animada y jefe exclusivos.

1. **Archivo de Semillas:** el Eco Germinal graba 2,4 segundos de movimiento, repite la ruta y sostiene una placa mientras Zana ocupa otra; si se mantiene una placa, Rita puede ocupar la segunda como solución cooperativa alternativa.
2. **Jardines Invertidos:** los disparos del Cronorregador hacen crecer plataformas; tres sistemas de polea ofrecen una ruta física alternativa. `W` agarra o suelta la soga y mueve palancas, mientras el stick bombea el balanceo y regula su longitud.
3. **Canal de Riego Vertical:** corrientes con fuerza y dirección propias cambian el salto; tres válvulas controlan la salida.
4. **Bosque de Antenas:** las Semillas Mímicas prefieren copiar y perseguir al Eco, lo que permite distraerlas.
5. **La Cosecha Automática:** una cosechadora botánico-industrial animada persigue a Zana; regar brotes crea atajos en marcha y empuja la máquina hacia atrás.
6. **Madre Micelia:** no tiene escudo convencional. Hay que irrigar tres corazones raíz; Rita corta la red durante una ventana breve y recién entonces el núcleo recibe daño.

Los enemigos son Caracol Archivista, Avispa Podadora, Sapo Sifón y Semilla Mímica. El módulo **Cronorregador de Fase** permite que todos los grados del arsenal modifiquen el escenario además de dañar. Rita combate, cura, se desplaza con gravedad y apoyos reales, resuelve enlaces, cultiva un puente de seguridad si detecta un atasco y corta la red micelial. Las placas, plantas y corrientes ahora tienen símbolos, verbos y anticipaciones visuales; ningún acertijo depende sólo de un color o de una frase críptica. Los tres abismos iniciales poseen apoyos permanentes y una ruta de poleas/sogas alternativa. Archivo, jardines, canal, antenas, cosecha y núcleo están unidos por cinco ilustraciones puente dibujadas para el recorrido 1:1.

## Nivel 4 · Canal Cero: La Verdad en Oferta

El cuarto nivel es el más grande: **22.800 píxeles**, siete actos, siete panoramas conectados 1:1, arte de personajes exclusivo y un piso continuo sin saltos de fe ni barras genéricas. Retoma literalmente la orden de “detox de la mañana” de la historia original: Canal Cero la convirtió en un formato televisivo y Zana entra a recuperar el montaje.

1. **Depósito de Identidades:** Zana roba la Editora Prisma y abre decorados mediante mesas de dirección físicas.
2. **Hogar Modelo en Llamas:** cocina, luces y escenografía cambian con `W`; el sistema de audiencia premia alternar disparo, captura, dirección y cooperación.
3. **Paseo de Patrocinadores:** sabotaje de emisiones con una salida doble, por consolas o por reputación de audiencia.
4. **Ascensor de Audiencia:** tres tandas verticales con formatos cambiantes; Rita corta una de ellas y evita bloqueos.
5. **Cartel Vivo:** persecución sobre una pantalla móvil; el escenario avanza, hay blancos de enfoque y compuertas legibles para saltar o agacharse.
6. **Control Maestro:** tres señales deben liberarse; Rita toma consolas, corta cables, pelea y cura.
7. **Canal Cero en Vivo:** Doña Blenda alterna Cocina, Clima y Concurso. Hay que capturar sus ataques con `D`, activar tres cámaras con `W` y exponer su núcleo en vez de vaciar una barra sin lectura.

Los enemigos son Camarógrafo Cíclope, Aplausómetro, Censor Tijera e Influencer Nabo. La **Editora Prisma** agrega captura y montaje al arsenal progresivo; `D` abre un visor de captura, `W` opera focos, palancas, consolas y cámaras, y `A` ejecuta **Corte del Director**. Los rollos premium y el catering clandestino conceden salud, potencia, vidas y carga de súper. Rita actúa como codirectora: sabotea, resuelve tareas paralelas, escala su ataque con Zana, rescata y toma el control si detecta demora. Para evitar tramos muertos, el “sprint de dirección” acelera automáticamente los espacios ya despejados y el ascensor condensa sus tres formatos en 11,4 segundos. Entre niveles, el expediente de campaña muestra los cuatro jefes y la pista que conduce desde la memoria recuperada hasta Canal Cero.

## Niveles 5–8 · La cadena de la mañana

- **Nivel 5 — Puerto Salmuera (15.200 px):** una marea cíclica convierte la ruta alta en refugio, las válvulas invierten el pulso del agua, el esquife se controla en marcha y el Almirante Vinagre alterna ola rasante, arpones dirigidos y corriente de retorno.
- **Nivel 6 — Torre Fermento (15.600 px):** la presión sube de verdad, las válvulas la descargan, el vapor obliga a cambiar de altura, la burbuja se conduce en ocho direcciones y el Abad Burbuja encierra, levanta columnas y comprime el centro de la arena.
- **Nivel 7 — Distrito Licuadora (16.200 px):** cintas reversibles, transporte físico de un motor pesado y bifurcaciones contra corriente. El Ingeniero Centrífugo usa tirón de vórtice, sierras en tres carriles y golpes magnéticos localizados.
- **Nivel 8 — Núcleo de la Mañana (17.000 px):** Zana y Rita resuelven relevos alternados, liberan prisiones y abren tres prismas en la arena. El Rey Détox — Extractor Cero combina abanico solar, columnas de extracción y un pulso que exige cobertura.

Los cuatro niveles usan panoramas propios anclados al mundo y desplazados 1:1 con la cámara, pisos arquitectónicos diferenciados y doce recompensas: seis ascensos de arsenal, dos vidas y cuatro nutrientes. Sus enemigos disparan salmuera, burbujas con gravedad, discos centrífugos o soles triples según la misión. Cada jefe posee tres patrones exclusivos, anticipaciones visuales y una ventana de contraataque; ya no comparten la misma lluvia de proyectiles. El cierre final reúne a Zana y Rita en una acción conjunta y abre las cápsulas sobre la ciudad.

La campaña incluye coleccionables propios por nivel, puntuación, combo, tres vidas, vidas adicionales descubribles, dificultades Normal/Fácil, pausa, reinicio de checkpoint, Game Over, mapa de rutas, selector clandestino y pantallas de avance y victoria.

## Banda sonora

- **Intro — Zanahoria Terminal:** portada y menú principal.
- **Zana en la verdulería:** Nivel 1 completo.
- **Zana en Mercado Lluvia:** Nivel 2 completo.
- **Callejón de Contenedores:** Nivel 3 completo.
- **Canal Cero y cadena final:** los niveles 4–8 combinan variaciones por misión, capas procedurales de combate y los cuatro temas suministrados, sin cortar la música durante los cambios de sector.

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
- En horizontal, el stick analógico, A/B/C/W y Start viven en un dock separado debajo del lienzo: nunca tapan enemigos, mecanismos ni objetivos.
- El stick registra ocho direcciones y A/B/C/W aceptan varios dedos al mismo tiempo, incluido salto diagonal, disparo direccional y agarre.
- En **Opciones** se puede ubicar el stick a la izquierda o a la derecha; la posición inicial es izquierda y la preferencia queda guardada.
- En vertical aparece una pantalla explícita para girar el teléfono; no se ofrece una versión deformada del juego.
- `manifest.webmanifest` habilita instalación como aplicación y declara orientación horizontal.
- `sw.js` conserva la carcasa y almacena cada recurso artístico cuando se usa; los niveles 2–8 cargan su arte sólo al comenzar, evitando decodificar toda la campaña en la portada.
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
    ├── level4.js       # Canal Cero, audiencia, cartel vivo, Rita y Doña Blenda
    ├── level5plus.js   # Puerto, Torre, Distrito, final, cuatro jefes y mecánicas propias
    └── main.js         # Arranque, menús, configuración y accesibilidad
```

## Arquitectura y rendimiento

- Canvas interno de 1280×720 con escalado responsivo 16:9.
- Bucle con `requestAnimationFrame` y actualización fija a 60 Hz.
- Física con delta fijo, colisiones por barrido vertical y cámara con anticipación.
- Pools reutilizables para proyectiles y partículas.
- Pausa automática al perder visibilidad.
- Carga diferida de los paquetes artísticos de los niveles 2–8 y de cada canción de campaña.
- Banda sonora procedural por misión con percusión, armonías y ambientes diferenciados para tren, riego, jardín, persecución y jefes.
- Caché de aplicación progresiva: no precarga decenas de megabytes que el jugador todavía no visitó.
- Estado de QA legible mediante `window.render_game_to_text()` y avance determinista mediante `window.advanceTime(ms)`.

## Créditos y licencia

Diseño, código, dirección artística, ilustraciones, narrativa, banda sonora suministrada y audio procedural. Creado por **Ariel Marcelo Gómez y Yaco Gómez** como un proyecto compartido para aprender a desarrollar videojuegos.

Distribuido bajo la licencia MIT incluida en `LICENSE`.
