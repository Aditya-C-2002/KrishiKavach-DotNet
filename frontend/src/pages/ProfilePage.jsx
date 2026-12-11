import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axiosConfig';

const ProfilePage = () => {
  const { user } = useAuth();
  const userId = user?.userId;

  const [profile, setProfile] = useState({
    username: '',
    email: '',
    fullName: '',
    phoneNo: '',
    role: '',
    village: '',
    district: '',
    state: '',
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [loading, setLoading] = useState(false);
  const [profileMessage, setProfileMessage] = useState({ type: '', text: '' });
  const [passwordMessage, setPasswordMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    if (userId) {
      fetchUserProfile();
    }
  }, [userId]);

  const fetchUserProfile = async () => {
    try {
      const response = await api.get(`/users/${userId}`);
      const data = response.data;
      setProfile({
        username: data.username || '',
        email: data.email || '',
        fullName: data.fullName || '',
        phoneNo: data.phoneNo || '',
        role: data.role || '',
        village: data.village || '',
        district: data.district || '',
        state: data.state || '',
      });
    } catch (e) {
      console.error('Error loading user profile:', e);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileMessage({ type: '', text: '' });
    setLoading(true);

    try {
      // PUT /users/{userId}
      await api.put(`/users/${userId}`, {
        username: profile.username,
        email: profile.email,
        fullName: profile.fullName,
        phoneNo: profile.phoneNo ? parseInt(profile.phoneNo, 10) : null,
        role: profile.role,
        village: profile.village,
        district: profile.district,
        state: profile.state,
      });

      setProfileMessage({ type: 'success', text: 'Profile updated successfully!' });
      fetchUserProfile();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update profile.';
      setProfileMessage({ type: 'danger', text: msg });
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordMessage({ type: '', text: '' });

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordMessage({ type: 'danger', text: 'New password and confirm password do not match.' });
      return;
    }

    setLoading(true);

    try {
      // PUT /users/{userId}/change-password
      await api.put(`/users/${userId}/change-password`, passwordData);
      setPasswordMessage({ type: 'success', text: 'Password changed successfully!' });
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to change password. Please check your current password.';
      setPasswordMessage({ type: 'danger', text: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-4">
      <div className="row g-4">
        {/* Profile Card */}
        <div className="col-md-7">
          <div className="card-custom p-4">
            <div className="d-flex align-items-center mb-4">
              <div className="brand-icon me-3 bg-emerald-100 text-emerald">
                <i className="bi bi-person-gear fs-3"></i>
              </div>
              <div>
                <h4 className="fw-bold mb-0">My Account Profile</h4>
                <p className="text-muted small mb-0">Manage your personal information and address details</p>
              </div>
            </div>

            {profileMessage.text && (
              <div className={`alert alert-${profileMessage.type} py-2 px-3 small mb-3`}>
                {profileMessage.text}
              </div>
            )}

            <form onSubmit={handleUpdateProfile}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label font-semibold small text-muted">Full Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={profile.fullName}
                    onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label font-semibold small text-muted">Username</label>
                  <input
                    type="text"
                    className="form-control"
                    value={profile.username}
                    onChange={(e) => setProfile({ ...profile, username: e.target.value })}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label font-semibold small text-muted">Email Address</label>
                  <input
                    type="email"
                    className="form-control"
                    value={profile.email}
                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label font-semibold small text-muted">Account Role</label>
                  <input
                    type="text"
                    className="form-control bg-light"
                    value={profile.role}
                    disabled
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label font-semibold small text-muted">Phone Number</label>
                  <input
                    type="text"
                    className="form-control"
                    value={profile.phoneNo}
                    onChange={(e) => setProfile({ ...profile, phoneNo: e.target.value })}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label font-semibold small text-muted">Village / Town</label>
                  <input
                    type="text"
                    className="form-control"
                    value={profile.village}
                    onChange={(e) => setProfile({ ...profile, village: e.target.value })}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label font-semibold small text-muted">District</label>
                  <input
                    type="text"
                    className="form-control"
                    value={profile.district}
                    onChange={(e) => setProfile({ ...profile, district: e.target.value })}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label font-semibold small text-muted">State</label>
                  <input
                    type="text"
                    className="form-control"
                    value={profile.state}
                    onChange={(e) => setProfile({ ...profile, state: e.target.value })}
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-kk-primary w-100 mt-4" disabled={loading}>
                <i className="bi bi-check-circle me-1"></i> Save Profile Changes
              </button>
            </form>
          </div>
        </div>

        {/* Change Password Card */}
        <div className="col-md-5">
          <div className="card-custom p-4">
            <div className="d-flex align-items-center mb-4">
              <div className="brand-icon me-3 bg-primary text-white">
                <i className="bi bi-shield-lock fs-3"></i>
              </div>
              <div>
                <h4 className="fw-bold mb-0">Change Password</h4>
                <p className="text-muted small mb-0">Update your account security password</p>
              </div>
            </div>

            {passwordMessage.text && (
              <div className={`alert alert-${passwordMessage.type} py-2 px-3 small mb-3`}>
                {passwordMessage.text}
              </div>
            )}

            <form onSubmit={handleChangePassword}>
              <div className="mb-3">
                <label className="form-label font-semibold small text-muted">Current Password</label>
                <input
                  type="password"
                  className="form-control"
                  value={passwordData.currentPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label font-semibold small text-muted">New Password</label>
                <input
                  type="password"
                  className="form-control"
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                  required
                />
              </div>

              <div className="mb-4">
                <label className="form-label font-semibold small text-muted">Confirm New Password</label>
                <input
                  type="password"
                  className="form-control"
                  value={passwordData.confirmPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary w-100 fw-bold" disabled={loading}>
                <i className="bi bi-key me-1"></i> Update Password
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
