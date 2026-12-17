import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Chess } from 'chess.js';
import ChessBoard from '../games/chess/ChessBoard';
import PromotionModal from '../games/chess/PromotionModal';
import { useAudio } from '../context/AudioContext';
import '../games/chess/chess.css';

const PIECE_SYMBOLS = {
  w: { p: '♙', n: '♘', b: '♗', r: '♖', q: '♕', k: '♔' },
  b: { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚' },
};

function ChessPage() {
  const { playSound } = useAudio();
  const [game, setGame] = useState(() => new Chess());
  const [fen, setFen] = useState(() => game.fen());
  const [boardOrientation, setBoardOrientation] = useState('white');
  const [selectedSquare, setSelectedSquare] = useState(null);
  const [legalMoves, setLegalMoves] = useState([]);
  const [lastMove, setLastMove] = useState(null);
  const [pendingPromotion, setPendingPromotion] = useState(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // AI State
  const [gameMode, setGameMode] = useState('2player'); // '2player' | 'ai'
  const [humanColor, setHumanColor] = useState('w'); // 'w' | 'b'
  const [aiDifficulty, setAiDifficulty] = useState('medium'); // 'easy' | 'medium' | 'hard'
  const [isAiThinking, setIsAiThinking] = useState(false);

  const workerRef = useRef(null);
  const searchIdRef = useRef(0);

  const currentTurn = game.turn(); // 'w' | 'b'
  const isCheck = game.isCheck();
  const isCheckmate = game.isCheckmate();
  const isDraw = game.isDraw();
  const isStalemate = game.isStalemate();
  const isThreefold = game.isThreefoldRepetition && game.isThreefoldRepetition();
  const isInsufficient = game.isInsufficientMaterial && game.isInsufficientMaterial();
  const isGameOver = game.isGameOver();

  const aiColor = humanColor === 'w' ? 'b' : 'w';
  const isAiTurn = gameMode === 'ai' && currentTurn === aiColor && !isGameOver;

  // Initialize Stockfish Web Worker once for the component lifetime
  useEffect(() => {
    try {
      workerRef.current = new Worker(new URL('../workers/stockfishWorker.js', import.meta.url), { type: 'module' });
      workerRef.current.onmessage = (e) => {
        const { type, move, id } = e.data || {};
        if (type === 'bestmove') {
          // Stale check verification
          if (id === searchIdRef.current) {
            if (move && move.length >= 4) {
              const from = move.substring(0, 2);
              const to = move.substring(2, 4);
              const promo = move.length > 4 ? move.substring(4, 5) : 'q';
              executeMove({ from, to, promotion: promo });
            }
            setIsAiThinking(false);
          }
        }
      };
      workerRef.current.postMessage({ type: 'init' });
    } catch (err) {
      console.warn('Worker creation fallback:', err);
    }

    return () => {
      if (workerRef.current) {
        workerRef.current.terminate();
        workerRef.current = null;
      }
    };
  }, []);

  // Continuous AI turn loop trigger: fires whenever `fen` updates or turn changes to AI
  useEffect(() => {
    if (!isAiTurn) {
      setIsAiThinking(false);
      return;
    }

    setIsAiThinking(true);
    const activeSearchId = ++searchIdRef.current;
    const depth = aiDifficulty === 'easy' ? 2 : aiDifficulty === 'medium' ? 5 : 8;

    if (workerRef.current) {
      workerRef.current.postMessage({
        type: 'search',
        fen: game.fen(),
        depth,
        id: activeSearchId,
      });
    } else {
      // Fallback timeout if Web Worker unresolvable
      const timer = setTimeout(() => {
        if (activeSearchId !== searchIdRef.current) return;
        const moves = game.moves({ verbose: true });
        if (moves.length > 0) {
          const randMove = moves[Math.floor(Math.random() * moves.length)];
          executeMove({ from: randMove.from, to: randMove.to, promotion: randMove.promotion || 'q' });
        }
        setIsAiThinking(false);
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [fen, isAiTurn, aiDifficulty]);

  const checkKingSquare = useMemo(() => {
    if (!isCheck) return null;
    const boardArr = game.board();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = boardArr[r][c];
        if (piece && piece.type === 'k' && piece.color === currentTurn) {
          return piece.square;
        }
      }
    }
    return null;
  }, [game, isCheck, currentTurn, fen]);

  const capturedPieces = useMemo(() => {
    const initialCounts = {
      w: { p: 8, n: 2, b: 2, r: 2, q: 1 },
      b: { p: 8, n: 2, b: 2, r: 2, q: 1 },
    };
    const currentCounts = {
      w: { p: 0, n: 0, b: 0, r: 0, q: 0 },
      b: { p: 0, n: 0, b: 0, r: 0, q: 0 },
    };

    const boardArr = game.board();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = boardArr[r][c];
        if (piece && piece.type !== 'k') {
          currentCounts[piece.color][piece.type] = (currentCounts[piece.color][piece.type] || 0) + 1;
        }
      }
    }

    const capturedByWhite = [];
    ['q', 'r', 'b', 'n', 'p'].forEach((type) => {
      const missing = (initialCounts.b[type] || 0) - (currentCounts.b[type] || 0);
      for (let i = 0; i < missing; i++) capturedByWhite.push({ type, symbol: PIECE_SYMBOLS.b[type] });
    });

    const capturedByBlack = [];
    ['q', 'r', 'b', 'n', 'p'].forEach((type) => {
      const missing = (initialCounts.w[type] || 0) - (currentCounts.w[type] || 0);
      for (let i = 0; i < missing; i++) capturedByBlack.push({ type, symbol: PIECE_SYMBOLS.w[type] });
    });

    return { byWhite: capturedByWhite, byBlack: capturedByBlack };
  }, [game, fen]);

  const moveHistoryPairs = useMemo(() => {
    const history = game.history();
    const pairs = [];
    for (let i = 0; i < history.length; i += 2) {
      pairs.push({
        moveNumber: Math.floor(i / 2) + 1,
        white: history[i],
        black: history[i + 1] || '',
      });
    }
    return pairs;
  }, [game, fen]);

  const executeMove = useCallback(
    (moveConfig) => {
      try {
        const result = game.move(moveConfig);
        if (result) {
          setFen(game.fen());
          setLastMove({ from: result.from, to: result.to });
          setSelectedSquare(null);
          setLegalMoves([]);
          setPendingPromotion(null);

          // Audio triggers
          if (game.isCheckmate()) {
            playSound('win');
          } else if (game.isCheck()) {
            playSound('check');
          } else if (game.isDraw()) {
            playSound('draw');
          } else if (result.captured) {
            playSound('capture');
          } else {
            playSound('move');
          }
          return true;
        }
      } catch (err) {}
      return false;
    },
    [game, playSound]
  );

  const isPromotionMove = useCallback(
    (sourceSquare, targetSquare) => {
      const piece = game.get(sourceSquare);
      if (!piece || piece.type !== 'p') return false;
      const isWhitePromo = piece.color === 'w' && targetSquare.endsWith('8');
      const isBlackPromo = piece.color === 'b' && targetSquare.endsWith('1');
      if (!isWhitePromo && !isBlackPromo) return false;

      const moves = game.moves({ square: sourceSquare, verbose: true });
      return moves.some((m) => m.to === targetSquare);
    },
    [game]
  );

  const onPieceDrop = (sourceSquare, targetSquare) => {
    if (isGameOver || (gameMode === 'ai' && isAiTurn)) return false;

    if (isPromotionMove(sourceSquare, targetSquare)) {
      setPendingPromotion({ from: sourceSquare, to: targetSquare });
      return false;
    }

    return executeMove({
      from: sourceSquare,
      to: targetSquare,
      promotion: 'q',
    });
  };

  const onSquareClick = (square) => {
    if (isGameOver || (gameMode === 'ai' && isAiTurn)) return;

    const piece = game.get(square);
    if (piece && piece.color === currentTurn) {
      setSelectedSquare(square);
      const moves = game.moves({ square, verbose: true });
      setLegalMoves(moves.map((m) => m.to));
      return;
    }

    if (selectedSquare) {
      if (isPromotionMove(selectedSquare, square)) {
        setPendingPromotion({ from: selectedSquare, to: square });
        return;
      }

      const success = executeMove({
        from: selectedSquare,
        to: square,
        promotion: 'q',
      });

      if (!success) {
        setSelectedSquare(null);
        setLegalMoves([]);
      }
    }
  };

  const handlePromotionSelect = (pieceType) => {
    if (pendingPromotion) {
      executeMove({
        from: pendingPromotion.from,
        to: pendingPromotion.to,
        promotion: pieceType,
      });
    }
  };

  const handleUndo = () => {
    if (game.history().length === 0 || isAiThinking) return;

    searchIdRef.current += 1; // Invalidate any pending search

    // In AI mode, undo pair of moves (Human + AI)
    if (gameMode === 'ai') {
      if (game.history().length >= 2) {
        game.undo();
        game.undo();
      } else if (game.history().length === 1) {
        game.undo();
      }
    } else {
      game.undo();
    }

    setFen(game.fen());
    setSelectedSquare(null);
    setLegalMoves([]);
    setPendingPromotion(null);
    setIsAiThinking(false);

    const historyVerbose = game.history({ verbose: true });
    if (historyVerbose.length > 0) {
      const prev = historyVerbose[historyVerbose.length - 1];
      setLastMove({ from: prev.from, to: prev.to });
    } else {
      setLastMove(null);
    }
  };

  const handleReset = () => {
    searchIdRef.current += 1; // Invalidate any active search
    game.reset();
    setFen(game.fen());
    setSelectedSquare(null);
    setLegalMoves([]);
    setLastMove(null);
    setPendingPromotion(null);
    setShowResetConfirm(false);
    setIsAiThinking(false);
    setBoardOrientation(humanColor === 'w' ? 'white' : 'black');
  };

  const handleModeChange = (mode) => {
    setGameMode(mode);
    handleReset();
  };

  const handleFlipBoard = () => {
    setBoardOrientation((prev) => (prev === 'white' ? 'black' : 'white'));
  };

  const getStatusBanner = () => {
    if (isCheckmate) {
      const winner = currentTurn === 'w' ? 'Black' : 'White';
      return (
        <div className="chess-status-banner status-checkmate">
          👑 CHECKMATE — {gameMode === 'ai' && (currentTurn === humanColor) ? '🤖 AI Wins!' : `${winner} Wins!`}
        </div>
      );
    }

    if (isStalemate || isInsufficient || isThreefold || isDraw) {
      return (
        <div className="chess-status-banner status-draw">
          🤝 GAME OVER — Draw
        </div>
      );
    }

    if (isCheck) {
      return (
        <div className="chess-status-banner status-check">
          ⚠️ CHECK! {currentTurn === 'w' ? "White's" : "Black's"} King is Under Attack
        </div>
      );
    }

    if (isAiThinking) {
      return (
        <div className="chess-status-banner status-normal">
          🤔 <strong>Stockfish AI is calculating...</strong>
        </div>
      );
    }

    return (
      <div className="chess-status-banner status-normal">
        {currentTurn === 'w' ? (
          <span className="text-light">
            ⚪ <strong>White's Turn</strong> {gameMode === 'ai' && humanColor === 'w' ? '(YOU)' : ''}
          </span>
        ) : (
          <span className="text-light">
            ⚫ <strong>Black's Turn</strong> {gameMode === 'ai' && humanColor === 'b' ? '(YOU)' : ''}
          </span>
        )}
      </div>
    );
  };

  const isWhiteBottom = boardOrientation === 'white';
  const topPlayer = isWhiteBottom
    ? {
        name: gameMode === 'ai' && humanColor === 'w' ? '🤖 Stockfish AI (Black)' : 'Player 2 (Black)',
        avatarClass: 'chess-avatar-black',
        avatarIcon: '♟',
        isActive: currentTurn === 'b' && !isGameOver,
        captured: capturedPieces.byBlack,
      }
    : {
        name: gameMode === 'ai' && humanColor === 'b' ? '🤖 Stockfish AI (White)' : 'Player 1 (White)',
        avatarClass: 'chess-avatar-white',
        avatarIcon: '♙',
        isActive: currentTurn === 'w' && !isGameOver,
        captured: capturedPieces.byWhite,
      };

  const bottomPlayer = isWhiteBottom
    ? {
        name: gameMode === 'ai' && humanColor === 'w' ? '👤 You (White)' : 'Player 1 (White)',
        avatarClass: 'chess-avatar-white',
        avatarIcon: '♙',
        isActive: currentTurn === 'w' && !isGameOver,
        captured: capturedPieces.byWhite,
      }
    : {
        name: gameMode === 'ai' && humanColor === 'b' ? '👤 You (Black)' : 'Player 2 (Black)',
        avatarClass: 'chess-avatar-black',
        avatarIcon: '♟',
        isActive: currentTurn === 'b' && !isGameOver,
        captured: capturedPieces.byBlack,
      };

  return (
    <div className="chess-arena-container">
      {/* Top Bar Navigation */}
      <div className="d-flex justify-content-between align-items-center chess-header">
        <Link to="/#games" className="btn btn-outline-light btn-sm px-3 py-2 fw-semibold">
          ← Back to Games
        </Link>
        <div className="d-flex align-items-center gap-2">
          <span className="badge bg-secondary px-3 py-2 fs-6">
            {gameMode === '2player' ? '👥 Local 2-Player' : '🤖 VS Stockfish AI'}
          </span>
        </div>
      </div>

      {/* AI Controls Header Bar */}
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
            🤖 VS Stockfish AI
          </button>
        </div>

        {gameMode === 'ai' && (
          <div className="d-flex justify-content-center align-items-center gap-3 mt-3 flex-wrap">
            <div>
              <span className="small text-muted me-2">Play As:</span>
              <button
                onClick={() => { setHumanColor('w'); setBoardOrientation('white'); handleReset(); }}
                className={`btn btn-sm px-2 py-0 ${humanColor === 'w' ? 'btn-light text-dark fw-bold' : 'btn-outline-secondary'}`}
              >
                ⚪ White
              </button>
              <button
                onClick={() => { setHumanColor('b'); setBoardOrientation('black'); handleReset(); }}
                className={`btn btn-sm px-2 py-0 ms-1 ${humanColor === 'b' ? 'btn-dark border border-secondary text-light fw-bold' : 'btn-outline-secondary'}`}
              >
                ⚫ Black
              </button>
            </div>

            <div>
              <span className="small text-muted me-2">Difficulty:</span>
              {['easy', 'medium', 'hard'].map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => { setAiDifficulty(lvl); handleReset(); }}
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

      <div className="chess-layout-grid">
        {/* Left Column: Board Section */}
        <div className="chess-board-wrapper">
          {/* Top Player Strip */}
          <div className={`chess-player-strip ${topPlayer.isActive ? 'active-turn' : ''}`}>
            <div className="chess-player-tag">
              <span className={`chess-avatar-badge ${topPlayer.avatarClass}`}>
                {topPlayer.avatarIcon}
              </span>
              <span className="text-white">{topPlayer.name}</span>
            </div>
            <div className="chess-captured-tray">
              {topPlayer.captured.map((c, i) => (
                <span key={i} className="chess-captured-piece" title={c.type}>
                  {c.symbol}
                </span>
              ))}
            </div>
          </div>

          {/* Interactive Chess Board */}
          <ChessBoard
            position={fen}
            boardOrientation={boardOrientation}
            onPieceDrop={onPieceDrop}
            onSquareClick={onSquareClick}
            selectedSquare={selectedSquare}
            legalMoves={legalMoves}
            lastMove={lastMove}
            isCheck={isCheck}
            checkKingSquare={checkKingSquare}
          />

          {/* Bottom Player Strip */}
          <div className={`chess-player-strip mt-3 ${bottomPlayer.isActive ? 'active-turn' : ''}`}>
            <div className="chess-player-tag">
              <span className={`chess-avatar-badge ${bottomPlayer.avatarClass}`}>
                {bottomPlayer.avatarIcon}
              </span>
              <span className="text-white">{bottomPlayer.name}</span>
            </div>
            <div className="chess-captured-tray">
              {bottomPlayer.captured.map((c, i) => (
                <span key={i} className="chess-captured-piece" title={c.type}>
                  {c.symbol}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Game Info & Controls */}
        <div className="chess-sidebar">
          {/* Status Banner Card */}
          <div className="chess-panel-card">{getStatusBanner()}</div>

          {/* Controls Card */}
          <div className="chess-panel-card">
            <h6 className="text-uppercase text-secondary fw-bold small mb-3">Match Controls</h6>
            <div className="chess-controls-grid">
              <button
                onClick={handleUndo}
                className="btn btn-outline-light chess-btn-action"
                disabled={game.history().length === 0 || isGameOver || isAiThinking}
                title="Undo last move"
              >
                <span>↩️</span>
                <span>Undo</span>
              </button>

              <button
                onClick={handleFlipBoard}
                className="btn btn-outline-info chess-btn-action"
                title="Rotate board orientation"
              >
                <span>🔄</span>
                <span>Flip Board</span>
              </button>

              <button
                onClick={() => setShowResetConfirm(true)}
                className="btn btn-outline-danger chess-btn-action"
                title="Reset game to starting position"
              >
                <span>⚡</span>
                <span>Reset</span>
              </button>
            </div>

            {isGameOver && (
              <button onClick={handleReset} className="btn btn-glow-purple w-100 py-3 mt-3 fw-bold fs-6">
                👑 Play Again
              </button>
            )}
          </div>

          {/* Move History Card */}
          <div className="chess-panel-card">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h6 className="text-uppercase text-secondary fw-bold small mb-0">Move History</h6>
              <span className="badge bg-dark border border-secondary text-muted">
                {game.history().length} moves
              </span>
            </div>

            <div className="chess-history-wrap">
              {moveHistoryPairs.length === 0 ? (
                <div className="text-center text-muted py-4 small">
                  No moves made yet. White moves first!
                </div>
              ) : (
                <table className="chess-history-table">
                  <thead>
                    <tr>
                      <th className="chess-history-num">#</th>
                      <th>White</th>
                      <th>Black</th>
                    </tr>
                  </thead>
                  <tbody>
                    {moveHistoryPairs.map((pair) => (
                      <tr key={pair.moveNumber}>
                        <td className="chess-history-num">{pair.moveNumber}.</td>
                        <td className="chess-history-move">{pair.white}</td>
                        <td className="chess-history-move">{pair.black}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Pawn Promotion Modal */}
      {pendingPromotion && (
        <PromotionModal
          turn={currentTurn}
          onSelect={handlePromotionSelect}
          onCancel={() => setPendingPromotion(null)}
        />
      )}

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="chess-modal-overlay">
          <div className="chess-modal-card">
            <h4 className="fw-bold text-white mb-2">⚠️ RESET CHESS GAME?</h4>
            <p className="text-muted small mb-4">
              Are you sure you want to reset the current match? All moves and captured pieces will be cleared.
            </p>
            <div className="d-flex justify-content-center gap-3">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="btn btn-outline-secondary px-4 py-2 fw-semibold"
              >
                Cancel
              </button>
              <button onClick={handleReset} className="btn btn-danger px-4 py-2 fw-bold">
                Reset Game
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ChessPage;
