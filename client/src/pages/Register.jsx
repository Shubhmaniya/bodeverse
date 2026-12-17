import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Register() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setIsSubmitting(true);

    const result = await register(username, email, password);

    if (result.success) {
      setSuccess('Registration successful! Redirecting to login...');
      setTimeout(() => {
        navigate('/login');
      }, 1500);
    } else {
      setError(result.message || 'Registration failed');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container py-5 d-flex justify-content-center align-items-center" style={{ minHeight: '75vh' }}>
      <div className="auth-arena-card">
        <div className="text-center mb-4">
          <span className="fs-1">📝</span>
          <h2 className="fw-bold text-white mt-2 mb-1">JOIN BOARDVERSE</h2>
          <p className="text-muted small">Create your player profile and start your winning streak</p>
        </div>

        {error && (
          <div className="alert alert-danger py-2 px-3 small border-0 bg-danger bg-opacity-25 text-danger fw-semibold mb-4 rounded-3 text-center" role="alert">
            ⚠️ {error}
          </div>
        )}

        {success && (
          <div className="alert alert-success py-2 px-3 small border-0 bg-success bg-opacity-25 text-success fw-semibold mb-4 rounded-3 text-center" role="alert">
            🎉 {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label text-light small fw-semibold">Username</label>
            <input
              type="text"
              className="form-control arena-input"
              placeholder="PlayerOne"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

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

          <div className="mb-3">
            <label className="form-label text-light small fw-semibold">Password</label>
            <input
              type="password"
              className="form-control arena-input"
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="mb-4">
            <label className="form-label text-light small fw-semibold">Confirm Password</label>
            <input
              type="password"
              className="form-control arena-input"
              placeholder="Repeat your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-glow-purple w-100 py-3 mb-3 fw-bold fs-6 text-uppercase"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Creating Player...' : 'Join BoardVerse'}
          </button>
        </form>

        <p className="text-center text-muted small mb-0">
          Already have an account?{' '}
          <Link to="/login" className="text-info text-decoration-none fw-semibold">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
