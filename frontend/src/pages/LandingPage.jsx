import React from 'react';
import { Link } from 'react-router-dom';

const LandingPage = () => {
  return (
    <div className="landing-container">
      {/* Hero Section */}
      <section className="hero-section text-center position-relative">
        <div className="container py-5">
          <span className="badge bg-white text-dark fw-bold px-3 py-2 rounded-pill fs-7 mb-3 shadow-sm">
            <i className="bi bi-shield-fill-check me-1 text-emerald"></i> Government-Backed Crop Protection
          </span>
          <h1 className="display-4 fw-extrabold text-white mb-3">
            KrishiKavach - Smart Crop Insurance Management System
          </h1>
          <p className="lead text-white-50 max-w-700 mx-auto mb-4">
            End-to-end digital crop protection platform for Farmers, Insurers, Field Inspectors, and System Administrators. Transparent policy issuance and claim settlement workflows.
          </p>
          <div className="d-flex justify-content-center gap-3">
            <Link to="/login" className="btn btn-kk-primary btn-lg px-4 fs-6">
              <i className="bi bi-box-arrow-in-right me-2"></i> Access Unified Portal
            </Link>
            <Link to="/register" className="btn btn-outline-light btn-lg px-4 fs-6">
              <i className="bi bi-person-plus me-2"></i> New Registration
            </Link>
          </div>
        </div>
      </section>

      {/* Workflow Architecture Overview */}
      <section className="py-5 bg-transparent" id="how-it-works">
        <div className="container py-4">
          <div className="text-center mb-5">
            <h6 className="text-emerald text-uppercase fw-bold letter-spacing-1">End-to-End Workflow</h6>
            <h2 className="fw-bold text-white">How KrishiKavach Protects Farmers</h2>
            <p className="text-white-50">A seamless 4-step workflow connecting Farmers, Insurers, and Inspectors</p>
          </div>

          <div className="row g-4">
            <div className="col-md-3">
              <div className="card-custom p-4 h-100 text-center">
                <div className="brand-icon mx-auto mb-3 bg-emerald-100 text-emerald">
                  <i className="bi bi-journal-plus fs-3"></i>
                </div>
                <h5 className="fw-bold mb-2 text-dark">1. Apply Policy</h5>
                <p className="text-dark small">
                  Farmer registers crop details, selects an insurance policy plan, uploads land & identity proof, and submits application.
                </p>
              </div>
            </div>

            <div className="col-md-3">
              <div className="card-custom p-4 h-100 text-center">
                <div className="brand-icon mx-auto mb-3 bg-blue-100 text-primary">
                  <i className="bi bi-card-checklist fs-3"></i>
                </div>
                <h5 className="fw-bold mb-2 text-dark">2. Insurer Approval</h5>
                <p className="text-dark small">
                  Insurer verifies farmer and crop details, calculates premium amount, approves application, and requests payment.
                </p>
              </div>
            </div>

            <div className="col-md-3">
              <div className="card-custom p-4 h-100 text-center">
                <div className="brand-icon mx-auto mb-3 bg-warning-100 text-warning">
                  <i className="bi bi-credit-card-2-front fs-3"></i>
                </div>
                <h5 className="fw-bold mb-2 text-dark">3. Payment & Policy</h5>
                <p className="text-dark small">
                  Farmer pays premium securely via Razorpay Checkout. System verifies payment signature and automatically issues the active policy.
                </p>
              </div>
            </div>

            <div className="col-md-3">
              <div className="card-custom p-4 h-100 text-center">
                <div className="brand-icon mx-auto mb-3 bg-purple-100 text-purple">
                  <i className="bi bi-cash-stack fs-3"></i>
                </div>
                <h5 className="fw-bold mb-2 text-dark">4. Claim & Settlement</h5>
                <p className="text-dark small">
                  In case of damage, farmer files claim. Inspector conducts field verification report. Insurer approves payout settlement.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-5 bg-transparent" id="features">
        <div className="container py-4">
          <div className="text-center mb-5">
            <h6 className="text-emerald text-uppercase fw-bold letter-spacing-1">Key System Capabilities</h6>
            <h2 className="fw-bold text-white">Designed for Complete Transparency</h2>
          </div>

          <div className="row g-4">
            <div className="col-lg-4 col-md-6">
              <div className="card-custom p-4 h-100">
                <div className="d-flex align-items-center mb-3">
                  <div className="brand-icon me-3">
                    <i className="bi bi-file-earmark-medical fs-4"></i>
                  </div>
                  <h5 className="fw-bold mb-0 text-dark">Digital Claim Verification</h5>
                </div>
                <p className="text-dark small mb-0">
                  Upload damage documentation, inspection reports, and crop photos with complete document verification.
                </p>
              </div>
            </div>

            <div className="col-lg-4 col-md-6">
              <div className="card-custom p-4 h-100">
                <div className="d-flex align-items-center mb-3">
                  <div className="brand-icon me-3 bg-primary">
                    <i className="bi bi-shield-shaded fs-4"></i>
                  </div>
                  <h5 className="fw-bold mb-0 text-dark">Automated Policy Issuance</h5>
                </div>
                <p className="text-dark small mb-0">
                  Upon verified premium payment, policy numbers and certificates are auto-generated and stored securely in the database.
                </p>
              </div>
            </div>

            <div className="col-lg-4 col-md-6">
              <div className="card-custom p-4 h-100">
                <div className="d-flex align-items-center mb-3">
                  <div className="brand-icon me-3 bg-warning">
                    <i className="bi bi-person-check fs-4"></i>
                  </div>
                  <h5 className="fw-bold mb-0 text-dark">Inspector Field Verification</h5>
                </div>
                <p className="text-dark small mb-0">
                  Certified field inspectors visit farms, verify crop damage, prepare inspection reports, and submit verification updates.
                </p>
              </div>
            </div>

            <div className="col-lg-4 col-md-6">
              <div className="card-custom p-4 h-100">
                <div className="d-flex align-items-center mb-3">
                  <div className="brand-icon me-3 bg-info">
                    <i className="bi bi-cpu fs-4"></i>
                  </div>
                  <h5 className="fw-bold mb-0 text-dark">.NET 10 API & Notification Microservice</h5>
                </div>
                <p className="text-dark small mb-0">
                  Built on ASP.NET Core 10 with ACID-safe Razorpay payment verification and a dedicated Notification microservice for OTP and email alerts.
                </p>
              </div>
            </div>

            <div className="col-lg-4 col-md-6">
              <div className="card-custom p-4 h-100">
                <div className="d-flex align-items-center mb-3">
                  <div className="brand-icon me-3 bg-success">
                    <i className="bi bi-envelope-paper-heart fs-4"></i>
                  </div>
                  <h5 className="fw-bold mb-0 text-dark">Email Notifications</h5>
                </div>
                <p className="text-dark small mb-0">
                  Instant email alerts for approval, rejection reasons, payment requests, and claim settlement payouts.
                </p>
              </div>
            </div>

            <div className="col-lg-4 col-md-6">
              <div className="card-custom p-4 h-100">
                <div className="d-flex align-items-center mb-3">
                  <div className="brand-icon me-3 bg-danger">
                    <i className="bi bi-sliders fs-4"></i>
                  </div>
                  <h5 className="fw-bold mb-0 text-dark">Admin Governance</h5>
                </div>
                <p className="text-dark small mb-0">
                  Soft delete / restore capabilities for farmers, insurers, and inspectors, audit logging, and system metrics.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Call To Action Banner */}
      <section className="py-5 bg-transparent text-white text-center border-top border-white border-opacity-10">
        <div className="container py-3">
          <h2 className="fw-bold mb-3">Ready to Protect Your Crops with KrishiKavach?</h2>
          <p className="text-white-50 max-w-600 mx-auto mb-4">
            Sign in to access your role-specific dashboard or register as a new Farmer, Insurer, or Inspector.
          </p>
          <div className="d-flex justify-content-center gap-3">
            <Link to="/login" className="btn btn-kk-primary px-4 py-2">
              <i className="bi bi-box-arrow-in-right me-2"></i> Single Unified Login
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
