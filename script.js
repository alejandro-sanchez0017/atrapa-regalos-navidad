// === REFERENCIAS AL DOM ===
const scoreEl = document.getElementById('score');
const timeEl = document.getElementById('time');
const bestScoreEl = document.getElementById('best-score');
const boardEl = document.getElementById('board');
const startBtn = document.getElementById('start-btn');
const statusMsg = document.getElementById('status-msg');
const chimneys = Array.from(document.querySelectorAll('.chimney'));

// === CONFIGURACIÓN DEL JUEGO ===
const GAME_DURATION = 30;
const TYPES = [
  { name: 'gift', emoji: '🎁', points: 10, weight: 65, duration: 1450 },
  { name: 'star', emoji: '🌟', points: 25, weight: 15, duration: 950 },
  { name: 'coal', emoji: '🪨', points: -15, weight: 20, duration: 1250 }
];

// === ESTADO DE LA PARTIDA ===
let score = 0;
let timeLeft = GAME_DURATION;
let bestScore = Number(localStorage.getItem('christmasBestScore')) || 0;
let isPlaying = false;
let countdownTimer = null;
let spawnTimer = null;
const hideTimers = new Map();

bestScoreEl.textContent = bestScore;

// === ELEGIR TIPO DE OBJETIVO SEGÚN PROBABILIDAD ===
function getRandomType() {
  const roll = Math.random() * 100;
  let acc = 0;
  for (const type of TYPES) {
    acc += type.weight;
    if (roll < acc) return type;
  }
  return TYPES[0];
}

// === MOSTRAR PUNTUACIÓN FLOTANTE SOBRE LA CHIMENEA ===
function showFloatingScore(chimney, points, type) {
  const popup = document.createElement('span');
  popup.className = `score-popup ${type === 'coal' ? 'negative' : type === 'star' ? 'star' : 'positive'}`;
  popup.textContent = points > 0 ? `+${points}` : `${points}`;
  chimney.appendChild(popup);
  setTimeout(() => popup.remove(), 650);
}

// === LIMPIAR UNA CHIMENEA ===
function clearChimney(chimney) {
  if (hideTimers.has(chimney)) {
    clearTimeout(hideTimers.get(chimney));
    hideTimers.delete(chimney);
  }
  chimney.classList.remove('active', 'type-gift', 'type-star', 'type-coal');
  delete chimney.dataset.type;
  delete chimney.dataset.points;
}

// === MOSTRAR UN OBJETIVO EN UNA CHIMENEA LIBRE ===
function spawnTarget() {
  if (!isPlaying) return;

  const freeChimneys = chimneys.filter((c) => !c.classList.contains('active'));
  if (freeChimneys.length === 0) return;

  const chimney = freeChimneys[Math.floor(Math.random() * freeChimneys.length)];
  const targetBtn = chimney.querySelector('.target');
  const type = getRandomType();

  targetBtn.textContent = type.emoji;
  chimney.dataset.type = type.name;
  chimney.dataset.points = type.points;
  chimney.classList.add('active', `type-${type.name}`);

  const speedFactor = timeLeft <= 10 ? 0.78 : 1;
  const visibleTime = Math.round(type.duration * speedFactor);

  const timer = setTimeout(() => {
    clearChimney(chimney);
  }, visibleTime);

  hideTimers.set(chimney, timer);
}

// === BUCLE DE APARICIÓN DE OBJETIVOS ===
function scheduleNextSpawn() {
  if (!isPlaying) return;

  const isFever = timeLeft <= 10;
  const burstCount = isFever ? 2 : (Math.random() < 0.45 ? 2 : 1);

  for (let i = 0; i < burstCount; i++) {
    spawnTarget();
  }

  const nextDelay = isFever ? 420 : 620;
  spawnTimer = setTimeout(scheduleNextSpawn, nextDelay);
}

// === GESTIÓN DEL CLIC EN CADA CHIMENEA ===
chimneys.forEach((chimney) => {
  const targetBtn = chimney.querySelector('.target');

  targetBtn.addEventListener('click', () => {
    if (!isPlaying || !chimney.classList.contains('active')) return;

    const type = chimney.dataset.type;
    const points = Number(chimney.dataset.points);

    score = Math.max(0, score + points);
    scoreEl.textContent = score;

    clearChimney(chimney);
    showFloatingScore(chimney, points, type);

    if (type === 'coal') {
      chimney.classList.remove('shake');
      void chimney.offsetWidth;
      chimney.classList.add('shake');
      statusMsg.textContent = '🪨 ¡Uy, carbón! -15 puntos';
    } else {
      chimney.classList.add('hit');
      setTimeout(() => chimney.classList.remove('hit'), 260);
      statusMsg.textContent =
        type === 'star'
          ? '🌟 ¡Estrella dorada! +25 puntos'
          : '🎁 ¡Regalo atrapado! +10 puntos';
    }
  });
});

// === INICIAR PARTIDA ===
function startGame() {
  if (isPlaying) return;

  isPlaying = true;
  score = 0;
  timeLeft = GAME_DURATION;

  scoreEl.textContent = score;
  timeEl.textContent = `${timeLeft}s`;
  timeEl.classList.remove('time-warning');
  boardEl.classList.remove('fever');
  chimneys.forEach(clearChimney);

  startBtn.disabled = true;
  startBtn.textContent = '🎅 ¡Jugando...!';
  statusMsg.textContent = '¡Rápido, atrapa los regalos y evita el carbón!';

  scheduleNextSpawn();

  countdownTimer = setInterval(() => {
    timeLeft--;
    timeEl.textContent = `${timeLeft}s`;

    if (timeLeft === 10) {
      boardEl.classList.add('fever');
      timeEl.classList.add('time-warning');
      statusMsg.textContent = '🔥 ¡Últimos 10 segundos! ¡Modo frenético!';
    }

    if (timeLeft <= 0) {
      endGame();
    }
  }, 1000);
}

// === TERMINAR PARTIDA ===
function endGame() {
  isPlaying = false;
  clearInterval(countdownTimer);
  clearTimeout(spawnTimer);
  chimneys.forEach(clearChimney);
  boardEl.classList.remove('fever');
  timeEl.classList.remove('time-warning');

  if (score > bestScore) {
    bestScore = score;
    localStorage.setItem('christmasBestScore', bestScore);
    bestScoreEl.textContent = bestScore;
    statusMsg.textContent = `🏆 ¡Nuevo récord! Conseguiste ${score} puntos.`;
  } else {
    statusMsg.textContent = `🎄 ¡Tiempo agotado! Puntuación final: ${score} puntos.`;
  }

  startBtn.disabled = false;
  startBtn.textContent = '🔄 Jugar de nuevo';
}

startBtn.addEventListener('click', startGame);
