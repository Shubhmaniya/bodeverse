import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAudio } from '../context/AudioContext';

function Navbar() {
  const { user, isLoggedIn, logout } = useAuth();
  const {
    musicEnabled,
    sfxEnabled,
    musicVolume,
    sfxVolume,
    showSettingsModal,
    setShowSettingsModal,
    toggleMusic,
    toggleSfx,
    setMusicVolume,
    setSfxVolume,
  } = useAudio();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar navbar-expand-lg game-navbar">
      <div className="container">
        <Link className="navbar-brand brand-logo d-flex align-items-center gap-2" to="/">
          <span>🎲</span>
          <span>BOARDVERSE</span>
        </Link>

        <button
          className="navbar-toggler border-secondary"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarContent"
          aria-controls="navbarContent"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse justify-content-end" id="navbarContent">
          <ul className="navbar-nav align-items-center gap-2 mt-3 mt-lg-0">
            <li className="nav-item">
              <Link className="nav-link nav-link-custom" to="/">
                Home
              </Link>
            </li>
            <li className="nav-item">
              <a className="nav-link nav-link-custom" href="/#games">
                Games
              </a>
            </li>
            <li className="nav-item">
              <a className="nav-link nav-link-custom" href="/#about">
                About
              </a>
            </li>

            <li className="nav-item">
              <button
                onClick={() => setShowSettingsModal(true)}
                className="btn btn-outline-secondary btn-sm px-2 py-1 ms-lg-2 rounded-3 text-light"
                title="Sound Settings"
              >
                {musicEnabled || sfxEnabled ? '🔊' : '🔇'}
              </button>
            </li>

            {isLoggedIn ? (
              <>
                <li className="nav-item ms-lg-2">
                  <span className="badge bg-dark border border-secondary text-info px-3 py-2 fs-6 d-flex align-items-center gap-2">
                    <span>👤</span>
                    <strong className="text-light">{user?.username || 'Player'}</strong>
                  </span>
                </li>
                <li className="nav-item">
                  <button
                    onClick={handleLogout}
                    className="btn btn-outline-danger btn-sm px-3 py-2 fw-semibold rounded-3"
                  >
                    Logout
                  </button>
                </li>
              </>
            ) : (
              <>
                <li className="nav-item ms-lg-2">
                  <Link className="btn btn-outline-light px-3 py-2 fw-semibold rounded-3" to="/login">
                    Login
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="btn btn-glow-purple px-4 py-2" to="/register">
                    Register
                  </Link>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>

      {/* Sound Settings Modal */}
      {showSettingsModal && (
        <div className="audio-modal-overlay">
          <div className="audio-modal-card">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold text-white mb-0">🔊 Sound Settings</h5>
              <button
                onClick={() => setShowSettingsModal(false)}
                className="btn-close btn-close-white"
              />
            </div>

            <div className="mb-3">
              <div className="d-flex justify-content-between align-items-center mb-1">
                <span className="text-light">Background Music</span>
                <button
                  onClick={toggleMusic}
                  className={`btn btn-sm ${musicEnabled ? 'btn-success' : 'btn-outline-secondary'}`}
                >
                  {musicEnabled ? 'ON' : 'OFF'}
                </button>
              </div>
              <input
                type="range"
                className="form-range"
                min="0"
                max="1"
                step="0.05"
                value={musicVolume}
                onChange={(e) => setMusicVolume(e.target.value)}
                disabled={!musicEnabled}
              />
            </div>

            <div className="mb-4">
              <div className="d-flex justify-content-between align-items-center mb-1">
                <span className="text-light">Sound Effects (SFX)</span>
                <button
                  onClick={toggleSfx}
                  className={`btn btn-sm ${sfxEnabled ? 'btn-success' : 'btn-outline-secondary'}`}
                >
                  {sfxEnabled ? 'ON' : 'OFF'}
                </button>
              </div>
              <input
                type="range"
                className="form-range"
                min="0"
                max="1"
                step="0.05"
                value={sfxVolume}
                onChange={(e) => setSfxVolume(e.target.value)}
                disabled={!sfxEnabled}
              />
            </div>

            <button
              onClick={() => setShowSettingsModal(false)}
              className="btn btn-glow-purple w-100 py-2 fw-bold"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navbar;
