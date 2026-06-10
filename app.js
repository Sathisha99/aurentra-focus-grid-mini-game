// ======================================================
// Aurentra Focus Grid - JavaScript
// Handles game state, score, timer, validation,
// scoreboard, localStorage fallback, and API structure.
// ======================================================


// -------------------------
// 1. DOM ELEMENTS
// -------------------------

const startScreen = document.getElementById("start-screen");
const gameScreen = document.getElementById("game-screen");
const resultScreen = document.getElementById("result-screen");

const playerNameInput = document.getElementById("player-name");
const nameError = document.getElementById("name-error");
const startButton = document.getElementById("start-button");

const playerDisplay = document.getElementById("player-display");
const scoreDisplay = document.getElementById("score-display");
const timerDisplay = document.getElementById("timer-display");
const targetDisplay = document.getElementById("target-display");
const gameMessage = document.getElementById("game-message");
const puzzleGrid = document.getElementById("puzzle-grid");

const resultPlayerName = document.getElementById("result-player-name");
const finalScore = document.getElementById("final-score");
const submitScoreButton = document.getElementById("submit-score-button");
const playAgainButton = document.getElementById("play-again-button");
const submitMessage = document.getElementById("submit-message");

const refreshScoreboardButton = document.getElementById("refresh-scoreboard-button");
const scoreboardBody = document.getElementById("scoreboard-body");
const scoreboardMessage = document.getElementById("scoreboard-message");


// -------------------------
// 2. API SETTINGS
// -------------------------

// For VG, you can replace this with your real API/database URL.
// Example later: Supabase, Firebase, MockAPI, or your own backend.
const API_URL = "";

// Local fallback key for testing without real database
const LOCAL_STORAGE_KEY = "aurentra_focus_grid_scores";


// -------------------------
// 3. GAME STATE
// -------------------------

const gameState = {
    playerName: "",
    score: 0,
    timeLeft: 60,
    isPlaying: false,
    currentTarget: null,
    timerId: null
};


// -------------------------
// 4. PUZZLE PIECE DATA
// -------------------------

const puzzlePieces = [
    { name: "Blue Triangle", symbol: "▲", className: "piece-blue" },
    { name: "Gold Circle", symbol: "●", className: "piece-gold" },
    { name: "Stone Square", symbol: "■", className: "piece-stone" },
    { name: "Green Diamond", symbol: "◆", className: "piece-green" },
    { name: "Red Star", symbol: "★", className: "piece-red" },
    { name: "Purple Hexagon", symbol: "⬢", className: "piece-purple" }
];


// -------------------------
// 5. EVENT LISTENERS
// -------------------------

startButton.addEventListener("click", startGame);
submitScoreButton.addEventListener("click", submitScore);
playAgainButton.addEventListener("click", resetGame);
refreshScoreboardButton.addEventListener("click", loadScoreboard);

document.addEventListener("DOMContentLoaded", loadScoreboard);


// -------------------------
// 6. SCREEN HANDLING
// -------------------------

function showScreen(screenToShow) {
    startScreen.classList.remove("active-screen");
    gameScreen.classList.remove("active-screen");
    resultScreen.classList.remove("active-screen");

    screenToShow.classList.add("active-screen");
}


// -------------------------
// 7. VALIDATION
// -------------------------

function validatePlayerName(name) {
    if (!name) {
        return "Please enter your name before starting.";
    }

    if (name.length < 2) {
        return "Name must be at least 2 characters.";
    }

    if (name.length > 20) {
        return "Name must be shorter than 20 characters.";
    }

    return "";
}


// -------------------------
// 8. START GAME
// -------------------------

function startGame() {
    const playerName = playerNameInput.value.trim();
    const validationMessage = validatePlayerName(playerName);

    if (validationMessage) {
        nameError.textContent = validationMessage;
        return;
    }

    nameError.textContent = "";

    gameState.playerName = playerName;
    gameState.score = 0;
    gameState.timeLeft = 60;
    gameState.isPlaying = true;
    gameState.currentTarget = null;

    playerDisplay.textContent = gameState.playerName;
    scoreDisplay.textContent = gameState.score;
    timerDisplay.textContent = gameState.timeLeft;
    gameMessage.textContent = "";
    submitMessage.textContent = "";

    submitScoreButton.disabled = false;

    showScreen(gameScreen);

    createNewRound();
    startTimer();
}


// -------------------------
// 9. TIMER
// -------------------------

function startTimer() {
    clearInterval(gameState.timerId);

    gameState.timerId = setInterval(() => {
        gameState.timeLeft--;
        timerDisplay.textContent = gameState.timeLeft;

        if (gameState.timeLeft <= 0) {
            endGame();
        }
    }, 1000);
}


// -------------------------
// 10. CREATE NEW ROUND
// -------------------------

function createNewRound() {
    if (!gameState.isPlaying) {
        return;
    }

    puzzleGrid.innerHTML = "";

    const targetPiece = getRandomPiece();
    gameState.currentTarget = targetPiece;
    targetDisplay.textContent = targetPiece.name;

    const piecesForGrid = createGridPieces(targetPiece);

    piecesForGrid.forEach((piece) => {
        const pieceButton = document.createElement("button");

        pieceButton.classList.add("puzzle-piece", piece.className);
        pieceButton.textContent = piece.symbol;
        pieceButton.setAttribute("aria-label", piece.name);

        pieceButton.addEventListener("click", () => {
            handlePieceClick(piece);
        });

        puzzleGrid.appendChild(pieceButton);
    });
}


// -------------------------
// 11. RANDOM PIECE LOGIC
// -------------------------

function getRandomPiece() {
    const randomIndex = Math.floor(Math.random() * puzzlePieces.length);
    return puzzlePieces[randomIndex];
}


function createGridPieces(targetPiece) {
    const gridPieces = [];

    // Add the correct answer once
    gridPieces.push(targetPiece);

    // Add random distractors
    while (gridPieces.length < 12) {
        const randomPiece = getRandomPiece();
        gridPieces.push(randomPiece);
    }

    return shuffleArray(gridPieces);
}


function shuffleArray(array) {
    return array.sort(() => Math.random() - 0.5);
}


// -------------------------
// 12. CLICK HANDLING
// -------------------------

function handlePieceClick(clickedPiece) {
    if (!gameState.isPlaying) {
        return;
    }

    if (clickedPiece.name === gameState.currentTarget.name) {
        gameState.score += 10;
        gameMessage.textContent = "Correct! +10 points";
        gameMessage.className = "message success-message";
    } else {
        gameState.score -= 2;

        if (gameState.score < 0) {
            gameState.score = 0;
        }

        gameMessage.textContent = "Wrong piece. -2 points";
        gameMessage.className = "message error-message";
    }

    scoreDisplay.textContent = gameState.score;

    createNewRound();
}


// -------------------------
// 13. END GAME
// -------------------------

function endGame() {
    gameState.isPlaying = false;
    clearInterval(gameState.timerId);

    resultPlayerName.textContent = gameState.playerName;
    finalScore.textContent = gameState.score;

    puzzleGrid.innerHTML = "";
    showScreen(resultScreen);
}


// -------------------------
// 14. RESET GAME
// -------------------------

function resetGame() {
    clearInterval(gameState.timerId);

    gameState.playerName = "";
    gameState.score = 0;
    gameState.timeLeft = 60;
    gameState.isPlaying = false;
    gameState.currentTarget = null;

    playerNameInput.value = "";
    nameError.textContent = "";
    gameMessage.textContent = "";
    submitMessage.textContent = "";

    showScreen(startScreen);
}


// -------------------------
// 15. SUBMIT SCORE
// -------------------------

async function submitScore() {
    const scoreData = {
        name: gameState.playerName,
        score: gameState.score,
        game: "Aurentra Focus Grid",
        createdAt: new Date().toISOString()
    };

    try {
        submitScoreButton.disabled = true;
        submitMessage.textContent = "Saving score...";

        if (API_URL) {
            await submitScoreToApi(scoreData);
        } else {
            saveScoreLocally(scoreData);
        }

        submitMessage.textContent = "Score saved successfully.";
        submitMessage.className = "message success-message";

        await loadScoreboard();

    } catch (error) {
        console.error("Score submit error:", error);

        submitScoreButton.disabled = false;
        submitMessage.textContent = "Could not save score. Please try again.";
        submitMessage.className = "message error-message";
    }
}


// -------------------------
// 16. API SUBMIT FUNCTION
// -------------------------

async function submitScoreToApi(scoreData) {
    const response = await fetch(API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(scoreData)
    });

    if (!response.ok) {
        throw new Error("API request failed while submitting score.");
    }

    return response.json();
}


// -------------------------
// 17. LOCAL STORAGE FALLBACK
// -------------------------

function saveScoreLocally(scoreData) {
    const existingScores = getLocalScores();

    existingScores.push(scoreData);

    localStorage.setItem(
        LOCAL_STORAGE_KEY,
        JSON.stringify(existingScores)
    );
}


function getLocalScores() {
    const savedScores = localStorage.getItem(LOCAL_STORAGE_KEY);

    if (!savedScores) {
        return [];
    }

    try {
        return JSON.parse(savedScores);
    } catch (error) {
        console.error("Local score parse error:", error);
        return [];
    }
}


// -------------------------
// 18. LOAD SCOREBOARD
// -------------------------

async function loadScoreboard() {
    try {
        scoreboardMessage.textContent = "Loading scoreboard...";

        let scores = [];

        if (API_URL) {
            scores = await getScoresFromApi();
        } else {
            scores = getLocalScores();
        }

        const sortedScores = sortScoresHighToLow(scores);
        renderScoreboard(sortedScores);

        scoreboardMessage.textContent = "Scoreboard updated.";
        scoreboardMessage.className = "message success-message";

    } catch (error) {
        console.error("Scoreboard loading error:", error);

        scoreboardMessage.textContent = "Could not load scoreboard.";
        scoreboardMessage.className = "message error-message";
    }
}


// -------------------------
// 19. API GET FUNCTION
// -------------------------

async function getScoresFromApi() {
    const response = await fetch(API_URL);

    if (!response.ok) {
        throw new Error("API request failed while loading scoreboard.");
    }

    return response.json();
}


// -------------------------
// 20. SORTING / RANKING
// -------------------------

function sortScoresHighToLow(scores) {
    return scores.sort((a, b) => b.score - a.score);
}


// -------------------------
// 21. RENDER SCOREBOARD
// -------------------------

function renderScoreboard(scores) {
    scoreboardBody.innerHTML = "";

    if (scores.length === 0) {
        scoreboardBody.innerHTML = `
      <tr>
        <td colspan="3">No scores yet. Be the first player!</td>
      </tr>
    `;
        return;
    }

    const topScores = scores.slice(0, 10);

    topScores.forEach((scoreItem, index) => {
        const row = document.createElement("tr");

        row.innerHTML = `
      <td>${index + 1}</td>
      <td>${escapeHtml(scoreItem.name)}</td>
      <td>${scoreItem.score}</td>
    `;

        scoreboardBody.appendChild(row);
    });
}


// -------------------------
// 22. BASIC SECURITY HELPER
// -------------------------

function escapeHtml(text) {
    const temporaryElement = document.createElement("div");
    temporaryElement.textContent = text;
    return temporaryElement.innerHTML;
}console.log('Happy developing ✨')
