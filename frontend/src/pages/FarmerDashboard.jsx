import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  farmerService,
  cropService,
  planService,
  applicationService,
  policyService,
  claimService,
  paymentService,
} from '../api/services';
import ProtectedImage from '../components/ProtectedImage';
import { downloadProtectedDocument } from '../utils/documentUtils';

const FarmerDashboard = () => {
  const { user } = useAuth();
  const [farmerId, setFarmerId] = useState(user?.farmerId || null);

  const [activeTab, setActiveTab] = useState('crops');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Data states initialized as safe arrays
  const [crops, setCrops] = useState([]);
  const [plans, setPlans] = useState([]);
  const [applications, setApplications] = useState([]);
  const [policies, setPolicies] = useState([]);
  const [claims, setClaims] = useState([]);

  // Form states
  const [newCrop, setNewCrop] = useState({
    cropName: '',
    cropType: 'KHARIF',
    season: 'SUMMER',
    surveyNumber: '',
    areaCultivated: '',
  });

  const [newApp, setNewApp] = useState({
    cropId: '',
    insurancePlanId: '',
    insurerId: 1,
    coverageAmount: 50000,
    premiumRate: 2.0,
  });

  // Document Upload States
  const [landRecordDoc, setLandRecordDoc] = useState(null);
  const [cropPhotoDoc, setCropPhotoDoc] = useState(null);
  const [aadhaarDoc, setAadhaarDoc] = useState(null);
  const [appFileKey, setAppFileKey] = useState(0);

  const [newClaim, setNewClaim] = useState({
    policyId: '',
    claimDate: new Date().toISOString().split('T')[0],
    lossReason: '',
    damagePercentage: 50,
  });
  const [damagePhoto, setDamagePhoto] = useState(null);
  const [claimDoc, setClaimDoc] = useState(null);
  const [claimFileKey, setClaimFileKey] = useState(0);

  // Document Viewing States
  const [viewingDocsApp, setViewingDocsApp] = useState(null);
  const [viewingDocsClaim, setViewingDocsClaim] = useState(null);
  const [selectedInsurerFilter, setSelectedInsurerFilter] = useState('ALL');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    let activeFarmerId = user?.farmerId || null;

    if (user?.username) {
      try {
        const farmerProfile = await farmerService.getByUsername(user.username);
        if (farmerProfile && farmerProfile.farmerId) {
          activeFarmerId = farmerProfile.farmerId;
          setFarmerId(farmerProfile.farmerId);
          if (user) {
            const updatedUser = { ...user, farmerId: farmerProfile.farmerId };
            localStorage.setItem('user', JSON.stringify(updatedUser));
          }
        }
      } catch (e) {
        console.warn('Could not fetch farmer profile by username:', e);
      }
    }

    try {
      const [cropsRes, plansRes, appsRes, polsRes, claimsRes] = await Promise.allSettled([
        activeFarmerId ? cropService.getByFarmer(activeFarmerId) : Promise.resolve([]),
        planService.getAll(),
        activeFarmerId ? applicationService.getByFarmer(activeFarmerId) : Promise.resolve([]),
        activeFarmerId ? policyService.getByFarmer(activeFarmerId) : Promise.resolve([]),
        activeFarmerId ? claimService.getByFarmer(activeFarmerId) : Promise.resolve([]),
      ]);

      if (cropsRes.status === 'fulfilled') setCrops(Array.isArray(cropsRes.value) ? cropsRes.value : []);
      if (plansRes.status === 'fulfilled') setPlans(Array.isArray(plansRes.value) ? plansRes.value : []);
      if (appsRes.status === 'fulfilled') setApplications(Array.isArray(appsRes.value) ? appsRes.value : []);
      if (polsRes.status === 'fulfilled') setPolicies(Array.isArray(polsRes.value) ? polsRes.value : []);
      if (claimsRes.status === 'fulfilled') setClaims(Array.isArray(claimsRes.value) ? claimsRes.value : []);
    } catch (e) {
      console.error('Error fetching farmer data:', e);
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

  const handleDownloadDocument = (docUrl, defaultFileName) => {
    if (!docUrl) return;
    return downloadProtectedDocument(docUrl, defaultFileName);
  };

  // Safe Array Wrappers
  const safeCrops = useMemo(() => (Array.isArray(crops) ? crops : []), [crops]);
  const safePlans = useMemo(() => (Array.isArray(plans) ? plans : []), [plans]);
  const safeApps = useMemo(() => (Array.isArray(applications) ? applications : []), [applications]);
  const safePols = useMemo(() => (Array.isArray(policies) ? policies : []), [policies]);
  const safeClaims = useMemo(() => (Array.isArray(claims) ? claims : []), [claims]);

  // Selected Insurance Plan Details
  const selectedPlanDetails = useMemo(() => {
    return safePlans.find((p) => String(p.planId) === String(newApp.insurancePlanId));
  }, [safePlans, newApp.insurancePlanId]);

  // 1. Add Crop
  const handleAddCrop = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setMessage({ type: '', text: '' });

    if (!farmerId) {
      setMessage({ type: 'danger', text: 'Farmer profile not found. Please log in again.' });
      return;
    }

    if (!newCrop.surveyNumber || !newCrop.areaCultivated) {
      setMessage({ type: 'danger', text: 'Please fill in both Survey Number and Cultivated Area.' });
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        cropName: newCrop.cropName,
        cropType: newCrop.cropType,
        season: newCrop.season,
        surveyNumber: parseInt(newCrop.surveyNumber, 10),
        areaCultivated: parseFloat(newCrop.areaCultivated),
        farmerId: parseInt(farmerId, 10),
      };

      await cropService.add(payload);
      setMessage({ type: 'success', text: 'Crop details saved successfully!' });
      setNewCrop({
        cropName: '',
        cropType: 'KHARIF',
        season: 'SUMMER',
        surveyNumber: '',
        areaCultivated: '',
      });
      fetchDashboardData();
    } catch (err) {
      console.error('Add Crop Error:', err);
      const msg = extractErrorMessage(err, 'Failed to save crop details. Survey Number may already exist.');
      setMessage({ type: 'danger', text: msg });
    } finally {
      setSubmitting(false);
    }
  };

  // Recalculate coverage & premium rate when plan or crop is selected
  const handlePlanSelection = (planId, cropId) => {
    const selectedPlan = safePlans.find((p) => String(p.planId) === String(planId));
    const selectedCrop = safeCrops.find((c) => String(c.cropId || c.crop_id) === String(cropId));

    const area = selectedCrop ? (parseFloat(selectedCrop.areaCultivated || selectedCrop.landArea) || 1) : 1;
    const ratePerHa = selectedPlan ? (parseFloat(selectedPlan.coveragePerHectare || selectedPlan.maxCoverageAmount) || 50000) : 50000;
    const rate = selectedPlan ? (parseFloat(selectedPlan.premiumRate) || 2.0) : 2.0;

    const computedCoverage = Math.round(area * ratePerHa);

    setNewApp({
      ...newApp,
      cropId: cropId || newApp.cropId,
      insurancePlanId: planId,
      insurerId: selectedPlan ? (selectedPlan.insurerId || 1) : 1,
      coverageAmount: computedCoverage,
      premiumRate: rate,
    });
  };

  const handleCropSelection = (cropId) => {
    const selectedPlan = safePlans.find((p) => String(p.planId) === String(newApp.insurancePlanId));
    const selectedCrop = safeCrops.find((c) => String(c.cropId || c.crop_id) === String(cropId));

    const area = selectedCrop ? (parseFloat(selectedCrop.areaCultivated || selectedCrop.landArea) || 1) : 1;
    const ratePerHa = selectedPlan ? (parseFloat(selectedPlan.coveragePerHectare || selectedPlan.maxCoverageAmount) || 50000) : 50000;
    const rate = selectedPlan ? (parseFloat(selectedPlan.premiumRate) || 2.0) : 2.0;

    const computedCoverage = Math.round(area * ratePerHa);

    setNewApp({
      ...newApp,
      cropId: cropId,
      coverageAmount: computedCoverage,
      premiumRate: rate,
    });
  };

  // Calculated Premium Amount
  const calculatedPremium = useMemo(() => {
    const cov = parseFloat(newApp.coverageAmount) || 0;
    const prem = parseFloat(newApp.premiumRate) || 0;
    return Math.round((cov * prem) / 100);
  }, [newApp.coverageAmount, newApp.premiumRate]);

  // 2. Submit Application
  const handleSubmitApplication = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setMessage({ type: '', text: '' });

    if (!farmerId) {
      setMessage({ type: 'danger', text: 'Farmer profile not found. Please log in again.' });
      return;
    }

    if (!newApp.cropId || !newApp.insurancePlanId) {
      setMessage({ type: 'danger', text: 'Please select both a registered crop and an insurance plan.' });
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        farmerId: parseInt(farmerId, 10),
        cropId: parseInt(newApp.cropId, 10),
        insurancePlanId: parseInt(newApp.insurancePlanId, 10),
        insurerId: parseInt(newApp.insurerId || 1, 10),
        coverageAmount: parseFloat(newApp.coverageAmount),
        premiumRate: parseFloat(newApp.premiumRate),
        applicationDate: new Date().toISOString().split('T')[0],
      };

      await applicationService.add(payload, landRecordDoc, cropPhotoDoc, aadhaarDoc);
      setMessage({
        type: 'success',
        text: 'Insurance Application submitted successfully with verification documents! Status: PENDING',
      });
      setNewApp({
        cropId: '',
        insurancePlanId: '',
        insurerId: 1,
        coverageAmount: 50000,
        premiumRate: 2.0,
      });
      setLandRecordDoc(null);
      setCropPhotoDoc(null);
      setAadhaarDoc(null);
      setAppFileKey((k) => k + 1);
      setActiveTab('applications');
      fetchDashboardData();
    } catch (err) {
      const msg = extractErrorMessage(err, 'Failed to submit application.');
      setMessage({ type: 'danger', text: msg });
    } finally {
      setSubmitting(false);
    }
  };

  // 3. Pay Premium with Razorpay Integration
  const ensureRazorpayLoaded = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayPremium = async (appId) => {
    setMessage({ type: '', text: '' });

    try {
      const loaded = await ensureRazorpayLoaded();
      if (!loaded || !window.Razorpay) {
        setMessage({
          type: 'danger',
          text: 'Unable to load Razorpay Checkout. Please disable any script blocker and try again.',
        });
        return;
      }

      const order = await paymentService.createOrder(appId);

      const options = {
        key: order.keyId,
        amount: order.amountInPaise,
        currency: order.currency || 'INR',
        order_id: order.orderId,
        name: 'KrishiKavach Insurance',
        description: `Crop Premium Payment for Application #${appId}`,
        handler: async function (response) {
          try {
            const verified = await paymentService.verifyPayment({
              applicationId: appId,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            setMessage({
              type: 'success',
              text: `Payment Verified! Txn ID: ${verified.razorpayPaymentId}. Policy ${verified.policyNumber || ''} is now ACTIVE!`,
            });
            fetchDashboardData();
          } catch (err) {
            const msg = extractErrorMessage(err, 'Razorpay payment succeeded but signature verification failed.');
            setMessage({ type: 'danger', text: msg });
          }
        },
        prefill: {
          name: user?.username || 'Farmer',
          email: user?.email || 'farmer@krishikavach.com',
        },
        theme: {
          color: '#059669',
        },
      };

      const rzpInstance = new window.Razorpay(options);
      rzpInstance.on('payment.failed', function (resp) {
        setMessage({
          type: 'danger',
          text: `Payment Failed! Error: ${resp.error.description || 'Transaction cancelled.'}`,
        });
      });
      rzpInstance.open();
    } catch (err) {
      const msg = extractErrorMessage(err, 'Failed to initialize Razorpay payment order.');
      setMessage({ type: 'danger', text: msg });
    }
  };

  // 4. Submit Claim
  const handleSubmitClaim = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setMessage({ type: '', text: '' });

    if (!newClaim.policyId) {
      setMessage({ type: 'danger', text: 'Please select an active policy to file a claim.' });
      return;
    }

    setSubmitting(true);
    try {
      const targetPolicy = safePols.find((p) => String(p.policyId) === String(newClaim.policyId));
      const covAmount = targetPolicy ? parseFloat(targetPolicy.coverageAmount || 50000) : 50000;
      const computedDamageAmt = Math.round((covAmount * (parseFloat(newClaim.damagePercentage) || 50)) / 100);

      const claimData = {
        policyId: parseInt(newClaim.policyId, 10),
        claimDate: newClaim.claimDate,
        lossReason: newClaim.lossReason,
        remark: newClaim.lossReason,
        damagePercentage: parseFloat(newClaim.damagePercentage),
        damageAmount: computedDamageAmt,
        damageAmt: computedDamageAmt,
      };

      await claimService.submit(claimData, damagePhoto, claimDoc);
      setMessage({ type: 'success', text: 'Insurance Claim submitted successfully with evidence photos!' });
      setNewClaim({
        policyId: '',
        claimDate: new Date().toISOString().split('T')[0],
        lossReason: '',
        damagePercentage: 50,
      });
      setDamagePhoto(null);
      setClaimDoc(null);
      setClaimFileKey((k) => k + 1);
      fetchDashboardData();
    } catch (err) {
      const msg = extractErrorMessage(err, 'Failed to submit claim.');
      setMessage({ type: 'danger', text: msg });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-4">
      {/* Header Banner - Matching Inspector & Admin Portals */}
      <div className="card-custom card-gradient-dark p-4 mb-4">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center">
          <div>
            <span className="badge bg-warning text-dark px-3 py-2 rounded-pill mb-2 fw-bold">Farmer Portal</span>
            <h2 className="fw-bold mb-1 text-white">Welcome, {user?.username || 'Farmer'}!</h2>
            <p className="mb-0 text-white-50">Manage your crops, insurance policies, premium payments, and claims</p>
          </div>
          <div className="mt-3 mt-md-0 d-flex gap-3">
            <div className="bg-white bg-opacity-10 px-3 py-2 rounded-3 text-center">
              <div className="fs-4 fw-bold text-white">{safeCrops.length}</div>
              <div className="fs-7 text-white-50">Crops Registered</div>
            </div>
            <div className="bg-white bg-opacity-10 px-3 py-2 rounded-3 text-center">
              <div className="fs-4 fw-bold text-white">{safeApps.length}</div>
              <div className="fs-7 text-white-50">Applications</div>
            </div>
            <div className="bg-white bg-opacity-10 px-3 py-2 rounded-3 text-center">
              <div className="fs-4 fw-bold text-white">{safePols.length}</div>
              <div className="fs-7 text-white-50">Active Policies</div>
            </div>
          </div>
        </div>
      </div>

      {/* Global Alert Message */}
      {message.text && (
        <div className={`alert alert-${message.type} alert-dismissible fade show`} role="alert">
          <i className="bi bi-info-circle me-2"></i> {message.text}
          <button type="button" className="btn-close" onClick={() => setMessage({ type: '', text: '' })}></button>
        </div>
      )}

      {/* Tab Navigation */}
      <ul className="nav nav-pills custom-pills mb-4 gap-2">
        <li className="nav-item">
          <button
            className={`nav-link font-semibold ${activeTab === 'crops' ? 'active bg-emerald text-white' : 'bg-white border text-dark'}`}
            onClick={() => setActiveTab('crops')}
          >
            <i className="bi bi-flower1 me-1"></i> My Crop Details ({safeCrops.length})
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link font-semibold ${activeTab === 'apply' ? 'active bg-emerald text-white' : 'bg-white border text-dark'}`}
            onClick={() => setActiveTab('apply')}
          >
            <i className="bi bi-file-earmark-plus me-1"></i> Apply Insurance
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link font-semibold ${activeTab === 'applications' ? 'active bg-emerald text-white' : 'bg-white border text-dark'}`}
            onClick={() => setActiveTab('applications')}
          >
            <i className="bi bi-folder2-open me-1"></i> Applications & Payments ({safeApps.length})
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link font-semibold ${activeTab === 'policies' ? 'active bg-emerald text-white' : 'bg-white border text-dark'}`}
            onClick={() => setActiveTab('policies')}
          >
            <i className="bi bi-shield-check me-1"></i> My Active Policies ({safePols.length})
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link font-semibold ${activeTab === 'claims' ? 'active bg-emerald text-white' : 'bg-white border text-dark'}`}
            onClick={() => setActiveTab('claims')}
          >
            <i className="bi bi-exclamation-triangle me-1"></i> Claims & Status ({safeClaims.length})
          </button>
        </li>
      </ul>

      {/* TAB 1: ADD & VIEW CROPS */}
      {activeTab === 'crops' && (
        <div className="row g-4">
          <div className="col-md-5">
            <div className="card-custom p-4">
              <h5 className="fw-bold mb-3"><i className="bi bi-plus-circle me-2 text-emerald"></i>Add New Crop</h5>
              <form onSubmit={handleAddCrop}>
                <div className="mb-3">
                  <label className="form-label small font-semibold">Crop Name</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Wheat, Rice, Cotton"
                    value={newCrop.cropName}
                    onChange={(e) => setNewCrop({ ...newCrop, cropName: e.target.value })}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label small font-semibold">Survey / Khasra Number</label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="e.g. 1001 (Must be unique)"
                    value={newCrop.surveyNumber}
                    onChange={(e) => setNewCrop({ ...newCrop, surveyNumber: e.target.value })}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label small font-semibold">Crop Type</label>
                  <select
                    className="form-select"
                    value={newCrop.cropType}
                    onChange={(e) => setNewCrop({ ...newCrop, cropType: e.target.value })}
                  >
                    <option value="KHARIF">Kharif</option>
                    <option value="RABI">Rabi</option>
                    <option value="COMMERCIAL">Commercial</option>
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label small font-semibold">Season</label>
                  <select
                    className="form-select"
                    value={newCrop.season}
                    onChange={(e) => setNewCrop({ ...newCrop, season: e.target.value })}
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
                  <label className="form-label small font-semibold">Cultivated Land Area (Acres)</label>
                  <input
                    type="number"
                    step="0.1"
                    className="form-control"
                    placeholder="e.g. 5.5"
                    value={newCrop.areaCultivated}
                    onChange={(e) => setNewCrop({ ...newCrop, areaCultivated: e.target.value })}
                    required
                  />
                </div>

                <button type="submit" disabled={submitting} className="btn btn-kk-primary w-100">
                  <i className="bi bi-check-circle me-1"></i> {submitting ? 'Saving Crop Details...' : 'Save Crop Details'}
                </button>
              </form>
            </div>
          </div>

          <div className="col-md-7">
            <div className="card-custom p-4">
              <h5 className="fw-bold mb-3"><i className="bi bi-list-stars me-2 text-emerald"></i>Registered Crops</h5>
              {safeCrops.length === 0 ? (
                <div className="text-center py-4 text-muted small">No crops registered yet. Add your crop on the left.</div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover align-middle small mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>ID</th>
                        <th>Crop Name</th>
                        <th>Survey No</th>
                        <th>Type</th>
                        <th>Season</th>
                        <th>Area</th>
                      </tr>
                    </thead>
                    <tbody>
                      {safeCrops.map((c) => (
                        <tr key={c.cropId || c.crop_id}>
                          <td>#{c.cropId || c.crop_id}</td>
                          <td className="fw-bold">{c.cropName}</td>
                          <td><span className="font-monospace text-muted">{c.surveyNumber || '-'}</span></td>
                          <td><span className="badge bg-light text-dark border fw-bold">{c.cropType}</span></td>
                          <td><span className="badge bg-emerald-100 text-emerald">{c.season}</span></td>
                          <td>{c.areaCultivated || c.landArea} Acres</td>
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

      {/* TAB 2: APPLY FOR INSURANCE */}
      {activeTab === 'apply' && (
        <div className="row g-4">
          <div className="col-md-6">
            <div className="card-custom p-4">
              <h5 className="fw-bold mb-3"><i className="bi bi-shield-plus me-2 text-emerald"></i>Fill Insurance Application</h5>
              <form onSubmit={handleSubmitApplication}>
                <div className="mb-3">
                  <label className="form-label small font-semibold">Select Registered Crop</label>
                  <select
                    className="form-select"
                    value={newApp.cropId}
                    onChange={(e) => handleCropSelection(e.target.value)}
                    required
                  >
                    <option value="">-- Choose Crop --</option>
                    {safeCrops.map((c) => (
                      <option key={c.cropId || c.crop_id} value={c.cropId || c.crop_id}>
                        {c.cropName} ({c.areaCultivated || c.landArea} Acres - {c.season})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label small font-semibold">Select Insurance Plan</label>
                  <select
                    className="form-select"
                    value={newApp.insurancePlanId}
                    onChange={(e) => handlePlanSelection(e.target.value, newApp.cropId)}
                    required
                  >
                    <option value="">-- Choose Policy Plan --</option>
                    {safePlans.map((p) => (
                      <option key={p.planId} value={p.planId}>
                        {p.planName} ({p.insurerName || 'Insurer'} · {p.cropType} · Premium: {p.premiumRate}%)
                      </option>
                    ))}
                  </select>
                </div>

                {/* Selected Plan Details Card */}
                {selectedPlanDetails && (
                  <div className="bg-emerald-50 border border-success p-3 rounded-3 mb-3">
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <span className="fw-bold text-success">{selectedPlanDetails.planName}</span>
                      <span className="badge bg-primary text-white">
                        <i className="bi bi-building me-1"></i> {selectedPlanDetails.insurerName || 'Authorized Insurer'}
                      </span>
                    </div>
                    <p className="small text-muted mb-2">{selectedPlanDetails.description || 'Government-backed crop insurance scheme.'}</p>
                    <div className="row g-2 small text-dark font-semibold">
                      <div className="col-6">Season: <span className="badge bg-light text-dark border">{selectedPlanDetails.season}</span></div>
                      <div className="col-6">Crop Type: <span className="badge bg-light text-dark border">{selectedPlanDetails.cropType}</span></div>
                      <div className="col-6">Coverage Rate: ₹{(selectedPlanDetails.coveragePerHectare || 50000).toLocaleString('en-IN')} / Acre</div>
                      <div className="col-6">Validity: {selectedPlanDetails.validityDays || 365} Days</div>
                    </div>
                  </div>
                )}

                <div className="row g-3 mb-3">
                  <div className="col-6">
                    <label className="form-label small font-semibold">Coverage Amount (₹)</label>
                    <input
                      type="text"
                      className="form-control bg-light font-bold"
                      value={`₹${(newApp.coverageAmount || 0).toLocaleString('en-IN')}`}
                      disabled
                      readOnly
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label small font-semibold">Premium Rate (%)</label>
                    <input
                      type="text"
                      className="form-control bg-light font-bold"
                      value={`${newApp.premiumRate || 2.0}%`}
                      disabled
                      readOnly
                    />
                  </div>
                </div>

                <div className="bg-light p-3 rounded-3 mb-3 border">
                  <div className="d-flex justify-content-between align-items-center">
                    <span className="small text-muted font-semibold">Calculated Premium:</span>
                    <span className="fw-bold text-emerald fs-5">
                      ₹{calculatedPremium.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                {/* Document Upload Section */}
                <h6 className="fw-bold fs-7 mb-3 text-secondary border-top pt-3">
                  <i className="bi bi-file-earmark-arrow-up me-1 text-emerald"></i>Upload Verification Documents
                </h6>

                <div className="mb-3">
                  <label className="form-label small font-semibold">7/12 Land Record Extract (PDF / Image)</label>
                  <input
                    key={`land-${appFileKey}`}
                    type="file"
                    className="form-control form-control-sm"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => setLandRecordDoc(e.target.files[0])}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label small font-semibold">Crop Field Photograph (JPG / PNG)</label>
                  <input
                    key={`crop-${appFileKey}`}
                    type="file"
                    className="form-control form-control-sm"
                    accept=".jpg,.jpeg,.png"
                    onChange={(e) => setCropPhotoDoc(e.target.files[0])}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label small font-semibold">Aadhaar Identity Proof (PDF / Image)</label>
                  <input
                    key={`aadhaar-${appFileKey}`}
                    type="file"
                    className="form-control form-control-sm"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => setAadhaarDoc(e.target.files[0])}
                  />
                </div>

                <button type="submit" disabled={submitting} className="btn btn-kk-primary w-100">
                  <i className="bi bi-send me-1"></i> {submitting ? 'Submitting Application...' : 'Submit Application (Status: PENDING)'}
                </button>
              </form>
            </div>
          </div>

          <div className="col-md-6">
            <div className="card-custom p-4">
              {(() => {
                const availableInsurers = Array.from(
                  new Set(
                    safePlans
                      .map((p) => p.insurerName || p.companyName)
                      .filter(Boolean)
                  )
                );

                const displayedPlans = safePlans.filter((p) => {
                  if (selectedInsurerFilter === 'ALL') return true;
                  const planInsurer = (p.insurerName || p.companyName || '').toLowerCase();
                  return planInsurer.includes(selectedInsurerFilter.toLowerCase());
                });

                return (
                  <>
                    <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center mb-3 gap-2 pb-2 border-bottom">
                      <h5 className="fw-bold mb-0">
                        <i className="bi bi-journal-bookmark me-2 text-emerald"></i>Available Insurance Schemes
                      </h5>
                      <div className="d-flex align-items-center gap-2">
                        <label className="small text-muted font-semibold text-nowrap mb-0 fs-8">Filter Company:</label>
                        <select
                          className="form-select form-select-sm font-semibold border-emerald shadow-sm"
                          style={{ maxWidth: '200px' }}
                          value={selectedInsurerFilter}
                          onChange={(e) => setSelectedInsurerFilter(e.target.value)}
                        >
                          <option value="ALL">🏢 All Companies</option>
                          {availableInsurers.map((company, index) => (
                            <option key={index} value={company}>
                              🏢 {company}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {displayedPlans.length === 0 ? (
                      <div className="text-center py-4 text-muted small">No insurance schemes found for selected company.</div>
                    ) : (
                      <div className="d-flex flex-column gap-3">
                        {displayedPlans.map((p) => (
                          <div key={p.planId} className="border p-3 rounded-3 bg-slate shadow-sm">
                            <div className="d-flex justify-content-between align-items-start mb-2">
                              <div>
                                <h6 className="fw-bold text-emerald mb-1">{p.planName}</h6>
                                <div className="d-flex gap-2 align-items-center mb-1">
                                  <span className="badge bg-primary text-white font-semibold">
                                    <i className="bi bi-building me-1"></i> {p.insurerName || p.companyName || `Insurer #${p.insurerId || 1}`}
                                  </span>
                                  <span className="badge bg-secondary fs-8">{p.cropType}</span>
                                </div>
                              </div>
                              <span className="badge bg-emerald-100 text-emerald fw-bold">
                                Premium: {p.premiumRate}%
                              </span>
                            </div>
                            <p className="small text-muted mb-2">{p.description || 'Government-backed crop insurance scheme.'}</p>
                            <div className="d-flex justify-content-between small text-dark font-semibold">
                              <span>Max Coverage: ₹{(p.coveragePerHectare || p.maxCoverageAmount || 50000).toLocaleString('en-IN')} / Acre</span>
                              <span>Validity: {p.validityDays ? `${p.validityDays} Days` : '365 Days'}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: APPLICATIONS & PAY PREMIUM */}
      {activeTab === 'applications' && (
        <div className="card-custom p-4">
          <h5 className="fw-bold mb-3"><i className="bi bi-folder2-open me-2 text-emerald"></i>My Applications & Premium Payments</h5>
          {safeApps.length === 0 ? (
            <div className="text-center py-4 text-muted small">No insurance applications submitted yet.</div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle small mb-0">
                <thead className="table-light">
                  <tr>
                    <th>App ID</th>
                    <th>Crop</th>
                    <th>Coverage Amount</th>
                    <th>Premium Rate</th>
                    <th>Premium Amount</th>
                    <th>Documents</th>
                    <th>Status</th>
                    <th>Payment</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {safeApps.map((app) => (
                    <tr key={app.applicationId}>
                      <td className="fw-bold">#{app.applicationId}</td>
                      <td>{app.cropName || `Crop #${app.cropId}`}</td>
                      <td>₹{app.coverageAmount?.toLocaleString('en-IN')}</td>
                      <td>{app.premiumRate}%</td>
                      <td className="fw-bold text-emerald">₹{app.premiumAmount?.toLocaleString('en-IN')}</td>
                      <td>
                        <button
                          onClick={() => setViewingDocsApp(app)}
                          className="btn btn-sm btn-outline-emerald font-semibold"
                        >
                          <i className="bi bi-paperclip me-1"></i> View Uploads
                        </button>
                      </td>
                      <td><span className={`badge badge-${app.applicationStatus?.toLowerCase()}`}>{app.applicationStatus}</span></td>
                      <td>
                        <span className={`badge ${app.applicationStatus === 'REJECTED' || app.paymentStatus === 'REJECTED' || app.paymentStatus === 'FAILED' ? 'bg-danger text-white' : app.paymentStatus === 'SUCCESS' ? 'bg-success text-white' : `badge-${app.paymentStatus?.toLowerCase()}`}`}>
                          {app.applicationStatus === 'REJECTED' || app.paymentStatus === 'REJECTED' || app.paymentStatus === 'FAILED' ? 'REJECTED' : app.paymentStatus === 'SUCCESS' ? `PAID (₹${app.premiumAmount?.toLocaleString('en-IN')})` : (app.paymentStatus || 'PENDING')}
                        </span>
                      </td>
                      <td>
                        {app.applicationStatus === 'REJECTED' || app.paymentStatus === 'REJECTED' || app.paymentStatus === 'FAILED' ? (
                          <span className="badge bg-danger text-white px-3 py-2 fs-7 font-semibold">
                            <i className="bi bi-x-circle-fill me-1"></i> Policy Inactive
                          </span>
                        ) : app.applicationStatus === 'APPROVED' && app.paymentStatus !== 'SUCCESS' ? (
                          <button
                            onClick={() => handlePayPremium(app.applicationId)}
                            className="btn btn-sm btn-success fw-bold px-3 py-1"
                          >
                            <i className="bi bi-credit-card me-1"></i> Pay Premium (₹{app.premiumAmount})
                          </button>
                        ) : app.paymentStatus === 'SUCCESS' ? (
                          <span className="badge bg-success text-white px-3 py-2 fs-7 font-semibold">
                            <i className="bi bi-check-circle-fill me-1"></i> Paid ₹{app.premiumAmount?.toLocaleString('en-IN')} (Policy Active)
                          </span>
                        ) : (
                          <span className="text-muted fs-8">Awaiting Insurer Approval</span>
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

      {/* TAB 4: ACTIVE POLICIES */}
      {activeTab === 'policies' && (
        <div className="card-custom p-4">
          <h5 className="fw-bold mb-3"><i className="bi bi-shield-check me-2 text-emerald"></i>Active Insurance Policies</h5>
          {safePols.length === 0 ? (
            <div className="text-center py-4 text-muted small">No active insurance policies issued.</div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle small mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Policy No</th>
                    <th>Coverage Amount</th>
                    <th>Premium Paid</th>
                    <th>Start Date</th>
                    <th>End Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {safePols.map((pol) => (
                    <tr key={pol.policyId}>
                      <td className="fw-bold font-monospace text-emerald">{pol.policyNumber}</td>
                      <td>₹{pol.coverageAmount?.toLocaleString('en-IN')}</td>
                      <td>₹{pol.premiumAmount?.toLocaleString('en-IN')}</td>
                      <td>{pol.startDate}</td>
                      <td>{pol.endDate}</td>
                      <td><span className="badge bg-success">ACTIVE</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 5: CLAIMS & STATUS */}
      {activeTab === 'claims' && (
        <div className="row g-4">
          <div className="col-md-5">
            <div className="card-custom p-4">
              <h5 className="fw-bold mb-3"><i className="bi bi-exclamation-circle me-2 text-emerald"></i>File Insurance Claim</h5>
              <form onSubmit={handleSubmitClaim}>
                <div className="mb-3">
                  <label className="form-label small font-semibold">Select Active Policy</label>
                  <select
                    className="form-select"
                    value={newClaim.policyId}
                    onChange={(e) => setNewClaim({ ...newClaim, policyId: e.target.value })}
                    required
                  >
                    <option value="">-- Choose Policy --</option>
                    {safePols.map((p) => (
                      <option key={p.policyId} value={p.policyId}>
                        {p.policyNumber} (Coverage: ₹{p.coverageAmount})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label small font-semibold">Date of Loss</label>
                  <input
                    type="date"
                    className="form-control"
                    value={newClaim.claimDate}
                    onChange={(e) => setNewClaim({ ...newClaim, claimDate: e.target.value })}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label small font-semibold">Reason for Loss</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Drought, Flood, Pest Attack, Hailstorm"
                    value={newClaim.lossReason}
                    onChange={(e) => setNewClaim({ ...newClaim, lossReason: e.target.value })}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label small font-semibold">Estimated Damage (%)</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    className="form-control"
                    value={newClaim.damagePercentage}
                    onChange={(e) => setNewClaim({ ...newClaim, damagePercentage: e.target.value })}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label small font-semibold">Upload Damage Photo Evidence</label>
                  <input
                    key={`damage-${claimFileKey}`}
                    type="file"
                    className="form-control form-control-sm"
                    accept="image/*"
                    onChange={(e) => setDamagePhoto(e.target.files[0])}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label small font-semibold">Upload Claim Document (PDF/Doc)</label>
                  <input
                    key={`claimdoc-${claimFileKey}`}
                    type="file"
                    className="form-control form-control-sm"
                    accept=".pdf,.doc,.docx,image/*"
                    onChange={(e) => setClaimDoc(e.target.files[0])}
                  />
                </div>

                <button type="submit" disabled={submitting} className="btn btn-kk-primary w-100">
                  <i className="bi bi-send me-1"></i> {submitting ? 'Submitting Claim...' : 'Submit Claim'}
                </button>
              </form>
            </div>
          </div>

          <div className="col-md-7">
            <div className="card-custom p-4">
              <h5 className="fw-bold mb-3"><i className="bi bi-clock-history me-2 text-emerald"></i>My Filed Claims</h5>
              {safeClaims.length === 0 ? (
                <div className="text-center py-4 text-muted small">No insurance claims filed yet.</div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover align-middle small mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>Claim ID</th>
                        <th>Policy</th>
                        <th>Loss Reason</th>
                        <th>Damage %</th>
                        <th>Evidence</th>
                        <th>Claim Status</th>
                        <th>Payout Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {safeClaims.map((cl) => (
                        <tr key={cl.claimId}>
                          <td>#{cl.claimId}</td>
                          <td>{cl.policyNumber || `Policy #${cl.policyId}`}</td>
                          <td className="fw-semibold text-dark">{cl.lossReason || cl.remark || 'Crop Loss Claim'}</td>
                          <td><span className="badge bg-warning text-dark font-semibold fs-7">{cl.damagePercentage || cl.damageAmount || 50}%</span></td>
                          <td>
                            <button
                              onClick={() => setViewingDocsClaim(cl)}
                              className="btn btn-sm btn-outline-info font-semibold"
                            >
                              <i className="bi bi-image me-1"></i> View Evidence
                            </button>
                          </td>
                          <td><span className={`badge badge-${cl.claimStatus?.toLowerCase()}`}>{cl.claimStatus}</span></td>
                          <td className="fw-bold">
                            {cl.claimStatus === 'SETTLED' || (cl.compensationAmount && cl.compensationAmount > 0) ? (
                              <span className="badge bg-success text-white px-3 py-2 fs-7 font-semibold">
                                <i className="bi bi-cash-stack me-1"></i> Payment Received (₹{(cl.compensationAmount || cl.damageAmount || 25000).toLocaleString('en-IN')})
                              </span>
                            ) : cl.claimStatus === 'REJECTED' ? (
                              <span className="badge bg-danger text-white px-2 py-1 fs-7">No Payout (Rejected)</span>
                            ) : (
                              <span className="badge bg-warning text-dark px-2 py-1 fs-7">
                                <i className="bi bi-hourglass-split me-1"></i> Under Audit (Paid ₹{(cl.premiumAmount || 1000).toLocaleString('en-IN')})
                              </span>
                            )}
                          </td>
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

      {/* ── FARMER APPLICATION DOCUMENTS MODAL ── */}
      {viewingDocsApp && (
        <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">
                  <i className="bi bi-folder-symlink me-2 text-emerald"></i> My Uploaded Documents - Application #{viewingDocsApp.applicationId}
                </h5>
                <button type="button" className="btn-close" onClick={() => setViewingDocsApp(null)}></button>
              </div>
              <div className="modal-body p-4">
                <div className="row g-3">
                  {/* Crop Photo */}
                  <div className="col-md-4">
                    <div className="card h-100 border p-2 bg-light text-center">
                      {viewingDocsApp.cropPhotoPath && viewingDocsApp.cropPhotoPath.toLowerCase().endsWith('.pdf') ? (
                        <div className="d-flex flex-column align-items-center justify-content-center bg-white rounded mb-2 p-2" style={{ height: '120px' }}>
                          <i className="bi bi-file-earmark-pdf text-danger display-5 mb-1"></i>
                          <span className="small text-muted font-semibold">Crop Evidence (PDF)</span>
                        </div>
                      ) : (
                        <ProtectedImage
                          path={viewingDocsApp.cropPhotoPath}
                          alt="Crop Photo Evidence"
                          className="card-img-top rounded mb-2"
                          style={{ height: '120px', objectFit: 'cover' }}
                        />
                      )}
                      <div className="small fw-bold text-dark mb-1">Crop Field Photograph</div>
                      <button
                        disabled={!viewingDocsApp.cropPhotoPath}
                        onClick={() => handleDownloadDocument(viewingDocsApp.cropPhotoPath, `Crop_Evidence_App_${viewingDocsApp.applicationId}${viewingDocsApp.cropPhotoPath?.toLowerCase().endsWith('.pdf') ? '.pdf' : '.jpg'}`)}
                        className="btn btn-sm btn-outline-emerald w-100 mt-2 font-semibold"
                      >
                        <i className="bi bi-download me-1"></i> {viewingDocsApp.cropPhotoPath ? 'Download / View File' : 'Not Uploaded'}
                      </button>
                    </div>
                  </div>

                  {/* 7/12 Land Record */}
                  <div className="col-md-4">
                    <div className="card h-100 border p-2 bg-light text-center">
                      {viewingDocsApp.landDocumentPath && viewingDocsApp.landDocumentPath.toLowerCase().endsWith('.pdf') ? (
                        <div className="d-flex flex-column align-items-center justify-content-center bg-white rounded mb-2 p-2" style={{ height: '120px' }}>
                          <i className="bi bi-file-earmark-pdf text-danger display-5 mb-1"></i>
                          <span className="small text-muted font-semibold">7/12 Extract (PDF)</span>
                        </div>
                      ) : (
                        <ProtectedImage
                          path={viewingDocsApp.landDocumentPath}
                          alt="7/12 Land Extract"
                          className="card-img-top rounded mb-2"
                          style={{ height: '120px', objectFit: 'cover' }}
                        />
                      )}
                      <div className="small fw-bold text-dark mb-1">7/12 Land Record Extract</div>
                      <button
                        disabled={!viewingDocsApp.landDocumentPath}
                        onClick={() => handleDownloadDocument(viewingDocsApp.landDocumentPath, `Land_Record_7_12_App_${viewingDocsApp.applicationId}${viewingDocsApp.landDocumentPath?.toLowerCase().endsWith('.pdf') ? '.pdf' : '.jpg'}`)}
                        className="btn btn-sm btn-outline-emerald w-100 mt-2 font-semibold"
                      >
                        <i className="bi bi-download me-1"></i> {viewingDocsApp.landDocumentPath ? 'Download / View Document' : 'Not Uploaded'}
                      </button>
                    </div>
                  </div>

                  {/* Aadhaar Document */}
                  <div className="col-md-4">
                    <div className="card h-100 border p-2 bg-light text-center">
                      {viewingDocsApp.aadhaarDocumentPath && viewingDocsApp.aadhaarDocumentPath.toLowerCase().endsWith('.pdf') ? (
                        <div className="d-flex flex-column align-items-center justify-content-center bg-white rounded mb-2 p-2" style={{ height: '120px' }}>
                          <i className="bi bi-file-earmark-pdf text-danger display-5 mb-1"></i>
                          <span className="small text-muted font-semibold">Aadhaar Proof (PDF)</span>
                        </div>
                      ) : (
                        <ProtectedImage
                          path={viewingDocsApp.aadhaarDocumentPath}
                          alt="Aadhaar Proof"
                          className="card-img-top rounded mb-2"
                          style={{ height: '120px', objectFit: 'cover' }}
                        />
                      )}
                      <div className="small fw-bold text-dark mb-1">Aadhaar Identity Proof</div>
                      <button
                        disabled={!viewingDocsApp.aadhaarDocumentPath}
                        onClick={() => handleDownloadDocument(viewingDocsApp.aadhaarDocumentPath, `Aadhaar_Proof_App_${viewingDocsApp.applicationId}${viewingDocsApp.aadhaarDocumentPath?.toLowerCase().endsWith('.pdf') ? '.pdf' : '.jpg'}`)}
                        className="btn btn-sm btn-outline-emerald w-100 mt-2 font-semibold"
                      >
                        <i className="bi bi-download me-1"></i> {viewingDocsApp.aadhaarDocumentPath ? 'Download / View Aadhaar' : 'Not Uploaded'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── FARMER CLAIM EVIDENCE MODAL ── */}
      {viewingDocsClaim && (
        <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header bg-light">
                <h5 className="modal-title fw-bold">
                  <i className="bi bi-exclamation-triangle me-2 text-warning"></i> Damage Photo & Claim Evidence - Claim #{viewingDocsClaim.claimId}
                </h5>
                <button type="button" className="btn-close" onClick={() => setViewingDocsClaim(null)}></button>
              </div>
              <div className="modal-body p-4">
                <div className="row g-4">
                  {/* Card 1: Damage Photo Evidence */}
                  <div className="col-md-6">
                    <div className="card h-100 border p-3 bg-light text-center">
                      <h6 className="fw-bold text-dark mb-3">
                        <i className="bi bi-camera me-1 text-emerald"></i> Crop Damage Photo Evidence
                      </h6>
                      <ProtectedImage
                        path={viewingDocsClaim.damagePhotoPath}
                        alt="Uploaded Damage Evidence"
                        className="img-fluid rounded mb-3 border shadow-sm"
                        style={{ height: '180px', objectFit: 'cover' }}
                      />
                      <button
                        disabled={!viewingDocsClaim.damagePhotoPath}
                        onClick={() => handleDownloadDocument(viewingDocsClaim.damagePhotoPath, `Damage_Evidence_Claim_${viewingDocsClaim.claimId}.jpg`)}
                        className="btn btn-emerald text-white btn-sm w-100 font-semibold mt-auto"
                      >
                        <i className="bi bi-download me-1"></i> {viewingDocsClaim.damagePhotoPath ? 'Download / View Damage Photo' : 'Not Uploaded'}
                      </button>
                    </div>
                  </div>

                  {/* Card 2: Official Claim Supporting Document */}
                  <div className="col-md-6">
                    <div className="card h-100 border p-3 bg-light text-center">
                      <h6 className="fw-bold text-dark mb-3">
                        <i className="bi bi-file-earmark-text me-1 text-emerald"></i> Claim Supporting Document
                      </h6>
                      {viewingDocsClaim.claimDocumentPath ? (
                        <>
                          {viewingDocsClaim.claimDocumentPath.toLowerCase().endsWith('.pdf') ? (
                            <div className="d-flex flex-column align-items-center justify-content-center bg-white rounded border mb-3 p-3" style={{ height: '180px' }}>
                              <i className="bi bi-file-earmark-pdf text-danger display-4 mb-2"></i>
                              <span className="small text-muted font-semibold">Official Claim Document (PDF)</span>
                            </div>
                          ) : (
                            <ProtectedImage
                              path={viewingDocsClaim.claimDocumentPath}
                              alt="Claim Document"
                              className="img-fluid rounded mb-3 border shadow-sm"
                              style={{ height: '180px', objectFit: 'cover' }}
                            />
                          )}
                          <button
                            onClick={() => handleDownloadDocument(viewingDocsClaim.claimDocumentPath, `Claim_Doc_${viewingDocsClaim.claimId}.pdf`)}
                            className="btn btn-outline-emerald btn-sm w-100 font-semibold mt-auto"
                          >
                            <i className="bi bi-download me-1"></i> Download / View Claim Document
                          </button>
                        </>
                      ) : (
                        <div className="d-flex flex-column align-items-center justify-content-center bg-white rounded border p-4 text-muted h-100">
                          <i className="bi bi-file-earmark-x display-5 text-secondary mb-2"></i>
                          <span className="small">No additional claim document uploaded during submission.</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FarmerDashboard;
