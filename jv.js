// === JAVASCRIPT LOGIC ===
class TicTacToeGame {
    constructor() {
        this.board = Array(9).fill('');
        this.playerSymbol = 'X';
        this.aiSymbol = 'O';
        this.currentPlayer = 'player'; // 'player' ou 'ai' ou 'player1' ou 'player2'
        this.gameActive = true;
        this.gameMode = 'ai'; // 'ai' ou 'pvp'
        this.difficulty = 'medium';
        this.scores = { player: 0, ai: 0, tie: 0 };
        
        this.winningCombinations = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8], // linhas
            [0, 3, 6], [1, 4, 7], [2, 5, 8], // colunas
            [0, 4, 8], [2, 4, 6] // diagonais
        ];

        this.initializeGame();
    }

    initializeGame() {
        this.cells = document.querySelectorAll('.cell');
        this.gameInfo = document.getElementById('gameInfo');
        this.resetBtn = document.getElementById('resetBtn');
        this.newGameBtn = document.getElementById('newGameBtn');
        this.boardElement = document.getElementById('board');
        this.difficultyButtons = document.querySelectorAll('.difficulty-btn');
        this.difficultySelector = document.getElementById('difficultySelector');
        this.modeButtons = document.querySelectorAll('.mode-btn');
        this.player1Label = document.getElementById('player1Label');
        this.player2Label = document.getElementById('player2Label');
        this.scoreElements = {
            player: document.getElementById('scorePlayer'),
            ai: document.getElementById('scoreAI'),
            tie: document.getElementById('scoreTie')
        };

        this.addEventListeners();
        this.updateDisplay();
        this.updateLabels();
    }

    addEventListeners() {
        this.cells.forEach(cell => {
            cell.addEventListener('click', (e) => this.handleCellClick(e));
        });

        this.resetBtn.addEventListener('click', () => this.resetGame());
        this.newGameBtn.addEventListener('click', () => this.newGame());

        this.difficultyButtons.forEach(btn => {
            btn.addEventListener('click', (e) => this.setDifficulty(e));
        });

        this.modeButtons.forEach(btn => {
            btn.addEventListener('click', (e) => this.setGameMode(e));
        });
    }

    setGameMode(e) {
        this.modeButtons.forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        this.gameMode = e.target.getAttribute('data-mode');
        
        // Mostrar/ocultar seletor de dificuldade
        if (this.gameMode === 'pvp') {
            this.difficultySelector.classList.add('hidden');
        } else {
            this.difficultySelector.classList.remove('hidden');
        }
        
        this.resetGame();
        this.updateLabels();
    }

    updateLabels() {
        if (this.gameMode === 'pvp') {
            this.player1Label.textContent = 'Jogador 1 (X)';
            this.player2Label.textContent = 'Jogador 2 (O)';
        } else {
            this.player1Label.textContent = 'Jogador (X)';
            this.player2Label.textContent = 'BOT (O)';
        }
    }

    setDifficulty(e) {
        this.difficultyButtons.forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        this.difficulty = e.target.getAttribute('data-difficulty');
        this.resetGame();
    }

    handleCellClick(e) {
        const cellIndex = parseInt(e.target.getAttribute('data-cell'));
        
        if (this.board[cellIndex] !== '' || !this.gameActive) return;

        if (this.gameMode === 'ai') {
            this.handleAIGameMove(e);
        } else {
            this.handlePvPMove(cellIndex);
        }
    }

    handleAIGameMove(e) {
        if (this.currentPlayer !== 'player') return;

        const cellIndex = parseInt(e.target.getAttribute('data-cell'));
        this.makeMove(cellIndex, this.playerSymbol);
        
        if (this.checkGameEnd()) return;

        this.currentPlayer = 'ai';
        this.updateDisplay();
        
        // IA faz jogada após delay
        setTimeout(() => {
            this.makeAIMove();
        }, 800);
    }

    handlePvPMove(cellIndex) {
        const symbol = this.currentPlayer === 'player1' ? 'X' : 'O';
        this.makeMove(cellIndex, symbol);
        
        if (this.checkGameEnd()) return;

        this.currentPlayer = this.currentPlayer === 'player1' ? 'player2' : 'player1';
        this.updateDisplay();
    }

    makeMove(cellIndex, symbol) {
        this.board[cellIndex] = symbol;
        this.updateCellDisplay(cellIndex, symbol);
    }

    updateCellDisplay(cellIndex, symbol) {
        const cell = this.cells[cellIndex];
        cell.textContent = symbol;
        cell.classList.add('occupied');
        cell.classList.add(symbol.toLowerCase());
    }

    makeAIMove() {
        if (!this.gameActive) return;

        let move;
        
        switch(this.difficulty) {
            case 'easy':
                move = this.getRandomMove();
                break;
            case 'medium':
                move = Math.random() < 0.7 ? this.getBestMove() : this.getRandomMove();
                break;
            case 'dificil':
                move = Math.random() < 0.9 ? this.getBestMove() : this.getRandomMove();
                break;
            default:
                move = this.getBestMove();
        }

        this.makeMove(move, this.aiSymbol);
        
        if (this.checkGameEnd()) return;

        this.currentPlayer = 'player';
        this.updateDisplay();
    }

    getRandomMove() {
        const availableMoves = this.board
            .map((cell, index) => cell === '' ? index : null)
            .filter(val => val !== null);
        
        return availableMoves[Math.floor(Math.random() * availableMoves.length)];
    }

    getBestMove() {
        // Algoritmo Minimax
        let bestScore = -Infinity;
        let bestMove;

        for (let i = 0; i < 9; i++) {
            if (this.board[i] === '') {
                this.board[i] = this.aiSymbol;
                let score = this.minimax(this.board, 0, false);
                this.board[i] = '';
                
                if (score > bestScore) {
                    bestScore = score;
                    bestMove = i;
                }
            }
        }
        
        return bestMove;
    }

    minimax(board, depth, isMaximizing) {
        let result = this.checkWinnerForMinimax();
        
        if (result !== null) {
            if (result === this.aiSymbol) return 1;
            if (result === this.playerSymbol) return -1;
            return 0;
        }

        if (isMaximizing) {
            let bestScore = -Infinity;
            for (let i = 0; i < 9; i++) {
                if (board[i] === '') {
                    board[i] = this.aiSymbol;
                    let score = this.minimax(board, depth + 1, false);
                    board[i] = '';
                    bestScore = Math.max(score, bestScore);
                }
            }
            return bestScore;
        } else {
            let bestScore = Infinity;
            for (let i = 0; i < 9; i++) {
                if (board[i] === '') {
                    board[i] = this.playerSymbol;
                    let score = this.minimax(board, depth + 1, true);
                    board[i] = '';
                    bestScore = Math.min(score, bestScore);
                }
            }
            return bestScore;
        }
    }

    checkWinnerForMinimax() {
        for (let combo of this.winningCombinations) {
            const [a, b, c] = combo;
            if (this.board[a] && this.board[a] === this.board[b] && this.board[a] === this.board[c]) {
                return this.board[a];
            }
        }
        
        if (this.board.every(cell => cell !== '')) {
            return 'tie';
        }
        
        return null;
    }

    checkWinner() {
        for (let combo of this.winningCombinations) {
            const [a, b, c] = combo;
            if (this.board[a] && this.board[a] === this.board[b] && this.board[a] === this.board[c]) {
                this.winningCells = combo;
                return this.board[a];
            }
        }
        return null;
    }

    checkTie() {
        return this.board.every(cell => cell !== '');
    }

    checkGameEnd() {
        const winner = this.checkWinner();
        
        if (winner) {
            this.gameActive = false;
            this.boardElement.classList.add('disabled');
            
            if (this.gameMode === 'ai') {
                if (winner === this.playerSymbol) {
                    this.scores.player++;
                    this.showMessage('🏆 Você venceu! Parabéns! 🏆');
                } else {
                    this.scores.ai++;
                    this.showMessage('🤖 IA venceu! Tente novamente! 🤖');
                }
            } else {
                if (winner === 'X') {
                    this.scores.player++;
                    this.showMessage('🏆 Jogador 1 (X) venceu! 🏆');
                } else {
                    this.scores.ai++;
                    this.showMessage('🏆 Jogador 2 (O) venceu! 🏆');
                }
            }
            
            this.highlightWinningCells();
            this.updateScoreDisplay();
            return true;
        }
        
        if (this.checkTie()) {
            this.gameActive = false;
            this.boardElement.classList.add('disabled');
            this.scores.tie++;
            this.showMessage('🤝 Empate! Jogo equilibrado! 🤝');
            this.updateScoreDisplay();
            return true;
        }
        
        return false;
    }

    highlightWinningCells() {
        this.winningCells.forEach(index => {
            this.cells[index].classList.add('winning-cell');
        });
    }

    showMessage(message) {
        this.gameInfo.innerHTML = `<div class="winner-message">${message}</div>`;
    }

    updateDisplay() {
        if (!this.gameActive) return;

        if (this.gameMode === 'ai') {
            if (this.currentPlayer === 'player') {
                this.gameInfo.innerHTML = '<span class="player-turn">Sua vez! Faça sua jogada</span>';
                this.boardElement.classList.remove('disabled');
            } else {
                this.gameInfo.innerHTML = '<span class="ai-thinking">IA está pensando...</span>';
                this.boardElement.classList.add('disabled');
            }
        } else {
            // Modo PvP
            if (this.currentPlayer === 'player1') {
                this.gameInfo.innerHTML = '<span class="player-turn">Vez do Jogador 1 (X)</span>';
            } else {
                this.gameInfo.innerHTML = '<span class="ai-thinking">Vez do Jogador 2 (O)</span>';
            }
            this.boardElement.classList.remove('disabled');
        }
    }

    updateScoreDisplay() {
        this.scoreElements.player.textContent = this.scores.player;
        this.scoreElements.ai.textContent = this.scores.ai;
        this.scoreElements.tie.textContent = this.scores.tie;
    }

    resetGame() {
        this.board = Array(9).fill('');
        this.currentPlayer = this.gameMode === 'ai' ? 'player' : 'player1';
        this.gameActive = true;
        this.winningCells = [];

        this.cells.forEach(cell => {
            cell.textContent = '';
            cell.classList.remove('occupied', 'x', 'o', 'winning-cell');
        });

        this.boardElement.classList.remove('disabled');
        this.updateDisplay();
    }

    newGame() {
        this.resetGame();
        this.scores = { player: 0, ai: 0, tie: 0 };
        this.updateScoreDisplay();
    }
}

// Inicializar o jogo quando a página carregar
document.addEventListener('DOMContentLoaded', () => {
    new TicTacToeGame();
});