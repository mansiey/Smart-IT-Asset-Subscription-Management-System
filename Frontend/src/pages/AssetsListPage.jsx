import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ASSET_CATEGORIES, ASSET_STATUSES, getAssets } from '../api/assets';
import { getEmployees } from '../api/employees';

const EMPTY_FILTERS = {
  search: '',
  category: '',
  status: '',
  assigned_employee_id: '',
  sort_by: '',
  sort_order: 'desc',
};

const AssetsListPage = () => {
  const [assets, setAssets] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [applied, setApplied] = useState(EMPTY_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const employeeLabel = (id) => {
    if (!id) {
      return '—';
    }

    const employee = employees.find((item) => item.id === id);
    return employee ? `${employee.employee_id} (${employee.employee_name})` : id;
  };

  useEffect(() => {
    getEmployees()
      .then((data) => setEmployees(Array.isArray(data) ? data : []))
      .catch(() => setEmployees([]));
  }, []);

  useEffect(() => {
    const loadAssets = async () => {
      setLoading(true);
      setError('');

      try {
        const data = await getAssets(applied);
        setAssets(Array.isArray(data) ? data : []);
      } catch (err) {
        setAssets([]);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadAssets();
  }, [applied]);

  const handleFilterChange = (event) => {
    const { name, value } = event.target;
    setFilters((current) => ({ ...current, [name]: value }));
  };

  return (
    <section>
      <div className="page-header">
        <div>
          <h1>IT Assets</h1>
          <p className="muted">Search, filter, and open an asset for details.</p>
        </div>
        <Link to="/assets/new" className="button-link primary">
          Register asset
        </Link>
      </div>

      {error ? <p className="banner error">{error}</p> : null}

      <form
        className="card filter-row"
        onSubmit={(event) => {
          event.preventDefault();
          setApplied({ ...filters, search: filters.search.trim() });
        }}
      >
        <input
          name="search"
          placeholder="Search name, asset ID, or serial"
          value={filters.search}
          onChange={handleFilterChange}
        />
        <select name="category" value={filters.category} onChange={handleFilterChange}>
          <option value="">All categories</option>
          {ASSET_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
        <select name="status" value={filters.status} onChange={handleFilterChange}>
          <option value="">All statuses</option>
          {ASSET_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
        <select
          name="assigned_employee_id"
          value={filters.assigned_employee_id}
          onChange={handleFilterChange}
        >
          <option value="">All employees</option>
          {employees.map((employee) => (
            <option key={employee.id} value={employee.employee_id}>
              {employee.employee_id} — {employee.employee_name}
            </option>
          ))}
        </select>
        <select name="sort_by" value={filters.sort_by} onChange={handleFilterChange}>
          <option value="">Sort by</option>
          <option value="purchase_price">Purchase price</option>
          <option value="purchase_date">Purchase date</option>
        </select>
        <select name="sort_order" value={filters.sort_order} onChange={handleFilterChange}>
          <option value="desc">Descending</option>
          <option value="asc">Ascending</option>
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
        {loading ? <p className="muted">Loading assets...</p> : null}
        {!loading && assets.length === 0 ? <p className="muted">No assets found.</p> : null}

        {!loading && assets.length > 0 ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Asset ID</th>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Brand</th>
                  <th>Purchase price</th>
                  <th>Assigned employee</th>
                  <th>Warranty expiry</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {assets.map((asset) => (
                  <tr key={asset.id}>
                    <td>
                      <Link to={`/assets/${asset.id}`}>{asset.asset_code}</Link>
                    </td>
                    <td>{asset.asset_name}</td>
                    <td>{asset.asset_category}</td>
                    <td>{asset.brand}</td>
                    <td>₹{asset.purchase_price}</td>
                    <td>{employeeLabel(asset.assigned_employee_id)}</td>
                    <td>{asset.warranty_expiry_date}</td>
                    <td>{asset.asset_status}</td>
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

export default AssetsListPage;
