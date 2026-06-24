import { supabase } from './supabase';

const API_URL = import.meta.env.VITE_API_URL || '/api';

async function getAuthHeaders() {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.access_token) return { 'Content-Type': 'application/json' };
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${session.access_token}`
  };
}

async function request(method, path, body) {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export const api = {
  get:    (path)        => request('GET', path),
  post:   (path, body)  => request('POST', path, body),
  put:    (path, body)  => request('PUT', path, body),
  patch:  (path, body)  => request('PATCH', path, body),
  delete: (path)        => request('DELETE', path),
};

// Profiles
export const profilesApi = {
  getMe:    ()       => api.get('/api/profiles/me/data'),
  updateMe: (data)   => api.put('/api/profiles/me', data),
  getById:  (id)     => api.get(`/api/profiles/${id}`),
  browse:   (params) => api.get(`/api/profiles?${new URLSearchParams(params)}`),
};

// Projects
export const projectsApi = {
  list:     (params) => api.get(`/api/projects?${new URLSearchParams(params)}`),
  getById:  (id)     => api.get(`/api/projects/${id}`),
  create:   (data)   => api.post('/api/projects', data),
  update:   (id, d)  => api.put(`/api/projects/${id}`, d),
};

// Applications
export const applicationsApi = {
  apply:          (data)            => api.post('/api/applications', data),
  mine:           ()                => api.get('/api/applications/mine'),
  forProject:     (projectId)       => api.get(`/api/applications/project/${projectId}`),
  updateStatus:   (id, status)      => api.patch(`/api/applications/${id}`, { status }),
};

// Skills
export const skillsApi = {
  list: (q) => api.get(`/api/skills${q ? `?q=${q}` : ''}`),
};