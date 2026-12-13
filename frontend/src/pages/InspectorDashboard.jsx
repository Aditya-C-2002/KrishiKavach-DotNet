import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { claimService, inspectorService } from '../api/services';
import ProtectedImage from '../components/ProtectedImage';
import { downloadProtectedDocument } from '../utils/documentUtils';

const InspectorDashboard = () => {
  const { user } = useAuth();
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const [selectedClaim, setSelectedClaim] = useState(null);
  const [inspectionReport, setInspectionReport] = useState(null);
  const [rejectionRemark, setRejectionRemark] = useState('');

  const handleDownloadDocument = (docPath, defaultFileName) =>
    downloadProtectedDocument(docPath, defaultFileName || 'evidence_doc.jpg');

  useEffect(() => {
    fetchInspectorClaims();
  }, [user]);

  const fetchInspectorClaims = async () => {
    setLoading(true);
    let activeInspectorId = user?.inspectorId || null;
    let activeFullName = user?.fullName || '';

    // 1. Resolve inspectorId & fullName by userId or username
    if (user?.userId) {
      try {
        const profile = await inspectorService.getByUserId(user.userId);
        if (profile) {
          activeInspectorId = profile.inspectorId;
          activeFullName = profile.fullName;
        }
      } catch (e) {
        // Fallback below
      }
    }

    if (!activeInspectorId && user?.username) {
      try {
        const profile = await inspectorService.getByUsername(user.username);
        if (profile) {
          activeInspectorId = profile.inspectorId;
          activeFullName = profile.fullName;
        }
      } catch (e) {
        // Fallback below
      }
    }

    if (!activeInspectorId) {
      try {
        const allInspectors = await inspectorService.getAll();
        if (Array.isArray(allInspectors)) {
          const match = allInspectors.find(
            (i) =>
              (user?.userId && i.userId === user.userId) ||
              (user?.username && i.username?.toLowerCase() === user.username.toLowerCase()) ||
              (user?.username && i.fullName?.toLowerCase().includes(user.username.toLowerCase().replace(/[0-9]/g, '')))
          );
          if (match) {
            activeInspectorId = match.inspectorId;
            activeFullName = match.fullName;
          }
        }
      } catch (e) {
        console.warn('Could not fetch all inspectors:', e);
      }
    }

    try {
      let data = [];
      if (activeInspectorId && claimService.getByInspector) {
        try {
          data = await claimService.getByInspector(activeInspectorId);
        } catch (err) {
          console.warn('getByInspector endpoint error, falling back:', err);
        }
      }

      if (!data || data.length === 0) {
        const allClaims = await claimService.getAll();
        const searchName = (activeFullName || user?.fullName || user?.name || user?.username || 'sakshi').toLowerCase().replace(/[0-9]/g, '');
        data = allClaims.filter((cl) => {
          if (activeInspectorId && cl.inspectorId === activeInspectorId) return true;
          if (cl.inspectorName) {
            const assigned = cl.inspectorName.toLowerCase();
            return searchName.length > 2 && assigned.includes(searchName);
          }
          return false;
        });
      }
      setClaims(data || []);
    } catch (e) {
      console.error('Error fetching inspector claims:', e);
    } finally {
      setLoading(false);
    }
  };

  // Approve Inspection
  const handleApproveInspection = async (claimId) => {
    if (!inspectionReport) {
      alert('Please upload an Inspection Report (PDF / Image) before approving the claim.');
      return;
    }
    setMessage({ type: '', text: '' });
    try {
      await claimService.approveByInspector(claimId, inspectionReport);
      setMessage({ type: 'success', text: `Claim #${claimId} VERIFIED successfully! Forwarded to Insurer.` });
      setSelectedClaim(null);
      setInspectionReport(null);
      fetchInspectorClaims();
    } catch (err) {
      console.error('Error approving inspection:', err);
      setMessage({ type: 'danger', text: 'Failed to approve inspection.' });
    }
  };

  // Reject Inspection
  const handleRejectInspection = async (claimId) => {
    if (!rejectionRemark.trim()) {
      alert('Please enter a rejection remark.');
      return;
    }
    setMessage({ type: '', text: '' });
    try {
      await claimService.rejectByInspector(claimId, rejectionRemark);
      setMessage({ type: 'danger', text: `Claim #${claimId} REJECTED.` });
      setSelectedClaim(null);
      setRejectionRemark('');
      fetchInspectorClaims();
    } catch (err) {
      console.error('Error rejecting inspection:', err);
      setMessage({ type: 'danger', text: 'Failed to reject inspection.' });
    }
  };

  const myClaims = claims;

  return (
    <div className="container py-4">
      {/* Header Banner */}
      <div className="card-custom card-gradient-dark p-4 mb-4">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center">
          <div>
            <span className="badge bg-warning text-dark px-3 py-2 rounded-pill mb-2">Field Inspector Portal</span>
            <h2 className="fw-bold mb-1">
              Welcome, Inspector {user?.fullName || user?.name || (user?.username ? user.username.replace(/[0-9]/g, '').replace(/^\w/, (c) => c.toUpperCase()) : 'Officer')}!
            </h2>
            <p className="mb-0 text-white-50">Conduct farm visits, verify crop damage evidence, submit inspection reports</p>
          </div>
          <div className="mt-3 mt-md-0 d-flex gap-3">
            <div className="bg-white bg-opacity-10 px-3 py-2 rounded-3 text-center">
              <div className="fs-4 fw-bold">{myClaims.filter((c) => c.claimStatus === 'PENDING').length}</div>
              <div className="fs-7 text-white-50">Pending Inspections</div>
            </div>
          </div>
        </div>
      </div>

      {message.text && (
        <div className={`alert alert-${message.type} alert-dismissible fade show`} role="alert">
          <i className="bi bi-info-circle me-2"></i> {message.text}
          <button type="button" className="btn-close" onClick={() => setMessage({ type: '', text: '' })}></button>
        </div>
      )}

      {/* Claims List Table */}
      <div className="card-custom p-4">
        <h5 className="fw-bold mb-3"><i className="bi bi-card-checklist me-2 text-warning"></i>Assigned & Pending Claims</h5>
        {myClaims.length === 0 ? (
          <div className="text-center py-4 text-muted small">No claims assigned or pending inspection for your account.</div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle small mb-0">
              <thead className="table-light">
                <tr>
                  <th>Claim ID</th>
                  <th>Policy No</th>
                  <th>Farmer</th>
                  <th>Reason</th>
                  <th>Reported Damage %</th>
                  <th>Inspector</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {myClaims.map((cl) => (
                  <tr key={cl.claimId}>
                    <td className="fw-bold">#{cl.claimId}</td>
                    <td>{cl.policyNumber || `Policy #${cl.policyId}`}</td>
                    <td>{cl.farmerName || `Farmer #${cl.farmerId}`}</td>
                    <td>{cl.lossReason}</td>
                    <td><span className="badge bg-warning text-dark">{cl.damagePercentage}%</span></td>
                    <td>{cl.inspectorName || user?.fullName || 'Assigned Inspector'}</td>
                    <td>
                      <span className={`badge badge-${cl.claimStatus?.toLowerCase()}`}>
                        {cl.claimStatus}
                      </span>
                    </td>
                    <td>
                      {cl.claimStatus === 'PENDING' ? (
                        <div className="d-flex gap-2">
                          <button
                            onClick={() => setSelectedClaim(cl)}
                            className="btn btn-sm btn-warning text-dark font-bold fw-bold"
                          >
                            <i className="bi bi-pencil-square me-1"></i> Inspect & Verify
                          </button>
                        </div>
                      ) : (
                        <span className="text-muted small">Inspection Completed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Inspection Modal Drawer */}
      {selectedClaim && (
        <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content rounded-4 border-0 shadow">
              <div className="modal-header bg-dark text-white rounded-top-4">
                <h5 className="modal-title fw-bold">
                  <i className="bi bi-clipboard-check me-2 text-warning"></i> Inspection Report for Claim #{selectedClaim.claimId}
                </h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setSelectedClaim(null)}></button>
              </div>
              <div className="modal-body p-4">
                <div className="row g-3 mb-3 bg-light p-3 rounded-3">
                  <div className="col-6"><strong>Policy Number:</strong> {selectedClaim.policyNumber}</div>
                  <div className="col-6"><strong>Farmer Name:</strong> {selectedClaim.farmerName}</div>
                  <div className="col-6"><strong>Loss Reason:</strong> {selectedClaim.lossReason || selectedClaim.remark}</div>
                  <div className="col-6"><strong>Reported Damage:</strong> {selectedClaim.damagePercentage}%</div>
                </div>

                {/* Farmer Uploaded Evidence Preview for Inspector */}
                <div className="mb-4">
                  <h6 className="fw-bold text-dark mb-2">
                    <i className="bi bi-paperclip me-1 text-warning"></i> Farmer Uploaded Evidence & Claim Documents
                  </h6>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <div className="card h-100 border p-2 bg-light text-center">
                        <div className="small fw-bold text-dark mb-2"><i className="bi bi-camera me-1"></i> Damage Photo Evidence</div>
                        <ProtectedImage
                          path={selectedClaim.damagePhotoPath}
                          alt="Damage Evidence"
                          className="img-fluid rounded mb-2 border shadow-sm"
                          style={{ height: '140px', objectFit: 'cover' }}
                        />
                        <button
                          type="button"
                          disabled={!selectedClaim.damagePhotoPath}
                          onClick={() => handleDownloadDocument(selectedClaim.damagePhotoPath, `Damage_Evidence_Claim_${selectedClaim.claimId}.jpg`)}
                          className="btn btn-sm btn-outline-warning text-dark font-semibold w-100 mt-auto"
                        >
                          <i className="bi bi-download me-1"></i> {selectedClaim.damagePhotoPath ? 'Download Damage Photo' : 'Not Uploaded'}
                        </button>
                      </div>
                    </div>

                    <div className="col-md-6">
                      <div className="card h-100 border p-2 bg-light text-center">
                        <div className="small fw-bold text-dark mb-2"><i className="bi bi-file-earmark-text me-1"></i> Claim Supporting Document</div>
                        {selectedClaim.claimDocumentPath ? (
                          <>
                            {selectedClaim.claimDocumentPath.toLowerCase().endsWith('.pdf') ? (
                              <div className="d-flex flex-column align-items-center justify-content-center bg-white rounded border mb-2 p-2" style={{ height: '140px' }}>
                                <i className="bi bi-file-earmark-pdf text-danger display-5 mb-1"></i>
                                <span className="small text-muted font-semibold">Claim Document (PDF)</span>
                              </div>
                            ) : (
                              <ProtectedImage
                                path={selectedClaim.claimDocumentPath}
                                alt="Claim Document"
                                className="img-fluid rounded mb-2 border shadow-sm"
                                style={{ height: '140px', objectFit: 'cover' }}
                              />
                            )}
                            <button
                              type="button"
                              onClick={() => handleDownloadDocument(selectedClaim.claimDocumentPath, `Claim_Document_Claim_${selectedClaim.claimId}.pdf`)}
                              className="btn btn-sm btn-outline-primary font-semibold w-100 mt-auto"
                            >
                              <i className="bi bi-download me-1"></i> Download Claim Document
                            </button>
                          </>
                        ) : (
                          <div className="d-flex flex-column align-items-center justify-content-center bg-white rounded border p-3 text-muted h-100">
                            <i className="bi bi-file-earmark-x display-6 text-secondary mb-1"></i>
                            <span className="small">No additional claim document uploaded</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label font-semibold small">Upload Inspection Report (PDF / Image - Mandatory if approving)</label>
                  <input
                    type="file"
                    className="form-control"
                    onChange={(e) => setInspectionReport(e.target.files[0])}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label font-semibold small">Rejection Remark (Mandatory if rejecting)</label>
                  <textarea
                    className="form-control"
                    rows="2"
                    placeholder="Enter reason if rejecting claim..."
                    value={rejectionRemark}
                    onChange={(e) => setRejectionRemark(e.target.value)}
                  ></textarea>
                </div>
              </div>
              <div className="modal-footer bg-light rounded-bottom-4">
                <button type="button" className="btn btn-secondary" onClick={() => setSelectedClaim(null)}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger font-bold"
                  onClick={() => handleRejectInspection(selectedClaim.claimId)}
                >
                  <i className="bi bi-x-circle me-1"></i> Reject Inspection
                </button>
                <button
                  type="button"
                  className="btn btn-success font-bold"
                  onClick={() => handleApproveInspection(selectedClaim.claimId)}
                >
                  <i className="bi bi-check-circle me-1"></i> Approve & Verify Claim
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InspectorDashboard;
