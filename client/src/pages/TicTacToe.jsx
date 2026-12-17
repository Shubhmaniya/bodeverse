import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { checkWinner, checkDraw } from '../games/ticTacToeLogic';
import { getTicTacToeAIMove } from '../games/ticTacToeAI';
import { useAudio } from '../context/AudioContext';

function TicTacToe() {
  const { playSound } = useAudio();
  const [gameMode, setGameMode] = useState('2player'); // '2player' | 'ai'
  const [humanSymbol, setHumanSymbol] = useState('X'); // 'X' | 'O'
  const [aiDifficulty, setAiDifficulty] = useState('hard'); // 'easy' | 'medium' | 'hard'
  const [isAiThinking, setIsAiThinking] = useState(false);

  const [board, setBoard] = useState(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState(true);
  const [scores, setScores] = useState({ X: 0, O: 0, ties: 0 });
  const [winnerInfo, setWinnerInfo] = useState(null);
  const [isDraw, setIsDraw] = useState(false);

  const currentPlayer = isXNext ? 'X' : 'O';
  const aiSymbol = humanSymbol === 'X' ? 'O' : 'X';
  const isAiTurn = gameMode === 'ai' && currentPlayer === aiSymbol && !winnerInfo && !isDraw;

  // Handle AI move trigger
  useEffect(() => {
    if (!isAiTurn || isAiThinking) return;

    setIsAiThinking(true);
    const timer = setTimeout(() => {
      const aiMoveIndex = getTicTacToeAIMove(board, aiSymbol, aiDifficulty);
      if (aiMoveIndex !== -1 && board[aiMoveIndex] === null) {
        makeMove(aiMoveIndex, aiSymbol);
      }
      setIsAiThinking(false);
    }, 250);

    return () => clearTimeout(timer);
  }, [board, isAiTurn, aiSymbol, aiDifficulty]);

  const makeMove = (index, symbol) => {
    if (board[index] || winnerInfo || isDraw) return;

    const newBoard = [...board];
    newBoard[index] = symbol;
    setBoard(newBoard);

    const winResult = checkWinner(newBoard);
    if (winResult) {
      setWinnerInfo(winResult);
      playSound('win');
      setScores((prev) => ({
        ...prev,
        [winResult.winner]: prev[winResult.winner] + 1,
      }));
    } else if (checkDraw(newBoard, winResult)) {
      setIsDraw(true);
      playSound('draw');
      setScores((prev) => ({
        ...prev,
        ties: prev.ties + 1,
      }));
    } else {
      playSound('move');
      setIsXNext((prev) => !prev);
    }
  };

  const handleCellClick = (index) => {
    if (isAiTurn || isAiThinking) return;
    makeMove(index, currentPlayer);
  };

  const handleNewGame = () => {
    setBoard(Array(9).fill(null));
    setWinnerInfo(null);
    setIsDraw(false);
    setIsXNext(true);
    setIsAiThinking(false);
  };

  const handleResetScores = () => {
    handleNewGame();
    setScores({ X: 0, O: 0, ties: 0 });
  };

  const handleModeChange = (mode) => {
    setGameMode(mode);
    setBoard(Array(9).fill(null));
    setWinnerInfo(null);
    setIsDraw(false);
    setIsXNext(true);
    setIsAiThinking(false);
  };

  return (
    <div className="container py-4 text-center">
      {/* Top Bar Navigation */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <Link to="/#games" className="btn btn-outline-light btn-sm px-3 py-2 fw-semibold">
          ← Back to Games
        </Link>
        <span className="badge bg-secondary px-3 py-2 fs-6">
          {gameMode === '2player' ? '👥 2-Player Local' : '🤖 VS AI Mode'}
        </span>
      </div>

      <div className="mx-auto" style={{ maxWidth: '540px' }}>
        <h1 className="fw-bold fs-2 text-white mb-1">TIC TAC TOE</h1>
        <p className="text-muted small mb-3">
          {gameMode === '2player' ? 'Player X vs Player O' : `Human (${humanSymbol}) vs AI (${aiSymbol})`}
        </p>

        {/* Game Mode Controls */}
        <div className="ai-controls-card text-center mb-4">
          <div className="d-flex justify-content-center gap-2 mb-2">
            <button
              onClick={() => handleModeChange('2player')}
              className={`btn btn-sm px-3 fw-bold ${gameMode === '2player' ? 'btn-purple' : 'btn-outline-secondary'}`}
            >
              👥 2 Player
            </button>
            <button
              onClick={() => handleModeChange('ai')}
              className={`btn btn-sm px-3 fw-bold ${gameMode === 'ai' ? 'btn-purple' : 'btn-outline-secondary'}`}
            >
              🤖 VS AI
            </button>
          </div>

          {gameMode === 'ai' && (
            <div className="d-flex justify-content-center align-items-center gap-3 mt-3 flex-wrap">
              <div>
                <span className="small text-muted me-2">Play As:</span>
                <button
                  onClick={() => { setHumanSymbol('X'); handleNewGame(); }}
                  className={`btn btn-sm px-2 py-0 ${humanSymbol === 'X' ? 'btn-danger' : 'btn-outline-secondary'}`}
                >
                  X
                </button>
                <button
                  onClick={() => { setHumanSymbol('O'); handleNewGame(); }}
                  className={`btn btn-sm px-2 py-0 ms-1 ${humanSymbol === 'O' ? 'btn-info' : 'btn-outline-secondary'}`}
                >
                  O
                </button>
              </div>

              <div>
                <span className="small text-muted me-2">Difficulty:</span>
                {['easy', 'medium', 'hard'].map((lvl) => (
                  <button
                    key={lvl}
                    onClick={() => { setAiDifficulty(lvl); handleNewGame(); }}
                    className={`btn btn-sm px-2 py-0 ms-1 text-uppercase ${
                      aiDifficulty === lvl ? 'btn-warning text-dark fw-bold' : 'btn-outline-secondary'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Score Board */}
        <div className="d-flex justify-content-center gap-3 mb-4">
          <div className="score-pill">
            <span className="small text-danger fw-bold d-block">
              {gameMode === 'ai' && humanSymbol === 'X' ? 'YOU (X)' : gameMode === 'ai' ? 'AI (X)' : 'PLAYER X'}
            </span>
            <span className="fs-4 fw-black text-white">{scores.X}</span>
          </div>
          <div className="score-pill">
            <span className="small text-muted fw-bold d-block">TIES</span>
            <span className="fs-4 fw-black text-white">{scores.ties}</span>
          </div>
          <div className="score-pill">
            <span className="small text-info fw-bold d-block">
              {gameMode === 'ai' && humanSymbol === 'O' ? 'YOU (O)' : gameMode === 'ai' ? 'AI (O)' : 'PLAYER O'}
            </span>
            <span className="fs-4 fw-black text-white">{scores.O}</span>
          </div>
        </div>

        {/* Turn / Result Banner */}
        <div className="mb-4">
          {winnerInfo ? (
            <div className="alert alert-success py-2 fw-bold fs-5 shadow-sm border-0 mb-0">
              🎉 {gameMode === 'ai' && winnerInfo.winner === aiSymbol ? '🤖 AI Wins!' : `Player ${winnerInfo.winner} Wins!`}
            </div>
          ) : isDraw ? (
            <div className="alert alert-warning py-2 fw-bold fs-5 shadow-sm border-0 mb-0">
              🤝 It's a Draw!
            </div>
          ) : isAiThinking ? (
            <div className="alert alert-info py-2 fw-bold fs-5 shadow-sm border-0 mb-0">
              🤔 AI is thinking...
            </div>
          ) : (
            <div className="turn-banner d-inline-block text-white">
              <span className={isXNext ? 'text-danger' : 'text-info'}>
                {gameMode === 'ai' && currentPlayer === aiSymbol ? 'AI Thinking...' : `Player ${currentPlayer}'s Turn`}
              </span>
            </div>
          )}
        </div>

        {/* 3x3 Grid Board */}
        <div className="ttt-board mb-4">
          {board.map((cell, index) => {
            const isWinningCell = winnerInfo?.line.includes(index);
            return (
              <button
                key={index}
                className={`ttt-cell ${isWinningCell ? 'winner-cell' : ''}`}
                onClick={() => handleCellClick(index)}
                disabled={!!cell || !!winnerInfo || isDraw || isAiThinking}
              >
                {cell === 'X' && <span className="symbol-x">✕</span>}
                {cell === 'O' && <span className="symbol-o">◯</span>}
              </button>
            );
          })}
        </div>

        {/* Controls */}
        <div className="d-flex justify-content-center gap-3 mt-4">
          <button onClick={handleNewGame} className="btn btn-glow-purple px-4 py-2 fw-bold">
            🔄 New Round
          </button>
          <button onClick={handleResetScores} className="btn btn-outline-secondary px-3 py-2 fw-semibold">
            Reset Scores
          </button>
        </div>
      </div>
    </div>
  );
}

export default TicTacToe;
