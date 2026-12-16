import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ASSET_CATEGORIES, createAsset } from '../api/assets';

const EMPTY_FORM = {
  asset_code: '',
  asset_name: '',
  asset_category: 'Laptop',
  brand: '',
  model: '',
  serial_number: '',
  purchase_date: '',
  purchase_price: '',
  warranty_expiry_date: '',
  notes: '',
};

const AssetCreatePage = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');

    try {
      const created = await createAsset({
        ...form,
        purchase_price: Number(form.purchase_price),
      });
      navigate(`/assets/${created.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section>
      <p>
        <Link to="/assets">Back to assets</Link>
      </p>
      <h1>Register IT asset</h1>
      <p className="muted">New assets are saved as Available.</p>

      {error ? <p className="banner error">{error}</p> : null}

      <form className="card form-narrow" onSubmit={handleSubmit}>
        <label>
          Asset ID
          <input name="asset_code" value={form.asset_code} onChange={handleChange} required />
        </label>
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
          Additional notes
          <textarea name="notes" rows="3" value={form.notes} onChange={handleChange} />
        </label>

        <div className="actions">
          <button type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Create asset'}
          </button>
          <Link to="/assets" className="button-link">
            Cancel
          </Link>
        </div>
      </form>
    </section>
  );
};

export default AssetCreatePage;
