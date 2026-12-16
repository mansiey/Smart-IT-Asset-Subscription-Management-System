import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  BILLING_CYCLES,
  SUBSCRIPTION_CATEGORIES,
  SUBSCRIPTION_STATUSES,
  getSubscriptionById,
  renewSubscription,
  updateSubscription,
} from '../api/subscriptions';

const SubscriptionDetailPage = () => {
  const { id } = useParams();
  const [subscription, setSubscription] = useState(null);
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadSubscription = async () => {
    setLoading(true);
    setError('');

    try {
      const data = await getSubscriptionById(id);
      setSubscription(data);
      setForm({
        subscription_name: data.subscription_name,
        service_provider: data.service_provider,
        subscription_category: data.subscription_category,
        subscription_cost: data.subscription_cost,
        billing_cycle: data.billing_cycle,
        subscription_start_date: data.subscription_start_date,
        next_renewal_date: data.next_renewal_date,
        total_licenses: data.total_licenses,
        used_licenses: data.used_licenses,
        subscription_status: data.subscription_status,
        auto_renewal: data.auto_renewal ? 'true' : 'false',
        notes: data.notes || '',
      });
    } catch (err) {
      setSubscription(null);
      setForm(null);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSubscription();
  }, [id]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleUpdate = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const updated = await updateSubscription(id, {
        ...form,
        subscription_cost: Number(form.subscription_cost),
        total_licenses: Number(form.total_licenses),
        used_licenses: Number(form.used_licenses),
        auto_renewal: form.auto_renewal === 'true',
      });
      setSubscription(updated);
      setSuccess('Subscription updated');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleRenew = async () => {
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const updated = await renewSubscription(id);
      setSubscription(updated);
      setForm((current) => ({
        ...current,
        next_renewal_date: updated.next_renewal_date,
      }));
      setSuccess(`Renewed. Next renewal date is ${updated.next_renewal_date}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="muted">Loading subscription...</p>;
  }

  if (!subscription || !form) {
    return (
      <section>
        <p>
          <Link to="/subscriptions">Back to subscriptions</Link>
        </p>
        {error ? <p className="banner error">{error}</p> : <p className="muted">Subscription not found.</p>}
      </section>
    );
  }

  return (
    <section>
      <p>
        <Link to="/subscriptions">Back to subscriptions</Link>
      </p>
      <h1>{subscription.subscription_name}</h1>
      <p className="muted">
        {subscription.service_provider} · {subscription.subscription_status} · utilization{' '}
        {Number(subscription.license_utilization).toFixed(0)}%
      </p>

      {error ? <p className="banner error">{error}</p> : null}
      {success ? <p className="banner success">{success}</p> : null}

      <div className="grid">
        <form className="card" onSubmit={handleUpdate}>
          <h2>Subscription details</h2>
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
            Status
            <select
              name="subscription_status"
              value={form.subscription_status}
              onChange={handleChange}
            >
              {SUBSCRIPTION_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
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
          <button type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </form>

        <div className="card">
          <h2>Renewal</h2>
          <p>Next renewal date: {subscription.next_renewal_date}</p>
          <p className="muted">
            Renewal moves the date by the billing cycle using calendar months, not a fixed number of days.
            Auto-renewal is informational only.
          </p>
          {subscription.subscription_status === 'Active' ? (
            <button type="button" onClick={handleRenew} disabled={saving}>
              Renew subscription
            </button>
          ) : (
            <p className="muted">Only active subscriptions can be renewed.</p>
          )}
        </div>
      </div>
    </section>
  );
};

export default SubscriptionDetailPage;
