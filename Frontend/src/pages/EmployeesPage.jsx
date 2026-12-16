import { useEffect, useState } from 'react';
import { createEmployee, getEmployees, updateEmployee } from '../api/employees';

const EMPTY_FORM = {
  employee_id: '',
  employee_name: '',
  email: '',
  department: '',
  employment_status: 'Active',
};

const EmployeesPage = () => {
  const [employees, setEmployees] = useState([]);
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [appliedDepartment, setAppliedDepartment] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadEmployees = async (department) => {
    setLoading(true);
    setError('');

    try {
      const data = await getEmployees(department);
      setEmployees(Array.isArray(data) ? data : []);
    } catch (err) {
      setEmployees([]);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmployees(appliedDepartment);
  }, [appliedDepartment]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      if (editingId) {
        const { employee_id, ...updates } = form;
        await updateEmployee(editingId, {
          employee_name: updates.employee_name,
          email: updates.email,
          department: updates.department,
          employment_status: updates.employment_status,
        });
        setSuccess(`Employee ${employee_id} updated`);
      } else {
        await createEmployee(form);
        setSuccess(`Employee ${form.employee_id} created`);
      }

      resetForm();
      await loadEmployees(appliedDepartment);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (employee) => {
    setEditingId(employee.employee_id);
    setForm({
      employee_id: employee.employee_id,
      employee_name: employee.employee_name,
      email: employee.email,
      department: employee.department,
      employment_status: employee.employment_status,
    });
    setSuccess('');
    setError('');
  };

  return (
    <section>
      <h1>Employee Management</h1>
      <p className="muted">Create, list, filter, and update employees.</p>

      {error ? <p className="banner error">{error}</p> : null}
      {success ? <p className="banner success">{success}</p> : null}

      <div className="grid">
        <form className="card" onSubmit={handleSubmit}>
          <h2>{editingId ? 'Update employee' : 'Create employee'}</h2>

          <label>
            Employee ID
            <input
              name="employee_id"
              value={form.employee_id}
              onChange={handleChange}
              required
              disabled={Boolean(editingId)}
            />
          </label>

          <label>
            Employee name
            <input
              name="employee_name"
              value={form.employee_name}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Email
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Department
            <input
              name="department"
              value={form.department}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Employment status
            <select
              name="employment_status"
              value={form.employment_status}
              onChange={handleChange}
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </label>

          <div className="actions">
            <button type="submit" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Save changes' : 'Create employee'}
            </button>
            {editingId ? (
              <button type="button" className="secondary" onClick={resetForm}>
                Cancel
              </button>
            ) : null}
          </div>
        </form>

        <div className="card">
          <h2>Employees</h2>

          <form
            className="filter-row"
            onSubmit={(event) => {
              event.preventDefault();
              setAppliedDepartment(departmentFilter.trim());
            }}
          >
            <input
              placeholder="Filter by department"
              value={departmentFilter}
              onChange={(event) => setDepartmentFilter(event.target.value)}
            />
            <button type="submit">Filter</button>
            <button
              type="button"
              className="secondary"
              onClick={() => {
                setDepartmentFilter('');
                setAppliedDepartment('');
              }}
            >
              Clear
            </button>
          </form>

          {loading ? <p className="muted">Loading employees...</p> : null}

          {!loading && employees.length === 0 ? (
            <p className="muted">No employees found.</p>
          ) : null}

          {!loading && employees.length > 0 ? (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Employee ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Department</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map((employee) => (
                    <tr key={employee.employee_id}>
                      <td>{employee.employee_id}</td>
                      <td>{employee.employee_name}</td>
                      <td>{employee.email}</td>
                      <td>{employee.department}</td>
                      <td>{employee.employment_status}</td>
                      <td>
                        <button
                          type="button"
                          className="secondary"
                          onClick={() => startEdit(employee)}
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
};

export default EmployeesPage;
