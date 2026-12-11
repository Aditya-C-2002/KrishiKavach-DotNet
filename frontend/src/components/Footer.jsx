import React from 'react';
import logoImg from '../assets/Logo.png';

const Footer = () => {
  return (
    <footer className="bg-dark text-white py-5 mt-auto border-top border-secondary">
      <div className="container">
        <div className="row g-4">
          <div className="col-lg-4 col-md-6">
            <div className="d-flex align-items-center mb-3 gap-2">
              <img
                src={logoImg}
                alt="KrishiKavach Logo"
                style={{ height: '34px', width: 'auto', objectFit: 'contain' }}
                className="rounded-2 shadow-sm"
              />
              <h5 className="mb-0 fw-bold text-white">KrishiKavach</h5>
            </div>
            <p className="text-white-50 small">
              Smart Crop Insurance & Claim Settlement Portal empowering farmers with government-backed, transparent, and seamless agricultural protection.
            </p>
          </div>
          <div className="col-lg-2 col-md-6">
            <h6 className="fw-bold mb-3 text-emerald text-uppercase fs-7">Quick Links</h6>
            <ul className="list-unstyled small mb-0">
              <li className="mb-2"><a href="/" className="text-white-50 text-decoration-none">Home</a></li>
              <li className="mb-2"><a href="/login" className="text-white-50 text-decoration-none">Unified Login</a></li>
              <li className="mb-2"><a href="/register" className="text-white-50 text-decoration-none">User Registration</a></li>
            </ul>
          </div>
          <div className="col-lg-3 col-md-6">
            <h6 className="fw-bold mb-3 text-emerald text-uppercase fs-7">Stakeholder Roles</h6>
            <ul className="list-unstyled small mb-0">
              <li className="mb-2 text-white-50"><i className="bi bi-person-badge me-1"></i> Farmers - Policy & Claims</li>
              <li className="mb-2 text-white-50"><i className="bi bi-building me-1"></i> Insurers - Approvals & Settlements</li>
              <li className="mb-2 text-white-50"><i className="bi bi-search me-1"></i> Inspectors - Field Damage Verification</li>
              <li className="mb-2 text-white-50"><i className="bi bi-shield-lock me-1"></i> Admin - System Governance</li>
            </ul>
          </div>
          <div className="col-lg-3 col-md-6">
            <h6 className="fw-bold mb-3 text-emerald text-uppercase fs-7">Support & Contact</h6>
            <p className="text-white-50 small mb-1"><i className="bi bi-envelope me-2"></i>supportkrishikavach@gmail.com</p>
            <p className="text-white-50 small mb-1"><i className="bi bi-telephone me-2"></i>Toll Free: 1800-180-1551</p>
            <p className="text-white-50 small"><i className="bi bi-geo-alt me-2"></i>Ministry of Agriculture & Farmers Welfare</p>
          </div>
        </div>
        <hr className="my-4 border-secondary opacity-25" />
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-center small text-white-50">
          <div>© {new Date().getFullYear()} KrishiKavach. All rights reserved.</div>
          <div className="mt-2 mt-md-0">Government-Backed Smart Crop Protection Portal</div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
