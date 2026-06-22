import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { employeeApi } from '../api';
import ConfirmModal from '../components/common/ConfirmModal';

export default function EmployeeDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [emp, setEmp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showDelete, setShowDelete] = useState(false);

  useEffect(() => {
    employeeApi.getById(id)
      .then(r => setEmp(r.data.data))
      .catch(() => toast.error('Employee not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDelete = async () => {
    try {
      await employeeApi.delete(id);
      toast.success('Employee deleted');
      navigate('/');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const statusClass = (s) => s === 'ACTIVE' ? 'badge-active' : s === 'INACTIVE' ? 'badge-inactive' : 'badge-on-leave';
  const fmt = (val) => val || <span style={{ color: '#9ca3af' }}>—</span>;
  const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' }) : null;

  if (loading) return <div className="loading-state">Loading…</div>;
  if (!emp) return <div className="empty-state"><div className="icon">⚠️</div><p>Employee not found</p></div>;

  const initials = `${emp.firstName[0]}${emp.lastName[0]}`.toUpperCase();

  return (
    <div>
      <div className="page-header">
        <button className="btn btn-ghost" onClick={() => navigate(-1)}>← Back</button>
        <div className="action-btns">
          <Link to={`/employees/${id}/edit`} className="btn btn-outline">✏️ Edit</Link>
          <button className="btn btn-danger" onClick={() => setShowDelete(true)}>🗑 Delete</button>
        </div>
      </div>

      <div className="card">
        <div className="card-body">
          <div className="detail-header">
            <div className="avatar-large">{initials}</div>
            <div>
              <div className="detail-name">{emp.firstName} {emp.lastName}</div>
              <div className="detail-title">{emp.jobTitle}</div>
              <div style={{ marginTop: 8 }}>
                <span className={`badge ${statusClass(emp.status)}`}>{emp.status?.replace('_', ' ')}</span>
                {emp.department && <span style={{ marginLeft: 8, fontSize: 13, color: '#6b7280' }}>📁 {emp.department.name}</span>}
              </div>
            </div>
          </div>

          <div className="detail-section">
            <div className="detail-section-title">Contact Information</div>
            <div className="detail-grid">
              <div className="detail-field">
                <span className="detail-label">Email</span>
                <span className="detail-value">{fmt(emp.email)}</span>
              </div>
              <div className="detail-field">
                <span className="detail-label">Phone</span>
                <span className="detail-value">{fmt(emp.phone)}</span>
              </div>
              <div className="detail-field">
                <span className="detail-label">Address</span>
                <span className="detail-value">{fmt(emp.address)}</span>
              </div>
              <div className="detail-field">
                <span className="detail-label">City</span>
                <span className="detail-value">{fmt(emp.city)}</span>
              </div>
              <div className="detail-field">
                <span className="detail-label">Country</span>
                <span className="detail-value">{fmt(emp.country)}</span>
              </div>
            </div>
          </div>

          <div className="detail-section">
            <div className="detail-section-title">Employment Details</div>
            <div className="detail-grid">
              <div className="detail-field">
                <span className="detail-label">Department</span>
                <span className="detail-value">{fmt(emp.department?.name)}</span>
              </div>
              <div className="detail-field">
                <span className="detail-label">Hire Date</span>
                <span className="detail-value">{fmt(fmtDate(emp.hireDate))}</span>
              </div>
              <div className="detail-field">
                <span className="detail-label">Salary</span>
                <span className="detail-value">{emp.salary ? `₹${emp.salary.toLocaleString('en-IN')}` : fmt(null)}</span>
              </div>
              <div className="detail-field">
                <span className="detail-label">Status</span>
                <span className="detail-value">
                  <span className={`badge ${statusClass(emp.status)}`}>{emp.status?.replace('_', ' ')}</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showDelete && (
        <ConfirmModal
          title="Delete Employee"
          message={`Delete ${emp.firstName} ${emp.lastName}? This cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setShowDelete(false)}
        />
      )}
    </div>
  );
}
