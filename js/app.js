import { VOCABULARY_DATA } from "./vocabulary.js";
import { SoundEngine } from "./audio.js";

const GAME_CONFIG = {
  pointsBase: 10,
  streakBonus: 5,
  timeLimit: 45
};

const RANGES = [
  { name: "Pinche", min: 0, max: 99, color: "#ff6b35" },
  { name: "Cocinero", min: 100, max: 299, color: "#f4a261" },
  { name: "Chef Ejecutivo", min: 300, max: Infinity, color: "#27ae60" }
];

const elements = {
  startScreen: document.getElementById("start-screen"),
  gameScreen: document.getElementById("game-screen"),
  resultScreen: document.getElementById("result-screen"),
  startButton: document.getElementById("start-button"),
  languageSelect: document.getElementById("language-select"),
  modeSelect: document.getElementById("mode-select"),
  playerRange: document.getElementById("player-range"),
  score: document.getElementById("score"),
  streak: document.getElementById("streak"),
  timer: document.getElementById("timer"),
  dishEmoji: document.getElementById("dish-emoji"),
  dishName: document.getElementById("dish-name"),
  answerButtons: document.getElementById("answer-buttons"),
  chefInfo: document.getElementById("chef-info"),
  chefInfoText: document.getElementById("chef-info-text"),
  chefInfoButton: document.querySelector(".chef-info-btn"),
  restartButton: document.getElementById("restart-button"),
  muteButton: document.getElementById("mute-button"),
  playAgainButton: document.getElementById("play-again-button"),
  finalScore: document.getElementById("final-score"),
  correctCount: document.getElementById("correct-count"),
  bestStreak: document.getElementById("best-streak"),
  rangeUpgrade: document.getElementById("range-upgrade")
};

const state = {
  score: 0,
  streak: 0,
  bestStreak: 0,
  correctCount: 0,
  range: "Pinche",
  language: "es",
  mode: "visual",
  timerId: null,
  remaining: 0,
  active: false,
  answering: false,
  asked: new Set(),
  currentQuestion: null,
  nextRoundId: null
};

function showScreen(screen) {
  [elements.startScreen, elements.gameScreen, elements.resultScreen].forEach(item => {
    item.classList.remove("active");
  });
  screen.classList.add("active");
}

function getRange() {
  return RANGES.find(range => state.score >= range.min && state.score <= range.max) || RANGES[0];
}

function updateRange() {
  const range = getRange();
  state.range = range.name;
  elements.playerRange.textContent = range.name;
  elements.playerRange.style.backgroundColor = range.color;
}

function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function resetGame() {
  clearInterval(state.timerId);
  state.timerId = null;
  state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.correctCount = 0;
  state.remaining = state.mode === "speed" ? GAME_CONFIG.timeLimit : 0;
  state.asked.clear();
  state.answering = false;
  state.active = true;
  elements.score.textContent = "0";
  elements.streak.textContent = "0";
  elements.timer.textContent = state.mode === "speed" ? String(state.remaining) : "∞";
  elements.timer.classList.remove("low");
  elements.chefInfoText.classList.remove("show");
  updateRange();
}

function startGame() {
  resetGame();
  showScreen(elements.gameScreen);
  if (state.mode === "speed") {
    state.timerId = setInterval(updateTimer, 1000);
  }
  startRound();
}

function startRound() {
  if (!state.active) return;

  const remaining = VOCABULARY_DATA.filter(question => !state.asked.has(question.id));
  if (remaining.length === 0) {
    finishGame();
    return;
  }

  const question = remaining[Math.floor(Math.random() * remaining.length)];
  state.asked.add(question.id);
  state.currentQuestion = question;
  state.answering = false;

  elements.dishEmoji.textContent = question.emoji;
  elements.dishName.textContent = question.names[state.language] || question.names.es;

  const distractors = shuffle(
    VOCABULARY_DATA
      .filter(item => item.id !== question.id)
      .map(item => item.emoji)
  ).slice(0, 3);

  const options = shuffle([question.emoji, ...distractors]);
  elements.answerButtons.replaceChildren();

  options.forEach(option => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "answer-btn";
    button.textContent = option;
    button.dataset.correct = String(option === question.emoji);
    button.setAttribute("aria-label", `Responder ${option}`);
    button.addEventListener("click", () => selectAnswer(button));
    elements.answerButtons.appendChild(button);
  });
}

function selectAnswer(selectedButton) {
  if (!state.active || state.answering) return;
  state.answering = true;

  const isCorrect = selectedButton.dataset.correct === "true";
  const buttons = [...elements.answerButtons.children];

  buttons.forEach(button => {
    button.disabled = true;
    if (button.dataset.correct === "true") {
      button.classList.add("correct");
    } else if (button === selectedButton) {
      button.classList.add("wrong");
    }
  });

  if (isCorrect) {
    state.correctCount++;
    state.streak++;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.score += GAME_CONFIG.pointsBase;
    if (state.streak > 1) {
      state.score += GAME_CONFIG.streakBonus;
    }
    SoundEngine.playCorrectSound();
    showChefFact();
  } else {
    state.streak = 0;
    state.score = Math.max(0, state.score - 10);
    SoundEngine.playErrorSound();
  }

  elements.score.textContent = String(state.score);
  elements.streak.textContent = String(state.streak);
  updateRange();

  clearTimeout(state.nextRoundId);
  state.nextRoundId = setTimeout(startRound, 1200);
}

function updateTimer() {
  if (!state.active) return;
  state.remaining--;
  elements.timer.textContent = String(state.remaining);

  if (state.remaining <= 10) {
    elements.timer.classList.add("low");
  }

  if (state.remaining <= 0) {
    clearInterval(state.timerId);
    finishGame();
  }
}

function showChefFact() {
  const question = state.currentQuestion;
  if (!question) return;
  elements.chefInfoText.textContent = question.facts[state.language] || question.facts.es;
  elements.chefInfoText.classList.add("show");
}

function finishGame() {
  if (!state.active) return;
  state.active = false;
  clearInterval(state.timerId);
  clearTimeout(state.nextRoundId);

  elements.finalScore.textContent = String(state.score);
  elements.correctCount.textContent = String(state.correctCount);
  elements.bestStreak.textContent = String(state.bestStreak);
  elements.rangeUpgrade.textContent = `Rango actual: ${state.range}`;

  saveHistory();
  showScreen(elements.resultScreen);
}

function saveHistory() {
  try {
    const history = JSON.parse(localStorage.getItem("bentolingo_game_history") || "[]");
    history.unshift({
      date: new Date().toLocaleDateString(),
      score: state.score,
      correctAnswers: state.correctCount,
      bestStreak: state.bestStreak,
      mode: state.mode
    });
    localStorage.setItem("bentolingo_game_history", JSON.stringify(history.slice(0, 10)));
  } catch (error) {
    console.warn("Could not save game history", error);
  }
}

function goToStart() {
  state.active = false;
  clearInterval(state.timerId);
  clearTimeout(state.nextRoundId);
  showScreen(elements.startScreen);
  updateRange();
}

elements.startButton.addEventListener("click", startGame);
elements.restartButton.addEventListener("click", goToStart);
elements.playAgainButton.addEventListener("click", startGame);

elements.languageSelect.addEventListener("change", event => {
  state.language = event.target.value;
  if (state.active && state.currentQuestion) {
    elements.dishName.textContent =
      state.currentQuestion.names[state.language] || state.currentQuestion.names.es;
  }
});

elements.modeSelect.addEventListener("change", event => {
  state.mode = event.target.value;
  elements.timer.textContent = state.mode === "speed" ? String(GAME_CONFIG.timeLimit) : "∞";
});

elements.muteButton.addEventListener("click", () => {
  const muted = SoundEngine.toggleMute();
  elements.muteButton.textContent = muted ? "Activar audio" : "Silenciar audio";
  elements.muteButton.setAttribute("aria-pressed", String(muted));
});

elements.chefInfoButton.addEventListener("click", () => {
  if (state.currentQuestion) showChefFact();
});

updateRange();
