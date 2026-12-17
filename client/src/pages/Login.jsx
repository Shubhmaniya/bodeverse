import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Target destination after login (fallback to '/')
  const from = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    const result = await login(email, password);

    if (result.success) {
      navigate(from, { replace: true });
    } else {
      setError(result.message || 'Invalid email or password');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container py-5 d-flex justify-content-center align-items-center" style={{ minHeight: '75vh' }}>
      <div className="auth-arena-card">
        <div className="text-center mb-4">
          <span className="fs-1">🎲</span>
          <h2 className="fw-bold text-white mt-2 mb-1">ENTER THE ARENA</h2>
          <p className="text-muted small">Login to access playable games and track your matches</p>
        </div>

        {error && (
          <div className="alert alert-danger py-2 px-3 small border-0 bg-danger bg-opacity-25 text-danger fw-semibold mb-4 rounded-3 text-center" role="alert">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label text-light small fw-semibold">Email Address</label>
            <input
              type="email"
              className="form-control arena-input"
              placeholder="player@boardverse.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="mb-4">
            <label className="form-label text-light small fw-semibold">Password</label>
            <input
              type="password"
              className="form-control arena-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-glow-purple w-100 py-3 mb-3 fw-bold fs-6 text-uppercase"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Entering Arena...' : 'Enter BoardVerse'}
          </button>
        </form>

        <p className="text-center text-muted small mb-0">
          New player?{' '}
          <Link to="/register" className="text-info text-decoration-none fw-semibold">
            Create Account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
