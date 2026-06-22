import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { employeeApi, departmentApi } from '../api';

export default function EmployeeFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { status: 'ACTIVE' }
  });

  useEffect(() => {
    departmentApi.getSummaries().then(r => setDepartments(r.data.data || [])).catch(() => {});
    if (isEdit) {
      setLoading(true);
      employeeApi.getById(id).then(r => {
        const d = r.data.data;
        reset({ ...d, departmentId: d.department?.id || '' });
      }).catch(() => toast.error('Failed to load employee')).finally(() => setLoading(false));
    }
  }, [id, isEdit, reset]);

  const onSubmit = async (data) => {
    try {
      const payload = { ...data, departmentId: data.departmentId || null, salary: data.salary ? Number(data.salary) : null };
      if (isEdit) {
        await employeeApi.update(id, payload);
        toast.success('Employee updated!');
      } else {
        await employeeApi.create(payload);
        toast.success('Employee created!');
      }
      navigate('/');
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) return <div className="loading-state">Loading…</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{isEdit ? 'Edit Employee' : 'Add New Employee'}</h1>
          <p className="page-subtitle">{isEdit ? 'Update employee information' : 'Fill in the details below'}</p>
        </div>
        <button className="btn btn-ghost" onClick={() => navigate(-1)}>← Back</button>
      </div>

      <div className="card">
        <div className="card-body">
          <form onSubmit={handleSubmit(onSubmit)}>

            <div className="form-section">
              <div className="form-section-title">Personal Information</div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">First Name <span className="req">*</span></label>
                  <input className={`form-input ${errors.firstName ? 'error' : ''}`}
                    {...register('firstName', { required: 'First name is required', minLength: { value: 2, message: 'Min 2 chars' } })} />
                  {errors.firstName && <span className="form-error">{errors.firstName.message}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">Last Name <span className="req">*</span></label>
                  <input className={`form-input ${errors.lastName ? 'error' : ''}`}
                    {...register('lastName', { required: 'Last name is required' })} />
                  {errors.lastName && <span className="form-error">{errors.lastName.message}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">Email <span className="req">*</span></label>
                  <input type="email" className={`form-input ${errors.email ? 'error' : ''}`}
                    {...register('email', { required: 'Email is required', pattern: { value: /^[^@]+@[^@]+\.[^@]+$/, message: 'Invalid email' } })} />
                  {errors.email && <span className="form-error">{errors.email.message}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input className="form-input" {...register('phone')} placeholder="+911234567890" />
                </div>
              </div>
            </div>

            <div className="form-section">
              <div className="form-section-title">Professional Details</div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Job Title <span className="req">*</span></label>
                  <input className={`form-input ${errors.jobTitle ? 'error' : ''}`}
                    {...register('jobTitle', { required: 'Job title is required' })} />
                  {errors.jobTitle && <span className="form-error">{errors.jobTitle.message}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">Department</label>
                  <select className="form-select" {...register('departmentId')}>
                    <option value="">Select Department</option>
                    {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Salary (₹)</label>
                  <input type="number" className="form-input" {...register('salary', { min: { value: 0, message: 'Must be non-negative' } })} />
                  {errors.salary && <span className="form-error">{errors.salary.message}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">Hire Date</label>
                  <input type="date" className="form-input" {...register('hireDate')} />
                </div>
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select className="form-select" {...register('status')}>
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                    <option value="ON_LEAVE">On Leave</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="form-section">
              <div className="form-section-title">Contact & Address</div>
              <div className="form-grid">
                <div className="form-group full">
                  <label className="form-label">Address</label>
                  <input className="form-input" {...register('address')} placeholder="Street address" />
                </div>
                <div className="form-group">
                  <label className="form-label">City</label>
                  <input className="form-input" {...register('city')} />
                </div>
                <div className="form-group">
                  <label className="form-label">Country</label>
                  <input className="form-input" {...register('country')} />
                </div>
              </div>
            </div>

            <div className="form-actions">
              <button type="button" className="btn btn-ghost" onClick={() => navigate(-1)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                {isSubmitting ? 'Saving…' : isEdit ? 'Update Employee' : 'Create Employee'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
