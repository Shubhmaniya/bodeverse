import { Link } from 'react-router-dom';
import GameCard from '../components/GameCard';
import { useAuth } from '../context/AuthContext';

const JUDGEMENT_URL = import.meta.env.VITE_JUDGEMENT_SERVER || 'http://localhost:3000';


function Home() {
  const { isLoggedIn } = useAuth();

  const games = [
    {
      id: 'tic-tac-toe',
      icon: '❌⭕',
      title: 'Tic Tac Toe',
      description: 'The legendary 3x3 battle of Xs and Os. Get three in a row to claim victory.',
      players: '2 Players',
      path: '/tic-tac-toe',
      status: 'available',
    },
    {
      id: 'connect-four',
      icon: '🔴🟡',
      title: 'Connect Four',
      description: 'Drop colorful discs into a vertical 7x6 grid and align four before your opponent.',
      players: '2 Players',
      path: '/connect-four',
      status: 'available',
    },
    {
      id: 'chess',
      icon: '♟️',
      title: 'Chess',
      description: 'The ultimate duel of strategy and intellect. Plan moves and checkmate your rival.',
      players: '2 Players',
      path: '/chess',
      status: 'available',
    },
    {
      id: 'judgement',
      icon: '🃏',
      title: 'Judgement',
      description: 'Multiplayer trick-taking card game with bidding, trumps, and tactical scoring.',
      players: '2+ Players',
      href: JUDGEMENT_URL,
      status: 'available',
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="hero-wrapper">
        <div className="container">
          <div className="hero-badge">
            🎮 DIGITAL BOARD GAME ARENA
          </div>
          <h1 className="hero-main-title">
            <span className="hero-gradient-text">YOUR NEXT MOVE</span><br />
            <span>START PLAYING NOW</span>
          </h1>
          <p className="hero-sub">
            Classic games. One digital table. Challenge friends locally, master tactics, and have endless fun.
          </p>
          <div className="d-flex justify-content-center gap-3 flex-wrap">
            <a href="#games" className="btn btn-glow-purple px-4 py-3 fs-6">
              ⚡ Explore Games
            </a>
            {!isLoggedIn && (
              <Link to="/register" className="btn btn-glow-cyan px-4 py-3 fs-6">
                🔥 Join The Arena
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Game Selection Section */}
      <section id="games" className="container py-5">
        <div className="text-center mb-5">
          <h2 className="fw-bold fs-1 text-white mb-2">CHOOSE YOUR GAME</h2>
          <p className="text-secondary fs-6">Select a board game below to jump straight into the action</p>
        </div>

        <div className="row">
          {games.map((game) => (
            <GameCard
              key={game.id}
              icon={game.icon}
              title={game.title}
              description={game.description}
              players={game.players}
              path={game.path}
              href={game.href}
              status={game.status}
            />
          ))}
        </div>
      </section>

      {/* Info / About Section */}
      <section id="about" className="container py-5 mb-4">
        <div className="text-center mb-5">
          <span className="text-uppercase text-info fw-bold letter-spacing-2">Why BoardVerse</span>
          <h2 className="fw-bold fs-2 text-white mt-1">PLAY WITH FRIENDS</h2>
          <p className="text-muted">Classic board gaming built for modern browsers</p>
        </div>

        <div className="row g-4">
          <div className="col-md-4">
            <div className="feature-box h-100">
              <div className="feature-icon">⚡</div>
              <h4 className="fw-bold text-white mb-2">Instant Play</h4>
              <p className="text-muted small mb-0">
                Jump right into classic board games with intuitive controls and zero delays.
              </p>
            </div>
          </div>
          <div className="col-md-4">
            <div className="feature-box h-100">
              <div className="feature-icon">🎯</div>
              <h4 className="fw-bold text-white mb-2">Simple Rules</h4>
              <p className="text-muted small mb-0">
                Authentic rules, instant turn management, and automatic win/draw detection.
              </p>
            </div>
          </div>
          <div className="col-md-4">
            <div className="feature-box h-100">
              <div className="feature-icon">🔄</div>
              <h4 className="fw-bold text-white mb-2">Endless Rematches</h4>
              <p className="text-muted small mb-0">
                Track your match scores and restart battles instantly with one click.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
