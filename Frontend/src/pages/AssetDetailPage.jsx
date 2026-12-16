import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ASSET_CATEGORIES,
  ASSET_STATUSES,
  assignAsset,
  getAssetById,
  unassignAsset,
  updateAsset,
} from '../api/assets';
import { getEmployees } from '../api/employees';

const AssetDetailPage = () => {
  const { id } = useParams();
  const [asset, setAsset] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState(null);
  const [assignTo, setAssignTo] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadAsset = async () => {
    setLoading(true);
    setError('');

    try {
      const data = await getAssetById(id);
      setAsset(data);
      setForm({
        asset_name: data.asset_name,
        asset_category: data.asset_category,
        brand: data.brand,
        model: data.model,
        serial_number: data.serial_number,
        purchase_date: data.purchase_date,
        purchase_price: data.purchase_price,
        warranty_expiry_date: data.warranty_expiry_date,
        asset_status: data.asset_status,
        notes: data.notes || '',
      });
    } catch (err) {
      setAsset(null);
      setForm(null);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAsset();
  }, [id]);

  useEffect(() => {
    getEmployees()
      .then((data) => setEmployees(Array.isArray(data) ? data : []))
      .catch(() => setEmployees([]));
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const assignedEmployee = employees.find(
    (employee) => employee.id === asset?.assigned_employee_id
  );

  const activeEmployees = employees.filter(
    (employee) => employee.employment_status === 'Active'
  );

  const handleUpdate = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const updated = await updateAsset(id, {
        ...form,
        purchase_price: Number(form.purchase_price),
      });
      setAsset(updated);
      setSuccess('Asset updated');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleAssign = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const updated = await assignAsset(id, assignTo);
      setAsset(updated);
      setForm((current) => ({ ...current, asset_status: updated.asset_status }));
      setAssignTo('');
      setSuccess('Asset assigned');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleUnassign = async () => {
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const updated = await unassignAsset(id);
      setAsset(updated);
      setForm((current) => ({ ...current, asset_status: updated.asset_status }));
      setSuccess('Asset unassigned');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="muted">Loading asset...</p>;
  }

  if (!asset || !form) {
    return (
      <section>
        <p>
          <Link to="/assets">Back to assets</Link>
        </p>
        {error ? <p className="banner error">{error}</p> : <p className="muted">Asset not found.</p>}
      </section>
    );
  }

  return (
    <section>
      <p>
        <Link to="/assets">Back to assets</Link>
      </p>
      <h1>{asset.asset_name}</h1>
      <p className="muted">
        {asset.asset_code} · {asset.asset_status}
      </p>

      {error ? <p className="banner error">{error}</p> : null}
      {success ? <p className="banner success">{success}</p> : null}

      <div className="grid">
        <form className="card" onSubmit={handleUpdate}>
          <h2>Asset details</h2>
          <label>
            Asset name
            <input name="asset_name" value={form.asset_name} onChange={handleChange} required />
          </label>
          <label>
            Category
            <select name="asset_category" value={form.asset_category} onChange={handleChange}>
              {ASSET_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>
          <label>
            Brand
            <input name="brand" value={form.brand} onChange={handleChange} required />
          </label>
          <label>
            Model
            <input name="model" value={form.model} onChange={handleChange} required />
          </label>
          <label>
            Serial number
            <input name="serial_number" value={form.serial_number} onChange={handleChange} required />
          </label>
          <label>
            Purchase date
            <input
              type="date"
              name="purchase_date"
              value={form.purchase_date}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            Purchase price (INR)
            <input
              type="number"
              min="0.01"
              step="0.01"
              name="purchase_price"
              value={form.purchase_price}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            Warranty expiry date
            <input
              type="date"
              name="warranty_expiry_date"
              value={form.warranty_expiry_date}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            Status
            <select name="asset_status" value={form.asset_status} onChange={handleChange}>
              {ASSET_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>
          <label>
            Additional notes
            <textarea name="notes" rows="3" value={form.notes} onChange={handleChange} />
          </label>
          <button type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </form>

        <div className="card">
          <h2>Assignment</h2>
          <p>
            Assigned to:{' '}
            {assignedEmployee
              ? `${assignedEmployee.employee_id} (${assignedEmployee.employee_name})`
              : 'None'}
          </p>

          {asset.asset_status === 'Available' ? (
            <form onSubmit={handleAssign}>
              <label>
                Active employee
                <select
                  value={assignTo}
                  onChange={(event) => setAssignTo(event.target.value)}
                  required
                >
                  <option value="">Select employee</option>
                  {activeEmployees.map((employee) => (
                    <option key={employee.id} value={employee.employee_id}>
                      {employee.employee_id} — {employee.employee_name}
                    </option>
                  ))}
                </select>
              </label>
              <button type="submit" disabled={saving || !assignTo}>
                Assign asset
              </button>
            </form>
          ) : null}

          {asset.assigned_employee_id ? (
            <div className="actions">
              <button type="button" className="secondary" onClick={handleUnassign} disabled={saving}>
                Unassign
              </button>
            </div>
          ) : null}

          {asset.asset_status === 'Under Maintenance' || asset.asset_status === 'Retired' ? (
            <p className="muted">This asset cannot be assigned in its current status.</p>
          ) : null}
        </div>
      </div>
    </section>
  );
};

export default AssetDetailPage;
