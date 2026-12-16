const parseResponse = async (response) => {
  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(body.message || 'Request failed');
  }

  return body.data;
};

export const getDashboardSummary = () => {
  return fetch('/dashboard/summary').then(parseResponse);
};

export const getDashboardExpenses = () => {
  return fetch('/dashboard/expenses').then(parseResponse);
};

export const getUpcomingRenewals = () => {
  return fetch('/dashboard/upcoming-renewals').then(parseResponse);
};
