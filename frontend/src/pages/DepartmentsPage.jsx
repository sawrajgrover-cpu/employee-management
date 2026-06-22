import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { departmentApi } from '../api';
import ConfirmModal from '../components/common/ConfirmModal';

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  const fetchDepts = async () => {
    setLoading(true);
    try {
      const r = await departmentApi.getAll();
      setDepartments(r.data.data || []);
    } catch { toast.error('Failed to load departments'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchDepts(); }, []);

  const openAdd = () => { setEditTarget(null); reset({}); setShowForm(true); };
  const openEdit = (dept) => { setEditTarget(dept); reset(dept); setShowForm(true); };

  const onSubmit = async (data) => {
    try {
      if (editTarget) {
        await departmentApi.update(editTarget.id, data);
        toast.success('Department updated!');
      } else {
        await departmentApi.create(data);
        toast.success('Department created!');
      }
      setShowForm(false);
      fetchDepts();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async () => {
    try {
      await departmentApi.delete(deleteTarget.id);
      toast.success('Department deleted');
      setDeleteTarget(null);
      fetchDepts();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Departments</h1>
          <p className="page-subtitle">{departments.length} department{departments.length !== 1 ? 's' : ''}</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Department</button>
      </div>

      {loading ? (
        <div className="loading-state">Loading…</div>
      ) : departments.length === 0 ? (
        <div className="empty-state"><div className="icon">🏢</div><p>No departments yet</p></div>
      ) : (
        <div className="dept-grid">
          {departments.map(d => (
            <div key={d.id} className="dept-card">
              <div className="dept-card-header">
                <span className="dept-name">{d.name}</span>
                <span className="dept-count">{d.employeeCount ?? 0} emp</span>
              </div>
              {d.description && <p className="dept-desc">{d.description}</p>}
              {d.location && <p className="dept-loc">📍 {d.location}</p>}
              <div className="dept-card-footer">
                <button className="btn btn-outline btn-sm" onClick={() => openEdit(d)}>Edit</button>
                <button className="btn btn-danger btn-sm" onClick={() => setDeleteTarget(d)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-title">{editTarget ? 'Edit Department' : 'New Department'}</div>
            <form onSubmit={handleSubmit(onSubmit)} style={{ marginTop: 16 }}>
              <div className="form-group" style={{ marginBottom: 14 }}>
                <label className="form-label">Name <span style={{color:'red'}}>*</span></label>
                <input className={`form-input ${errors.name ? 'error' : ''}`}
                  {...register('name', { required: 'Name is required' })} />
                {errors.name && <span className="form-error">{errors.name.message}</span>}
              </div>
              <div className="form-group" style={{ marginBottom: 14 }}>
                <label className="form-label">Description</label>
                <input className="form-input" {...register('description')} />
              </div>
              <div className="form-group" style={{ marginBottom: 20 }}>
                <label className="form-label">Location</label>
                <input className="form-input" {...register('location')} />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                  {isSubmitting ? 'Saving…' : editTarget ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <ConfirmModal
          title="Delete Department"
          message={`Delete "${deleteTarget.name}"? Employees in this department will be unassigned.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
