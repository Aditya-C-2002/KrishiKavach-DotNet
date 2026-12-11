import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import logoImg from '../assets/Logo.png';

const Navbar = () => {
  const { user, isAuthenticated, role, logoutSession } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutSession();
    navigate('/login');
  };

  const getDashboardPath = () => {
    switch (role) {
      case 'FARMER':
        return '/farmer/dashboard';
      case 'INSURER':
        return '/insurer/dashboard';
      case 'INSPECTOR':
        return '/inspector/dashboard';
      case 'ADMIN':
        return '/admin/dashboard';
      default:
        return '/login';
    }
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark navbar-kk py-3 sticky-top">
      <div className="container">
        <Link className="navbar-brand brand-logo d-flex align-items-center gap-2" to="/">
          <img
            src={logoImg}
            alt="KrishiKavach Logo"
            style={{ height: '36px', width: 'auto', objectFit: 'contain' }}
            className="rounded-2 shadow-sm"
          />
          <span>KrishiKavach</span>
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarKrishiKavach"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarKrishiKavach">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0 ms-lg-4">
            <li className="nav-item">
              <Link className="nav-link text-white fw-semibold" to="/">
                Home
              </Link>
            </li>
            {isAuthenticated && (
              <>
                <li className="nav-item">
                  <Link className="nav-link text-white fw-semibold" to={getDashboardPath()}>
                    Dashboard
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link text-white-50" to="/profile">
                    Profile
                  </Link>
                </li>
              </>
            )}
            <li className="nav-item">
              <Link className="nav-link text-white-50" to="/features">
                Features
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link text-white-50" to="/how-it-works">
                How It Works
              </Link>
            </li>
          </ul>

          <div className="d-flex align-items-center gap-3">
            {isAuthenticated ? (
              <div className="d-flex align-items-center gap-3 bg-white bg-opacity-10 px-3 py-2 rounded-3 border border-white border-opacity-10">
                <Link to="/profile" className="text-end text-white text-decoration-none">
                  <div className="fw-bold fs-7">
                    {user?.fullName || user?.name || (user?.username ? user.username.replace(/[0-9]/g, '').replace(/^\w/, (c) => c.toUpperCase()) : 'User')}
                  </div>
                  <span className={`role-badge role-${role}`}>{role}</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="btn btn-sm btn-outline-light d-flex align-items-center gap-1"
                >
                  <i className="bi bi-box-arrow-right"></i> Logout
                </button>
              </div>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline-light font-semibold px-4">
                  <i className="bi bi-box-arrow-in-right me-1"></i> Unified Login
                </Link>
                <Link to="/register" className="btn btn-kk-primary px-4">
                  <i className="bi bi-person-plus me-1"></i> Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
