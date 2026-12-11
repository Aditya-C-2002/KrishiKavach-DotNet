import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axiosConfig';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email.trim()) {
      setError('Please enter your registered email address.');
      return;
    }

    setLoading(true);

    try {
      // POST /users/forgot-password
      const response = await api.post('/users/forgot-password', { email: email.trim() });
      setSuccess(response.data || 'Password reset link has been sent to your email.');
    } catch (err) {
      console.error('Forgot Password Error:', err);
      const msg = err.response?.data?.message || 'Failed to send reset email. Please verify your address.';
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
              <div className="brand-icon mx-auto mb-3 bg-emerald-100 text-emerald">
                <i className="bi bi-key-fill fs-3"></i>
              </div>
              <h3 className="fw-bold">Forgot Password</h3>
              <p className="text-muted small">
                Enter your registered email address to receive a secure password reset link
              </p>
            </div>

            {error && (
              <div className="alert alert-danger py-2 px-3 small d-flex align-items-center mb-3">
                <i className="bi bi-exclamation-triangle-fill me-2 fs-5"></i>
                <div>{error}</div>
              </div>
            )}

            {success && (
              <div className="alert alert-success py-2 px-3 small d-flex align-items-center mb-3">
                <i className="bi bi-check-circle-fill me-2 fs-5"></i>
                <div>{success}</div>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="form-label font-semibold small text-muted">
                  Registered Email Address
                </label>
                <div className="input-group">
                  <span className="input-group-text bg-light border-end-0">
                    <i className="bi bi-envelope text-muted"></i>
                  </span>
                  <input
                    type="email"
                    className="form-control border-start-0 ps-0"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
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
                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                    Sending Reset Link...
                  </>
                ) : (
                  <>
                    <i className="bi bi-send me-2"></i> Send Password Reset Link
                  </>
                )}
              </button>
            </form>

            <div className="text-center small mt-3">
              <Link to="/login" className="fw-bold text-emerald text-decoration-none">
                <i className="bi bi-arrow-left me-1"></i> Back to Unified Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
