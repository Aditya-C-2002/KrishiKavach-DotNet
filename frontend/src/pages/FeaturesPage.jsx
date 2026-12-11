import React from 'react';
import { Link } from 'react-router-dom';

const FeaturesPage = () => {
  return (
    <div className="features-page bg-slate py-5">
      <div className="container">
        {/* Page Header */}
        <div className="text-center mb-5 max-w-700 mx-auto">
          <span className="badge bg-emerald-100 text-emerald px-3 py-2 rounded-pill fs-7 fw-bold mb-3">
            <i className="bi bi-cpu-fill me-1"></i> System Capabilities & Innovations
          </span>
          <h1 className="display-5 fw-extrabold mb-3">KrishiKavach Platform Features</h1>
          <p className="text-muted lead">
            Discover the comprehensive features built to empower Farmers, Insurance Providers, Field Inspectors, and Administrators.
          </p>
        </div>

        {/* Feature Cards Grid */}
        <div className="row g-4 mb-5">
          <div className="col-md-6 col-lg-4">
            <div className="card-custom p-4 h-100 shadow-sm border-0">
              <div className="brand-icon bg-emerald-100 text-emerald mb-3 fs-3">
                <i className="bi bi-shield-check"></i>
              </div>
              <h4 className="fw-bold mb-2">Automated Policy Issuance</h4>
              <p className="text-muted small mb-0">
                Instant generation of official crop insurance policy numbers upon successful premium payment verification with zero manual paperwork.
              </p>
            </div>
          </div>

          <div className="col-md-6 col-lg-4">
            <div className="card-custom p-4 h-100 shadow-sm border-0">
              <div className="brand-icon bg-primary text-white mb-3 fs-3">
                <i className="bi bi-credit-card-2-front"></i>
              </div>
              <h4 className="fw-bold mb-2">Razorpay Payout Integration</h4>
              <p className="text-muted small mb-0">
                Seamless and instant compensation payouts disbursed directly back to the farmer's registered bank account via secure Razorpay integration.
              </p>
            </div>
          </div>

          <div className="col-md-6 col-lg-4">
            <div className="card-custom p-4 h-100 shadow-sm border-0">
              <div className="brand-icon bg-warning text-dark mb-3 fs-3">
                <i className="bi bi-camera-fill"></i>
              </div>
              <h4 className="fw-bold mb-2">Photo & Evidence Upload</h4>
              <p className="text-muted small mb-0">
                Farmers upload geo-tagged field damage photographs and supporting 7/12 land record extracts directly for inspection.
              </p>
            </div>
          </div>

          <div className="col-md-6 col-lg-4">
            <div className="card-custom p-4 h-100 shadow-sm border-0">
              <div className="brand-icon bg-info text-white mb-3 fs-3">
                <i className="bi bi-person-badge-fill"></i>
              </div>
              <h4 className="fw-bold mb-2">Random Inspector Assignment</h4>
              <p className="text-muted small mb-0">
                Intelligent algorithm randomly assigns claim audits across qualified field inspectors to ensure unbiased and transparent crop damage evaluations.
              </p>
            </div>
          </div>

          <div className="col-md-6 col-lg-4">
            <div className="card-custom p-4 h-100 shadow-sm border-0">
              <div className="brand-icon bg-dark text-white mb-3 fs-3">
                <i className="bi bi-building"></i>
              </div>
              <h4 className="fw-bold mb-2">Company Filtering & Isolation</h4>
              <p className="text-muted small mb-0">
                Farmers filter schemes by specific insurance providers, and insurance companies manage their own plans and claim audits independently.
              </p>
            </div>
          </div>

          <div className="col-md-6 col-lg-4">
            <div className="card-custom p-4 h-100 shadow-sm border-0">
              <div className="brand-icon bg-purple-100 text-purple mb-3 fs-3">
                <i className="bi bi-funnel-fill"></i>
              </div>
              <h4 className="fw-bold mb-2">Admin Governance & Search</h4>
              <p className="text-muted small mb-0">
                System administrators possess real-time search, multi-criteria sorting, and soft-delete/restore capabilities across all platform stakeholders.
              </p>
            </div>
          </div>
        </div>

        {/* CTA Card */}
        <div className="card-custom card-gradient-dark p-5 text-center rounded-4 shadow">
          <h2 className="fw-bold text-white mb-3">Ready to Experience Smart Crop Insurance?</h2>
          <p className="text-white-50 max-w-700 mx-auto mb-4">
            Join thousands of farmers, insurance officers, and field inspectors on KrishiKavach today.
          </p>
          <div className="d-flex justify-content-center gap-3">
            <Link to="/register" className="btn btn-kk-primary btn-lg px-4 fs-6">
              <i className="bi bi-person-plus me-2"></i> Register Now
            </Link>
            <Link to="/login" className="btn btn-outline-light btn-lg px-4 fs-6">
              <i className="bi bi-box-arrow-in-right me-2"></i> Log In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FeaturesPage;
