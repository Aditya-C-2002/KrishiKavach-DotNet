import React from 'react';
import { Link } from 'react-router-dom';

const HowItWorksPage = () => {
  return (
    <div className="how-it-works-page bg-slate py-5">
      <div className="container">
        {/* Page Header */}
        <div className="text-center mb-5 max-w-700 mx-auto">
          <span className="badge bg-purple-100 text-purple px-3 py-2 rounded-pill fs-7 fw-bold mb-3">
            <i className="bi bi-diagram-3-fill me-1"></i> End-to-End Workflow Process
          </span>
          <h1 className="display-5 fw-extrabold mb-3">How KrishiKavach Works</h1>
          <p className="text-muted lead">
            A transparent 4-step digital journey from policy application to claim verification and instant payout.
          </p>
        </div>

        {/* Timeline Steps */}
        <div className="row g-4 mb-5">
          <div className="col-md-6 col-lg-3">
            <div className="card-custom p-4 h-100 text-center shadow-sm border-0 position-relative">
              <div
                className="badge bg-success text-white rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3 fs-4 fw-bold"
                style={{ width: '56px', height: '56px' }}
              >
                1
              </div>
              <h4 className="fw-bold mb-2">Apply for Policy</h4>
              <p className="text-muted small mb-0">
                Farmer selects an insurance plan filtered by company, inputs land area & crop details, uploads identity proof, and submits policy application.
              </p>
            </div>
          </div>

          <div className="col-md-6 col-lg-3">
            <div className="card-custom p-4 h-100 text-center shadow-sm border-0 position-relative">
              <div
                className="badge bg-primary text-white rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3 fs-4 fw-bold"
                style={{ width: '56px', height: '56px' }}
              >
                2
              </div>
              <h4 className="fw-bold mb-2">Insurer Audit & Approval</h4>
              <p className="text-muted small mb-0">
                Insurance provider reviews land records and crop risk factors, calculates premium amount, and approves application status.
              </p>
            </div>
          </div>

          <div className="col-md-6 col-lg-3">
            <div className="card-custom p-4 h-100 text-center shadow-sm border-0 position-relative">
              <div
                className="badge bg-warning text-dark rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3 fs-4 fw-bold"
                style={{ width: '56px', height: '56px' }}
              >
                3
              </div>
              <h4 className="fw-bold mb-2">Payment & Active Policy</h4>
              <p className="text-muted small mb-0">
                Farmer pays premium amount via integrated gateway. System automatically generates policy number (e.g. <code>POL-1785...</code>) and activates coverage.
              </p>
            </div>
          </div>

          <div className="col-md-6 col-lg-3">
            <div className="card-custom p-4 h-100 text-center shadow-sm border-0 position-relative">
              <div
                className="badge bg-dark text-white rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3 fs-4 fw-bold"
                style={{ width: '56px', height: '56px' }}
              >
                4
              </div>
              <h4 className="fw-bold mb-2">Claim & Payout</h4>
              <p className="text-muted small mb-0">
                On damage loss, farmer files claim. Randomly assigned inspector verifies damage %. On approval, instant compensation payout is processed.
              </p>
            </div>
          </div>
        </div>

        {/* Stakeholder Role Highlights */}
        <div className="card-custom p-4 mb-5 border-0 shadow-sm">
          <h3 className="fw-bold mb-4 text-center">Stakeholder Roles & Responsibilities</h3>
          <div className="row g-4">
            <div className="col-md-3">
              <div className="p-3 bg-light rounded-3 text-center h-100">
                <i className="bi bi-person-lines-fill fs-2 text-emerald mb-2 d-block"></i>
                <h5 className="fw-bold">Farmers</h5>
                <p className="text-muted small mb-0">Select policies, pay premiums, report damage, track claim progress.</p>
              </div>
            </div>
            <div className="col-md-3">
              <div className="p-3 bg-light rounded-3 text-center h-100">
                <i className="bi bi-building fs-2 text-primary mb-2 d-block"></i>
                <h5 className="fw-bold">Insurers</h5>
                <p className="text-muted small mb-0">Create insurance plans, audit applications, disburse claim compensation payouts.</p>
              </div>
            </div>
            <div className="col-md-3">
              <div className="p-3 bg-light rounded-3 text-center h-100">
                <i className="bi bi-search fs-2 text-warning mb-2 d-block"></i>
                <h5 className="fw-bold">Inspectors</h5>
                <p className="text-muted small mb-0">Conduct field visits, upload damage evidence, approve or reject claims.</p>
              </div>
            </div>
            <div className="col-md-3">
              <div className="p-3 bg-light rounded-3 text-center h-100">
                <i className="bi bi-sliders fs-2 text-purple mb-2 d-block"></i>
                <h5 className="fw-bold">Admins</h5>
                <p className="text-muted small mb-0">System governance, searching/sorting stakeholders, soft delete & restore.</p>
              </div>
            </div>
          </div>
        </div>

        {/* CTA Card */}
        <div className="card-custom card-gradient-dark p-5 text-center rounded-4 shadow">
          <h2 className="fw-bold text-white mb-3">Get Started Today</h2>
          <p className="text-white-50 max-w-700 mx-auto mb-4">
            Experience a modern, transparent, and seamless crop insurance management platform.
          </p>
          <div className="d-flex justify-content-center gap-3">
            <Link to="/register" className="btn btn-kk-primary btn-lg px-4 fs-6">
              <i className="bi bi-person-plus me-2"></i> Register Account
            </Link>
            <Link to="/login" className="btn btn-outline-light btn-lg px-4 fs-6">
              <i className="bi bi-box-arrow-in-right me-2"></i> Unified Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HowItWorksPage;
