# 🎅 Atrapa los Regalos 🎄

Juego web de temática navideña diseñado con **CSS puro** como protagonista (escenario invernal con aurora boreal, nieve multicapa, luces parpadeantes y chimeneas nevadas en un tablero 6×6) y JavaScript mínimo para la lógica de puntuación y temporizador.

---

## 🚀 Cómo ejecutarlo

No requiere instalación ni dependencias externas:

1. Clona este repositorio o descárgalo en formato ZIP:
   ```bash
   git clone [https://github.com/alejandro-sanchez0017/atrapa-regalos-navidad.git](https://github.com/alejandro-sanchez0017/atrapa-regalos-navidad.git)

🎮 Cómo se juega
Tienes 30 segundos para conseguir la mayor puntuación posible haciendo clic sobre los objetos que asoman por las 36 chimeneas del tablero:

🎁 Regalo: suma +10 puntos.

🌟 Estrella dorada: suma +25 puntos (aparece menos tiempo y brilla).

🪨 Carbón: resta -15 puntos y hace temblar la chimenea.

Reglas adicionales
En los últimos 10 segundos se activa el modo frenético: el borde del tablero parpadea, el reloj avisa en rojo y los objetos aparecen más rápido.

La puntuación nunca baja de 0 y tu récord personal se guarda automáticamente en el navegador (localStorage).

Al finalizar la partida, puedes volver a empezar pulsando «Jugar de nuevo».

🎨 Aspectos técnicos destacados (CSS)
Maquetación: CSS Grid para el tablero de 6×6 chimeneas y Flexbox para el marcador, controles y pie de reglas, con adaptación responsive para móvil y tablet.

Animaciones @keyframes: estrellas parpadeantes (twinkle), aurora boreal (auroraMove), caída de nieve (snowFall), guirnalda de luces (lightBlink), brillo de estrella (goldPulse), sacudida del carbón (chimneyShake), borde frenético (feverBorder), puntuación flotante (floatUp) y alerta del temporizador (timePulse).

Transiciones: aparición suave de los objetivos desde las chimeneas, efectos hover en botones, tarjetas y chimeneas.

Accesibilidad: soporte para prefers-reduced-motion y etiquetas aria-label / aria-live.

Uso de IA
Durante el desarrollo de esta práctica se ha utilizado Gemini como asistente paso a paso para:

Planificar la estructura del proyecto y organizar los commits siguiendo el formato convencional (feat:, style:, fix:, docs:).

Diseñar el escenario navideño, las chimeneas en CSS puro y las animaciones @keyframes (aurora boreal, nieve, luces y efectos de juego).

Implementar la lógica mínima en JavaScript para el tablero 6×6, el temporizador, el modo frenético y el guardado de récord.

Resolver dudas puntuales sobre comandos de Git y la vinculación del repositorio con GitHub.

Todo el código generado ha sido revisado, probado en el navegador y ajustado según las preferencias de diseño (como la ampliación del tablero a 6×6 y la mejora visual del fondo).
