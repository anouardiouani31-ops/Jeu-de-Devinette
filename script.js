// ========== Configuration ==========
const config = {
    easy:   { min: 1, max: 50,  attempts: 10 },
    medium: { min: 1, max: 100, attempts: 7  },
    hard:   { min: 1, max: 200, attempts: 5  }
};

// ========== Variables ==========
let secretNumber, maxAttempts, attemptsUsed, currentLevel;
let score, timerInterval, secondsElapsed;
let guessHistory = [];

// ========== Démarrer le jeu ==========
function startGame(level) {
    currentLevel = level;
    const cfg = config[level];

    secretNumber   = Math.floor(Math.random() * (cfg.max - cfg.min + 1)) + cfg.min;
    maxAttempts    = cfg.attempts;
    attemptsUsed   = 0;
    score          = 1000;
    secondsElapsed = 0;
    guessHistory   = [];

    document.getElementById('range-info').textContent =
        `Devinez un nombre entre ${cfg.min} et ${cfg.max}`;
    document.getElementById('attempts-left').textContent = maxAttempts;
    document.getElementById('score').textContent = score;
    document.getElementById('message').textContent = '';
    document.getElementById('message').className = 'message';
    document.getElementById('history').innerHTML = '';
    document.getElementById('guess-input').value = '';

    showScreen('game-screen');
    startTimer();
}

// ========== Vérifier la réponse ==========
function checkGuess() {
    const input   = document.getElementById('guess-input');
    const guess   = parseInt(input.value);
    const cfg     = config[currentLevel];
    const msgEl   = document.getElementById('message');

    if (isNaN(guess) || guess < cfg.min || guess > cfg.max) {
        msgEl.textContent = `⚠️ Entrez un nombre entre ${cfg.min} et ${cfg.max}`;
        msgEl.className   = 'message';
        return;
    }

    attemptsUsed++;
    score = Math.max(0, score - Math.floor(1000 / maxAttempts));
    document.getElementById('score').textContent = score;
    document.getElementById('attempts-left').textContent = maxAttempts - attemptsUsed;

    if (guess === secretNumber) {
        stopTimer();
        addToHistory(guess, 'correct');
        endGame(true);
    } else if (attemptsUsed >= maxAttempts) {
        stopTimer();
        addToHistory(guess, guess > secretNumber ? 'high' : 'low');
        endGame(false);
    } else if (guess > secretNumber) {
        msgEl.textContent = '📉 Trop grand !';
        msgEl.className   = 'message too-high';
        addToHistory(guess, 'high');
    } else {
        msgEl.textContent = '📈 Trop petit !';
        msgEl.className   = 'message too-low';
        addToHistory(guess, 'low');
    }

    input.value = '';
    input.focus();
}

// ========== Historique ==========
function addToHistory(guess, type) {
    guessHistory.push({ guess, type });
    const histEl = document.getElementById('history');
    const item   = document.createElement('span');
    item.className   = `history-item ${type === 'high' ? 'high' : type === 'low' ? 'low' : ''}`;
    item.textContent = guess;
    histEl.appendChild(item);
}

// ========== Fin du jeu ==========
function endGame(won) {
    const finalScore = won ? score + Math.max(0, 500 - secondsElapsed * 5) : 0;

    document.getElementById('end-icon').textContent    = won ? '🎉' : '😢';
    document.getElementById('end-title').textContent   = won ? 'Bravo !' : 'Dommage !';
    document.getElementById('end-message').textContent = won
        ? `Vous avez trouvé le nombre ${secretNumber} !`
        : `Le nombre était ${secretNumber}. Essayez encore !`;

    document.getElementById('final-score').textContent    = finalScore;
    document.getElementById('final-time').textContent     = secondsElapsed + 's';
    document.getElementById('final-attempts').textContent = attemptsUsed + '/' + maxAttempts;

    // Sauvegarder meilleur score
    if (won) {
        const key  = 'best_' + currentLevel;
        const prev = localStorage.getItem(key);
        if (!prev || finalScore > parseInt(prev)) {
            localStorage.setItem(key, finalScore);
        }
    }

    showScreen('end-screen');
    loadBestScores();
}

// ========== Chronomètre ==========
function startTimer() {
    clearInterval(timerInterval);
    secondsElapsed = 0;
    timerInterval = setInterval(() => {
        secondsElapsed++;
        document.getElementById('timer').textContent = secondsElapsed + 's';
    }, 1000);
}

function stopTimer() {
    clearInterval(timerInterval);
}

// ========== Navigation ==========
function showScreen(id) {
    ['start-screen', 'game-screen', 'end-screen'].forEach(s => {
        document.getElementById(s).classList.add('hidden');
    });
    document.getElementById(id).classList.remove('hidden');
}

function quitGame()   { stopTimer(); goHome(); }
function restartGame(){ startGame(currentLevel); }
function goHome()     { stopTimer(); showScreen('start-screen'); loadBestScores(); }

// ========== Meilleurs scores ==========
function loadBestScores() {
    ['easy', 'medium', 'hard'].forEach(lvl => {
        const val = localStorage.getItem('best_' + lvl);
        document.getElementById('best-' + lvl).textContent = val ? val : '--';
    });
}

// ========== Enter pour deviner ==========
document.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !document.getElementById('game-screen').classList.contains('hidden')) {
        checkGuess();
    }
});

// ========== Init ==========
loadBestScores();