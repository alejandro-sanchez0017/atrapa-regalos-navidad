# 🎅 Atrapa los Regalos 🎄

Juego web de temática navideña diseñado con **CSS puro** como protagonista (escenario invernal con aurora boreal, pinos nevados, nieve multicapa, luces parpadeantes, humo animado y chimeneas en un tablero 6×6) y JavaScript mínimo para la lógica de puntuación, combos, dificultades y temporizador.

---

## 🚀 Cómo ejecutarlo

No requiere instalación ni librerías externas:

1. Clona este repositorio o descárgalo en formato ZIP:
   ```bash
   git clone [https://github.com/alejandro-sanchez0017/atrapa-regalos-navidad.git](https://github.com/alejandro-sanchez0017/atrapa-regalos-navidad.git)

   🎮 Cómo se juega
Elige un nivel de dificultad (❄️ Fácil, 🎄 Normal o 🔥 Caos) y pulsa «Empezar partida». Tienes 30 segundos para lograr la mayor puntuación haciendo clic en los objetos que asoman por las 36 chimeneas:

🎁 Regalo: suma +10 puntos.

🌟 Estrella dorada: suma +25 puntos, aparece durante menos tiempo y activa un destello dorado.

🪨 Carbón: resta -15 puntos, sacude la chimenea y reinicia tu combo.

Mecánicas especiales
Sistema de combos: encadena aciertos sin tocar carbón para multiplicar los puntos obtenidos (🔥 x2 a partir de 3 aciertos seguidos y ⚡ x3 desde 6 aciertos).

Modo frenético: en los últimos 10 segundos, la barra de tiempo pasa a rojo, el reloj late, el borde del tablero brilla y los objetivos aparecen más rápido.

Resultados y récord: al terminar se abre un resumen con tu rango navideño (Aprendiz de Elfo, Elfo Experto, Maestro Juguetero o Leyenda de la Navidad), aciertos totales y racha máxima. El récord personal se guarda automáticamente en el navegador (localStorage).

🎨 Aspectos técnicos destacados (CSS)
Maquetación: CSS Grid para el tablero 6×6 y la cuadrícula del modal; Flexbox para el marcador, selector de dificultad, controles y pie de reglas, con diseño responsive para móvil y tablet.

Escenario y efectos en CSS puro: fondo multicapa con estrellas, aurora boreal, luna con halo, colinas, pinos creados con clip-path, tarjetas estilo glassmorphism y chimeneas con textura de ladrillo, nieve y humo.

Animaciones @keyframes: twinkle, auroraMove, snowFall, lightBlink, smokeRise, goldPulse, chimneyShake, feverBorder, sparkBurst (explosión radial de chispas), floatUp, timePulse, statPop, shimmer, vignetteFlash, fadeIn y modalPop.

Transiciones y accesibilidad: transiciones fluidas en objetivos, botones, barra de progreso y tarjetas; soporte para prefers-reduced-motion, tabular-nums, touch-action: manipulation y cierre del modal con la tecla Esc.

Uso de IA
Durante el desarrollo de esta práctica se ha utilizado Gemini como asistente paso a paso para:

Organizar el desarrollo por fases y estructurar los commits siguiendo el formato convencional (feat:, style:, fix:, docs:).

Diseñar la estética navideña, las chimeneas, los pinos, el humo, el modal glassmorphism y las animaciones @keyframes en CSS puro.

Implementar la lógica en JavaScript para el tablero 6×6, las dificultades, el sistema de combos, las partículas, el temporizador y el guardado del récord.

Resolver dudas sobre comandos de Git y la conexión del repositorio con GitHub.

Todo el código ha sido revisado, probado en el navegador y ajustado según los requisitos de la práctica y las preferencias de diseño del proyecto.
