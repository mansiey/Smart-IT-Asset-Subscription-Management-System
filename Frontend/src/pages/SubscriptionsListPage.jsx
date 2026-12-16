import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BILLING_CYCLES,
  SUBSCRIPTION_CATEGORIES,
  SUBSCRIPTION_STATUSES,
  getSubscriptions,
} from '../api/subscriptions';

const EMPTY_FILTERS = {
  status: '',
  billing_cycle: '',
  category: '',
};

const formatUtilization = (value) => `${Number(value).toFixed(0)}%`;

const SubscriptionsListPage = () => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [applied, setApplied] = useState(EMPTY_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadSubscriptions = async () => {
      setLoading(true);
      setError('');

      try {
        const data = await getSubscriptions(applied);
        setSubscriptions(Array.isArray(data) ? data : []);
      } catch (err) {
        setSubscriptions([]);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadSubscriptions();
  }, [applied]);

  const handleFilterChange = (event) => {
    const { name, value } = event.target;
    setFilters((current) => ({ ...current, [name]: value }));
  };

  return (
    <section>
      <div className="page-header">
        <div>
          <h1>Subscriptions</h1>
          <p className="muted">Track software and cloud subscriptions. Utilization below 50% is highlighted.</p>
        </div>
        <Link to="/subscriptions/new" className="button-link primary">
          Register subscription
        </Link>
      </div>

      {error ? <p className="banner error">{error}</p> : null}

      <form
        className="card filter-row"
        onSubmit={(event) => {
          event.preventDefault();
          setApplied({ ...filters });
        }}
      >
        <select name="status" value={filters.status} onChange={handleFilterChange}>
          <option value="">All statuses</option>
          {SUBSCRIPTION_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
        <select name="billing_cycle" value={filters.billing_cycle} onChange={handleFilterChange}>
          <option value="">All billing cycles</option>
          {BILLING_CYCLES.map((cycle) => (
            <option key={cycle} value={cycle}>
              {cycle}
            </option>
          ))}
        </select>
        <select name="category" value={filters.category} onChange={handleFilterChange}>
          <option value="">All categories</option>
          {SUBSCRIPTION_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
        <button type="submit">Apply</button>
        <button
          type="button"
          className="secondary"
          onClick={() => {
            setFilters(EMPTY_FILTERS);
            setApplied(EMPTY_FILTERS);
          }}
        >
          Clear
        </button>
      </form>

      <div className="card">
        {loading ? <p className="muted">Loading subscriptions...</p> : null}
        {!loading && subscriptions.length === 0 ? (
          <p className="muted">No subscriptions found.</p>
        ) : null}

        {!loading && subscriptions.length > 0 ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Provider</th>
                  <th>Category</th>
                  <th>Cost</th>
                  <th>Billing cycle</th>
                  <th>Next renewal</th>
                  <th>License utilization</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {subscriptions.map((subscription) => (
                  <tr
                    key={subscription.id}
                    className={subscription.license_utilization < 50 ? 'low-utilization' : ''}
                  >
                    <td>
                      <Link to={`/subscriptions/${subscription.id}`}>
                        {subscription.subscription_name}
                      </Link>
                    </td>
                    <td>{subscription.service_provider}</td>
                    <td>{subscription.subscription_category}</td>
                    <td>₹{subscription.subscription_cost}</td>
                    <td>{subscription.billing_cycle}</td>
                    <td>{subscription.next_renewal_date}</td>
                    <td>{formatUtilization(subscription.license_utilization)}</td>
                    <td>{subscription.subscription_status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>
    </section>
  );
};

export default SubscriptionsListPage;
