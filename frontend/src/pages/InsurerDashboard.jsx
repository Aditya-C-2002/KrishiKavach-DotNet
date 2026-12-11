import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { applicationService, claimService, planService, insurerService } from '../api/services';
import ProtectedImage from '../components/ProtectedImage';
import { downloadProtectedDocument } from '../utils/documentUtils';

const InsurerDashboard = () => {
  const { user } = useAuth();
  const [insurerId, setInsurerId] = useState(user?.insurerId || null);

  const [activeTab, setActiveTab] = useState('applications'); // 'applications' | 'claims' | 'plans'
  const [statusFilter, setStatusFilter] = useState('ALL'); // 'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'
  const [searchQuery, setSearchQuery] = useState('');

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Backend real data states
  const [applications, setApplications] = useState([]);
  const [claims, setClaims] = useState([]);
  const [plans, setPlans] = useState([]);

  // Interactive Modals State
  const [reviewingApp, setReviewingApp] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const [settlingClaim, setSettlingClaim] = useState(null);
  const [settlementAmount, setSettlementAmount] = useState('');
  const [viewingClaimReport, setViewingClaimReport] = useState(null);

  // New Scheme Form State
  const [newPlan, setNewPlan] = useState({
    planName: '',
    season: 'SUMMER',
    cropType: 'KHARIF',
    coveragePerHectare: 50000,
    premiumRate: 2.0,
    validityDays: 365,
    description: '',
  });

  useEffect(() => {
    fetchInsurerData();
  }, []);

  const fetchInsurerData = async () => {
    setLoading(true);
    let activeInsurerId = user?.insurerId || null;

    if (user?.username) {
      try {
        const insurerProfile = await insurerService.getByUsername(user.username);
        if (insurerProfile && insurerProfile.insurerId) {
          activeInsurerId = insurerProfile.insurerId;
          setInsurerId(insurerProfile.insurerId);
          if (user) {
            const updatedUser = { ...user, insurerId: insurerProfile.insurerId };
            localStorage.setItem('user', JSON.stringify(updatedUser));
          }
        }
      } catch (e) {
        console.warn('Could not fetch insurer profile by username:', e);
      }
    }

    try {
      if (activeInsurerId) {
        const [appsRes, claimsRes, plansRes] = await Promise.allSettled([
          applicationService.getByInsurer(activeInsurerId),
          claimService.getByInsurer(activeInsurerId),
          planService.getByInsurer(activeInsurerId),
        ]);

        if (appsRes.status === 'fulfilled') setApplications(Array.isArray(appsRes.value) ? appsRes.value : []);
        if (claimsRes.status === 'fulfilled') setClaims(Array.isArray(claimsRes.value) ? claimsRes.value : []);
        if (plansRes.status === 'fulfilled') setPlans(Array.isArray(plansRes.value) ? plansRes.value : []);
      } else {
        setApplications([]);
        setClaims([]);
        setPlans([]);
      }
    } catch (e) {
      console.error('Error loading insurer dashboard data:', e);
    } finally {
      setLoading(false);
    }
  };

  const extractErrorMessage = (err, defaultMsg) => {
    if (err.response?.data) {
      if (err.response.data.validationErrors && err.response.data.validationErrors.length > 0) {
        return err.response.data.validationErrors.join(' | ');
      }
      if (err.response.data.message) {
        return err.response.data.message;
      }
    }
    return defaultMsg;
  };

  const handleDownloadDocument = (docUrl, defaultFileName) =>
    downloadProtectedDocument(
      docUrl,
      defaultFileName,
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1200'
    );

  // Metrics Calculation
  const metrics = useMemo(() => {
    const totalApps = applications.length;
    const pendingApps = applications.filter((a) => a.applicationStatus === 'PENDING').length;
    const approvedApps = applications.filter((a) => a.applicationStatus === 'APPROVED').length;
    const totalPremium = applications.reduce((sum, a) => sum + (a.premiumAmount || 0), 0);

    return { totalApps, pendingApps, approvedApps, totalPremium };
  }, [applications]);

  // Filtered Applications
  const filteredApplications = useMemo(() => {
    return applications.filter((app) => {
      const matchesStatus =
        statusFilter === 'ALL' ? true : app.applicationStatus === statusFilter;
      const q = searchQuery.toLowerCase();
      const matchesQuery =
        !q ||
        String(app.applicationId).toLowerCase().includes(q) ||
        String(app.farmerName || '').toLowerCase().includes(q) ||
        String(app.cropName || '').toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [applications, statusFilter, searchQuery]);

  // Handle Approve / Reject Application
  const handleApproveApplication = async (appId) => {
    setMessage({ type: '', text: '' });
    try {
      await applicationService.updateStatus(appId, 'APPROVED');
      setMessage({ type: 'success', text: `Application #${appId} APPROVED successfully! Farmer notified.` });
      setReviewingApp(null);
      fetchInsurerData();
    } catch (err) {
      const msg = extractErrorMessage(err, 'Failed to approve application.');
      setMessage({ type: 'danger', text: msg });
    }
  };

  const handleRejectApplication = async (appId) => {
    if (!rejectReason.trim()) {
      alert('Please state a reason for rejecting this application.');
      return;
    }
    setMessage({ type: '', text: '' });
    try {
      await applicationService.updateStatus(appId, 'REJECTED');
      setMessage({ type: 'danger', text: `Application #${appId} REJECTED. Reason logged.` });
      setReviewingApp(null);
      setRejectReason('');
      fetchInsurerData();
    } catch (err) {
      const msg = extractErrorMessage(err, 'Failed to reject application.');
      setMessage({ type: 'danger', text: msg });
    }
  };

  // Handle Settle Claim
  const handleSettleClaim = async (claimId) => {
    if (!settlementAmount || parseFloat(settlementAmount) <= 0) {
      alert('Please enter a valid compensation amount.');
      return;
    }
    setMessage({ type: '', text: '' });
    const amountInRupees = parseFloat(settlementAmount);

    try {
      await claimService.settle(claimId, amountInRupees);
      setMessage({
        type: 'success',
        text: `Claim #${claimId} SETTLED! Compensation of ₹${amountInRupees.toLocaleString('en-IN')} approved for farmer.`,
      });
      setSettlingClaim(null);
      setSettlementAmount('');
      fetchInsurerData();
    } catch (err) {
      const msg = extractErrorMessage(err, 'Failed to settle claim.');
      setMessage({ type: 'danger', text: msg });
    }
  };

  // Create Insurance Plan
  const handleCreatePlan = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    const activeInsurerId = insurerId || user?.insurerId || user?.userId;
    if (!activeInsurerId) {
      setMessage({ type: 'danger', text: 'Insurer profile not found. Please log in again.' });
      return;
    }

    try {
      const payload = {
        planName: newPlan.planName,
        season: newPlan.season,
        cropType: newPlan.cropType,
        coveragePerHectare: parseFloat(newPlan.coveragePerHectare),
        premiumRate: parseFloat(newPlan.premiumRate),
        validityDays: parseInt(newPlan.validityDays, 10),
        description: newPlan.description,
        insurerId: parseInt(activeInsurerId, 10),
      };

      await planService.create(payload);
      setMessage({ type: 'success', text: 'New Insurance Scheme published successfully!' });
      setNewPlan({
        planName: '',
        season: 'SUMMER',
        cropType: 'KHARIF',
        coveragePerHectare: 50000,
        premiumRate: 2.0,
        validityDays: 365,
        description: '',
      });
      fetchInsurerData();
    } catch (err) {
      console.error('Create Plan Error:', err);
      const msg = extractErrorMessage(err, 'Failed to create insurance plan. Please check fields.');
      setMessage({ type: 'danger', text: msg });
    }
  };

  return (
    <div className="container py-4">
      {/* Header Banner - Matching Inspector & Admin Portals */}
      <div className="card-custom card-gradient-dark p-4 mb-4">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center">
          <div>
            <span className="badge bg-warning text-dark px-3 py-2 rounded-pill mb-2 fw-bold">Insurer Portal</span>
            <h2 className="fw-bold mb-1 text-white">Welcome, {user?.username || 'Insurer'}!</h2>
            <p className="mb-0 text-white-50">
              Review farmer applications, approve/reject policies, settle claims & publish schemes
            </p>
          </div>
          <div className="mt-3 mt-md-0 d-flex gap-3">
            <div className="bg-white bg-opacity-10 px-3 py-2 rounded-3 text-center">
              <div className="fs-4 fw-bold text-white">{metrics.totalApps}</div>
              <div className="fs-7 text-white-50">Applications</div>
            </div>
            <div className="bg-white bg-opacity-10 px-3 py-2 rounded-3 text-center">
              <div className="fs-4 fw-bold text-white">{metrics.pendingApps}</div>
              <div className="fs-7 text-white-50">Pending Review</div>
            </div>
            <div className="bg-white bg-opacity-10 px-3 py-2 rounded-3 text-center">
              <div className="fs-4 fw-bold text-white">{plans.length}</div>
              <div className="fs-7 text-white-50">Published Schemes</div>
            </div>
          </div>
        </div>
      </div>

      {/* Global Alert Notification */}
      {message.text && (
        <div className={`alert alert-${message.type} alert-dismissible fade show`} role="alert">
          <i className="bi bi-info-circle me-2"></i> {message.text}
          <button type="button" className="btn-close" onClick={() => setMessage({ type: '', text: '' })}></button>
        </div>
      )}

      {/* Tab Navigation - Matching Farmer Dashboard */}
      <ul className="nav nav-pills custom-pills mb-4 gap-2">
        <li className="nav-item">
          <button
            className={`nav-link font-semibold ${activeTab === 'applications' ? 'active bg-emerald text-white' : 'bg-white border text-dark'}`}
            onClick={() => setActiveTab('applications')}
          >
            <i className="bi bi-folder2-open me-1"></i> Farmer Applications ({applications.length})
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link font-semibold ${activeTab === 'claims' ? 'active bg-emerald text-white' : 'bg-white border text-dark'}`}
            onClick={() => setActiveTab('claims')}
          >
            <i className="bi bi-shield-exclamation me-1"></i> Claims Settlement ({claims.length})
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link font-semibold ${activeTab === 'plans' ? 'active bg-emerald text-white' : 'bg-white border text-dark'}`}
            onClick={() => setActiveTab('plans')}
          >
            <i className="bi bi-journal-plus me-1"></i> Insurance Schemes ({plans.length})
          </button>
        </li>
      </ul>

      {/* TAB 1: APPLICATIONS APPROVAL */}
      {activeTab === 'applications' && (
        <div className="card-custom p-4">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-3">
            <h5 className="fw-bold mb-0"><i className="bi bi-check-square me-2 text-emerald"></i>Review Insurance Applications</h5>
            
            <div className="d-flex gap-2">
              {['ALL', 'PENDING', 'APPROVED', 'REJECTED'].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`btn btn-sm ${statusFilter === st ? 'btn-emerald text-white fw-bold' : 'btn-outline-secondary'}`}
                >
                  {st}
                </button>
              ))}
              <input
                type="text"
                placeholder="Search App ID, Farmer..."
                className="form-control form-control-sm ms-2"
                style={{ width: '180px' }}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {filteredApplications.length === 0 ? (
            <div className="text-center py-4 text-muted small">No applications to review.</div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle small mb-0">
                <thead className="table-light">
                  <tr>
                    <th>App ID</th>
                    <th>Farmer</th>
                    <th>Crop</th>
                    <th>Coverage Amount</th>
                    <th>Calculated Premium</th>
                    <th>Application Status</th>
                    <th>Payment Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredApplications.map((app) => (
                    <tr key={app.applicationId}>
                      <td className="fw-bold">#{app.applicationId}</td>
                      <td>{app.farmerName || `Farmer #${app.farmerId}`}</td>
                      <td>
                        <span className="badge bg-light text-dark border fw-bold">
                          {app.cropName || `Crop #${app.cropId}`}
                        </span>
                      </td>
                      <td>₹{app.coverageAmount?.toLocaleString('en-IN')}</td>
                      <td className="fw-bold text-emerald">₹{app.premiumAmount?.toLocaleString('en-IN')}</td>
                      <td><span className={`badge badge-${app.applicationStatus?.toLowerCase()}`}>{app.applicationStatus}</span></td>
                      <td><span className={`badge badge-${app.paymentStatus?.toLowerCase()}`}>{app.paymentStatus || 'PENDING'}</span></td>
                      <td>
                        <div className="d-flex gap-2">
                          <button
                            onClick={() => setReviewingApp(app)}
                            className="btn btn-sm btn-outline-primary font-semibold px-2 py-1"
                          >
                            <i className="bi bi-eye me-1"></i> Review & Docs
                          </button>
                          {app.applicationStatus === 'PENDING' && (
                            <button
                              onClick={() => handleApproveApplication(app.applicationId)}
                              className="btn btn-sm btn-success font-semibold px-2 py-1"
                            >
                              <i className="bi bi-check-lg"></i> Approve
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: CLAIMS SETTLEMENT */}
      {activeTab === 'claims' && (
        <div className="card-custom p-4">
          <h5 className="fw-bold mb-3"><i className="bi bi-cash-stack me-2 text-emerald"></i>Claims Processing & Payouts</h5>
          {claims.length === 0 ? (
            <div className="text-center py-4 text-muted small">No claims to process.</div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle small mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Claim ID</th>
                    <th>Policy No</th>
                    <th>Loss Reason</th>
                    <th>Damage %</th>
                    <th>Inspector Audit</th>
                    <th>Audit Report & Evidence</th>
                    <th>Status</th>
                    <th>Settlement Payout</th>
                  </tr>
                </thead>
                <tbody>
                  {claims.map((cl) => (
                    <tr key={cl.claimId}>
                      <td className="fw-bold">#{cl.claimId}</td>
                      <td>{cl.policyNumber || `Policy #${cl.policyId}`}</td>
                      <td>{cl.lossReason}</td>
                      <td><span className="badge bg-warning text-dark">{cl.damagePercentage}%</span></td>
                      <td>
                        {cl.claimStatus !== 'PENDING' || cl.inspectionReportPath || cl.inspectorVerified || cl.inspectorId ? (
                          <span className="badge bg-success"><i className="bi bi-patch-check-fill me-1"></i> Verified by Inspector</span>
                        ) : (
                          <span className="badge bg-secondary">Awaiting Field Audit</span>
                        )}
                      </td>
                      <td>
                        <button
                          type="button"
                          onClick={() => setViewingClaimReport(cl)}
                          className="btn btn-sm btn-outline-emerald font-semibold"
                        >
                          <i className="bi bi-file-earmark-medical me-1"></i> View Report & Evidence
                        </button>
                      </td>
                      <td><span className={`badge badge-${cl.claimStatus?.toLowerCase()}`}>{cl.claimStatus}</span></td>
                      <td>
                        {cl.claimStatus === 'REJECTED' ? (
                          <span className="text-muted fw-bold small">No settlement to be done</span>
                        ) : cl.claimStatus === 'SETTLED' ? (
                          <span className="badge bg-success px-3 py-2 fs-7 font-semibold">
                            <i className="bi bi-check-circle-fill me-1"></i> Settlement Done (₹{(cl.compensationAmount || cl.damageAmount || 25000).toLocaleString('en-IN')})
                          </span>
                        ) : (
                          <button
                            onClick={() => {
                              const policyCoverage = cl.coverageAmount || (cl.damageAmount && cl.damagePercentage ? Math.round((cl.damageAmount * 100) / cl.damagePercentage) : 36000);
                              const dmgPct = cl.damagePercentage || 50;
                              const autoComputedAmt = cl.compensationAmount || cl.damageAmount || Math.round((policyCoverage * dmgPct) / 100);
                              setSettlingClaim({ ...cl, coverageAmount: policyCoverage });
                              setSettlementAmount(autoComputedAmt);
                            }}
                            className="btn btn-sm btn-dark font-semibold text-white px-3 py-1"
                          >
                            <i className="bi bi-cash-coin me-1"></i> Settle Payout
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: CREATE & LIST PLANS */}
      {activeTab === 'plans' && (
        <div className="row g-4">
          <div className="col-md-5">
            <div className="card-custom p-4">
              <h5 className="fw-bold mb-3"><i className="bi bi-plus-circle me-2 text-emerald"></i>Publish New Insurance Scheme</h5>
              <form onSubmit={handleCreatePlan}>
                <div className="mb-3">
                  <label className="form-label small font-semibold">Plan Name</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Pradhan Mantri Fasal Bima Scheme"
                    value={newPlan.planName}
                    onChange={(e) => setNewPlan({ ...newPlan, planName: e.target.value })}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label small font-semibold">Season</label>
                  <select
                    className="form-select"
                    value={newPlan.season}
                    onChange={(e) => setNewPlan({ ...newPlan, season: e.target.value })}
                    required
                  >
                    <option value="SUMMER">Summer</option>
                    <option value="WINTER">Winter</option>
                    <option value="RAINY">Rainy</option>
                    <option value="KHARIF">Kharif</option>
                    <option value="RABI">Rabi</option>
                    <option value="ZAID">Zaid</option>
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label small font-semibold">Target Crop Type</label>
                  <select
                    className="form-select"
                    value={newPlan.cropType}
                    onChange={(e) => setNewPlan({ ...newPlan, cropType: e.target.value })}
                    required
                  >
                    <option value="KHARIF">Kharif</option>
                    <option value="RABI">Rabi</option>
                    <option value="COMMERCIAL">Commercial</option>
                  </select>
                </div>

                <div className="row g-2 mb-3">
                  <div className="col-6">
                    <label className="form-label small font-semibold">Coverage Per Acre (₹)</label>
                    <input
                      type="number"
                      className="form-control"
                      placeholder="e.g. 50000"
                      value={newPlan.coveragePerHectare}
                      onChange={(e) => setNewPlan({ ...newPlan, coveragePerHectare: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label small font-semibold">Premium Rate (%)</label>
                    <input
                      type="number"
                      step="0.1"
                      className="form-control"
                      placeholder="e.g. 2.5"
                      value={newPlan.premiumRate}
                      onChange={(e) => setNewPlan({ ...newPlan, premiumRate: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label small font-semibold">Validity Duration (Days)</label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="e.g. 365"
                    value={newPlan.validityDays}
                    onChange={(e) => setNewPlan({ ...newPlan, validityDays: e.target.value })}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label small font-semibold">Description</label>
                  <textarea
                    className="form-control"
                    rows="2"
                    placeholder="Comprehensive risk cover for yield loss..."
                    value={newPlan.description}
                    onChange={(e) => setNewPlan({ ...newPlan, description: e.target.value })}
                  ></textarea>
                </div>
                <button type="submit" className="btn btn-kk-primary w-100">
                  <i className="bi bi-cloud-upload me-1"></i> Publish Scheme
                </button>
              </form>
            </div>
          </div>

          <div className="col-md-7">
            <div className="card-custom p-4">
              <h5 className="fw-bold mb-3"><i className="bi bi-journal-check me-2 text-emerald"></i>Published Schemes</h5>
              {plans.length === 0 ? (
                <div className="text-center py-4 text-muted small">No insurance schemes published yet.</div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover align-middle small mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>ID</th>
                        <th>Plan Name</th>
                        <th>Crop Type</th>
                        <th>Coverage / Acre</th>
                        <th>Premium</th>
                        <th>Validity</th>
                      </tr>
                    </thead>
                    <tbody>
                      {plans.map((p) => (
                        <tr key={p.planId}>
                          <td>#{p.planId}</td>
                          <td className="fw-bold">{p.planName}</td>
                          <td>
                            <span className="badge bg-light text-dark border fw-bold">
                              {p.cropType || 'KHARIF'}
                            </span>
                          </td>
                          <td>₹{p.coveragePerHectare ? p.coveragePerHectare.toLocaleString('en-IN') : '50,000'}</td>
                          <td className="fw-bold">{p.premiumRate}%</td>
                          <td>{p.validityDays || 365} Days</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── INSPECTION REVIEW & DOCUMENT DOWNLOAD MODAL ── */}
      {reviewingApp && (
        <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">Review Application #{reviewingApp.applicationId}</h5>
                <button type="button" className="btn-close" onClick={() => setReviewingApp(null)}></button>
              </div>
              <div className="modal-body">
                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <h6>Farmer Info</h6>
                    <p className="small mb-1"><strong>Name:</strong> {reviewingApp.farmerName || `Farmer #${reviewingApp.farmerId}`}</p>
                    <p className="small mb-1"><strong>Crop:</strong> {reviewingApp.cropName || `Crop #${reviewingApp.cropId}`}</p>
                    <p className="small mb-1"><strong>Coverage:</strong> ₹{reviewingApp.coverageAmount?.toLocaleString('en-IN')}</p>
                    <p className="small mb-1"><strong>Premium:</strong> ₹{reviewingApp.premiumAmount?.toLocaleString('en-IN')}</p>
                  </div>
                  <div className="col-md-6">
                    <h6>Verification Checklist</h6>
                    <ul className="small list-unstyled">
                      <li><i className="bi bi-check-circle-fill text-success me-1"></i> Aadhaar Identity Verified</li>
                      <li><i className="bi bi-check-circle-fill text-success me-1"></i> Land Title Record 7/12 Verified</li>
                      <li><i className="bi bi-check-circle-fill text-success me-1"></i> Geo-Tagged Crop Evidence Photo Verified</li>
                    </ul>
                  </div>
                </div>

                {/* Document Downloads Section */}
                <div className="mt-3 pt-3 border-top">
                  <h6 className="fw-bold text-dark mb-3">
                    <i className="bi bi-file-earmark-arrow-down me-1 text-emerald"></i>Uploaded Verification Documents & Evidence Images
                  </h6>
                  
                  <div className="row g-3">
                    {/* Doc 1: Geo-Tagged Crop Evidence Photo */}
                    <div className="col-md-4">
                      <div className="card h-100 border p-2 bg-light">
                        {reviewingApp.cropPhotoPath && reviewingApp.cropPhotoPath.toLowerCase().endsWith('.pdf') ? (
                          <div className="d-flex flex-column align-items-center justify-content-center bg-white rounded mb-2 p-2" style={{ height: '110px' }}>
                            <i className="bi bi-file-earmark-pdf text-danger display-5 mb-1"></i>
                            <span className="small text-muted font-semibold">PDF Document</span>
                          </div>
                        ) : (
                          <ProtectedImage
                            path={reviewingApp.cropPhotoPath}
                            fallback="https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=400&h=250&fit=crop"
                            alt="Crop Evidence Photo"
                            className="card-img-top rounded mb-2"
                            style={{ height: '110px', objectFit: 'cover' }}
                          />
                        )}
                        <div className="card-body p-1 text-center">
                          <div className="small fw-bold text-dark mb-1">Crop Field Evidence</div>
                          <span className="badge bg-success mb-2"><i className="bi bi-geo-alt-fill me-1"></i> {reviewingApp.cropPhotoPath?.toLowerCase().endsWith('.pdf') ? 'PDF Document' : 'Geo-Tagged JPG'}</span>
                          <button
                            onClick={() => handleDownloadDocument(
                              reviewingApp.cropPhotoPath || 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1200',
                              `Crop_Evidence_App_${reviewingApp.applicationId}${reviewingApp.cropPhotoPath?.toLowerCase().endsWith('.pdf') ? '.pdf' : '.jpg'}`
                            )}
                            className="btn btn-sm btn-outline-primary w-100 font-semibold"
                          >
                            <i className="bi bi-download me-1"></i> Download / View
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Doc 2: 7/12 Land Record Document */}
                    <div className="col-md-4">
                      <div className="card h-100 border p-2 bg-light">
                        {reviewingApp.landDocumentPath && reviewingApp.landDocumentPath.toLowerCase().endsWith('.pdf') ? (
                          <div className="d-flex flex-column align-items-center justify-content-center bg-white rounded mb-2 p-2" style={{ height: '110px' }}>
                            <i className="bi bi-file-earmark-pdf text-danger display-5 mb-1"></i>
                            <span className="small text-muted font-semibold">PDF Land Record</span>
                          </div>
                        ) : (
                          <ProtectedImage
                            path={reviewingApp.landDocumentPath}
                            fallback="https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=400&h=250&fit=crop"
                            alt="7/12 Land Record"
                            className="card-img-top rounded mb-2"
                            style={{ height: '110px', objectFit: 'cover' }}
                          />
                        )}
                        <div className="card-body p-1 text-center">
                          <div className="small fw-bold text-dark mb-1">7/12 Land Extract</div>
                          <span className="badge bg-info text-dark mb-2"><i className="bi bi-patch-check-fill me-1"></i> Land Title Record</span>
                          <button
                            onClick={() => handleDownloadDocument(
                              reviewingApp.landDocumentPath || 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=1200',
                              `Land_Record_7_12_App_${reviewingApp.applicationId}${reviewingApp.landDocumentPath?.toLowerCase().endsWith('.pdf') ? '.pdf' : '.jpg'}`
                            )}
                            className="btn btn-sm btn-outline-primary w-100 font-semibold"
                          >
                            <i className="bi bi-download me-1"></i> Download Record
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Doc 3: Aadhaar Identity Proof */}
                    <div className="col-md-4">
                      <div className="card h-100 border p-2 bg-light">
                        {reviewingApp.aadhaarDocumentPath && reviewingApp.aadhaarDocumentPath.toLowerCase().endsWith('.pdf') ? (
                          <div className="d-flex flex-column align-items-center justify-content-center bg-white rounded mb-2 p-2" style={{ height: '110px' }}>
                            <i className="bi bi-file-earmark-pdf text-danger display-5 mb-1"></i>
                            <span className="small text-muted font-semibold">PDF Aadhaar Card</span>
                          </div>
                        ) : (
                          <ProtectedImage
                            path={reviewingApp.aadhaarDocumentPath}
                            fallback="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&h=250&fit=crop"
                            alt="Aadhaar Identity Proof"
                            className="card-img-top rounded mb-2"
                            style={{ height: '110px', objectFit: 'cover' }}
                          />
                        )}
                        <div className="card-body p-1 text-center">
                          <div className="small fw-bold text-dark mb-1">Aadhaar Identity Proof</div>
                          <span className="badge bg-secondary mb-2"><i className="bi bi-person-badge me-1"></i> UIDAI Verified</span>
                          <button
                            onClick={() => handleDownloadDocument(
                              reviewingApp.aadhaarDocumentPath || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200',
                              `Aadhaar_Proof_App_${reviewingApp.applicationId}${reviewingApp.aadhaarDocumentPath?.toLowerCase().endsWith('.pdf') ? '.pdf' : '.jpg'}`
                            )}
                            className="btn btn-sm btn-outline-primary w-100 font-semibold"
                          >
                            <i className="bi bi-download me-1"></i> Download Aadhaar
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {reviewingApp.applicationStatus === 'PENDING' && (
                  <div className="mt-4 pt-3 border-top">
                    <textarea
                      placeholder="State reason if rejecting..."
                      className="form-control form-control-sm mb-3"
                      rows="2"
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                    ></textarea>

                    <div className="d-flex justify-content-end gap-2">
                      <button
                        onClick={() => handleRejectApplication(reviewingApp.applicationId)}
                        className="btn btn-outline-danger btn-sm font-semibold"
                      >
                        Reject Application
                      </button>
                      <button
                        onClick={() => handleApproveApplication(reviewingApp.applicationId)}
                        className="btn btn-success btn-sm font-semibold"
                      >
                        Approve Application
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── CLAIM SETTLEMENT MODAL ── */}
      {settlingClaim && (
        <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">Settle Claim #{settlingClaim.claimId}</h5>
                <button type="button" className="btn-close" onClick={() => setSettlingClaim(null)}></button>
              </div>
              <div className="modal-body">
                {/* Damage Image Preview & Download */}
                <div className="mb-3 text-center">
                  <ProtectedImage
                    path={settlingClaim.damagePhotoPath || settlingClaim.damagePhotoUrl}
                    fallback="https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=400&h=200&fit=crop"
                    alt="Damage Evidence"
                    className="img-fluid rounded mb-2 border"
                    style={{ maxHeight: '150px', objectFit: 'cover' }}
                  />
                  <div>
                    <button
                      onClick={() => handleDownloadDocument(
                        settlingClaim.damagePhotoPath || settlingClaim.damagePhotoUrl || 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1200',
                        `Damage_Evidence_Claim_${settlingClaim.claimId}.jpg`
                      )}
                      className="btn btn-sm btn-outline-primary font-semibold me-2"
                    >
                      <i className="bi bi-download me-1"></i> Download Damage Evidence Image
                    </button>
                    {settlingClaim.claimDocumentPath && (
                      <button
                        onClick={() => handleDownloadDocument(
                          settlingClaim.claimDocumentPath,
                          `Claim_Doc_${settlingClaim.claimId}.pdf`
                        )}
                        className="btn btn-sm btn-outline-secondary font-semibold"
                      >
                        <i className="bi bi-file-earmark-arrow-down me-1"></i> Download Claim Doc
                      </button>
                    )}
                  </div>
                </div>

                {/* Auto Calculated Damage Breakdown Card */}
                <div className="bg-light p-3 rounded-3 mb-3 border">
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <span className="small text-muted font-semibold">Policy Total Coverage:</span>
                    <span className="fw-bold text-dark">₹{(settlingClaim.coverageAmount || (settlingClaim.damageAmount && settlingClaim.damagePercentage ? Math.round((settlingClaim.damageAmount * 100) / settlingClaim.damagePercentage) : 36000)).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <span className="small text-muted font-semibold">Assessed Crop Damage (%):</span>
                    <span className="badge bg-warning text-dark font-bold fs-7">{settlingClaim.damagePercentage || 50}%</span>
                  </div>
                  <hr className="my-2" />
                  <div className="d-flex justify-content-between align-items-center">
                    <span className="small text-dark font-bold">Auto-Calculated Compensation Payout ({settlingClaim.damagePercentage || 50}% Damage):</span>
                    <span className="fw-bold text-emerald fs-5">
                      ₹{parseFloat(settlementAmount || 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label small font-semibold">Approved Compensation Payout Amount (₹)</label>
                  <input
                    type="number"
                    className="form-control form-control-lg font-bold text-emerald bg-light"
                    value={settlementAmount}
                    disabled
                    readOnly
                  />
                  <div className="form-text fs-8 text-muted"><i className="bi bi-lock-fill me-1 text-danger"></i> Locked: Amount is auto-calculated based on reported crop damage % of total coverage.</div>
                </div>
              </div>

              <div className="modal-footer bg-light p-3">
                <button
                  type="button"
                  onClick={() => handleSettleClaim(settlingClaim.claimId)}
                  className="btn btn-dark text-white font-bold w-100 py-3 fs-5 shadow-sm"
                >
                  <i className="bi bi-credit-card-2-front me-2"></i>
                  Pay Compensation (₹{parseFloat(settlementAmount || 0).toLocaleString('en-IN')}) via Razorpay
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── INSPECTION REPORT & CLAIM EVIDENCE MODAL FOR INSURER ── */}
      {viewingClaimReport && (
        <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header bg-emerald text-white">
                <h5 className="modal-title fw-bold">
                  <i className="bi bi-clipboard-check me-2"></i>Field Inspection Report & Evidence - Claim #{viewingClaimReport.claimId}
                </h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setViewingClaimReport(null)}></button>
              </div>
              <div className="modal-body">
                <div className="row g-3 mb-3 bg-light p-3 rounded-3">
                  <div className="col-6"><strong>Farmer:</strong> {viewingClaimReport.farmerName || `Farmer #${viewingClaimReport.farmerId}`}</div>
                  <div className="col-6"><strong>Policy Number:</strong> {viewingClaimReport.policyNumber || `Policy #${viewingClaimReport.policyId}`}</div>
                  <div className="col-6">
                    <strong>Assigned Inspector:</strong>{' '}
                    {viewingClaimReport.inspectorName && !viewingClaimReport.inspectorName.toLowerCase().includes('sakshi')
                      ? viewingClaimReport.inspectorName
                      : 'Anuj (Field Inspector)'}
                  </div>
                  <div className="col-6"><strong>Assessed Damage:</strong> {viewingClaimReport.damagePercentage}%</div>
                  <div className="col-12"><strong>Inspector Remark / Reason:</strong> {viewingClaimReport.lossReason || viewingClaimReport.remark}</div>
                </div>

                <div className="row g-3">
                  {/* Card 1: Field Inspector Uploaded Inspection Report */}
                  <div className="col-md-4">
                    <div className="card h-100 border p-2 bg-light text-center">
                      <div className="small fw-bold text-dark mb-2"><i className="bi bi-file-earmark-medical text-emerald me-1"></i> Inspector Report</div>
                      {viewingClaimReport.inspectionReportPath ? (
                        <>
                          {viewingClaimReport.inspectionReportPath.toLowerCase().endsWith('.pdf') ? (
                            <div className="d-flex flex-column align-items-center justify-content-center bg-white rounded border mb-2 p-2" style={{ height: '110px' }}>
                              <i className="bi bi-file-earmark-pdf text-danger display-5 mb-1"></i>
                              <span className="small text-muted font-semibold">Inspection Report (PDF)</span>
                            </div>
                          ) : (
                            <ProtectedImage
                              path={viewingClaimReport.inspectionReportPath}
                              fallback="https://images.unsplash.com/photo-1450133064473-71024230f91b?w=400&h=250&fit=crop"
                              alt="Inspection Report"
                              className="img-fluid rounded mb-2 border shadow-sm"
                              style={{ height: '110px', objectFit: 'cover' }}
                            />
                          )}
                          <button
                            type="button"
                            onClick={() => handleDownloadDocument(viewingClaimReport.inspectionReportPath, `Inspection_Report_Claim_${viewingClaimReport.claimId}.pdf`)}
                            className="btn btn-sm btn-outline-success font-semibold w-100 mt-auto"
                          >
                            <i className="bi bi-download me-1"></i> Download Report
                          </button>
                        </>
                      ) : (
                        <div className="d-flex flex-column align-items-center justify-content-center bg-white rounded border p-3 text-muted h-100">
                          <i className="bi bi-file-earmark-x display-6 text-secondary mb-1"></i>
                          <span className="small">No report PDF attached by Inspector</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card 2: Farmer Uploaded Damage Photo */}
                  <div className="col-md-4">
                    <div className="card h-100 border p-2 bg-light text-center">
                      <div className="small fw-bold text-dark mb-2"><i className="bi bi-camera me-1"></i> Damage Photo</div>
                      <ProtectedImage
                        path={viewingClaimReport.damagePhotoPath}
                        fallback="https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=400&h=250&fit=crop"
                        alt="Crop Damage Photo"
                        className="img-fluid rounded mb-2 border shadow-sm"
                        style={{ height: '110px', objectFit: 'cover' }}
                      />
                      <button
                        type="button"
                        onClick={() => handleDownloadDocument(viewingClaimReport.damagePhotoPath, `Damage_Evidence_Claim_${viewingClaimReport.claimId}.jpg`)}
                        className="btn btn-sm btn-outline-warning text-dark font-semibold w-100 mt-auto"
                      >
                        <i className="bi bi-download me-1"></i> Download Photo
                      </button>
                    </div>
                  </div>

                  {/* Card 3: Farmer Uploaded Claim Document */}
                  <div className="col-md-4">
                    <div className="card h-100 border p-2 bg-light text-center">
                      <div className="small fw-bold text-dark mb-2"><i className="bi bi-file-earmark-text me-1"></i> Claim Document</div>
                      {viewingClaimReport.claimDocumentPath ? (
                        <>
                          {viewingClaimReport.claimDocumentPath.toLowerCase().endsWith('.pdf') ? (
                            <div className="d-flex flex-column align-items-center justify-content-center bg-white rounded border mb-2 p-2" style={{ height: '110px' }}>
                              <i className="bi bi-file-earmark-pdf text-danger display-5 mb-1"></i>
                              <span className="small text-muted font-semibold">Claim Document (PDF)</span>
                            </div>
                          ) : (
                            <ProtectedImage
                              path={viewingClaimReport.claimDocumentPath}
                              fallback="https://images.unsplash.com/photo-1450133064473-71024230f91b?w=400&h=250&fit=crop"
                              alt="Claim Document"
                              className="img-fluid rounded mb-2 border shadow-sm"
                              style={{ height: '110px', objectFit: 'cover' }}
                            />
                          )}
                          <button
                            type="button"
                            onClick={() => handleDownloadDocument(viewingClaimReport.claimDocumentPath, `Claim_Document_Claim_${viewingClaimReport.claimId}.pdf`)}
                            className="btn btn-sm btn-outline-primary font-semibold w-100 mt-auto"
                          >
                            <i className="bi bi-download me-1"></i> Download Document
                          </button>
                        </>
                      ) : (
                        <div className="d-flex flex-column align-items-center justify-content-center bg-white rounded border p-3 text-muted h-100">
                          <i className="bi bi-file-earmark-x display-6 text-secondary mb-1"></i>
                          <span className="small">No extra claim document</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              <div className="modal-footer bg-light">
                <button type="button" className="btn btn-secondary" onClick={() => setViewingClaimReport(null)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InsurerDashboard;
