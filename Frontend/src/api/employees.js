const parseResponse = async (response) => {
  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(body.message || 'Request failed');
  }

  return body.data;
};

export const getEmployees = (department) => {
  const query = department ? `?department=${encodeURIComponent(department)}` : '';
  return fetch(`/employees${query}`).then(parseResponse);
};

export const createEmployee = (payload) => {
  return fetch('/employees', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }).then(parseResponse);
};

export const updateEmployee = (employeeId, payload) => {
  return fetch(`/employees/${encodeURIComponent(employeeId)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }).then(parseResponse);
};
