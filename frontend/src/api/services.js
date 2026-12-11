import api from './axiosConfig';

// ==========================================
// AUTHENTICATION SERVICES
// ==========================================
export const authService = {
  login: async (usernameOrObj, password) => {
    const payload =
      typeof usernameOrObj === 'object' && usernameOrObj !== null
        ? usernameOrObj
        : { username: usernameOrObj, password };
    const response = await api.post('/auth/login', payload);
    return response.data;
  },
};

// ==========================================
// USER SERVICES
// ==========================================
export const userService = {
  register: async (userData) => {
    const response = await api.post('/users', userData);
    return response.data;
  },
  forgotPassword: async (email) => {
    const response = await api.post('/users/forgot-password', { email });
    return response.data;
  },
  resetPassword: async (token, newPassword, confirmPassword) => {
    const response = await api.post('/users/reset-password', {
      token,
      newPassword,
      confirmPassword,
    });
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/users/${id}`);
    return response.data;
  },
  updateProfile: async (id, userData) => {
    const response = await api.put(`/users/${id}`, userData);
    return response.data;
  },
  changePassword: async (id, currentPassword, newPassword, confirmPassword) => {
    const response = await api.put(`/users/${id}/change-password`, {
      currentPassword,
      newPassword,
      confirmPassword,
    });
    return response.data;
  },
};

// ==========================================
// OTP EMAIL VERIFICATION SERVICES
// ==========================================
export const otpService = {
  sendOtp: async (email) => {
    const response = await api.post('/otp/send', { email });
    return response.data;
  },
  verifyOtp: async (email, otp) => {
    const response = await api.post('/otp/verify', { email, otp });
    return response.data;
  },
};

// ==========================================
// FARMER SERVICES
// ==========================================
export const farmerService = {
  getAll: async () => {
    const response = await api.get('/farmers');
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/farmers/${id}`);
    return response.data;
  },
  getByUsername: async (username) => {
    const response = await api.get(`/farmers/username/${username}`);
    return response.data;
  },
  add: async (farmerData) => {
    const response = await api.post('/farmers', farmerData);
    return response.data;
  },
  softDelete: async (id) => {
    const response = await api.delete(`/farmers/${id}`);
    return response.data;
  },
  restore: async (id) => {
    const response = await api.put(`/farmers/${id}/restore`);
    return response.data;
  },
};

// ==========================================
// CROP SERVICES
// ==========================================
export const cropService = {
  getAll: async () => {
    const response = await api.get('/crops');
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/crops/${id}`);
    return response.data;
  },
  getByFarmer: async (farmerId) => {
    const response = await api.get(`/crops/farmer/${farmerId}`);
    return response.data;
  },
  add: async (cropData) => {
    const response = await api.post('/crops', cropData);
    return response.data;
  },
  update: async (id, cropData) => {
    const response = await api.put(`/crops/${id}`, cropData);
    return response.data;
  },
  softDelete: async (id) => {
    const response = await api.delete(`/crops/${id}`);
    return response.data;
  },
};

// ==========================================
// INSURANCE PLAN SERVICES
// ==========================================
export const planService = {
  getAll: async () => {
    const response = await api.get('/insurance-plans');
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/insurance-plans/${id}`);
    return response.data;
  },
  add: async (planData) => {
    const response = await api.post('/insurance-plans', planData);
    return response.data;
  },
  create: async (planData) => {
    const response = await api.post('/insurance-plans', planData);
    return response.data;
  },
  update: async (id, planData) => {
    const response = await api.put(`/insurance-plans/${id}`, planData);
    return response.data;
  },
  softDelete: async (id) => {
    const response = await api.delete(`/insurance-plans/${id}`);
    return response.data;
  },
  getByInsurer: async (insurerId) => {
    const response = await api.get(`/insurance-plans/search/insurer/${insurerId}`);
    return response.data;
  },
};

// ==========================================
// INSURANCE APPLICATION SERVICES
// ==========================================
export const applicationService = {
  getAll: async () => {
    const response = await api.get('/insurance-applications');
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/insurance-applications/${id}`);
    return response.data;
  },
  getByFarmer: async (farmerId) => {
    const response = await api.get(`/insurance-applications/farmer/${farmerId}`);
    return response.data;
  },
  getByInsurer: async (insurerId) => {
    const response = await api.get(`/insurance-applications/insurer/${insurerId}`);
    return response.data;
  },
  add: async (applicationData, landRecordFile, cropPhotoFile, aadhaarFile) => {
    const formData = new FormData();
    formData.append(
      'application',
      new Blob([JSON.stringify(applicationData)], { type: 'application/json' })
    );

    Object.keys(applicationData).forEach((key) => {
      if (applicationData[key] !== null && applicationData[key] !== undefined) {
        formData.append(key, applicationData[key]);
      }
    });

    if (landRecordFile) {
      formData.append('landRecordDoc', landRecordFile);
      formData.append('landRecord', landRecordFile);
    }
    if (cropPhotoFile) {
      formData.append('cropPhotoDoc', cropPhotoFile);
      formData.append('cropPhoto', cropPhotoFile);
    }
    if (aadhaarFile) {
      formData.append('aadhaarDoc', aadhaarFile);
      formData.append('aadhaar', aadhaarFile);
    }

    const response = await api.post('/insurance-applications/with-documents', formData, {
      headers: { 'Content-Type': undefined },
    });
    return response.data;
  },
  updateStatus: async (id, status) => {
    const response = await api.put(`/insurance-applications/${id}/status`, null, {
      params: { status },
    });
    return response.data;
  },
  payPremium: async (id, paymentDetails) => {
    const response = await api.post(`/insurance-applications/${id}/pay-premium`, paymentDetails);
    return response.data;
  },
};

// ==========================================
// PAYMENT SERVICES (RAZORPAY)
// ==========================================
export const paymentService = {
  createOrder: async (applicationId) => {
    const response = await api.post('/payments/create-order', {
      applicationId,
      paymentMethod: 'RAZORPAY',
    });
    return response.data;
  },
  verifyPayment: async (payload) => {
    const response = await api.post('/payments/verify', payload);
    return response.data;
  },
  getByApplication: async (applicationId) => {
    const response = await api.get(`/payments/application/${applicationId}`);
    return response.data;
  },
};

// ==========================================
// POLICY SERVICES
// ==========================================
export const policyService = {
  getAll: async () => {
    const response = await api.get('/policies');
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/policies/${id}`);
    return response.data;
  },
  getByFarmer: async (farmerId) => {
    const response = await api.get(`/policies/farmer/${farmerId}`);
    return response.data;
  },
};

// ==========================================
// CLAIM SERVICES
// ==========================================
export const claimService = {
  getAll: async () => {
    const response = await api.get('/claims');
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/claims/${id}`);
    return response.data;
  },
  getByFarmer: async (farmerId) => {
    const response = await api.get(`/claims/farmer/${farmerId}`);
    return response.data;
  },
  getByInsurer: async (insurerId) => {
    const response = await api.get(`/claims/insurer/${insurerId}`);
    return response.data;
  },
  getByInspector: async (inspectorId) => {
    const response = await api.get(`/claims/inspector/${inspectorId}`);
    return response.data;
  },
  submit: async (claimData, damagePhotoFile, claimDocFile) => {
    const formData = new FormData();
    formData.append(
      'claim',
      new Blob([JSON.stringify(claimData)], { type: 'application/json' })
    );

    Object.keys(claimData).forEach((key) => {
      if (claimData[key] !== null && claimData[key] !== undefined) {
        formData.append(key, claimData[key]);
      }
    });

    if (damagePhotoFile) {
      formData.append('damagePhoto', damagePhotoFile);
      formData.append('damagePhotoFile', damagePhotoFile);
    }
    if (claimDocFile) {
      formData.append('claimDocument', claimDocFile);
      formData.append('claimDoc', claimDocFile);
      formData.append('claimDocumentFile', claimDocFile);
    }

    const response = await api.post('/claims/with-documents', formData, {
      headers: {
        'Content-Type': undefined,
      },
    });
    return response.data;
  },
  settle: async (claimId, compensationAmount) => {
    const response = await api.put(`/claims/${claimId}/settle`, null, {
      params: { compensationAmount },
    });
    return response.data;
  },
  assignInspector: async (claimId, inspectorId) => {
    const response = await api.put(`/claims/${claimId}/assign/${inspectorId}`);
    return response.data;
  },
  approveByInspector: async (claimId, inspectionReportFile) => {
    if (inspectionReportFile) {
      const formData = new FormData();
      formData.append('inspectionReport', inspectionReportFile);
      const response = await api.put(`/claims/${claimId}/approve`, formData, {
        headers: { 'Content-Type': undefined },
      });
      return response.data;
    }
    const response = await api.put(`/claims/${claimId}/approve`);
    return response.data;
  },
  rejectByInspector: async (claimId, remark) => {
    const response = await api.put(`/claims/${claimId}/reject`, null, {
      params: { remark },
    });
    return response.data;
  },
};

// ==========================================
// FIELD INSPECTOR SERVICES
// ==========================================
export const inspectorService = {
  getAll: async () => {
    const response = await api.get('/inspectors');
    return response.data;
  },
  getByUsername: async (username) => {
    const response = await api.get(`/inspectors/username/${username}`);
    return response.data;
  },
  getByUserId: async (userId) => {
    const response = await api.get(`/inspectors/user/${userId}`);
    return response.data;
  },
  verifyClaim: async (claimId, isApproved, remarks) => {
    const response = await api.put(`/claims/${claimId}/approve`, null, {
      params: { isApproved, remarks },
    });
    return response.data;
  },
  softDelete: async (id) => {
    const response = await api.delete(`/inspectors/${id}`);
    return response.data;
  },
  restore: async (id) => {
    const response = await api.put(`/inspectors/${id}/restore`);
    return response.data;
  },
};

// ==========================================
// INSURER SERVICES
// ==========================================
export const insurerService = {
  getAll: async () => {
    const response = await api.get('/insurers');
    return response.data;
  },
  getByUsername: async (username) => {
    const response = await api.get(`/insurers/username/${username}`);
    return response.data;
  },
  getByUserId: async (userId) => {
    const response = await api.get(`/insurers/user/${userId}`);
    return response.data;
  },
  softDelete: async (id) => {
    const response = await api.delete(`/insurers/${id}`);
    return response.data;
  },
  restore: async (id) => {
    const response = await api.put(`/insurers/${id}/restore`);
    return response.data;
  },
};
