/**
 * Portfolio API Client & State Management
 * Connects Frontend seamlessly with Express / PostgreSQL Backend
 */

// Dynamically determine backend API URL
const getApiBaseUrl = () => {
  const { protocol, hostname, port } = window.location;

  // Local file or VS Code Live Server (e.g. port 5500 / 3000) -> point to local Express API
  if (protocol === 'file:') {
    return 'http://localhost:5000/api';
  }
  const isLocalHost = hostname === 'localhost' || hostname === '127.0.0.1';
  if (isLocalHost && port && port !== '5000') {
    return 'http://localhost:5000/api';
  }

  // On port 5000 locally OR any live production domain (Render, Railway, etc.) -> use same origin
  return '/api';
};

const API_BASE = getApiBaseUrl();
const TOKEN_KEY = 'yechale_portfolio_jwt';
const USER_KEY = 'yechale_portfolio_user';

/**
 * Toast Notification Utility
 */
const showToast = (message, type = 'info', duration = 4000) => {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;

  const iconSvg = {
    success: `<svg class="w-5 h-5 text-emerald-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>`,
    error: `<svg class="w-5 h-5 text-rose-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>`,
    info: `<svg class="w-5 h-5 text-cyan-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>`,
  }[type] || '';

  toast.innerHTML = `
    ${iconSvg}
    <div class="flex-1 text-sm font-medium leading-relaxed">${message}</div>
    <button type="button" class="text-slate-400 hover:text-white shrink-0 ml-2" onclick="this.parentElement.remove()">
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
    </button>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'toastSlideOut 0.25s forwards';
    setTimeout(() => toast.remove(), 250);
  }, duration);
};

/**
 * Token Management
 */
const Auth = {
  getToken() {
    return localStorage.getItem(TOKEN_KEY);
  },
  setToken(token) {
    localStorage.setItem(TOKEN_KEY, token);
  },
  getUser() {
    const raw = localStorage.getItem(USER_KEY);
    try {
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  },
  setUser(user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },
  isAuthenticated() {
    return Boolean(this.getToken());
  },
};

/**
 * Core HTTP Request Wrapper
 */
const request = async (endpoint, options = {}) => {
  const url = `${API_BASE}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  const token = Auth.getToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      if (response.status === 401 && Auth.isAuthenticated()) {
        Auth.logout();
        showToast('Your session has expired. Please sign in again.', 'error');
        if (window.location.pathname.includes('admin')) {
          setTimeout(() => window.location.reload(), 1500);
        }
      }
      throw new Error(data.message || `Request failed with status ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error(`API Error [${endpoint}]:`, error.message);
    throw error;
  }
};

/**
 * Exported API Client Methods
 */
const API = {
  // --- Authentication ---
  async login(username, password) {
    const res = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    if (res.token) {
      Auth.setToken(res.token);
      Auth.setUser(res.admin);
    }
    return res;
  },

  async verifySession() {
    return await request('/auth/verify', { method: 'GET' });
  },

  // --- Projects ---
  async getProjects(category = '') {
    const queryParam = category && category !== 'All' ? `?category=${encodeURIComponent(category)}` : '';
    return await request(`/projects${queryParam}`, { method: 'GET' });
  },

  async getProject(id) {
    return await request(`/projects/${id}`, { method: 'GET' });
  },

  async createProject(projectData) {
    return await request('/projects', {
      method: 'POST',
      body: JSON.stringify(projectData),
    });
  },

  async updateProject(id, projectData) {
    return await request(`/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(projectData),
    });
  },

  async deleteProject(id) {
    return await request(`/projects/${id}`, {
      method: 'DELETE',
    });
  },

  // --- Contact Messages ---
  async submitMessage(messageData) {
    return await request('/messages', {
      method: 'POST',
      body: JSON.stringify(messageData),
    });
  },

  async getMessages(unreadOnly = false) {
    const query = unreadOnly ? '?unread_only=true' : '';
    return await request(`/messages${query}`, { method: 'GET' });
  },

  async markMessageRead(id, isRead = true) {
    return await request(`/messages/${id}/read`, {
      method: 'PATCH',
      body: JSON.stringify({ is_read: isRead }),
    });
  },

  async deleteMessage(id) {
    return await request(`/messages/${id}`, {
      method: 'DELETE',
    });
  },
};

// Global Exposure
window.API = API;
window.Auth = Auth;
window.showToast = showToast;
window.API_BASE = API_BASE;
