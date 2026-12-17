import { Link } from 'react-router-dom';

function Judgement() {
  return (
    <div className="container py-5 text-center">
      <div className="auth-arena-card mx-auto p-5" style={{ maxWidth: '580px' }}>
        <div className="display-1 mb-3">🃏</div>
        <h2 className="fw-bold text-white mb-2">JUDGEMENT</h2>
        <span className="badge bg-secondary px-3 py-2 mb-4">👥 2+ Players</span>

        <div className="alert alert-info bg-opacity-25 border-info text-info py-3 mb-4 rounded-4">
          <h4 className="alert-heading fw-bold mb-1">🎮 Coming Soon</h4>
          <p className="mb-0 small">This game will be added in a future update.</p>
        </div>

        <p className="text-muted small mb-4">
          A multiplayer trick-taking card game that can be played with two or more players. The existing multiplayer Judgement game will be integrated in Stage 3!
        </p>

        <div>
          <Link to="/#games" className="btn btn-glow-purple px-4 py-2 fw-semibold">
            Back to Games
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Judgement;
