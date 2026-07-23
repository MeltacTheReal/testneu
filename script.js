const DIFFICULTIES = {
  beginner: { label: "Anfaenger", rows: 9, cols: 9, mines: 10 },
  intermediate: { label: "Mittel", rows: 16, cols: 16, mines: 40 },
  expert: { label: "Experte", rows: 16, cols: 30, mines: 99 },
};

const STORAGE_KEYS = {
  bestTimes: "minesweeper.bestTimes",
  currentGame: "minesweeper.currentGame",
  lastDifficulty: "minesweeper.lastDifficulty",
};

const LONG_PRESS_MS = 450;
const DOUBLE_TAP_MS = 300;

const boardEl = document.getElementById("board");
const statusEl = document.getElementById("status");
const minesCountEl = document.getElementById("mines-count");
const timerEl = document.getElementById("timer");
const bestTimeEl = document.getElementById("best-time");
const restartBtn = document.getElementById("restart-btn");
const difficultyButtons = Array.from(document.querySelectorAll("[data-difficulty]"));

const state = {
  difficulty: "beginner",
  rows: 0,
  cols: 0,
  mines: 0,
  board: [],
  gameStatus: "idle", // idle | running | won | lost
  firstMoveMade: false,
  elapsedSeconds: 0,
  timerId: null,
  explodedCell: null,
  bestTimes: { beginner: null, intermediate: null, expert: null },
  touchMeta: {
    timerId: null,
    target: null,
    startedAt: 0,
    longPressTriggered: false,
    lastTap: { row: -1, col: -1, time: 0 },
    suppressClickUntil: 0,
  },
};

function init() {
  state.bestTimes = loadBestTimes();

  const persistedDifficulty = loadLastDifficulty();
  if (persistedDifficulty) {
    state.difficulty = persistedDifficulty;
  }

  const restored = loadCurrentGame();
  if (restored) {
    applyDifficultyUI(restored.difficulty);
    restoreGame(restored);
    setStatus("Gespeichertes Spiel wiederhergestellt.");
  } else {
    applyDifficultyUI(state.difficulty);
    startNewGame(state.difficulty, false);
  }

  bindEvents();
  updateBoardScale();
}

function bindEvents() {
  restartBtn.addEventListener("click", () => {
    requestNewGame(state.difficulty, true);
  });

  difficultyButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const nextDifficulty = button.dataset.difficulty;
      if (!nextDifficulty || nextDifficulty === state.difficulty) {
        return;
      }
      requestNewGame(nextDifficulty, true);
    });
  });

  boardEl.addEventListener("click", (event) => {
    if (Date.now() < state.touchMeta.suppressClickUntil) {
      return;
    }
    const cellNode = event.target.closest("button.cell");
    if (!cellNode) {
      return;
    }
    const row = Number(cellNode.dataset.row);
    const col = Number(cellNode.dataset.col);
    revealCell(row, col);
  });

  boardEl.addEventListener("dblclick", (event) => {
    const cellNode = event.target.closest("button.cell");
    if (!cellNode) {
      return;
    }
    const row = Number(cellNode.dataset.row);
    const col = Number(cellNode.dataset.col);
    chordReveal(row, col);
  });

  boardEl.addEventListener("contextmenu", (event) => {
    const cellNode = event.target.closest("button.cell");
    if (!cellNode) {
      return;
    }
    event.preventDefault();
    const row = Number(cellNode.dataset.row);
    const col = Number(cellNode.dataset.col);
    toggleFlag(row, col);
  });

  boardEl.addEventListener("touchstart", onTouchStart, { passive: false });
  boardEl.addEventListener("touchend", onTouchEnd, { passive: false });
  boardEl.addEventListener("touchmove", onTouchMove, { passive: false });
  boardEl.addEventListener("touchcancel", clearTouchState);

  window.addEventListener("resize", updateBoardScale);
}

function requestNewGame(difficulty, confirmIfRunning) {
  if (confirmIfRunning && hasOngoingGame()) {
    const confirmed = window.confirm("Ein laufendes Spiel wird verworfen. Weiter?");
    if (!confirmed) {
      return;
    }
  }
  applyDifficultyUI(difficulty);
  startNewGame(difficulty, true);
}

function hasOngoingGame() {
  return state.gameStatus === "running";
}

function applyDifficultyUI(difficulty) {
  state.difficulty = difficulty;
  difficultyButtons.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.difficulty === difficulty);
  });
}

function startNewGame(difficulty, persistDifficulty) {
  const config = DIFFICULTIES[difficulty];
  state.rows = config.rows;
  state.cols = config.cols;
  state.mines = config.mines;
  state.board = createEmptyBoard(state.rows, state.cols);
  state.gameStatus = "idle";
  state.firstMoveMade = false;
  state.elapsedSeconds = 0;
  state.explodedCell = null;

  stopTimer();
  clearCurrentGame();

  if (persistDifficulty) {
    saveLastDifficulty(difficulty);
  }

  renderAll();
  setStatus("Bereit. Starte mit einem Klick.");
  saveCurrentGame();
}

function createEmptyBoard(rows, cols) {
  const board = [];
  for (let r = 0; r < rows; r += 1) {
    const row = [];
    for (let c = 0; c < cols; c += 1) {
      row.push({ mine: false, adjacent: 0, revealed: false, flagged: false });
    }
    board.push(row);
  }
  return board;
}

function revealCell(row, col) {
  if (!isPlayableState()) {
    return;
  }

  const cell = state.board[row][col];
  if (cell.revealed || cell.flagged) {
    return;
  }

  if (!state.firstMoveMade) {
    seedMines(row, col);
    state.firstMoveMade = true;
    state.gameStatus = "running";
    startTimer();
  }

  if (cell.mine) {
    loseGame(row, col);
    return;
  }

  floodReveal(row, col);
  afterStateMutation();

  if (checkWin()) {
    winGame();
  }
}

function toggleFlag(row, col) {
  if (!isPlayableState()) {
    return;
  }

  const cell = state.board[row][col];
  if (cell.revealed) {
    return;
  }

  cell.flagged = !cell.flagged;
  afterStateMutation();
}

function chordReveal(row, col) {
  if (!isPlayableState()) {
    return;
  }

  const cell = state.board[row][col];
  if (!cell.revealed || cell.adjacent <= 0) {
    return;
  }

  const neighbors = getNeighbors(row, col);
  const flagged = neighbors.filter(({ r, c }) => state.board[r][c].flagged).length;
  if (flagged !== cell.adjacent) {
    return;
  }

  for (const { r, c } of neighbors) {
    const target = state.board[r][c];
    if (target.flagged || target.revealed) {
      continue;
    }
    if (target.mine) {
      loseGame(r, c);
      return;
    }
  }

  for (const { r, c } of neighbors) {
    const target = state.board[r][c];
    if (!target.flagged && !target.revealed) {
      floodReveal(r, c);
    }
  }

  afterStateMutation();

  if (checkWin()) {
    winGame();
  }
}

function loseGame(row, col) {
  state.gameStatus = "lost";
  state.explodedCell = { row, col };
  stopTimer();
  revealAllMines();
  clearCurrentGame();
  renderAll();
  setStatus("Boom! Du hast verloren.", "lose");
}

function winGame() {
  state.gameStatus = "won";
  stopTimer();
  updateBestTime();
  clearCurrentGame();
  renderAll();
  setStatus("Gewonnen! Stark gespielt.", "win");
}

function isPlayableState() {
  return state.gameStatus === "idle" || state.gameStatus === "running";
}

function seedMines(safeRow, safeCol) {
  let placed = 0;
  while (placed < state.mines) {
    const r = Math.floor(Math.random() * state.rows);
    const c = Math.floor(Math.random() * state.cols);

    if ((r === safeRow && c === safeCol) || state.board[r][c].mine) {
      continue;
    }

    state.board[r][c].mine = true;
    placed += 1;
  }

  computeAdjacentCounts();
}

function computeAdjacentCounts() {
  for (let r = 0; r < state.rows; r += 1) {
    for (let c = 0; c < state.cols; c += 1) {
      if (state.board[r][c].mine) {
        continue;
      }
      const neighbors = getNeighbors(r, c);
      const adjacentMines = neighbors.reduce((acc, { r: nr, c: nc }) => {
        return acc + (state.board[nr][nc].mine ? 1 : 0);
      }, 0);
      state.board[r][c].adjacent = adjacentMines;
    }
  }
}

function floodReveal(startRow, startCol) {
  const stack = [{ r: startRow, c: startCol }];

  while (stack.length > 0) {
    const { r, c } = stack.pop();
    const cell = state.board[r][c];

    if (cell.revealed || cell.flagged) {
      continue;
    }

    cell.revealed = true;

    if (cell.adjacent !== 0 || cell.mine) {
      continue;
    }

    for (const neighbor of getNeighbors(r, c)) {
      const nextCell = state.board[neighbor.r][neighbor.c];
      if (!nextCell.revealed && !nextCell.flagged) {
        stack.push(neighbor);
      }
    }
  }
}

function checkWin() {
  const safeCells = state.rows * state.cols - state.mines;
  let revealedSafe = 0;

  for (let r = 0; r < state.rows; r += 1) {
    for (let c = 0; c < state.cols; c += 1) {
      const cell = state.board[r][c];
      if (!cell.mine && cell.revealed) {
        revealedSafe += 1;
      }
    }
  }

  return revealedSafe === safeCells;
}

function revealAllMines() {
  for (let r = 0; r < state.rows; r += 1) {
    for (let c = 0; c < state.cols; c += 1) {
      const cell = state.board[r][c];
      if (cell.mine) {
        cell.revealed = true;
      }
    }
  }
}

function getNeighbors(row, col) {
  const neighbors = [];
  for (let dr = -1; dr <= 1; dr += 1) {
    for (let dc = -1; dc <= 1; dc += 1) {
      if (dr === 0 && dc === 0) {
        continue;
      }
      const r = row + dr;
      const c = col + dc;
      if (r >= 0 && r < state.rows && c >= 0 && c < state.cols) {
        neighbors.push({ r, c });
      }
    }
  }
  return neighbors;
}

function afterStateMutation() {
  renderAll();
  saveCurrentGame();
}

function startTimer() {
  stopTimer();
  state.timerId = window.setInterval(() => {
    if (state.gameStatus !== "running") {
      return;
    }
    state.elapsedSeconds += 1;
    timerEl.textContent = String(state.elapsedSeconds);
    saveCurrentGame();
  }, 1000);
}

function stopTimer() {
  if (state.timerId !== null) {
    window.clearInterval(state.timerId);
    state.timerId = null;
  }
}

function updateBestTime() {
  const currentBest = state.bestTimes[state.difficulty];
  if (currentBest === null || state.elapsedSeconds < currentBest) {
    state.bestTimes[state.difficulty] = state.elapsedSeconds;
    saveBestTimes(state.bestTimes);
  }
}

function renderAll() {
  renderBoard();
  renderHUD();
  updateBoardScale();
}

function renderHUD() {
  minesCountEl.textContent = String(state.mines - countFlags());
  timerEl.textContent = String(state.elapsedSeconds);

  const best = state.bestTimes[state.difficulty];
  bestTimeEl.textContent = best === null ? "-" : String(best);
}

function countFlags() {
  let count = 0;
  for (let r = 0; r < state.rows; r += 1) {
    for (let c = 0; c < state.cols; c += 1) {
      if (state.board[r][c].flagged) {
        count += 1;
      }
    }
  }
  return count;
}

function renderBoard() {
  boardEl.innerHTML = "";
  boardEl.style.gridTemplateColumns = `repeat(${state.cols}, var(--cell-size))`;

  for (let r = 0; r < state.rows; r += 1) {
    for (let c = 0; c < state.cols; c += 1) {
      const cell = state.board[r][c];
      const button = document.createElement("button");
      button.type = "button";
      button.className = "cell";
      button.dataset.row = String(r);
      button.dataset.col = String(c);

      const isExploded = state.explodedCell && state.explodedCell.row === r && state.explodedCell.col === c;
      const isWrongFlag = state.gameStatus === "lost" && cell.flagged && !cell.mine;

      if (cell.revealed) {
        button.classList.add("revealed");
      } else {
        button.classList.add("hidden");
      }

      if (cell.flagged) {
        button.classList.add("flagged");
      }

      if (cell.mine && cell.revealed) {
        button.classList.add("mine");
      }

      if (isExploded) {
        button.classList.add("exploded");
      }

      if (isWrongFlag) {
        button.classList.add("wrong-flag");
      }

      const { text, numberClass } = getCellDisplay(cell, isWrongFlag);
      if (numberClass) {
        button.classList.add(numberClass);
      }
      button.textContent = text;

      boardEl.appendChild(button);
    }
  }
}

function getCellDisplay(cell, isWrongFlag) {
  if (state.gameStatus === "lost") {
    if (isWrongFlag) {
      return { text: "X", numberClass: "" };
    }
    if (cell.mine && cell.revealed) {
      return { text: "*", numberClass: "" };
    }
  }

  if (cell.revealed) {
    if (cell.mine) {
      return { text: "*", numberClass: "" };
    }
    if (cell.adjacent > 0) {
      return { text: String(cell.adjacent), numberClass: `num-${cell.adjacent}` };
    }
    return { text: "", numberClass: "" };
  }

  if (cell.flagged) {
    return { text: "!", numberClass: "" };
  }

  return { text: "", numberClass: "" };
}

function setStatus(text, tone = "") {
  statusEl.textContent = text;
  statusEl.classList.remove("win", "lose");
  if (tone) {
    statusEl.classList.add(tone);
  }
}

function updateBoardScale() {
  if (!state.cols) {
    return;
  }

  const viewportWidth = Math.max(320, window.innerWidth - 36);
  const gapTotal = (state.cols - 1) * 4;
  const available = viewportWidth - gapTotal;
  const size = Math.max(18, Math.min(38, Math.floor(available / state.cols)));
  document.documentElement.style.setProperty("--cell-size", `${size}px`);
}

function onTouchStart(event) {
  const cellNode = event.target.closest("button.cell");
  if (!cellNode) {
    return;
  }

  event.preventDefault();
  clearTouchState();

  const row = Number(cellNode.dataset.row);
  const col = Number(cellNode.dataset.col);

  state.touchMeta.target = { row, col, node: cellNode };
  state.touchMeta.startedAt = Date.now();
  state.touchMeta.longPressTriggered = false;
  cellNode.classList.add("pressing");

  state.touchMeta.timerId = window.setTimeout(() => {
    if (!state.touchMeta.target) {
      return;
    }
    state.touchMeta.longPressTriggered = true;
    toggleFlag(row, col);
    state.touchMeta.suppressClickUntil = Date.now() + 700;
    if (state.touchMeta.target.node) {
      state.touchMeta.target.node.classList.remove("pressing");
    }
  }, LONG_PRESS_MS);
}

function onTouchMove(event) {
  if (state.touchMeta.target) {
    event.preventDefault();
  }
  clearTouchState();
}

function onTouchEnd(event) {
  const target = state.touchMeta.target;
  if (!target) {
    return;
  }

  event.preventDefault();

  const now = Date.now();
  const didLongPress = state.touchMeta.longPressTriggered;
  const sameCellAsLastTap =
    state.touchMeta.lastTap.row === target.row &&
    state.touchMeta.lastTap.col === target.col &&
    now - state.touchMeta.lastTap.time <= DOUBLE_TAP_MS;

  if (target.node) {
    target.node.classList.remove("pressing");
  }

  if (!didLongPress) {
    state.touchMeta.suppressClickUntil = now + 700;
    if (sameCellAsLastTap) {
      chordReveal(target.row, target.col);
      state.touchMeta.lastTap = { row: -1, col: -1, time: 0 };
    } else {
      revealCell(target.row, target.col);
      state.touchMeta.lastTap = { row: target.row, col: target.col, time: now };
    }
  }

  clearTouchState();
}

function clearTouchState() {
  if (state.touchMeta.timerId !== null) {
    window.clearTimeout(state.touchMeta.timerId);
    state.touchMeta.timerId = null;
  }
  if (state.touchMeta.target && state.touchMeta.target.node) {
    state.touchMeta.target.node.classList.remove("pressing");
  }
  state.touchMeta.target = null;
  state.touchMeta.longPressTriggered = false;
}

function saveBestTimes(bestTimes) {
  safeStorageSet(STORAGE_KEYS.bestTimes, bestTimes);
}

function loadBestTimes() {
  const fallback = { beginner: null, intermediate: null, expert: null };
  const parsed = safeStorageGet(STORAGE_KEYS.bestTimes);
  if (!parsed || typeof parsed !== "object") {
    return fallback;
  }

  const normalized = { ...fallback };
  for (const key of Object.keys(fallback)) {
    const value = parsed[key];
    normalized[key] = typeof value === "number" && value >= 0 ? value : null;
  }
  return normalized;
}

function saveCurrentGame() {
  if (!(state.gameStatus === "idle" || state.gameStatus === "running")) {
    return;
  }

  const payload = {
    difficulty: state.difficulty,
    rows: state.rows,
    cols: state.cols,
    mines: state.mines,
    elapsedSeconds: state.elapsedSeconds,
    status: state.gameStatus,
    firstMoveMade: state.firstMoveMade,
    board: state.board,
    lastUpdatedAt: new Date().toISOString(),
  };

  safeStorageSet(STORAGE_KEYS.currentGame, payload);
}

function clearCurrentGame() {
  safeStorageRemove(STORAGE_KEYS.currentGame);
}

function loadCurrentGame() {
  const data = safeStorageGet(STORAGE_KEYS.currentGame);
  if (!data) {
    return null;
  }

  if (!isValidSavedGame(data)) {
    clearCurrentGame();
    return null;
  }

  return data;
}

function isValidSavedGame(data) {
  if (!data || typeof data !== "object") {
    return false;
  }

  if (!Object.prototype.hasOwnProperty.call(DIFFICULTIES, data.difficulty)) {
    return false;
  }

  if (!(data.status === "idle" || data.status === "running")) {
    return false;
  }

  if (!Array.isArray(data.board) || data.board.length !== data.rows) {
    return false;
  }

  for (const row of data.board) {
    if (!Array.isArray(row) || row.length !== data.cols) {
      return false;
    }
    for (const cell of row) {
      if (!cell || typeof cell !== "object") {
        return false;
      }
      if (typeof cell.mine !== "boolean") {
        return false;
      }
      if (typeof cell.revealed !== "boolean") {
        return false;
      }
      if (typeof cell.flagged !== "boolean") {
        return false;
      }
      if (typeof cell.adjacent !== "number") {
        return false;
      }
    }
  }

  return true;
}

function restoreGame(saved) {
  state.difficulty = saved.difficulty;
  state.rows = saved.rows;
  state.cols = saved.cols;
  state.mines = saved.mines;
  state.board = saved.board;
  state.elapsedSeconds = Number(saved.elapsedSeconds) || 0;
  state.gameStatus = saved.status;
  state.firstMoveMade = Boolean(saved.firstMoveMade);
  state.explodedCell = null;

  if (state.gameStatus === "running") {
    startTimer();
  } else {
    stopTimer();
  }

  saveLastDifficulty(state.difficulty);
  renderAll();
}

function saveLastDifficulty(difficulty) {
  safeStorageSet(STORAGE_KEYS.lastDifficulty, difficulty);
}

function loadLastDifficulty() {
  const value = safeStorageGet(STORAGE_KEYS.lastDifficulty);
  if (typeof value === "string" && Object.prototype.hasOwnProperty.call(DIFFICULTIES, value)) {
    return value;
  }
  return null;
}

function safeStorageGet(key) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return null;
    }
    return JSON.parse(raw);
  } catch (_error) {
    return null;
  }
}

function safeStorageSet(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (_error) {
    return false;
  }
}

function safeStorageRemove(key) {
  try {
    window.localStorage.removeItem(key);
  } catch (_error) {
    // Intentionally ignored: gameplay must remain functional without persistence.
  }
}

init();
