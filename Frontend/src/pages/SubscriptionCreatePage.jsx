import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BILLING_CYCLES,
  SUBSCRIPTION_CATEGORIES,
  createSubscription,
} from '../api/subscriptions';

const EMPTY_FORM = {
  subscription_name: '',
  service_provider: '',
  subscription_category: 'Productivity Software',
  subscription_cost: '',
  billing_cycle: 'Monthly',
  subscription_start_date: '',
  next_renewal_date: '',
  total_licenses: '',
  used_licenses: '0',
  auto_renewal: 'false',
  notes: '',
};

const SubscriptionCreatePage = () => {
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
      const created = await createSubscription({
        ...form,
        subscription_cost: Number(form.subscription_cost),
        total_licenses: Number(form.total_licenses),
        used_licenses: Number(form.used_licenses),
        auto_renewal: form.auto_renewal === 'true',
      });
      navigate(`/subscriptions/${created.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section>
      <p>
        <Link to="/subscriptions">Back to subscriptions</Link>
      </p>
      <h1>Register subscription</h1>
      <p className="muted">Cost and purchased licenses must be greater than zero.</p>

      {error ? <p className="banner error">{error}</p> : null}

      <form className="card form-narrow" onSubmit={handleSubmit}>
        <label>
          Subscription name
          <input
            name="subscription_name"
            value={form.subscription_name}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Service provider
          <input
            name="service_provider"
            value={form.service_provider}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Category
          <select
            name="subscription_category"
            value={form.subscription_category}
            onChange={handleChange}
          >
            {SUBSCRIPTION_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>
        <label>
          Subscription cost (INR)
          <input
            type="number"
            min="0.01"
            step="0.01"
            name="subscription_cost"
            value={form.subscription_cost}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Billing cycle
          <select name="billing_cycle" value={form.billing_cycle} onChange={handleChange}>
            {BILLING_CYCLES.map((cycle) => (
              <option key={cycle} value={cycle}>
                {cycle}
              </option>
            ))}
          </select>
        </label>
        <label>
          Start date
          <input
            type="date"
            name="subscription_start_date"
            value={form.subscription_start_date}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Next renewal date
          <input
            type="date"
            name="next_renewal_date"
            value={form.next_renewal_date}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Number of licenses
          <input
            type="number"
            min="1"
            step="1"
            name="total_licenses"
            value={form.total_licenses}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Used licenses
          <input
            type="number"
            min="0"
            step="1"
            name="used_licenses"
            value={form.used_licenses}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Auto-renewal
          <select name="auto_renewal" value={form.auto_renewal} onChange={handleChange}>
            <option value="true">Yes</option>
            <option value="false">No</option>
          </select>
        </label>
        <label>
          Additional notes
          <textarea name="notes" rows="3" value={form.notes} onChange={handleChange} />
        </label>
        <div className="actions">
          <button type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Create subscription'}
          </button>
          <Link to="/subscriptions" className="button-link">
            Cancel
          </Link>
        </div>
      </form>
    </section>
  );
};

export default SubscriptionCreatePage;
