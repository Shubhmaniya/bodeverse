function PromotionModal({ turn, onSelect, onCancel }) {
  const isWhite = turn === 'w';

  const pieces = [
    { type: 'q', name: 'Queen', icon: isWhite ? '♕' : '♛' },
    { type: 'r', name: 'Rook', icon: isWhite ? '♖' : '♜' },
    { type: 'b', name: 'Bishop', icon: isWhite ? '♗' : '♝' },
    { type: 'n', name: 'Knight', icon: isWhite ? '♘' : '♞' },
  ];

  return (
    <div className="chess-modal-overlay">
      <div className="chess-modal-card">
        <h4 className="fw-bold text-white mb-1">👑 PROMOTE PAWN</h4>
        <p className="text-muted small mb-3">
          Select a piece to promote your {isWhite ? 'White' : 'Black'} pawn
        </p>

        <div className="chess-promo-pieces-grid">
          {pieces.map((p) => (
            <button
              key={p.type}
              className="chess-promo-btn"
              onClick={() => onSelect(p.type)}
            >
              <span className="chess-promo-piece-icon">{p.icon}</span>
              <span className="chess-promo-piece-name">{p.name}</span>
            </button>
          ))}
        </div>

        <button
          onClick={onCancel}
          className="btn btn-outline-secondary btn-sm px-4 py-2 mt-2 fw-semibold"
        >
          Cancel Move
        </button>
      </div>
    </div>
  );
}

export default PromotionModal;
