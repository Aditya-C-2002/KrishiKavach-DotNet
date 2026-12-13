import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authService } from '../api/services';

const LoginPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { loginSession } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password.trim()) {
      setError('Please enter both username and password.');
      return;
    }

    setLoading(true);

    try {
      // Call backend POST /auth/login
      const response = await authService.login(username.trim(), password);

      // Save token and user details to AuthContext session
      loginSession(response);

      // Redirect automatically based on user role from JWT token
      const role = response.role;
      if (role === 'FARMER') {
        navigate('/farmer/dashboard');
      } else if (role === 'INSURER') {
        navigate('/insurer/dashboard');
      } else if (role === 'INSPECTOR') {
        navigate('/inspector/dashboard');
      } else if (role === 'ADMIN') {
        navigate('/admin/dashboard');
      } else {
        navigate('/');
      }
    } catch (err) {
      console.error('Login Error:', err);
      const msg =
        err.response?.data?.message ||
        'Invalid username or password. Please check your credentials.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-5 col-md-8">
          <div className="card-custom p-4 p-md-5">
            <div className="text-center mb-4">
              <div className="brand-icon mx-auto mb-3">
                <i className="bi bi-shield-lock-fill fs-3"></i>
              </div>
              <h3 className="fw-bold">KrishiKavach Portal</h3>
              <p className="text-muted small">
                Single Unified Login for Farmers, Insurers, Inspectors & Admins
              </p>
            </div>

            {error && (
              <div className="alert alert-danger py-2 px-3 small d-flex align-items-center mb-3">
                <i className="bi bi-exclamation-triangle-fill me-2 fs-5"></i>
                <div>{error}</div>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label font-semibold small text-muted">
                  Username
                </label>
                <div className="input-group">
                  <span className="input-group-text bg-light border-end-0">
                    <i className="bi bi-person text-muted"></i>
                  </span>
                  <input
                    type="text"
                    className="form-control border-start-0 ps-0"
                    placeholder="Enter your username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="mb-4">
                <div className="d-flex justify-content-between align-items-center">
                  <label className="form-label font-semibold small text-muted">
                    Password
                  </label>
                  <Link
                    to="/forgot-password"
                    className="small text-emerald fw-bold text-decoration-none mb-2"
                  >
                    Forgot Password?
                  </Link>
                </div>
                <div className="input-group">
                  <span className="input-group-text bg-light border-end-0">
                    <i className="bi bi-lock text-muted"></i>
                  </span>
                  <input
                    type="password"
                    className="form-control border-start-0 ps-0"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-kk-primary w-100 py-2 fs-6 mb-3"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span
                      className="spinner-border spinner-border-sm me-2"
                      role="status"
                      aria-hidden="true"
                    ></span>
                    Authenticating...
                  </>
                ) : (
                  <>
                    <i className="bi bi-box-arrow-in-right me-2"></i> Sign In to Account
                  </>
                )}
              </button>
            </form>

            <div className="text-center my-3">
              <Link to="/verify-otp" className="small text-emerald fw-bold text-decoration-none">
                <i className="bi bi-envelope-check me-1"></i> Verify Registered Email OTP
              </Link>
            </div>

            <hr className="my-3 text-muted opacity-25" />

            <div className="text-center small">
              <span className="text-muted">Don't have an account? </span>
              <Link to="/register" className="fw-bold text-emerald text-decoration-none ms-1">
                Register as Farmer / Insurer / Inspector
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
