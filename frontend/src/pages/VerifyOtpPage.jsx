import React, { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { otpService } from '../api/services';

const VerifyOtpPage = () => {
  const [searchParams] = useSearchParams();
  const initialEmail = searchParams.get('email') || '';

  const [email, setEmail] = useState(initialEmail);
  const [otpCode, setOtpCode] = useState('');

  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const navigate = useNavigate();

  // Send / Resend OTP
  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    setError('');
    setSuccess('');

    if (!email.trim()) {
      setError('Please enter your registered email address.');
      return;
    }

    setResending(true);

    try {
      await otpService.sendOtp(email.trim());
      setSuccess(`A 6-digit OTP code has been sent to ${email.trim()}.`);
    } catch (err) {
      console.error('Send OTP Error:', err);
      const msg = err.response?.data?.message || 'Failed to send OTP to the specified email.';
      setError(msg);
    } finally {
      setResending(false);
    }
  };

  // Verify OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email.trim()) {
      setError('Please enter your registered email address.');
      return;
    }

    if (!otpCode.trim() || otpCode.trim().length < 4) {
      setError('Please enter the 6-digit OTP code sent to your email.');
      return;
    }

    setLoading(true);

    try {
      await otpService.verifyOtp(email.trim(), otpCode.trim());
      setSuccess('Email Verified Successfully! Redirecting to Unified Login...');
      setTimeout(() => {
        navigate('/login');
      }, 1800);
    } catch (err) {
      console.error('Verify OTP Error:', err);
      const msg = err.response?.data?.message || 'Invalid or expired OTP code.';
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
                <i className="bi bi-envelope-check-fill fs-3"></i>
              </div>
              <h3 className="fw-bold">Email OTP Verification</h3>
              <p className="text-muted small">
                Verify your registered email address to enable access to KrishiKavach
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

            <form onSubmit={handleVerifyOtp}>
              <div className="mb-3">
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
                    placeholder="Enter your registered email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="btn btn-outline-secondary text-emerald font-semibold btn-sm"
                    onClick={handleSendOtp}
                    disabled={resending}
                  >
                    {resending ? 'Sending...' : 'Get OTP'}
                  </button>
                </div>
              </div>

              <div className="mb-4">
                <label className="form-label font-semibold small text-muted">
                  6-Digit OTP Code
                </label>
                <input
                  type="text"
                  maxLength="6"
                  className="form-control form-control-lg text-center font-monospace fw-bold letter-spacing-2"
                  placeholder="123456"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-kk-primary w-100 py-2 fs-6 mb-3"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                    Verifying OTP...
                  </>
                ) : (
                  <>
                    <i className="bi bi-shield-check me-2"></i> Verify Email & Activate Account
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

export default VerifyOtpPage;
