import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { employeeApi, departmentApi } from '../api';
import ConfirmModal from '../components/common/ConfirmModal';

const STATUSES = ['', 'ACTIVE', 'INACTIVE', 'ON_LEAVE'];

export default function EmployeeListPage() {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [keyword, setKeyword] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [searchInput, setSearchInput] = useState('');

  useEffect(() => {
    departmentApi.getSummaries().then(r => setDepartments(r.data.data || [])).catch(() => {});
  }, []);

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, size: 10, sortBy: 'firstName', sortDir: 'asc' };
      if (keyword) params.keyword = keyword;
      if (deptFilter) params.departmentId = deptFilter;
      if (statusFilter) params.status = statusFilter;
      const res = await employeeApi.getAll(params);
      const data = res.data.data;
      setEmployees(data.content || []);
      setTotalPages(data.totalPages || 0);
      setTotalElements(data.totalElements || 0);
    } catch {
      toast.error('Failed to load employees');
    } finally {
      setLoading(false);
    }
  }, [page, keyword, deptFilter, statusFilter]);

  useEffect(() => { fetchEmployees(); }, [fetchEmployees]);

  const handleSearch = (e) => { e.preventDefault(); setKeyword(searchInput); setPage(0); };

  const handleDelete = async () => {
    try {
      await employeeApi.delete(deleteTarget.id);
      toast.success('Employee deleted');
      setDeleteTarget(null);
      fetchEmployees();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const statusClass = (s) => s === 'ACTIVE' ? 'badge-active' : s === 'INACTIVE' ? 'badge-inactive' : 'badge-on-leave';

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Employees</h1>
          <p className="page-subtitle">{totalElements} employee{totalElements !== 1 ? 's' : ''} total</p>
        </div>
        <Link to="/employees/new" className="btn btn-primary">+ Add Employee</Link>
      </div>

      <div className="filters-bar">
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: 8, flex: 1, flexWrap: 'wrap' }}>
          <input
            className="search-input"
            placeholder="Search by name, email, title, city…"
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">Search</button>
          {(keyword || deptFilter || statusFilter) && (
            <button type="button" className="btn btn-ghost" onClick={() => { setSearchInput(''); setKeyword(''); setDeptFilter(''); setStatusFilter(''); setPage(0); }}>
              Clear
            </button>
          )}
        </form>
        <select className="filter-select" value={deptFilter} onChange={e => { setDeptFilter(e.target.value); setPage(0); }}>
          <option value="">All Departments</option>
          {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
        <select className="filter-select" value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(0); }}>
          {STATUSES.map(s => <option key={s} value={s}>{s || 'All Statuses'}</option>)}
        </select>
      </div>

      <div className="card">
        {loading ? (
          <div className="loading-state">Loading employees…</div>
        ) : employees.length === 0 ? (
          <div className="empty-state"><div className="icon">👤</div><p>No employees found</p></div>
        ) : (
          <>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Name</th><th>Email</th><th>Job Title</th><th>Department</th><th>Status</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map(emp => (
                    <tr key={emp.id}>
                      <td><strong>{emp.firstName} {emp.lastName}</strong></td>
                      <td>{emp.email}</td>
                      <td>{emp.jobTitle}</td>
                      <td>{emp.department?.name || <span style={{color:'#9ca3af'}}>—</span>}</td>
                      <td><span className={`badge ${statusClass(emp.status)}`}>{emp.status?.replace('_', ' ')}</span></td>
                      <td>
                        <div className="action-btns">
                          <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/employees/${emp.id}`)}>View</button>
                          <button className="btn btn-outline btn-sm" onClick={() => navigate(`/employees/${emp.id}/edit`)}>Edit</button>
                          <button className="btn btn-danger btn-sm" onClick={() => setDeleteTarget(emp)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="pagination">
              <span className="pagination-info">Page {page + 1} of {totalPages || 1}</span>
              <div className="pagination-btns">
                <button className="btn btn-ghost btn-sm" disabled={page === 0} onClick={() => setPage(p => p - 1)}>← Prev</button>
                <button className="btn btn-ghost btn-sm" disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}>Next →</button>
              </div>
            </div>
          </>
        )}
      </div>

      {deleteTarget && (
        <ConfirmModal
          title="Delete Employee"
          message={`Are you sure you want to delete ${deleteTarget.firstName} ${deleteTarget.lastName}? This action cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
