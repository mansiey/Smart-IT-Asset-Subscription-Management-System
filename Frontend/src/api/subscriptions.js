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

export const SUBSCRIPTION_CATEGORIES = [
  'Productivity Software',
  'Cloud Infrastructure',
  'Artificial Intelligence',
  'Developer Tools',
  'Security',
  'Domain and Hosting',
  'Communication',
  'Other',
];

export const BILLING_CYCLES = ['Monthly', 'Quarterly', 'Half-Yearly', 'Yearly'];
export const SUBSCRIPTION_STATUSES = ['Active', 'Expired', 'Cancelled'];

export const getSubscriptions = (params = {}) => {
  return fetch(`/subscriptions${toQuery(params)}`).then(parseResponse);
};

export const getSubscriptionById = (id) => {
  return fetch(`/subscriptions/${encodeURIComponent(id)}`).then(parseResponse);
};

export const createSubscription = (payload) => {
  return fetch('/subscriptions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }).then(parseResponse);
};

export const updateSubscription = (id, payload) => {
  return fetch(`/subscriptions/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }).then(parseResponse);
};

export const renewSubscription = (id) => {
  return fetch(`/subscriptions/${encodeURIComponent(id)}/renew`, {
    method: 'POST',
  }).then(parseResponse);
};
