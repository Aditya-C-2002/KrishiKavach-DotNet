import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  farmerService,
  inspectorService,
  insurerService,
  applicationService,
  policyService,
  claimService,
} from '../api/services';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('farmers');

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('ID_ASC');

  const [farmers, setFarmers] = useState([]);
  const [inspectors, setInspectors] = useState([]);
  const [insurers, setInsurers] = useState([]);
  const [applications, setApplications] = useState([]);
  const [policies, setPolicies] = useState([]);
  const [claims, setClaims] = useState([]);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      let farmerList = [];
      try {
        farmerList = await farmerService.getAll();
      } catch (err) {
        console.warn('farmerService.getAll error:', err);
      }

      const [iRes, insRes, appRes, polRes, clRes] = await Promise.allSettled([
        inspectorService.getAll(),
        insurerService.getAll(),
        applicationService.getAll(),
        policyService.getAll(),
        claimService.getAll(),
      ]);

      setFarmers(Array.isArray(farmerList) ? farmerList : []);
      if (iRes.status === 'fulfilled') setInspectors(iRes.value || []);
      if (insRes.status === 'fulfilled') setInsurers(insRes.value || []);
      if (appRes.status === 'fulfilled') setApplications(appRes.value || []);
      if (polRes.status === 'fulfilled') setPolicies(polRes.value || []);
      if (clRes.status === 'fulfilled') setClaims(clRes.value || []);
    } catch (e) {
      console.error('Error fetching admin data:', e);
    } finally {
      setLoading(false);
    }
  };

  // Filtered & Sorted Lists
  const filteredFarmers = farmers
    .filter((f) => {
      if (!searchTerm.trim()) return true;
      const q = searchTerm.toLowerCase();
      const name = (f.fullName || f.fName || f.username || '').toLowerCase();
      const email = (f.email || '').toLowerCase();
      const village = (f.village || '').toLowerCase();
      const district = (f.district || '').toLowerCase();
      const state = (f.state || '').toLowerCase();
      const status = f.deleted ? 'inactive' : 'active';
      const id = String(f.farmerId || f.userId || '');
      return name.includes(q) || email.includes(q) || village.includes(q) || district.includes(q) || state.includes(q) || status.includes(q) || id.includes(q);
    })
    .sort((a, b) => {
      const idA = Number(a.farmerId || a.userId || 0);
      const idB = Number(b.farmerId || b.userId || 0);
      const nameA = String(a.fullName || a.fName || a.username || '').toLowerCase();
      const nameB = String(b.fullName || b.fName || b.username || '').toLowerCase();

      if (sortBy === 'ID_ASC') return idA - idB;
      if (sortBy === 'ID_DESC') return idB - idA;
      if (sortBy === 'NAME_ASC') return nameA.localeCompare(nameB);
      if (sortBy === 'NAME_DESC') return nameB.localeCompare(nameA);
      return 0;
    });

  const filteredInspectors = inspectors
    .filter((ins) => {
      if (!searchTerm.trim()) return true;
      const q = searchTerm.toLowerCase();
      const name = (ins.fullName || ins.username || '').toLowerCase();
      const email = (ins.email || '').toLowerCase();
      const district = (ins.district || '').toLowerCase();
      const status = ins.deleted ? 'inactive' : 'active';
      const id = String(ins.inspectorId || ins.userId || '');
      return name.includes(q) || email.includes(q) || district.includes(q) || status.includes(q) || id.includes(q);
    })
    .sort((a, b) => {
      const idA = Number(a.inspectorId || a.userId || 0);
      const idB = Number(b.inspectorId || b.userId || 0);
      const nameA = String(a.fullName || a.username || '').toLowerCase();
      const nameB = String(b.fullName || b.username || '').toLowerCase();

      if (sortBy === 'ID_ASC') return idA - idB;
      if (sortBy === 'ID_DESC') return idB - idA;
      if (sortBy === 'NAME_ASC') return nameA.localeCompare(nameB);
      if (sortBy === 'NAME_DESC') return nameB.localeCompare(nameA);
      return 0;
    });

  const filteredInsurers = insurers
    .filter((ins) => {
      if (!searchTerm.trim()) return true;
      const q = searchTerm.toLowerCase();
      const name = (ins.companyName || ins.username || '').toLowerCase();
      const email = (ins.email || '').toLowerCase();
      const phone = String(ins.phoneNo || '');
      const status = ins.deleted ? 'inactive' : 'active';
      const id = String(ins.insurerId || '');
      return name.includes(q) || email.includes(q) || phone.includes(q) || status.includes(q) || id.includes(q);
    })
    .sort((a, b) => {
      const idA = Number(a.insurerId || 0);
      const idB = Number(b.insurerId || 0);
      const nameA = String(a.companyName || '').toLowerCase();
      const nameB = String(b.companyName || '').toLowerCase();

      if (sortBy === 'ID_ASC') return idA - idB;
      if (sortBy === 'ID_DESC') return idB - idA;
      if (sortBy === 'NAME_ASC') return nameA.localeCompare(nameB);
      if (sortBy === 'NAME_DESC') return nameB.localeCompare(nameA);
      return 0;
    });

  const filteredApplications = applications
    .filter((app) => {
      if (!searchTerm.trim()) return true;
      const q = searchTerm.toLowerCase();
      const farmer = (app.farmerName || '').toLowerCase();
      const crop = (app.cropName || '').toLowerCase();
      const appStatus = (app.applicationStatus || '').toLowerCase();
      const payStatus = (app.paymentStatus || '').toLowerCase();
      const id = String(app.applicationId || '');
      return farmer.includes(q) || crop.includes(q) || appStatus.includes(q) || payStatus.includes(q) || id.includes(q);
    })
    .sort((a, b) => {
      const idA = Number(a.applicationId || 0);
      const idB = Number(b.applicationId || 0);
      const nameA = String(a.farmerName || '').toLowerCase();
      const nameB = String(b.farmerName || '').toLowerCase();
      const covA = Number(a.coverageAmount || 0);
      const covB = Number(b.coverageAmount || 0);

      if (sortBy === 'ID_ASC') return idA - idB;
      if (sortBy === 'ID_DESC') return idB - idA;
      if (sortBy === 'NAME_ASC') return nameA.localeCompare(nameB);
      if (sortBy === 'NAME_DESC') return nameB.localeCompare(nameA);
      if (sortBy === 'COVERAGE_DESC') return covB - covA;
      if (sortBy === 'COVERAGE_ASC') return covA - covB;
      return 0;
    });

  const filteredClaims = claims
    .filter((cl) => {
      if (!searchTerm.trim()) return true;
      const q = searchTerm.toLowerCase();
      const farmer = (cl.farmerName || '').toLowerCase();
      const inspector = (cl.inspectorName || '').toLowerCase();
      const reason = (cl.lossReason || cl.remark || '').toLowerCase();
      const status = (cl.claimStatus || '').toLowerCase();
      const policyNo = (cl.policyNumber || '').toLowerCase();
      const id = String(cl.claimId || '');
      const damagePct = String(cl.damagePercentage || '');
      return (
        farmer.includes(q) ||
        inspector.includes(q) ||
        reason.includes(q) ||
        status.includes(q) ||
        policyNo.includes(q) ||
        id.includes(q) ||
        damagePct.includes(q)
      );
    })
    .sort((a, b) => {
      const idA = Number(a.claimId || 0);
      const idB = Number(b.claimId || 0);
      const nameA = String(a.farmerName || '').toLowerCase();
      const nameB = String(b.farmerName || '').toLowerCase();
      const dmgA = Number(a.damagePercentage || 0);
      const dmgB = Number(b.damagePercentage || 0);
      const compA = Number(a.compensationAmount || 0);
      const compB = Number(b.compensationAmount || 0);

      if (sortBy === 'ID_ASC') return idA - idB;
      if (sortBy === 'ID_DESC') return idB - idA;
      if (sortBy === 'NAME_ASC') return nameA.localeCompare(nameB);
      if (sortBy === 'NAME_DESC') return nameB.localeCompare(nameA);
      if (sortBy === 'DAMAGE_DESC') return dmgB - dmgA;
      if (sortBy === 'DAMAGE_ASC') return dmgA - dmgB;
      if (sortBy === 'COMPENSATION_DESC') return compB - compA;
      return 0;
    });

  // Farmer Soft Delete / Restore
  const handleToggleFarmer = async (id, isDeleted) => {
    try {
      if (isDeleted) {
        await farmerService.restore(id);
        setMessage({ type: 'success', text: `Farmer #${id} restored successfully!` });
      } else {
        await farmerService.softDelete(id);
        setMessage({ type: 'warning', text: `Farmer #${id} marked as inactive.` });
      }
      fetchAdminData();
    } catch (e) {
      setMessage({ type: 'danger', text: 'Action failed.' });
    }
  };

  // Inspector Soft Delete / Restore
  const handleToggleInspector = async (id, isDeleted) => {
    try {
      if (isDeleted) {
        await inspectorService.restore(id);
        setMessage({ type: 'success', text: `Inspector #${id} restored!` });
      } else {
        await inspectorService.softDelete(id);
        setMessage({ type: 'warning', text: `Inspector #${id} marked as inactive.` });
      }
      fetchAdminData();
    } catch (e) {
      setMessage({ type: 'danger', text: 'Action failed.' });
    }
  };

  // Insurer Soft Delete / Restore
  const handleToggleInsurer = async (id, isDeleted) => {
    try {
      if (isDeleted) {
        await insurerService.restore(id);
        setMessage({ type: 'success', text: `Insurer #${id} restored!` });
      } else {
        await insurerService.softDelete(id);
        setMessage({ type: 'warning', text: `Insurer #${id} marked as inactive.` });
      }
      fetchAdminData();
    } catch (e) {
      setMessage({ type: 'danger', text: 'Action failed.' });
    }
  };

  const renderSearchAndSortBar = () => (
    <div className="row g-2 mb-3 align-items-center bg-light p-3 rounded-3 border">
      <div className="col-12 col-md-7">
        <div className="input-group">
          <span className="input-group-text bg-white text-muted border-end-0">
            <i className="bi bi-search"></i>
          </span>
          <input
            type="text"
            className="form-control border-start-0 shadow-none"
            placeholder="Search records by ID, name, email, district, status..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button className="btn btn-outline-secondary" type="button" onClick={() => setSearchTerm('')}>
              <i className="bi bi-x-lg"></i>
            </button>
          )}
        </div>
      </div>
      <div className="col-12 col-md-5 d-flex align-items-center gap-2 justify-content-md-end">
        <label className="small text-muted font-semibold text-nowrap mb-0">Sort By:</label>
        <select
          className="form-select form-select-sm font-semibold shadow-sm"
          style={{ maxWidth: '210px' }}
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="ID_ASC">🆔 ID (Ascending)</option>
          <option value="ID_DESC">🆔 ID (Descending)</option>
          <option value="NAME_ASC">🔤 Name (A - Z)</option>
          <option value="NAME_DESC">🔤 Name (Z - A)</option>
          {activeTab === 'applications' && (
            <>
              <option value="COVERAGE_DESC">💰 Coverage (High to Low)</option>
              <option value="COVERAGE_ASC">💰 Coverage (Low to High)</option>
            </>
          )}
          {activeTab === 'claims' && (
            <>
              <option value="DAMAGE_DESC">💥 Damage % (High to Low)</option>
              <option value="DAMAGE_ASC">💥 Damage % (Low to High)</option>
              <option value="COMPENSATION_DESC">💰 Compensation (High to Low)</option>
            </>
          )}
        </select>
      </div>
    </div>
  );

  return (
    <div className="container py-4">
      {/* Header Banner */}
      <div className="card-custom card-gradient-dark p-4 mb-4">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center">
          <div>
            <span className="badge bg-purple px-3 py-2 rounded-pill mb-2 text-white" style={{ background: '#7c3aed' }}>
              System Governance Portal
            </span>
            <h2 className="fw-bold mb-1">Welcome, Admin {user?.username || ''}!</h2>
            <p className="mb-0 text-white-50">Manage system stakeholders, mark inactive/restore users.</p>
          </div>
          <div className="mt-3 mt-md-0 d-flex gap-2">
            <div className="bg-white bg-opacity-10 px-3 py-2 rounded-3 text-center">
              <div className="fs-4 fw-bold">{farmers.length}</div>
              <div className="fs-7 text-white-50">Farmers</div>
            </div>
            <div className="bg-white bg-opacity-10 px-3 py-2 rounded-3 text-center">
              <div className="fs-4 fw-bold">{inspectors.length}</div>
              <div className="fs-7 text-white-50">Inspectors</div>
            </div>
            <div className="bg-white bg-opacity-10 px-3 py-2 rounded-3 text-center">
              <div className="fs-4 fw-bold">{insurers.length}</div>
              <div className="fs-7 text-white-50">Insurers</div>
            </div>
            <div className="bg-white bg-opacity-10 px-3 py-2 rounded-3 text-center">
              <div className="fs-4 fw-bold">{claims.length}</div>
              <div className="fs-7 text-white-50">Claims</div>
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

      {/* Tabs */}
      <ul className="nav nav-pills custom-pills mb-4 gap-2">
        <li className="nav-item">
          <button
            className={`nav-link font-semibold ${activeTab === 'farmers' ? 'active bg-dark text-white' : 'bg-white border'}`}
            onClick={() => setActiveTab('farmers')}
          >
            <i className="bi bi-people me-1"></i> Manage Farmers ({farmers.length})
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link font-semibold ${activeTab === 'inspectors' ? 'active bg-dark text-white' : 'bg-white border'}`}
            onClick={() => setActiveTab('inspectors')}
          >
            <i className="bi bi-person-badge me-1"></i> Manage Inspectors ({inspectors.length})
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link font-semibold ${activeTab === 'insurers' ? 'active bg-dark text-white' : 'bg-white border'}`}
            onClick={() => setActiveTab('insurers')}
          >
            <i className="bi bi-building me-1"></i> Manage Insurers ({insurers.length})
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link font-semibold ${activeTab === 'applications' ? 'active bg-dark text-white' : 'bg-white border'}`}
            onClick={() => setActiveTab('applications')}
          >
            <i className="bi bi-folder2-open me-1"></i> Applications & Policies ({applications.length})
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link font-semibold ${activeTab === 'claims' ? 'active bg-dark text-white' : 'bg-white border'}`}
            onClick={() => setActiveTab('claims')}
          >
            <i className="bi bi-file-earmark-medical me-1"></i> Manage Claims ({claims.length})
          </button>
        </li>
      </ul>

      {/* TAB 1: FARMERS */}
      {activeTab === 'farmers' && (
        <div className="card-custom p-4">
          <h5 className="fw-bold mb-3"><i className="bi bi-person-lines-fill me-2 text-dark"></i>Registered Farmers Governance</h5>
          {renderSearchAndSortBar()}
          {filteredFarmers.length === 0 ? (
            <div className="text-center py-4 text-muted small">No farmer records match your search query.</div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle small mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Farmer ID</th>
                    <th>Full Name</th>
                    <th>Email</th>
                    <th>Village / District</th>
                    <th>State</th>
                    <th>Status</th>
                    <th>Mark as Inactive / Restore</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredFarmers.map((f) => (
                    <tr key={f.farmerId || f.userId}>
                      <td className="fw-bold">#{f.farmerId || f.userId}</td>
                      <td>{f.fullName || f.fName || f.username || 'Farmer User'}</td>
                      <td>{f.email || 'N/A'}</td>
                      <td>{f.village && f.village !== 'N/A' ? `${f.village}, ${f.district}` : (f.district || 'N/A')}</td>
                      <td>{f.state || 'N/A'}</td>
                      <td>
                        {f.deleted ? (
                          <span className="badge bg-danger">INACTIVE</span>
                        ) : (
                          <span className="badge bg-success">ACTIVE</span>
                        )}
                      </td>
                      <td>
                        <button
                          onClick={() => handleToggleFarmer(f.farmerId || f.userId, f.deleted)}
                          className={`btn btn-sm ${f.deleted ? 'btn-success' : 'btn-outline-danger'}`}
                        >
                          {f.deleted ? 'Restore' : 'Mark as Inactive'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: INSPECTORS */}
      {activeTab === 'inspectors' && (
        <div className="card-custom p-4">
          <h5 className="fw-bold mb-3"><i className="bi bi-search me-2 text-dark"></i>Field Inspectors</h5>
          {renderSearchAndSortBar()}
          {filteredInspectors.length === 0 ? (
            <div className="text-center py-4 text-muted small">No inspector records match your search query.</div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle small mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Inspector ID</th>
                    <th>Full Name</th>
                    <th>Email</th>
                    <th>District</th>
                    <th>Status</th>
                    <th>Mark as Inactive / Restore</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInspectors.map((ins) => (
                    <tr key={ins.inspectorId || ins.userId}>
                      <td className="fw-bold">#{ins.inspectorId || ins.userId}</td>
                      <td>{ins.fullName || ins.username || 'Inspector User'}</td>
                      <td>{ins.email || 'N/A'}</td>
                      <td>{ins.district || 'N/A'}</td>
                      <td>
                        {ins.deleted ? (
                          <span className="badge bg-danger">INACTIVE</span>
                        ) : (
                          <span className="badge bg-success">ACTIVE</span>
                        )}
                      </td>
                      <td>
                        <button
                          onClick={() => handleToggleInspector(ins.inspectorId || ins.userId, ins.deleted)}
                          className={`btn btn-sm ${ins.deleted ? 'btn-success' : 'btn-outline-danger'}`}
                        >
                          {ins.deleted ? 'Restore' : 'Mark as Inactive'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: INSURERS */}
      {activeTab === 'insurers' && (
        <div className="card-custom p-4">
          <h5 className="fw-bold mb-3"><i className="bi bi-building me-2 text-dark"></i>Insurance Companies</h5>
          {renderSearchAndSortBar()}
          {filteredInsurers.length === 0 ? (
            <div className="text-center py-4 text-muted small">No insurer records match your search query.</div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle small mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Insurer ID</th>
                    <th>Company Name</th>
                    <th>Email</th>
                    <th>Contact Phone</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInsurers.map((company) => (
                    <tr key={company.insurerId}>
                      <td className="fw-bold">#{company.insurerId}</td>
                      <td>{company.companyName}</td>
                      <td>{company.email}</td>
                      <td>{company.phoneNo}</td>
                      <td>
                        {company.deleted ? (
                          <span className="badge bg-danger">INACTIVE</span>
                        ) : (
                          <span className="badge bg-success">ACTIVE</span>
                        )}
                      </td>
                      <td>
                        <button
                          onClick={() => handleToggleInsurer(company.insurerId, company.deleted)}
                          className={`btn btn-sm ${company.deleted ? 'btn-success' : 'btn-outline-danger'}`}
                        >
                          {company.deleted ? 'Restore' : 'Mark as Inactive'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: APPLICATIONS & POLICIES */}
      {activeTab === 'applications' && (
        <div className="card-custom p-4">
          <h5 className="fw-bold mb-3"><i className="bi bi-folder-check me-2 text-dark"></i>All Applications Overview</h5>
          {renderSearchAndSortBar()}
          {filteredApplications.length === 0 ? (
            <div className="text-center py-4 text-muted small">No application records match your search query.</div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle small mb-0">
                <thead className="table-light">
                  <tr>
                    <th>App ID</th>
                    <th>Farmer</th>
                    <th>Crop</th>
                    <th>Coverage Amount</th>
                    <th>Premium</th>
                    <th>App Status</th>
                    <th>Payment Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredApplications.map((app) => (
                    <tr key={app.applicationId}>
                      <td className="fw-bold">#{app.applicationId}</td>
                      <td>{app.farmerName || `Farmer #${app.farmerId}`}</td>
                      <td>{app.cropName || `Crop #${app.cropId}`}</td>
                      <td>₹{app.coverageAmount?.toLocaleString()}</td>
                      <td>₹{app.premiumAmount?.toLocaleString()}</td>
                      <td><span className={`badge badge-${app.applicationStatus?.toLowerCase()}`}>{app.applicationStatus}</span></td>
                      <td><span className={`badge badge-${app.paymentStatus?.toLowerCase()}`}>{app.paymentStatus}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 5: CLAIMS GOVERNANCE */}
      {activeTab === 'claims' && (
        <div className="card-custom p-4">
          <h5 className="fw-bold mb-3">
            <i className="bi bi-file-earmark-medical me-2 text-dark"></i>All Submitted Claims Governance
          </h5>
          {renderSearchAndSortBar()}
          {filteredClaims.length === 0 ? (
            <div className="text-center py-4 text-muted small">No claim records match your search query.</div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle small mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Claim ID</th>
                    <th>Policy No</th>
                    <th>Farmer</th>
                    <th>Loss Reason</th>
                    <th>Damage %</th>
                    <th>Damage Amt</th>
                    <th>Approved Compensation</th>
                    <th>Assigned Inspector</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredClaims.map((cl) => (
                    <tr key={cl.claimId}>
                      <td className="fw-bold">#{cl.claimId}</td>
                      <td>{cl.policyNumber || `Policy #${cl.policyId}`}</td>
                      <td>{cl.farmerName || `Farmer #${cl.farmerId}`}</td>
                      <td>{cl.lossReason || cl.remark || 'N/A'}</td>
                      <td><span className="badge bg-warning text-dark">{cl.damagePercentage || 50}%</span></td>
                      <td>₹{(cl.damageAmount || 25000).toLocaleString('en-IN')}</td>
                      <td className="fw-bold">
                        {cl.claimStatus === 'REJECTED' ? (
                          <span className="text-danger fw-semibold">No Payout (Rejected)</span>
                        ) : cl.compensationAmount ? (
                          <span className="text-success fw-bold">₹{cl.compensationAmount.toLocaleString('en-IN')}</span>
                        ) : (
                          <span className="text-muted small">Pending Payout</span>
                        )}
                      </td>
                      <td>{cl.inspectorName || 'Unassigned'}</td>
                      <td>
                        <span className={`badge badge-${cl.claimStatus?.toLowerCase()}`}>
                          {cl.claimStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
