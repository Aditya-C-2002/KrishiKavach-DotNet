import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { userService, otpService } from '../api/services';

const RegisterPage = () => {
  const [step, setStep] = useState(1);

  const [formData, setFormData] = useState({
    role: 'FARMER',
    username: '',
    email: '',
    password: '',
    // Farmer fields
    fullName: '',
    phoneNo: '',
    gender: 'MALE',
    aadharNo: '',
    landArea: '',
    village: '',
    district: '',
    state: '',
    pincode: '',
    // Insurer fields
    companyName: '',
    contactPerson: '',
    phoneNumber: '',
  });

  const [otpCode, setOtpCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (formData.role === 'ADMIN') {
      setError('Public registration is not permitted for Admin accounts.');
      return;
    }

    setLoading(true);

    try {
      const payload = {
        username: formData.username,
        email: formData.email,
        password: formData.password,
        role: formData.role,
      };

      if (formData.role === 'FARMER') {
        payload.fullName = formData.fullName;
        payload.phoneNo = formData.phoneNo ? parseInt(formData.phoneNo, 10) : null;
        payload.gender = formData.gender;
        payload.aadharNo = formData.aadharNo ? parseInt(formData.aadharNo, 10) : null;
        payload.landArea = formData.landArea ? parseFloat(formData.landArea) : null;
        payload.village = formData.village;
        payload.district = formData.district;
        payload.state = formData.state;
        payload.pincode = formData.pincode;
      } else if (formData.role === 'INSURER') {
        payload.companyName = formData.companyName;
        payload.contactPerson = formData.contactPerson;
        payload.phoneNumber = formData.phoneNumber || formData.phoneNo;
      } else if (formData.role === 'INSPECTOR') {
        payload.fullName = formData.fullName;
        payload.phoneNo = formData.phoneNo ? parseInt(formData.phoneNo, 10) : null;
        payload.district = formData.district;
        payload.state = formData.state;
      }

      await userService.register(payload);

      setSuccess(`Registration successful! An OTP code has been sent to ${formData.email}. Please enter it below to verify your email.`);
      setStep(2);
    } catch (err) {
      console.error('Registration Error:', err);
      const msg =
        err.response?.data?.message ||
        'Registration failed. Please check your details and try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!otpCode.trim() || otpCode.trim().length < 4) {
      setError('Please enter the valid OTP code received on your email.');
      return;
    }

    setLoading(true);

    try {
      await otpService.verifyOtp(formData.email, otpCode.trim());

      setSuccess('Email Verified Successfully! Your account is now active. Redirecting to login...');
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err) {
      console.error('OTP Verification Error:', err);
      const msg =
        err.response?.data?.message ||
        'Invalid or expired OTP code. Please check your email or click Resend.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setError('');
    setSuccess('');
    setResending(true);

    try {
      await otpService.sendOtp(formData.email);
      setSuccess(`A new OTP has been sent to ${formData.email}.`);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to resend OTP.';
      setError(msg);
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-8 col-md-10">
          <div className="card-custom p-4 p-md-5">
            {/* Stepper */}
            <div className="stepper-wrapper mb-4">
              <div className={`stepper-item ${step >= 1 ? 'active' : ''} ${step > 1 ? 'completed' : ''}`}>
                <div className="step-counter">{step > 1 ? <i className="bi bi-check-lg"></i> : '1'}</div>
                <div className="step-name small font-semibold">User Profile & Account</div>
              </div>
              <div className={`stepper-item ${step === 2 ? 'active' : ''}`}>
                <div className="step-counter">2</div>
                <div className="step-name small font-semibold">Email OTP Verification</div>
              </div>
            </div>

            <div className="text-center mb-4">
              <div className="brand-icon mx-auto mb-3 bg-emerald-100 text-emerald">
                <i className={step === 1 ? "bi bi-person-plus-fill fs-3" : "bi bi-envelope-check-fill fs-3"}></i>
              </div>
              <h3 className="fw-bold">
                {step === 1 ? 'KrishiKavach User Registration' : 'Verify Registered Email'}
              </h3>
              <p className="text-muted small">
                {step === 1
                  ? 'Create a stakeholder account to manage crop insurance & claims'
                  : `Enter the OTP sent to your registered email: ${formData.email}`}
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

            {/* STEP 1: USER DETAILS FORM */}
            {step === 1 && (
              <form onSubmit={handleRegisterSubmit}>
                <div className="row g-3">
                  <div className="col-12">
                    <label className="form-label font-semibold small text-muted">
                      Select Account Role <span className="text-danger">*</span>
                    </label>
                    <select
                      name="role"
                      className="form-select fw-bold border-emerald"
                      value={formData.role}
                      onChange={handleChange}
                      required
                    >
                      <option value="FARMER">Farmer (Crop Protection & Insurance)</option>
                      <option value="INSURER">Insurer (Policy & Claim Processing)</option>
                      <option value="INSPECTOR">Field Inspector (Damage Assessment)</option>
                    </select>
                  </div>

                  {/* COMMON USER FIELDS: USERNAME, EMAIL, PASSWORD */}
                  <div className="col-md-6">
                    <label className="form-label font-semibold small text-muted">Username <span className="text-danger">*</span></label>
                    <input
                      type="text"
                      name="username"
                      className="form-control"
                      placeholder="e.g. prashus370"
                      value={formData.username}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label font-semibold small text-muted">Email Address (OTP will be sent here) <span className="text-danger">*</span></label>
                    <input
                      type="email"
                      name="email"
                      className="form-control"
                      placeholder="prashus370@gmail.com"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label font-semibold small text-muted">Password <span className="text-danger">*</span></label>
                    <input
                      type="password"
                      name="password"
                      className="form-control"
                      placeholder="Minimum 6 characters"
                      value={formData.password}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  {/* INSURER ROLE SPECIFIC FIELDS */}
                  {formData.role === 'INSURER' && (
                    <>
                      <div className="col-md-6">
                        <label className="form-label font-semibold small text-muted">Company Name <span className="text-danger">*</span></label>
                        <input
                          type="text"
                          name="companyName"
                          className="form-control"
                          placeholder="e.g. National Agricultural Insurance Corp"
                          value={formData.companyName}
                          onChange={handleChange}
                          required
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="form-label font-semibold small text-muted">Contact Person <span className="text-danger">*</span></label>
                        <input
                          type="text"
                          name="contactPerson"
                          className="form-control"
                          placeholder="e.g. Prashant Varma"
                          value={formData.contactPerson}
                          onChange={handleChange}
                          required
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="form-label font-semibold small text-muted">Phone Number <span className="text-danger">*</span></label>
                        <input
                          type="tel"
                          name="phoneNumber"
                          className="form-control"
                          placeholder="e.g. 9876543210"
                          value={formData.phoneNumber}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </>
                  )}

                  {/* FARMER ROLE SPECIFIC FIELDS */}
                  {formData.role === 'FARMER' && (
                    <>
                      <div className="col-md-6">
                        <label className="form-label font-semibold small text-muted">Full Name <span className="text-danger">*</span></label>
                        <input
                          type="text"
                          name="fullName"
                          className="form-control"
                          placeholder="e.g. Ramesh Kumar"
                          value={formData.fullName}
                          onChange={handleChange}
                          required
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="form-label font-semibold small text-muted">Phone Number</label>
                        <input
                          type="tel"
                          name="phoneNo"
                          className="form-control"
                          placeholder="e.g. 9876543210"
                          value={formData.phoneNo}
                          onChange={handleChange}
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="form-label font-semibold small text-muted">Gender</label>
                        <select
                          name="gender"
                          className="form-select"
                          value={formData.gender}
                          onChange={handleChange}
                        >
                          <option value="MALE">Male</option>
                          <option value="FEMALE">Female</option>
                          <option value="OTHER">Other</option>
                        </select>
                      </div>

                      <div className="col-md-6">
                        <label className="form-label font-semibold small text-muted">Aadhar Number (12 Digits)</label>
                        <input
                          type="number"
                          name="aadharNo"
                          className="form-control"
                          placeholder="e.g. 123456789012"
                          value={formData.aadharNo}
                          onChange={handleChange}
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="form-label font-semibold small text-muted">Land Area (Acres)</label>
                        <input
                          type="number"
                          step="0.1"
                          name="landArea"
                          className="form-control"
                          placeholder="e.g. 5.5"
                          value={formData.landArea}
                          onChange={handleChange}
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="form-label font-semibold small text-muted">Village / Town</label>
                        <input
                          type="text"
                          name="village"
                          className="form-control"
                          placeholder="e.g. Rampur"
                          value={formData.village}
                          onChange={handleChange}
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="form-label font-semibold small text-muted">District</label>
                        <input
                          type="text"
                          name="district"
                          className="form-control"
                          placeholder="e.g. Ludhiana"
                          value={formData.district}
                          onChange={handleChange}
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="form-label font-semibold small text-muted">State</label>
                        <input
                          type="text"
                          name="state"
                          className="form-control"
                          placeholder="e.g. Punjab"
                          value={formData.state}
                          onChange={handleChange}
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="form-label font-semibold small text-muted">Pincode</label>
                        <input
                          type="text"
                          name="pincode"
                          className="form-control"
                          placeholder="e.g. 141001"
                          value={formData.pincode}
                          onChange={handleChange}
                        />
                      </div>
                    </>
                  )}

                  {/* INSPECTOR ROLE SPECIFIC FIELDS */}
                  {formData.role === 'INSPECTOR' && (
                    <>
                      <div className="col-md-6">
                        <label className="form-label font-semibold small text-muted">Full Name <span className="text-danger">*</span></label>
                        <input
                          type="text"
                          name="fullName"
                          className="form-control"
                          placeholder="e.g. Inspector Suresh"
                          value={formData.fullName}
                          onChange={handleChange}
                          required
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="form-label font-semibold small text-muted">Phone Number</label>
                        <input
                          type="tel"
                          name="phoneNo"
                          className="form-control"
                          placeholder="e.g. 9876543210"
                          value={formData.phoneNo}
                          onChange={handleChange}
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="form-label font-semibold small text-muted">Assigned District</label>
                        <input
                          type="text"
                          name="district"
                          className="form-control"
                          placeholder="e.g. Ludhiana"
                          value={formData.district}
                          onChange={handleChange}
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="form-label font-semibold small text-muted">Assigned State</label>
                        <input
                          type="text"
                          name="state"
                          className="form-control"
                          placeholder="e.g. Punjab"
                          value={formData.state}
                          onChange={handleChange}
                        />
                      </div>
                    </>
                  )}
                </div>

                <button
                  type="submit"
                  className="btn btn-kk-primary w-100 py-2 fs-6 mt-4 mb-3"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                      Sending OTP to Email...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-arrow-right-circle me-2"></i> Continue to Email Verification
                    </>
                  )}
                </button>
              </form>
            )}

            {/* STEP 2: OTP EMAIL VERIFICATION FORM */}
            {step === 2 && (
              <form onSubmit={handleVerifyOtp}>
                <div className="bg-light p-3 rounded-3 mb-4 text-center border">
                  <div className="small text-muted mb-1">Registered Email Address:</div>
                  <div className="fw-bold fs-5 text-emerald">{formData.email}</div>
                </div>

                <div className="mb-4 text-center">
                  <label className="form-label font-semibold small text-muted mb-2">
                    Enter 6-Digit Email OTP Code
                  </label>
                  <input
                    type="text"
                    maxLength="6"
                    className="form-control form-control-lg text-center font-monospace fw-bold letter-spacing-2 mx-auto"
                    style={{ maxWidth: '240px', fontSize: '1.5rem' }}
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
                      <i className="bi bi-shield-check me-2"></i> Verify OTP & Activate Account
                    </>
                  )}
                </button>

                <div className="d-flex justify-content-between align-items-center mt-3 pt-2 border-top">
                  <button
                    type="button"
                    className="btn btn-link text-muted p-0 text-decoration-none small"
                    onClick={() => setStep(1)}
                  >
                    <i className="bi bi-arrow-left me-1"></i> Edit Details
                  </button>

                  <button
                    type="button"
                    className="btn btn-link text-emerald p-0 text-decoration-none small fw-bold"
                    onClick={handleResendOtp}
                    disabled={resending}
                  >
                    {resending ? 'Resending...' : <><i className="bi bi-arrow-clockwise me-1"></i> Resend OTP Code</>}
                  </button>
                </div>
              </form>
            )}

            <div className="text-center small mt-4">
              <span className="text-muted">Already have an account? </span>
              <Link to="/login" className="fw-bold text-emerald text-decoration-none ms-1">
                Unified Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
