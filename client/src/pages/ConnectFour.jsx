import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ROWS,
  COLS,
  createInitialBoard,
  findLowestEmptyRow,
  checkWinner,
  checkDraw,
} from '../games/connectFourLogic';
import { getConnectFourAIMove } from '../games/connectFourAI';
import { useAudio } from '../context/AudioContext';

function ConnectFour() {
  const { playSound } = useAudio();
  const [gameMode, setGameMode] = useState('2player'); // '2player' | 'ai'
  const [humanColor, setHumanColor] = useState('Red'); // 'Red' or 'Yellow'
  const [aiDifficulty, setAiDifficulty] = useState('hard'); // 'easy' | 'medium' | 'hard'
  const [isAiThinking, setIsAiThinking] = useState(false);

  const [board, setBoard] = useState(createInitialBoard());
  const [currentPlayer, setCurrentPlayer] = useState('Red');
  const [scores, setScores] = useState({ Red: 0, Yellow: 0, ties: 0 });
  const [winnerInfo, setWinnerInfo] = useState(null);
  const [isDraw, setIsDraw] = useState(false);

  const aiColor = humanColor === 'Red' ? 'Yellow' : 'Red';
  const isAiTurn = gameMode === 'ai' && currentPlayer === aiColor && !winnerInfo && !isDraw;

  // Handle AI turn move
  useEffect(() => {
    if (!isAiTurn || isAiThinking) return;

    setIsAiThinking(true);
    const timer = setTimeout(() => {
      const colIndex = getConnectFourAIMove(board, aiColor, aiDifficulty);
      if (colIndex !== -1) {
        dropDisc(colIndex, aiColor);
      }
      setIsAiThinking(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [board, isAiTurn, aiColor, aiDifficulty]);

  const dropDisc = (colIndex, player) => {
    if (winnerInfo || isDraw) return;

    const rowIndex = findLowestEmptyRow(board, colIndex);
    if (rowIndex === -1) return;

    const newBoard = board.map((row) => [...row]);
    newBoard[rowIndex][colIndex] = player;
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
      setCurrentPlayer(player === 'Red' ? 'Yellow' : 'Red');
    }
  };

  const handleColumnDrop = (colIndex) => {
    if (isAiTurn || isAiThinking) return;
    dropDisc(colIndex, currentPlayer);
  };

  const handleNewGame = () => {
    setBoard(createInitialBoard());
    setWinnerInfo(null);
    setIsDraw(false);
    setCurrentPlayer('Red');
    setIsAiThinking(false);
  };

  const handleResetScores = () => {
    handleNewGame();
    setScores({ Red: 0, Yellow: 0, ties: 0 });
  };

  const handleModeChange = (mode) => {
    setGameMode(mode);
    setBoard(createInitialBoard());
    setWinnerInfo(null);
    setIsDraw(false);
    setCurrentPlayer('Red');
    setIsAiThinking(false);
  };

  const isCellWinning = (r, c) => {
    if (!winnerInfo) return false;
    return winnerInfo.winningCells.some(([wr, wc]) => wr === r && wc === c);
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

      <div className="mx-auto" style={{ maxWidth: '640px' }}>
        <h1 className="fw-bold fs-2 text-white mb-1">CONNECT FOUR</h1>
        <p className="text-muted small mb-3">Connect 4 discs in a row to win</p>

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
                  onClick={() => { setHumanColor('Red'); handleNewGame(); }}
                  className={`btn btn-sm px-2 py-0 ${humanColor === 'Red' ? 'btn-danger' : 'btn-outline-secondary'}`}
                >
                  🔴 Red
                </button>
                <button
                  onClick={() => { setHumanColor('Yellow'); handleNewGame(); }}
                  className={`btn btn-sm px-2 py-0 ms-1 ${humanColor === 'Yellow' ? 'btn-warning text-dark' : 'btn-outline-secondary'}`}
                >
                  🟡 Yellow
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
              {gameMode === 'ai' && humanColor === 'Red' ? '🔴 YOU (RED)' : gameMode === 'ai' ? '🔴 AI (RED)' : '🔴 RED'}
            </span>
            <span className="fs-4 fw-black text-white">{scores.Red}</span>
          </div>
          <div className="score-pill">
            <span className="small text-muted fw-bold d-block">TIES</span>
            <span className="fs-4 fw-black text-white">{scores.ties}</span>
          </div>
          <div className="score-pill">
            <span className="small text-warning fw-bold d-block">
              {gameMode === 'ai' && humanColor === 'Yellow' ? '🟡 YOU (YELLOW)' : gameMode === 'ai' ? '🟡 AI (YELLOW)' : '🟡 YELLOW'}
            </span>
            <span className="fs-4 fw-black text-white">{scores.Yellow}</span>
          </div>
        </div>

        {/* Turn / Result Banner */}
        <div className="mb-4">
          {winnerInfo ? (
            <div className={`alert ${winnerInfo.winner === 'Red' ? 'alert-danger' : 'alert-warning'} py-2 fw-bold fs-5 shadow-sm border-0 mb-0`}>
              🎉 {gameMode === 'ai' && winnerInfo.winner === aiColor ? '🤖 AI Wins!' : `${winnerInfo.winner} Player Wins!`}
            </div>
          ) : isDraw ? (
            <div className="alert alert-info py-2 fw-bold fs-5 shadow-sm border-0 mb-0">
              🤝 Board Full - It's a Draw!
            </div>
          ) : isAiThinking ? (
            <div className="alert alert-info py-2 fw-bold fs-5 shadow-sm border-0 mb-0">
              🤔 AI is thinking...
            </div>
          ) : (
            <div className="turn-banner d-inline-block text-white">
              <span className={currentPlayer === 'Red' ? 'text-danger' : 'text-warning'}>
                {currentPlayer === 'Red' ? '🔴 Red' : '🟡 Yellow'}'s Turn (Select Column)
              </span>
            </div>
          )}
        </div>

        {/* Connect Four Board */}
        <div className="c4-board-container mb-4">
          {/* Column Drop Buttons */}
          <div className="c4-column-btn-row">
            {Array(COLS)
              .fill(null)
              .map((_, colIdx) => (
                <button
                  key={colIdx}
                  className="c4-col-drop-btn"
                  onClick={() => handleColumnDrop(colIdx)}
                  disabled={!!winnerInfo || isDraw || board[0][colIdx] !== null || isAiThinking}
                  title={`Drop in column ${colIdx + 1}`}
                >
                  ↓
                </button>
              ))}
          </div>

          {/* Grid Slots */}
          <div className="c4-grid">
            {board.map((row, rIdx) =>
              row.map((cell, cIdx) => (
                <div
                  key={`${rIdx}-${cIdx}`}
                  className="c4-slot"
                  onClick={() => handleColumnDrop(cIdx)}
                >
                  {cell && (
                    <div
                      className={`c4-piece ${
                        cell === 'Red' ? 'c4-piece-red' : 'c4-piece-yellow'
                      } ${isCellWinning(rIdx, cIdx) ? 'c4-winning-piece' : ''}`}
                    />
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="d-flex justify-content-center gap-3 mt-3">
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

export default ConnectFour;
