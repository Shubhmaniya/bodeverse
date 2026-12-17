import { Chessboard } from 'react-chessboard';

function ChessBoard({
  position,
  boardOrientation,
  onPieceDrop,
  onSquareClick,
  selectedSquare,
  legalMoves = [],
  lastMove,
  isCheck,
  checkKingSquare,
}) {
  // Compute custom square styles (selected, last move, check, legal destinations)
  const customSquareStyles = {};

  // Highlight previous move
  if (lastMove) {
    if (lastMove.from) {
      customSquareStyles[lastMove.from] = {
        backgroundColor: 'rgba(245, 158, 11, 0.35)',
      };
    }
    if (lastMove.to) {
      customSquareStyles[lastMove.to] = {
        backgroundColor: 'rgba(245, 158, 11, 0.45)',
      };
    }
  }

  // Highlight currently selected square
  if (selectedSquare) {
    customSquareStyles[selectedSquare] = {
      backgroundColor: 'rgba(6, 182, 212, 0.55)',
      boxShadow: 'inset 0 0 10px rgba(6, 182, 212, 0.8)',
    };
  }

  // Highlight legal moves with subtle dot or ring
  legalMoves.forEach((sq) => {
    customSquareStyles[sq] = {
      ...customSquareStyles[sq],
      background:
        'radial-gradient(circle, rgba(124, 58, 237, 0.7) 22%, transparent 26%)',
      borderRadius: '50%',
    };
  });

  // Highlight king when in check
  if (isCheck && checkKingSquare) {
    customSquareStyles[checkKingSquare] = {
      backgroundColor: 'rgba(239, 68, 68, 0.65)',
      boxShadow: 'inset 0 0 16px #ef4444',
    };
  }

  return (
    <div className="chess-board-inner">
      <Chessboard
        position={position}
        boardOrientation={boardOrientation}
        onPieceDrop={onPieceDrop}
        onSquareClick={onSquareClick}
        customSquareStyles={customSquareStyles}
        customDarkSquareStyle={{ backgroundColor: '#475569' }}
        customLightSquareStyle={{ backgroundColor: '#94a3b8' }}
        customBoardStyle={{
          borderRadius: '8px',
          boxShadow: '0 5px 15px rgba(0, 0, 0, 0.5)',
        }}
        animationDuration={200}
      />
    </div>
  );
}

export default ChessBoard;
