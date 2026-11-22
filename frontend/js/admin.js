/**
 * Admin Portal Management Script
 * Handles JWT Auth, Project Management CRUD, and Contact Inquiries Inbox
 */

document.addEventListener('DOMContentLoaded', () => {
  initAdminAuth();
  initTheme();
});

let adminProjects = [];
let adminMessages = [];
let editingProjectId = null;
let viewingMessageId = null;

// ============================================================================
// THEME MANAGEMENT
// ============================================================================
function initTheme() {
  const savedTheme = localStorage.getItem('yechale_theme');
  if (savedTheme === 'light') {
    document.documentElement.classList.add('light');
  }
}

// ============================================================================
// AUTHENTICATION & SESSION
// ============================================================================
async function initAdminAuth() {
  const loginSection = document.getElementById('admin-login-section');
  const dashboardSection = document.getElementById('admin-dashboard-section');
  const loginForm = document.getElementById('admin-login-form');
  const logoutBtn = document.getElementById('admin-logout-btn');
  const loginError = document.getElementById('login-error-msg');

  // Check existing session
  if (Auth.isAuthenticated()) {
    try {
      await API.verifySession();
      showDashboard();
    } catch (_) {
      Auth.logout();
      showLogin();
    }
  } else {
    showLogin();
  }

  // Handle Login submission
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      loginError.classList.add('hidden');

      const username = document.getElementById('admin-username').value.trim();
      const password = document.getElementById('admin-password').value;
      const submitBtn = document.getElementById('login-submit-btn');

      if (!username || !password) {
        loginError.textContent = 'Please enter both username and password.';
        loginError.classList.remove('hidden');
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Authenticating...';

      try {
        const res = await API.login(username, password);
        showToast(`Welcome back, ${res.admin?.username || 'Admin'}!`, 'success');
        showDashboard();
      } catch (err) {
        loginError.textContent = err.message || 'Invalid credentials. Please verify your credentials.';
        loginError.classList.remove('hidden');
        showToast(err.message || 'Login failed', 'error');
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Sign In to Dashboard';
      }
    });
  }

  // Handle Logout
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      Auth.logout();
      showToast('Logged out successfully.', 'info');
      showLogin();
    });
  }

  function showLogin() {
    if (loginSection) loginSection.classList.remove('hidden');
    if (dashboardSection) dashboardSection.classList.add('hidden');
  }

  function showDashboard() {
    if (loginSection) loginSection.classList.add('hidden');
    if (dashboardSection) dashboardSection.classList.remove('hidden');

    const user = Auth.getUser();
    const adminUserBadge = document.getElementById('admin-user-display');
    if (adminUserBadge && user) {
      adminUserBadge.textContent = user.username;
    }

    initDashboardTabs();
    loadDashboardData();
  }
}

// ============================================================================
// DASHBOARD TABS & DATA LOADING
// ============================================================================
function initDashboardTabs() {
  const tabProjectsBtn = document.getElementById('tab-btn-projects');
  const tabMessagesBtn = document.getElementById('tab-btn-messages');
  const tabProjectsContent = document.getElementById('tab-content-projects');
  const tabMessagesContent = document.getElementById('tab-content-messages');

  if (!tabProjectsBtn || !tabMessagesBtn) return;

  tabProjectsBtn.addEventListener('click', () => {
    tabProjectsBtn.classList.add('border-cyan-500', 'text-cyan-400');
    tabProjectsBtn.classList.remove('border-transparent', 'text-slate-400');
    tabMessagesBtn.classList.remove('border-cyan-500', 'text-cyan-400');
    tabMessagesBtn.classList.add('border-transparent', 'text-slate-400');

    tabProjectsContent.classList.remove('hidden');
    tabMessagesContent.classList.add('hidden');
  });

  tabMessagesBtn.addEventListener('click', () => {
    tabMessagesBtn.classList.add('border-cyan-500', 'text-cyan-400');
    tabMessagesBtn.classList.remove('border-transparent', 'text-slate-400');
    tabProjectsBtn.classList.remove('border-cyan-500', 'text-cyan-400');
    tabProjectsBtn.classList.add('border-transparent', 'text-slate-400');

    tabMessagesContent.classList.remove('hidden');
    tabProjectsContent.classList.add('hidden');
  });
}

async function loadDashboardData() {
  await Promise.all([loadProjects(), loadMessages()]);
  updateMetricCounters();
}

function updateMetricCounters() {
  const statProjects = document.getElementById('stat-total-projects');
  const statMessages = document.getElementById('stat-total-messages');
  const statUnread = document.getElementById('stat-unread-messages');
  const unreadBadge = document.getElementById('nav-unread-badge');

  if (statProjects) statProjects.textContent = adminProjects.length;
  if (statMessages) statMessages.textContent = adminMessages.length;

  const unreadCount = adminMessages.filter(m => !m.is_read).length;
  if (statUnread) statUnread.textContent = unreadCount;
  if (unreadBadge) {
    if (unreadCount > 0) {
      unreadBadge.textContent = unreadCount;
      unreadBadge.classList.remove('hidden');
    } else {
      unreadBadge.classList.add('hidden');
    }
  }
}

// ============================================================================
// PROJECTS CRUD MANAGEMENT
// ============================================================================
async function loadProjects() {
  const tbody = document.getElementById('admin-projects-tbody');
  if (!tbody) return;

  try {
    tbody.innerHTML = `<tr><td colspan="6" class="p-8 text-center text-slate-400">Loading projects from PostgreSQL...</td></tr>`;
    const res = await API.getProjects();
    adminProjects = res.data || [];
    renderProjectsTable();
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="6" class="p-8 text-center text-rose-400">Failed to load projects: ${err.message}</td></tr>`;
  }
}

function renderProjectsTable() {
  const tbody = document.getElementById('admin-projects-tbody');
  if (!tbody) return;

  if (adminProjects.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="p-8 text-center text-slate-400">
          No projects found in database. Click "Add New Project" to create one.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = adminProjects.map((proj) => {
    const tech = Array.isArray(proj.tech_stack)
      ? proj.tech_stack.join(', ')
      : proj.tech_stack;

    return `
      <tr class="border-b border-slate-800 hover:bg-slate-800/40 transition-colors">
        <td class="p-4 text-sm font-mono text-slate-400">#${proj.id}</td>
        <td class="p-4">
          <div class="flex items-center gap-3">
            <img 
              src="${proj.image_url || 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=120&q=80'}" 
              alt="${proj.title}"
              class="w-12 h-10 rounded-lg object-cover bg-slate-800 shrink-0 border border-slate-700"
            />
            <div>
              <div class="font-bold text-white text-sm">${proj.title}</div>
              <div class="text-xs text-slate-400 truncate max-w-xs">${tech}</div>
            </div>
          </div>
        </td>
        <td class="p-4">
          <span class="px-2.5 py-1 text-xs font-semibold rounded-md bg-slate-800 text-cyan-400 border border-cyan-500/30">
            ${proj.category}
          </span>
        </td>
        <td class="p-4">
          ${proj.featured ? `
            <span class="px-2 py-0.5 text-xs font-semibold rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              Yes
            </span>
          ` : `
            <span class="text-xs text-slate-500">No</span>
          `}
        </td>
        <td class="p-4 text-xs text-slate-400">
          ${new Date(proj.created_at).toLocaleDateString()}
        </td>
        <td class="p-4 text-right">
          <div class="flex items-center justify-end gap-2">
            <button 
              type="button" 
              class="p-1.5 rounded-lg bg-slate-800 hover:bg-cyan-600/30 text-cyan-400 transition-colors"
              title="Edit Project"
              onclick="openProjectEditModal(${proj.id})"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
            </button>
            <button 
              type="button" 
              class="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-600/30 text-rose-400 transition-colors"
              title="Delete Project"
              onclick="deleteProjectPrompt(${proj.id})"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

// Modal handling for Add / Edit Project
window.openProjectModal = (isEdit = false) => {
  const modal = document.getElementById('project-form-modal');
  const titleElem = document.getElementById('project-modal-title');
  const form = document.getElementById('project-form');

  if (!modal || !form) return;

  if (!isEdit) {
    editingProjectId = null;
    titleElem.textContent = 'Add New Portfolio Project';
    form.reset();
    document.getElementById('proj-featured').checked = false;
    document.getElementById('proj-sort-order').value = 0;
  }

  modal.classList.remove('hidden');
};

window.closeProjectFormModal = () => {
  const modal = document.getElementById('project-form-modal');
  if (modal) modal.classList.add('hidden');
  editingProjectId = null;
};

window.openProjectEditModal = (id) => {
  const project = adminProjects.find(p => p.id === id);
  if (!project) return;

  editingProjectId = id;
  const modal = document.getElementById('project-form-modal');
  const titleElem = document.getElementById('project-modal-title');

  titleElem.textContent = `Edit Project #${id}: ${project.title}`;

  document.getElementById('proj-title').value = project.title || '';
  document.getElementById('proj-category').value = project.category || 'Web/Full-Stack';
  document.getElementById('proj-description').value = project.description || '';
  document.getElementById('proj-problem').value = project.problem_solved || '';
  document.getElementById('proj-tech').value = Array.isArray(project.tech_stack)
    ? project.tech_stack.join(', ')
    : project.tech_stack || '';
  document.getElementById('proj-image').value = project.image_url || '';
  document.getElementById('proj-live').value = project.live_url || '';
  document.getElementById('proj-github').value = project.github_url || '';
  document.getElementById('proj-featured').checked = Boolean(project.featured);
  document.getElementById('proj-sort-order').value = project.sort_order || 0;

  modal.classList.remove('hidden');
};

// Form submission for Add / Edit
document.getElementById('project-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();

  const title = document.getElementById('proj-title').value.trim();
  const category = document.getElementById('proj-category').value;
  const description = document.getElementById('proj-description').value.trim();
  const problem_solved = document.getElementById('proj-problem').value.trim();
  const tech_stack = document.getElementById('proj-tech').value.trim();
  const image_url = document.getElementById('proj-image').value.trim();
  const live_url = document.getElementById('proj-live').value.trim();
  const github_url = document.getElementById('proj-github').value.trim();
  const featured = document.getElementById('proj-featured').checked;
  const sort_order = parseInt(document.getElementById('proj-sort-order').value || '0', 10);

  if (!title || !description) {
    showToast('Please enter both title and description.', 'error');
    return;
  }

  const payload = {
    title,
    category,
    description,
    problem_solved,
    tech_stack,
    image_url,
    live_url,
    github_url,
    featured,
    sort_order,
  };

  const submitBtn = document.getElementById('project-save-btn');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Saving...';

  try {
    if (editingProjectId) {
      await API.updateProject(editingProjectId, payload);
      showToast('Project updated successfully!', 'success');
    } else {
      await API.createProject(payload);
      showToast('New project created successfully!', 'success');
    }

    closeProjectFormModal();
    await loadProjects();
    updateMetricCounters();
  } catch (err) {
    showToast(err.message || 'Operation failed', 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Save Project';
  }
});

// Delete Project
window.deleteProjectPrompt = async (id) => {
  const project = adminProjects.find(p => p.id === id);
  const title = project ? `"${project.title}"` : `Project #${id}`;

  if (!confirm(`Are you sure you want to permanently delete ${title}? This action cannot be undone.`)) {
    return;
  }

  try {
    await API.deleteProject(id);
    showToast(`Project #${id} deleted successfully.`, 'info');
    await loadProjects();
    updateMetricCounters();
  } catch (err) {
    showToast(err.message || 'Failed to delete project', 'error');
  }
};

// ============================================================================
// MESSAGES & INQUIRIES MANAGEMENT
// ============================================================================
async function loadMessages() {
  const tbody = document.getElementById('admin-messages-tbody');
  if (!tbody) return;

  try {
    tbody.innerHTML = `<tr><td colspan="6" class="p-8 text-center text-slate-400">Loading inquiries...</td></tr>`;
    const res = await API.getMessages();
    adminMessages = res.data || [];
    renderMessagesTable();
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="6" class="p-8 text-center text-rose-400">Failed to load messages: ${err.message}</td></tr>`;
  }
}

function renderMessagesTable(filterUnread = false) {
  const tbody = document.getElementById('admin-messages-tbody');
  if (!tbody) return;

  const list = filterUnread ? adminMessages.filter(m => !m.is_read) : adminMessages;

  if (list.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="p-8 text-center text-slate-400">
          No inquiries found.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = list.map((msg) => {
    return `
      <tr class="border-b border-slate-800 hover:bg-slate-800/40 transition-colors ${!msg.is_read ? 'bg-cyan-950/20' : ''}">
        <td class="p-4">
          ${!msg.is_read ? `
            <span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
              ● New
            </span>
          ` : `
            <span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-slate-800 text-slate-400">
              Read
            </span>
          `}
        </td>
        <td class="p-4">
          <div class="font-bold text-white text-sm">${msg.sender_name}</div>
          <a href="mailto:${msg.sender_email}" class="text-xs text-cyan-400 hover:underline">${msg.sender_email}</a>
        </td>
        <td class="p-4 text-sm text-slate-200 font-medium">
          ${msg.subject}
        </td>
        <td class="p-4 text-xs text-slate-400">
          ${new Date(msg.created_at).toLocaleString()}
        </td>
        <td class="p-4 text-right">
          <div class="flex items-center justify-end gap-2">
            <button 
              type="button" 
              class="p-1.5 rounded-lg bg-slate-800 hover:bg-cyan-600/30 text-cyan-400 transition-colors"
              title="View Message"
              onclick="viewMessageModal(${msg.id})"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>
            </button>
            <button 
              type="button" 
              class="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              title="${msg.is_read ? 'Mark as Unread' : 'Mark as Read'}"
              onclick="toggleMessageReadStatus(${msg.id}, ${!msg.is_read})"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            </button>
            <button 
              type="button" 
              class="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-600/30 text-rose-400 transition-colors"
              title="Delete Message"
              onclick="deleteMessagePrompt(${msg.id})"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

// View Message Modal
window.viewMessageModal = async (id) => {
  const msg = adminMessages.find(m => m.id === id);
  if (!msg) return;

  const modal = document.getElementById('message-detail-modal');
  const content = document.getElementById('message-modal-content');
  if (!modal || !content) return;

  // Mark as read automatically when opened
  if (!msg.is_read) {
    try {
      await API.markMessageRead(id, true);
      msg.is_read = true;
      renderMessagesTable();
      updateMetricCounters();
    } catch (_) {}
  }

  content.innerHTML = `
    <div class="border-b border-slate-800 pb-4 mb-4">
      <div class="text-xs text-slate-400 mb-1">${new Date(msg.created_at).toLocaleString()}</div>
      <h3 class="text-xl font-bold text-white mb-2">${msg.subject}</h3>
      <div class="flex items-center justify-between text-sm">
        <div>
          <span class="text-slate-400">From:</span>
          <span class="text-white font-semibold">${msg.sender_name}</span>
          <span class="text-cyan-400">(${msg.sender_email})</span>
        </div>
      </div>
    </div>

    <div class="py-4 text-slate-300 leading-relaxed text-base whitespace-pre-wrap bg-slate-900/60 p-4 rounded-xl border border-slate-800">
      ${msg.message}
    </div>

    <div class="pt-6 border-t border-slate-800 flex items-center justify-between">
      <a 
        href="mailto:${msg.sender_email}?subject=Re: ${encodeURIComponent(msg.subject)}"
        class="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm transition-all flex items-center gap-2"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
        <span>Reply via Email Client</span>
      </a>

      <button 
        type="button" 
        class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-semibold transition-colors"
        onclick="closeMessageModal()"
      >
        Close
      </button>
    </div>
  `;

  modal.classList.remove('hidden');
};

window.closeMessageModal = () => {
  const modal = document.getElementById('message-detail-modal');
  if (modal) modal.classList.add('hidden');
};

window.toggleMessageReadStatus = async (id, newStatus) => {
  try {
    await API.markMessageRead(id, newStatus);
    const msg = adminMessages.find(m => m.id === id);
    if (msg) msg.is_read = newStatus;
    renderMessagesTable();
    updateMetricCounters();
    showToast(`Marked as ${newStatus ? 'read' : 'unread'}.`, 'info');
  } catch (err) {
    showToast(err.message || 'Failed to update message status', 'error');
  }
};

window.deleteMessagePrompt = async (id) => {
  if (!confirm(`Delete message #${id}? This cannot be undone.`)) return;

  try {
    await API.deleteMessage(id);
    adminMessages = adminMessages.filter(m => m.id !== id);
    renderMessagesTable();
    updateMetricCounters();
    showToast('Message deleted.', 'info');
  } catch (err) {
    showToast(err.message || 'Failed to delete message', 'error');
  }
};

// Filter messages by status dropdown
document.getElementById('messages-filter-select')?.addEventListener('change', (e) => {
  const isUnreadOnly = e.target.value === 'unread';
  renderMessagesTable(isUnreadOnly);
});
