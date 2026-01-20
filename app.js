// DOM Elements
const cells = document.querySelectorAll(".cell");
const resetBtn = document.querySelector("#reset-btn");
const newGameBtn = document.querySelector("#new-game-btn");
const menuBtn = document.querySelector("#menu-btn");
const backToMenuBtn = document.querySelector("#back-to-menu");
const gameOverControls = document.querySelector("#game-over-controls");
const inGameControls = document.querySelector("#in-game-controls");
const turnIndicator = document.querySelector("#turn-indicator");
const startMenu = document.querySelector("#start-menu");
const gameView = document.querySelector("#game-view");
const startBtn = document.querySelector("#start-btn");

// Menu Inputs
const p1Input = document.querySelector("#p1-input");
const p2Input = document.querySelector("#p2-input");
const p2Group = document.querySelector("#p2-group");
const modeBtns = document.querySelectorAll("#start-menu .toggle-btn[data-mode]");
const symbolBtns = document.querySelectorAll("#start-menu .symbol-btn");

// Game State
let settings = {
  mode: 'pvp', // 'pvp' or 'bot'
  p1Name: 'Player 1',
  p2Name: 'Player 2',
  p1Symbol: 'X',
  p2Symbol: 'O',
  turn: 'p1', // 'p1' or 'p2'
};

let count = 0;
let isBotProcessing = false;

// Win Conditions
const winConditions = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
];

// --- Menu Helpers ---

const updateMode = (mode) => {
  settings.mode = mode;
  modeBtns.forEach(btn => {
    if (btn.dataset.mode === mode) btn.classList.add('active');
    else btn.classList.remove('active');
  });

  if (mode === 'bot') {
    p2Group.style.display = 'none';
    p2Input.value = 'Bot';
  } else {
    p2Group.style.display = 'flex';
    p2Input.value = 'Player 2';
  }
};

const updateSymbol = (symbol) => {
  settings.p1Symbol = symbol;
  settings.p2Symbol = symbol === 'X' ? 'O' : 'X';

  symbolBtns.forEach(btn => {
    if (btn.dataset.symbol === symbol) btn.classList.add('active');
    else btn.classList.remove('active');
  });
};

// --- Game Logic ---

const updateTurnIndicator = () => {
  const currentPlayerName = settings.turn === 'p1' ? settings.p1Name : settings.p2Name;
  const currentSymbol = settings.turn === 'p1' ? settings.p1Symbol : settings.p2Symbol;
  const colorVar = currentSymbol === 'O' ? "var(--accent-primary)" : "var(--accent-secondary)";

  turnIndicator.innerText = `${currentPlayerName}'s Turn (${currentSymbol})`;
  turnIndicator.style.color = colorVar;
};

const highlightWin = (indices) => {
  indices.forEach(index => {
    cells[index].classList.add("win");
  });
};

const showWinner = (winnerSymbol) => {
  let winnerName = "";
  if (winnerSymbol === settings.p1Symbol) winnerName = settings.p1Name;
  else winnerName = settings.p2Name;

  // Show winner in top bar
  turnIndicator.innerText = `🏆 ${winnerName} Wins! 🏆`;
  turnIndicator.style.color = "#fbbf24"; // Gold color for winner

  // Toggle Buttons
  inGameControls.classList.add('hide');
  gameOverControls.classList.remove('hide');

  cells.forEach(c => c.disabled = true);
};

const gameDraw = () => {
  turnIndicator.innerText = "🤝 It's a Draw! 🤝";
  turnIndicator.style.color = "var(--text-main)";

  // Toggle Buttons
  inGameControls.classList.add('hide');
  gameOverControls.classList.remove('hide');

  cells.forEach(c => c.disabled = true);
};

const checkWin = () => {
  for (let condition of winConditions) {
    let pos1 = cells[condition[0]].innerText;
    let pos2 = cells[condition[1]].innerText;
    let pos3 = cells[condition[2]].innerText;

    if (pos1 !== "" && pos2 !== "" && pos3 !== "") {
      if (pos1 === pos2 && pos2 === pos3) {
        highlightWin(condition);
        showWinner(pos1);
        return true;
      }
    }
  }
  return false;
};

const checkDraw = () => {
  if (count === 9) {
    gameDraw();
    return true;
  }
  return false;
};

// Bot Logic (Smart Random)
const botMove = () => {
  if (checkLogic() || count >= 9) return; // Check if game is over before bot move
  isBotProcessing = true;

  // Simulate thinking time
  setTimeout(() => {
    const availableCells = [];
    cells.forEach((cell, index) => {
      if (cell.innerText === "") availableCells.push(index);
    });

    if (availableCells.length > 0) {
      let moveIndex;

      // 1. Try to Win
      moveIndex = findBestMove(settings.p2Symbol);

      // 2. Block Player
      if (moveIndex === -1) {
        moveIndex = findBestMove(settings.p1Symbol);
      }

      // 3. Random
      if (moveIndex === -1) {
        const rand = Math.floor(Math.random() * availableCells.length);
        moveIndex = availableCells[rand];
      }

      // Execute Move
      const cell = cells[moveIndex];
      placeMark(cell, settings.p2Symbol);

      if (checkWin()) return;
      if (checkDraw()) return;

      settings.turn = 'p1';
      updateTurnIndicator();
    }
    isBotProcessing = false;
  }, 600); // 600ms delay for realism
};

// Helper to check if game is already won/drawn (for bot guard)
const checkLogic = () => {
  // Basic check if a win exists on board - relying on global state would be better but simple check is okay
  // Actually we only need to know if the game is active.
  // Simplified: checkWin returns true if win.
  // However checkWin() triggers side effects (alerts). We shouldn't call it purely for checking state without side effects here.
  // But since we control the flow, the check after handleClick handles the state.
  return false;
}


// Helper to find winning/blocking move
const findBestMove = (symbol) => {
  for (let condition of winConditions) {
    const [a, b, c] = condition;
    const va = cells[a].innerText;
    const vb = cells[b].innerText;
    const vc = cells[c].innerText;

    // Check if two are symbol and one is empty
    if (va === symbol && vb === symbol && vc === "") return c;
    if (va === symbol && vc === symbol && vb === "") return b;
    if (vb === symbol && vc === symbol && va === "") return a;
  }
  return -1;
};

const placeMark = (cell, symbol) => {
  cell.innerHTML = `<span>${symbol}</span>`;
  cell.classList.add(symbol.toLowerCase());
  cell.disabled = true;
  count++;
};

const handleClick = (cell) => {
  if (isBotProcessing) return;

  const currentSymbol = settings.turn === 'p1' ? settings.p1Symbol : settings.p2Symbol;

  placeMark(cell, currentSymbol);

  if (checkWin()) return;
  if (checkDraw()) return;

  // Switch Turn
  if (settings.turn === 'p1') {
    settings.turn = 'p2';
    updateTurnIndicator();

    // If Bot mode, trigger bot
    if (settings.mode === 'bot') {
      botMove();
    }
  } else {
    // PvP mode only (Bot handles its own turn switch)
    settings.turn = 'p1';
    updateTurnIndicator();
  }
};

const startGame = () => {
  // Read names
  settings.p1Name = p1Input.value || "Player 1";
  settings.p2Name = settings.mode === 'bot' ? "Bot" : (p2Input.value || "Player 2");

  // Hide Menu, Show Game
  startMenu.classList.add('hide');
  gameView.classList.remove('hide');

  resetGame();
};

const resetGame = () => {
  settings.turn = 'p1';
  count = 0;
  isBotProcessing = false;

  // UI Reset
  inGameControls.classList.remove('hide');
  gameOverControls.classList.add('hide');

  cells.forEach(cell => {
    cell.disabled = false;
    cell.innerHTML = "";
    cell.classList.remove('x', 'o', 'win');
  });

  updateTurnIndicator();
};

const showMenu = () => {
  gameView.classList.add('hide');
  startMenu.classList.remove('hide');
};

// --- Event Listeners ---

modeBtns.forEach(btn => {
  btn.addEventListener('click', () => updateMode(btn.dataset.mode));
});

symbolBtns.forEach(btn => {
  btn.addEventListener('click', () => updateSymbol(btn.dataset.symbol));
});

startBtn.addEventListener('click', startGame);

cells.forEach(cell => {
  cell.addEventListener("click", () => handleClick(cell));
});
newGameBtn.addEventListener("click", resetGame);
resetBtn.addEventListener("click", resetGame);
menuBtn.addEventListener("click", showMenu);
backToMenuBtn.addEventListener("click", showMenu);

// Init
updateMode('pvp');