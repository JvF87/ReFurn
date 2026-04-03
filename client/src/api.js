const API = '/api';

function headers(token) {
  const h = { 'Content-Type': 'application/json' };
  if (token) h['Authorization'] = `Bearer ${token}`;
  return h;
}

function adminHeaders(adminToken) {
  return { 'Content-Type': 'application/json', 'x-admin-token': adminToken };
}

async function handleRes(res) {
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export const api = {
  // Auth
  register: (body) => fetch(`${API}/auth/register`, { method: 'POST', headers: headers(), body: JSON.stringify(body) }).then(handleRes),
  login: (body) => fetch(`${API}/auth/login`, { method: 'POST', headers: headers(), body: JSON.stringify(body) }).then(handleRes),

  // Listings (public)
  getListings: (params) => fetch(`${API}/listings?${new URLSearchParams(params)}`).then(handleRes),
  getListing: (id) => fetch(`${API}/listings/${id}`).then(handleRes),

  // Listings (auth)
  createListing: (formData, token) => fetch(`${API}/listings`, { method: 'POST', headers: { 'Authorization': `Bearer ${token}` }, body: formData }).then(handleRes),
  createGuestListing: (formData) => fetch(`${API}/listings/guest`, { method: 'POST', body: formData }).then(handleRes),
  enquire: (id, body) => fetch(`${API}/listings/${id}/enquire`, { method: 'POST', headers: headers(), body: JSON.stringify(body) }).then(handleRes),

  // User
  getUserListings: (token) => fetch(`${API}/user/listings`, { headers: headers(token) }).then(handleRes),
  acceptOffer: (id, token) => fetch(`${API}/user/listings/${id}/accept`, { method: 'PUT', headers: headers(token) }).then(handleRes),
  declineOffer: (id, token) => fetch(`${API}/user/listings/${id}/decline`, { method: 'PUT', headers: headers(token) }).then(handleRes),
  updateProfile: (body, token) => fetch(`${API}/user/profile`, { method: 'PUT', headers: headers(token), body: JSON.stringify(body) }).then(handleRes),
  changePassword: (body, token) => fetch(`${API}/user/password`, { method: 'PUT', headers: headers(token), body: JSON.stringify(body) }).then(handleRes),

  // Admin
  getAdminStats: (pw) => fetch(`${API}/admin/stats`, { headers: adminHeaders(pw) }).then(handleRes),
  getAdminListings: (pw, status) => fetch(`${API}/admin/listings${status ? `?status=${status}` : ''}`, { headers: adminHeaders(pw) }).then(handleRes),
  updateAdminListing: (id, body, pw) => fetch(`${API}/admin/listings/${id}`, { method: 'PUT', headers: adminHeaders(pw), body: JSON.stringify(body) }).then(handleRes),
};
