// === REFERENCIAS AL DOM ===
const scoreEl = document.getElementById('score');
const comboEl = document.getElementById('combo');
const comboCardEl = document.getElementById('combo-card');
const timeEl = document.getElementById('time');
const timeBarEl = document.getElementById('time-bar');
const bestScoreEl = document.getElementById('best-score');
const boardEl = document.getElementById('board');
const startBtn = document.getElementById('start-btn');
const statusMsg = document.getElementById('status-msg');
const screenFlashEl = document.getElementById('screen-flash');
const mascotEl = document.getElementById('santa-mascot');
const diffBtns = Array.from(document.querySelectorAll('.diff-btn'));
const chimneys = Array.from(document.querySelectorAll('.chimney'));

// Referencias del modal final
const modalEl = document.getElementById('result-modal');
const modalRecordBadge = document.getElementById('modal-record-badge');
const modalIcon = document.getElementById('modal-icon');
const modalRank = document.getElementById('modal-rank');
const modalSubtitle = document.getElementById('modal-subtitle');
const modalScore = document.getElementById('modal-score');
const modalHits = document.getElementById('modal-hits');
const modalStreak = document.getElementById('modal-streak');
const modalDiff = document.getElementById('modal-diff');
const modalRestartBtn = document.getElementById('modal-restart-btn');
const modalCloseBtn = document.getElementById('modal-close-btn');

// === CONFIGURACIÓN POR DIFICULTAD ===
const GAME_DURATION = 30;
const DIFFICULTIES = {
  easy: {
    label: 'Fácil',
    spawnDelay: 740,
    feverDelay: 520,
    durationFactor: 1.25,
    burstChance: 0.25,
    feverBurst: 2,
    coalWeight: 14
  },
  normal: {
    label: 'Normal',
    spawnDelay: 580,
    feverDelay: 400,
    durationFactor: 1.0,
    burstChance: 0.48,
    feverBurst: 2,
    coalWeight: 20
  },
  chaos: {
    label: 'Caos',
    spawnDelay: 390,
    feverDelay: 270,
    durationFactor: 0.78,
    burstChance: 0.72,
    feverBurst: 3,
    coalWeight: 26
  }
};

// === ESTADO DE LA PARTIDA ===
let currentDiffKey = 'normal';
let score = 0;
let streak = 0;
let maxStreak = 0;
let totalHits = 0;
let timeLeft = GAME_DURATION;
let bestScore = Number(localStorage.getItem('christmasBestScore')) || 0;
let isPlaying = false;
let countdownTimer = null;
let spawnTimer = null;
let mascotResetTimer = null;
const hideTimers = new Map();

bestScoreEl.textContent = bestScore;

// === SELECTOR DE DIFICULTAD ===
diffBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    if (isPlaying) return;
    currentDiffKey = btn.dataset.diff;
    diffBtns.forEach((b) => b.classList.toggle('active', b === btn));
    statusMsg.textContent = `Dificultad «${DIFFICULTIES[currentDiffKey].label}» lista. ¡Pulsa empezar!`;
  });
});

// === EFECTOS VISUALES Y PERSONAJE ===
function setMascotState(state, emoji) {
  if (!mascotEl) return;
  clearTimeout(mascotResetTimer);
  mascotEl.classList.remove('cheer', 'shock');
  void mascotEl.offsetWidth;
  mascotEl.textContent = emoji;
  mascotEl.classList.add(state);

  mascotResetTimer = setTimeout(() => {
    mascotEl.classList.remove('cheer', 'shock');
    mascotEl.textContent = '🎅';
  }, 550);
}

function popElement(el) {
  el.classList.remove('pop');
  void el.offsetWidth;
  el.classList.add('pop');
}

function triggerScreenFlash(type) {
  screenFlashEl.classList.remove('flash-coal', 'flash-star');
  void screenFlashEl.offsetWidth;
  screenFlashEl.classList.add(type === 'coal' ? 'flash-coal' : 'flash-star');
}

function spawnSparks(chimney, color) {
  const count = 8;
  for (let i = 0; i < count; i++) {
    const spark = document.createElement('span');
    spark.className = 'spark';
    const angle = (Math.PI * 2 * i) / count + (Math.random() * 0.4 - 0.2);
    const distance = 26 + Math.random() * 24;
    spark.style.setProperty('--x', `${Math.cos(angle) * distance}px`);
    spark.style.setProperty('--y', `${Math.sin(angle) * distance - 10}px`);
    spark.style.setProperty('--spark-color', color);
    chimney.appendChild(spark);
    setTimeout(() => spark.remove(), 520);
  }
}

function showFloatingScore(chimney, points, type, multiplier) {
  const popup = document.createElement('span');
  popup.className = `score-popup ${type === 'coal' ? 'negative' : type === 'star' ? 'star' : 'positive'}`;
  const multText = points > 0 && multiplier > 1 ? ` x${multiplier}` : '';
  popup.textContent = points > 0 ? `+${points}${multText}` : `${points}`;
  chimney.appendChild(popup);
  setTimeout(() => popup.remove(), 700);
}

// === ACTUALIZAR COMBO ===
function getMultiplier() {
  if (streak >= 6) return 3;
  if (streak >= 3) return 2;
  return 1;
}

function updateComboUI() {
  const mult = getMultiplier();
  comboCardEl.classList.remove('combo-x2', 'combo-x3');

  if (mult === 3) {
    comboEl.textContent = '⚡ x3';
    comboCardEl.classList.add('combo-x3');
  } else if (mult === 2) {
    comboEl.textContent = '🔥 x2';
    comboCardEl.classList.add('combo-x2');
  } else {
    comboEl.textContent = 'x1';
  }
}

// === ACTUALIZAR BARRA DE TIEMPO ===
function updateTimeBar() {
  const percent = (timeLeft / GAME_DURATION) * 100;
  timeBarEl.style.width = `${percent}%`;
  timeBarEl.classList.remove('warning', 'danger');

  if (timeLeft <= 10) {
    timeBarEl.classList.add('danger');
  } else if (timeLeft <= 15) {
    timeBarEl.classList.add('warning');
  }
}

// === ELEGIR OBJETIVO ALEATORIO ===
function getRandomType() {
  const diff = DIFFICULTIES[currentDiffKey];
  const coalWeight = diff.coalWeight;
  const starWeight = 16;
  const giftWeight = 100 - coalWeight - starWeight;

  const types = [
    { name: 'gift', emoji: '🎁', points: 10, weight: giftWeight, duration: 1450 },
    { name: 'star', emoji: '🌟', points: 25, weight: starWeight, duration: 980 },
    { name: 'coal', emoji: '🪨', points: -15, weight: coalWeight, duration: 1250 }
  ];

  const roll = Math.random() * 100;
  let acc = 0;
  for (const type of types) {
    acc += type.weight;
    if (roll < acc) return type;
  }
  return types[0];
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

// === MOSTRAR OBJETIVO EN CHIMENEA LIBRE ===
function spawnTarget() {
  if (!isPlaying) return;

  const freeChimneys = chimneys.filter((c) => !c.classList.contains('active'));
  if (freeChimneys.length === 0) return;

  const chimney = freeChimneys[Math.floor(Math.random() * freeChimneys.length)];
  const targetBtn = chimney.querySelector('.target');
  const type = getRandomType();
  const diff = DIFFICULTIES[currentDiffKey];

  targetBtn.textContent = type.emoji;
  chimney.dataset.type = type.name;
  chimney.dataset.points = type.points;
  chimney.classList.add('active', `type-${type.name}`);

  const feverFactor = timeLeft <= 10 ? 0.78 : 1;
  const visibleTime = Math.round(type.duration * diff.durationFactor * feverFactor);

  const timer = setTimeout(() => {
    clearChimney(chimney);
  }, visibleTime);

  hideTimers.set(chimney, timer);
}

// === BUCLE DE APARICIÓN ===
function scheduleNextSpawn() {
  if (!isPlaying) return;

  const diff = DIFFICULTIES[currentDiffKey];
  const isFever = timeLeft <= 10;
  const burstCount = isFever
    ? diff.feverBurst
    : Math.random() < diff.burstChance ? 2 : 1;

  for (let i = 0; i < burstCount; i++) {
    spawnTarget();
  }

  const nextDelay = isFever ? diff.feverDelay : diff.spawnDelay;
  spawnTimer = setTimeout(scheduleNextSpawn, nextDelay);
}

// === CLIC EN OBJETIVOS ===
chimneys.forEach((chimney) => {
  const targetBtn = chimney.querySelector('.target');

  targetBtn.addEventListener('click', () => {
    if (!isPlaying || !chimney.classList.contains('active')) return;

    const type = chimney.dataset.type;
    const basePoints = Number(chimney.dataset.points);

    clearChimney(chimney);

    if (type === 'coal') {
      streak = 0;
      score = Math.max(0, score + basePoints);
      scoreEl.textContent = score;
      updateComboUI();
      popElement(scoreEl);
      setMascotState('shock', '😵');

      showFloatingScore(chimney, basePoints, 'coal', 1);
      triggerScreenFlash('coal');

      chimney.classList.remove('shake');
      void chimney.offsetWidth;
      chimney.classList.add('shake');
      statusMsg.textContent = '🪨 ¡Carbón! -15 puntos y pierdes tu combo.';
      return;
    }

    // Acierto de regalo o estrella
    streak++;
    totalHits++;
    if (streak > maxStreak) maxStreak = streak;

    const multiplier = getMultiplier();
    const earned = basePoints * multiplier;

    score += earned;
    scoreEl.textContent = score;
    updateComboUI();
    popElement(scoreEl);
    setMascotState('cheer', type === 'star' || multiplier >= 2 ? '🥳' : '🎅');

    showFloatingScore(chimney, earned, type, multiplier);
    spawnSparks(chimney, type === 'star' ? '#ffd166' : '#4ade80');

    chimney.classList.add('hit');
    setTimeout(() => chimney.classList.remove('hit'), 260);

    if (type === 'star') {
      triggerScreenFlash('star');
      statusMsg.textContent = `🌟 ¡Estrella dorada! +${earned} puntos (Racha ${streak})`;
    } else {
      statusMsg.textContent = `🎁 ¡Regalo atrapado! +${earned} puntos (Racha ${streak})`;
    }
  });
});

// === CALCULAR RANGO NAVIDEÑO PARA EL MODAL ===
function getChristmasRank(finalScore) {
  if (finalScore >= 450) {
    return { icon: '👑', title: 'Leyenda de la Navidad', sub: '¡Reflejos legendarios! Papá Noel te ficha seguro.' };
  }
  if (finalScore >= 260) {
    return { icon: '🎅', title: 'Maestro Juguetero', sub: '¡Ritmo increíble atrapando regalos por todo el tejado!' };
  }
  if (finalScore >= 120) {
    return { icon: '🧝', title: 'Elfo Experto', sub: '¡Muy buena partida! Un poco más de racha y rompes el récord.' };
  }
  return { icon: '🎁', title: 'Aprendiz de Elfo', sub: '¡Buen calentamiento! Intenta encadenar combos sin tocar carbón.' };
}

function openResultModal(isNewRecord) {
  const rank = getChristmasRank(score);
  modalIcon.textContent = rank.icon;
  modalRank.textContent = rank.title;
  modalSubtitle.textContent = rank.sub;
  modalScore.textContent = score;
  modalHits.textContent = totalHits;
  modalStreak.textContent = maxStreak;
  modalDiff.textContent = DIFFICULTIES[currentDiffKey].label;
  modalRecordBadge.hidden = !isNewRecord;
  modalEl.hidden = false;
}

function closeResultModal() {
  modalEl.hidden = true;
}

// === INICIAR PARTIDA ===
function startGame() {
  if (isPlaying) return;

  closeResultModal();
  isPlaying = true;
  score = 0;
  streak = 0;
  maxStreak = 0;
  totalHits = 0;
  timeLeft = GAME_DURATION;

  scoreEl.textContent = score;
  timeEl.textContent = `${timeLeft}s`;
  updateComboUI();

  timeBarEl.style.transition = 'none';
  updateTimeBar();
  void timeBarEl.offsetWidth;
  timeBarEl.style.transition = '';

  timeEl.classList.remove('time-warning');
  boardEl.classList.remove('fever');
  chimneys.forEach(clearChimney);

  diffBtns.forEach((b) => (b.disabled = true));
  startBtn.disabled = true;
  startBtn.textContent = '🎅 ¡Jugando...!';
  statusMsg.textContent = '¡Rápido! Encadena 3 o más aciertos para multiplicar puntos.';

  scheduleNextSpawn();

  countdownTimer = setInterval(() => {
    timeLeft--;
    timeEl.textContent = `${timeLeft}s`;
    updateTimeBar();

    if (timeLeft === 10) {
      boardEl.classList.add('fever');
      timeEl.classList.add('time-warning');
      statusMsg.textContent = '🔥 ¡Últimos 10 segundos! ¡MODO FRENÉTICO!';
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

  const isNewRecord = score > bestScore;
  if (isNewRecord) {
    bestScore = score;
    localStorage.setItem('christmasBestScore', bestScore);
    bestScoreEl.textContent = bestScore;
    statusMsg.textContent = `🏆 ¡Nuevo récord! Conseguiste ${score} puntos.`;
  } else {
    statusMsg.textContent = `🎄 ¡Tiempo agotado! Puntuación final: ${score} puntos.`;
  }

  diffBtns.forEach((b) => (b.disabled = false));
  startBtn.disabled = false;
  startBtn.textContent = '🔄 Jugar de nuevo';

  openResultModal(isNewRecord);
}

// === EVENTOS ===
startBtn.addEventListener('click', startGame);
modalRestartBtn.addEventListener('click', startGame);
modalCloseBtn.addEventListener('click', closeResultModal);
modalEl.addEventListener('click', (e) => {
  if (e.target === modalEl) closeResultModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !modalEl.hidden) closeResultModal();
});
