const parseResponse = async (response) => {
  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(body.message || 'Request failed');
  }

  return body.data;
};

const toQuery = (params = {}) => {
  const search = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      search.set(key, value);
    }
  });

  const query = search.toString();
  return query ? `?${query}` : '';
};

export const ASSET_CATEGORIES = [
  'Laptop',
  'Desktop',
  'Mobile Phone',
  'Monitor',
  'Networking Equipment',
  'Accessories',
  'Other',
];

export const ASSET_STATUSES = [
  'Available',
  'Assigned',
  'Under Maintenance',
  'Retired',
];

export const getAssets = (params = {}) => {
  return fetch(`/assets${toQuery(params)}`).then(parseResponse);
};

export const getAssetById = (id) => {
  return fetch(`/assets/${encodeURIComponent(id)}`).then(parseResponse);
};

export const createAsset = (payload) => {
  return fetch('/assets', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }).then(parseResponse);
};

export const updateAsset = (id, payload) => {
  return fetch(`/assets/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }).then(parseResponse);
};

export const assignAsset = (id, employeeId) => {
  return fetch(`/assets/${encodeURIComponent(id)}/assign`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ employee_id: employeeId }),
  }).then(parseResponse);
};

export const unassignAsset = (id) => {
  return fetch(`/assets/${encodeURIComponent(id)}/unassign`, {
    method: 'POST',
  }).then(parseResponse);
};
