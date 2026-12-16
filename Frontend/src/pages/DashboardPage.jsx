import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getDashboardExpenses, getDashboardSummary, getUpcomingRenewals } from '../api/dashboard';
import './DashboardPage.css';

const formatInr = (value) =>
  `₹${Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

const BarList = ({ items, labelKey, valueKey, formatValue }) => {
  const max = Math.max(...items.map((item) => Number(item[valueKey]) || 0), 1);

  if (items.length === 0) {
    return <p className="muted">No data yet.</p>;
  }

  return (
    <div>
      {items.map((item) => (
        <div className="bar-row" key={item[labelKey]}>
          <span>{item[labelKey]}</span>
          <div className="bar-track">
            <div
              className="bar-fill"
              style={{ width: `${(Number(item[valueKey]) / max) * 100}%` }}
            />
          </div>
          <span>{formatValue ? formatValue(item[valueKey]) : item[valueKey]}</span>
        </div>
      ))}
    </div>
  );
};

const DashboardPage = () => {
  const [summary, setSummary] = useState(null);
  const [expenses, setExpenses] = useState(null);
  const [upcoming, setUpcoming] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      setLoading(true);
      setError('');

      try {
        const [summaryData, expensesData, upcomingData] = await Promise.all([
          getDashboardSummary(),
          getDashboardExpenses(),
          getUpcomingRenewals(),
        ]);
        setSummary(summaryData);
        setExpenses(expensesData);
        setUpcoming(upcomingData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  if (loading) {
    return <p className="muted">Loading dashboard...</p>;
  }

  if (error) {
    return <p className="banner error">{error}</p>;
  }

  const metrics = [
    ['Total IT assets', summary.total_it_assets],
    ['Assigned assets', summary.assigned_assets],
    ['Available assets', summary.available_assets],
    ['Under maintenance', summary.assets_under_maintenance],
    ['Asset purchase value', formatInr(summary.total_it_asset_purchase_value)],
    ['Active subscriptions', summary.active_software_subscriptions],
    ['Monthly subscription spend', formatInr(summary.estimated_monthly_subscription_expenses)],
    ['Annual subscription spend', formatInr(summary.estimated_annual_subscription_expenses)],
    ['Renewing in 30 days', summary.subscriptions_renewing_within_30_days],
    ['Warranty expiring in 30 days', summary.assets_with_warranty_expiring_within_30_days],
    ['Unused licenses', summary.total_unused_software_licenses],
    ['Monthly unused license cost', formatInr(summary.estimated_monthly_unused_license_cost)],
  ];

  return (
    <section>
      <h1>Technology Management Dashboard</h1>
      <p className="muted">
        Figures are calculated from the database using Indian Standard Time ({summary.timezone}).
        Window: {summary.as_of_date} to {summary.window_end_date}.
      </p>

      <div className="metrics-grid">
        {metrics.map(([label, value]) => (
          <article className="metric-card" key={label}>
            <p>{label}</p>
            <strong>{value}</strong>
          </article>
        ))}
      </div>

      <div className="dashboard-panels">
        <div className="card">
          <h2>Subscription expenses by category</h2>
          <BarList
            items={expenses.subscription_expenses_by_category}
            labelKey="category"
            valueKey="monthly_equivalent"
            formatValue={formatInr}
          />
        </div>
        <div className="card">
          <h2>IT assets by status</h2>
          <BarList
            items={expenses.it_asset_distribution_by_status}
            labelKey="status"
            valueKey="count"
          />
        </div>
      </div>

      <div className="dashboard-panels">
        <div className="card">
          <h2>Upcoming renewals (30 days)</h2>
          {upcoming.upcoming_renewals.length === 0 ? (
            <p className="muted">No active subscriptions renewing in this window.</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Subscription</th>
                    <th>Provider</th>
                    <th>Renewal date</th>
                    <th>Cost</th>
                  </tr>
                </thead>
                <tbody>
                  {upcoming.upcoming_renewals.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <Link to={`/subscriptions/${item.id}`}>{item.subscription_name}</Link>
                      </td>
                      <td>{item.service_provider}</td>
                      <td>{item.next_renewal_date}</td>
                      <td>{formatInr(item.subscription_cost)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <h2>Warranty expiry (30 days)</h2>
          {upcoming.warranty_expiry.length === 0 ? (
            <p className="muted">No non-retired assets with warranty expiring in this window.</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Asset ID</th>
                    <th>Name</th>
                    <th>Status</th>
                    <th>Warranty expiry</th>
                  </tr>
                </thead>
                <tbody>
                  {upcoming.warranty_expiry.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <Link to={`/assets/${item.id}`}>{item.asset_code}</Link>
                      </td>
                      <td>{item.asset_name}</td>
                      <td>{item.asset_status}</td>
                      <td>{item.warranty_expiry_date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default DashboardPage;
