/**
 * Main Portfolio Application Logic
 * Yechale Embiale - Full-Stack Web & Mobile App Developer
 */

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initMobileNav();
  initProjectsSection();
  initContactForm();
  initCvModal();
  initScrollSpy();
});

// ============================================================================
// THEME MANAGEMENT (Dark / Light Mode)
// ============================================================================
function initTheme() {
  const themeToggleBtn = document.getElementById('theme-toggle-btn');
  const themeIconSun = document.getElementById('theme-icon-sun');
  const themeIconMoon = document.getElementById('theme-icon-moon');

  // Check saved preference or system preference
  const savedTheme = localStorage.getItem('yechale_theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

  if (savedTheme === 'light' || (!savedTheme && !prefersDark)) {
    applyTheme('light');
  } else {
    applyTheme('dark');
  }

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const isLight = document.documentElement.classList.contains('light');
      applyTheme(isLight ? 'dark' : 'light');
    });
  }

  function applyTheme(theme) {
    if (theme === 'light') {
      document.documentElement.classList.add('light');
      localStorage.setItem('yechale_theme', 'light');
      if (themeIconSun) themeIconSun.classList.add('hidden');
      if (themeIconMoon) themeIconMoon.classList.remove('hidden');
    } else {
      document.documentElement.classList.remove('light');
      localStorage.setItem('yechale_theme', 'dark');
      if (themeIconSun) themeIconSun.classList.remove('hidden');
      if (themeIconMoon) themeIconMoon.classList.add('hidden');
    }
  }
}

// ============================================================================
// MOBILE NAVIGATION DRAWER
// ============================================================================
function initMobileNav() {
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenuDrawer = document.getElementById('mobile-menu-drawer');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

  if (!mobileMenuBtn || !mobileMenuDrawer) return;

  mobileMenuBtn.addEventListener('click', () => {
    mobileMenuDrawer.classList.toggle('hidden');
  });

  mobileNavLinks.forEach((link) => {
    link.addEventListener('click', () => {
      mobileMenuDrawer.classList.add('hidden');
    });
  });
}

// ============================================================================
// PROJECTS SHOWCASE & MODAL
// ============================================================================
let allLoadedProjects = [];
let activeCategory = 'All';

async function initProjectsSection() {
  const container = document.getElementById('projects-grid');
  const filterButtons = document.querySelectorAll('.filter-btn');

  // Filter button handlers
  filterButtons.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      filterButtons.forEach((b) => b.classList.remove('active'));
      e.currentTarget.classList.add('active');
      activeCategory = e.currentTarget.getAttribute('data-category') || 'All';
      renderProjects(activeCategory);
    });
  });

  // Fetch projects from backend API
  await fetchProjects();
}

async function fetchProjects() {
  const container = document.getElementById('projects-grid');
  if (!container) return;

  try {
    container.innerHTML = `
      <div class="col-span-full py-16 flex flex-col items-center justify-center text-slate-400">
        <svg class="animate-spin h-10 w-10 text-cyan-500 mb-4" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
        </svg>
        <p class="font-mono text-sm tracking-wide">Loading architecture portfolio from API...</p>
      </div>
    `;

    const res = await API.getProjects();
    allLoadedProjects = res.data || [];
    renderProjects(activeCategory);
  } catch (error) {
    console.error('Failed to load projects from API, using fallback data:', error);
    // Fallback bundled projects if backend is temporarily offline
    allLoadedProjects = [
      {
        id: 1,
        title: 'Smart Class Scheduler',
        category: 'Mobile',
        description: 'An automated, intelligent scheduling and timetable distribution platform engineered for higher education institutions, resolving lecture conflicts and syncing changes to mobile devices.',
        problem_solved: 'University departments suffered from manual timetable compilation which frequently resulted in double-booked lecture halls, instructor scheduling clashes, and delayed room assignment announcements. Architected a constraint-satisfaction conflict detection engine paired with a reactive Flutter mobile application featuring offline calendar caching and instant timetable synchronization.',
        tech_stack: ['Flutter', 'Dart', 'Node.js', 'Express', 'CodeIgniter', 'PostgreSQL'],
        image_url: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=80',
        live_url: 'https://smart-class-scheduler.demo.yechale.dev',
        github_url: 'https://github.com/yechale/smart-class-scheduler',
        featured: true,
      },
      {
        id: 2,
        title: 'Student & Hospital Management System',
        category: 'Web/Full-Stack',
        description: 'An integrated institutional enterprise management system unifying clinic healthcare operations, electronic health records (EHR), and student academic lifecycle tracking with strict RBAC.',
        problem_solved: 'Paper-based clinical visit recording and disconnected student registrar systems caused privacy vulnerabilities and lengthy wait times. Modeled a 3NF normalized PostgreSQL schema with indexed audit trails, role-based access control (Doctor, Nurse, Registrar, Admin), and secure patient record lookups that curtailed record retrieval latency by over 65%.',
        tech_stack: ['CodeIgniter', 'PHP', 'PostgreSQL', 'JavaScript', 'Bootstrap', 'REST APIs'],
        image_url: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1200&q=80',
        live_url: 'https://hospital-system.demo.yechale.dev',
        github_url: 'https://github.com/yechale/student-hospital-system',
        featured: true,
      },
      {
        id: 3,
        title: 'REST API & RBAC Starter Kit',
        category: 'Web/Full-Stack',
        description: 'A high-throughput, enterprise-ready RESTful backend scaffolding with JWT authentication, refresh token rotation, hierarchical role-based permissions, and automated schema migration.',
        problem_solved: 'Development teams frequently rebuild authentication from scratch with security oversights like unhashed credentials, missing rate-limits, or flawed token invalidation. Engineered a secure microservice-ready boilerplate implementing parameter sanitization, brute-force protection, connection pooling, and automated API documentation that passed load tests at 2,500+ requests/sec.',
        tech_stack: ['Node.js', 'Express.js', 'PostgreSQL', 'JWT', 'Bcrypt', 'Jest'],
        image_url: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80',
        live_url: 'https://api-rbac-starter.demo.yechale.dev/docs',
        github_url: 'https://github.com/yechale/nodejs-rest-rbac-starter',
        featured: true,
      },
      {
        id: 4,
        title: 'AgriLogistics Cross-Platform Tracker',
        category: 'Mobile',
        description: 'A cross-platform mobile delivery and fleet management system providing real-time GPS telemetry, route dispatching, and offline delivery verification for supply chain operations.',
        problem_solved: 'Logistics drivers operating in rural supply corridors faced sporadic network connectivity, leading to lost delivery records and dispatch delays. Developed an offline-first SQLite synchronization engine with Flutter, seamlessly uploading buffered consignment data to a PostgreSQL backend whenever cellular connectivity resumes.',
        tech_stack: ['Flutter', 'Dart', 'Node.js', 'WebSockets', 'PostgreSQL', 'Google Maps API'],
        image_url: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&q=80',
        live_url: 'https://agrilogistics.demo.yechale.dev',
        github_url: 'https://github.com/yechale/agrilogistics-tracker',
        featured: false,
      }
    ];
    renderProjects(activeCategory);
  }
}

function renderProjects(category) {
  const container = document.getElementById('projects-grid');
  if (!container) return;

  const filtered = category === 'All'
    ? allLoadedProjects
    : allLoadedProjects.filter(p => {
        if (!p.category) return false;
        if (category === 'Mobile') return p.category.toLowerCase().includes('mobile');
        if (category === 'Web/Full-Stack') return p.category.toLowerCase().includes('web') || p.category.toLowerCase().includes('full-stack');
        return p.category.toLowerCase().includes(category.toLowerCase());
      });

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="col-span-full py-16 text-center text-slate-400">
        <p class="text-base font-medium">No projects found in this category.</p>
        <button class="mt-4 px-4 py-2 text-sm bg-cyan-600/20 text-cyan-400 rounded-lg hover:bg-cyan-600/30 transition-all" onclick="document.querySelector('[data-category=All]').click()">
          Show All Projects
        </button>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map((project) => {
    const techTags = Array.isArray(project.tech_stack)
      ? project.tech_stack
      : (typeof project.tech_stack === 'string' ? project.tech_stack.split(',') : []);

    const image = project.image_url || 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80';

    return `
      <div class="glass-panel rounded-2xl overflow-hidden flex flex-col group transition-all duration-300 hover:-translate-y-1">
        <!-- Thumbnail -->
        <div class="relative h-52 w-full overflow-hidden bg-slate-800">
          <img 
            src="${image}" 
            alt="${project.title}"
            loading="lazy"
            class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onerror="this.src='https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80'"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent"></div>
          
          <!-- Category & Featured Badges -->
          <div class="absolute top-3 left-3 flex gap-2 flex-wrap">
            <span class="px-2.5 py-1 text-xs font-semibold rounded-full bg-slate-900/90 text-cyan-400 border border-cyan-500/30 backdrop-blur-md">
              ${project.category}
            </span>
            ${project.featured ? `
              <span class="px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-950/90 text-emerald-400 border border-emerald-500/30 backdrop-blur-md flex items-center gap-1">
                ★ Featured
              </span>
            ` : ''}
          </div>
        </div>

        <!-- Body -->
        <div class="p-6 flex-1 flex flex-col justify-between">
          <div>
            <h3 class="text-xl font-bold text-white group-hover:text-cyan-400 transition-colors mb-2">
              ${project.title}
            </h3>
            <p class="text-slate-400 text-sm leading-relaxed mb-4 line-clamp-3">
              ${project.description}
            </p>

            <!-- Tech Stack Tags -->
            <div class="flex flex-wrap gap-1.5 mb-6">
              ${techTags.slice(0, 5).map(tag => `
                <span class="px-2.5 py-0.5 text-xs rounded-md bg-slate-800/80 text-slate-300 border border-slate-700/60 font-mono">
                  ${tag.trim()}
                </span>
              `).join('')}
              ${techTags.length > 5 ? `
                <span class="px-2 py-0.5 text-xs rounded-md bg-slate-800/80 text-cyan-400 border border-slate-700/60 font-mono">
                  +${techTags.length - 5}
                </span>
              ` : ''}
            </div>
          </div>

          <!-- Actions -->
          <div class="pt-4 border-t border-slate-800/80 flex items-center justify-between gap-3">
            <button 
              type="button" 
              class="px-3.5 py-2 text-xs font-semibold rounded-lg bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500 hover:text-slate-950 border border-cyan-500/30 transition-all flex items-center gap-1.5"
              onclick="openProjectModal(${project.id})"
            >
              <span>Architecture & Solution</span>
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
            </button>

            <div class="flex items-center gap-2">
              ${project.github_url ? `
                <a 
                  href="${project.github_url}" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  class="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                  title="GitHub Repository"
                >
                  <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"></path></svg>
                </a>
              ` : ''}
              ${project.live_url ? `
                <a 
                  href="${project.live_url}" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  class="p-2 rounded-lg bg-cyan-600/20 hover:bg-cyan-600 text-cyan-300 hover:text-white transition-colors"
                  title="Live Demo"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg>
                </a>
              ` : ''}
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// Modal handling
window.openProjectModal = (projectId) => {
  const project = allLoadedProjects.find(p => p.id === projectId);
  if (!project) return;

  const modal = document.getElementById('project-detail-modal');
  const modalContent = document.getElementById('modal-project-content');
  if (!modal || !modalContent) return;

  const techTags = Array.isArray(project.tech_stack)
    ? project.tech_stack
    : (typeof project.tech_stack === 'string' ? project.tech_stack.split(',') : []);

  modalContent.innerHTML = `
    <!-- Modal Header -->
    <div class="flex items-start justify-between border-b border-slate-800 pb-4 mb-6">
      <div>
        <div class="flex items-center gap-2 mb-2">
          <span class="px-3 py-1 text-xs font-semibold rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
            ${project.category}
          </span>
          ${project.featured ? `
            <span class="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              Featured Solution
            </span>
          ` : ''}
        </div>
        <h2 class="text-2xl sm:text-3xl font-extrabold text-white">${project.title}</h2>
      </div>
      <button 
        type="button" 
        class="text-slate-400 hover:text-white p-2 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors"
        onclick="closeProjectModal()"
      >
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
      </button>
    </div>

    <!-- Modal Body -->
    <div class="space-y-6 text-slate-300">
      <!-- Media preview if available -->
      ${project.image_url ? `
        <div class="rounded-xl overflow-hidden max-h-72 w-full border border-slate-800">
          <img src="${project.image_url}" alt="${project.title}" class="w-full h-full object-cover" />
        </div>
      ` : ''}

      <!-- System Overview -->
      <div>
        <h4 class="text-sm font-semibold tracking-wider uppercase text-cyan-400 mb-2">System Overview & Scope</h4>
        <p class="leading-relaxed text-slate-300">${project.description}</p>
      </div>

      <!-- Problem & Solution Architectural Breakdown -->
      <div class="p-5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-4">
        <div>
          <h4 class="text-sm font-bold text-rose-400 flex items-center gap-2 mb-1.5">
            <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
            The Engineering Challenge & Bottlenecks
          </h4>
          <p class="text-sm text-slate-300 leading-relaxed">
            ${project.problem_solved || 'Identified critical workflow redundancies, performance bottlenecks, and relational integrity issues within existing manual systems.'}
          </p>
        </div>

        <div class="pt-3 border-t border-slate-800">
          <h4 class="text-sm font-bold text-emerald-400 flex items-center gap-2 mb-1.5">
            <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            Architectural Resolution & Full-Stack Execution
          </h4>
          <p class="text-sm text-slate-300 leading-relaxed">
            Engineered normalized PostgreSQL relational data schemas, robust Express/Node.js or CodeIgniter backend services, and high-performance reactive interfaces ensuring sub-50ms data queries and continuous offline capability.
          </p>
        </div>
      </div>

      <!-- Tech Stack -->
      <div>
        <h4 class="text-sm font-semibold tracking-wider uppercase text-cyan-400 mb-2">Technologies & Architecture</h4>
        <div class="flex flex-wrap gap-2">
          ${techTags.map(tag => `
            <span class="px-3 py-1 rounded-lg bg-slate-800 text-cyan-300 border border-slate-700 font-mono text-xs font-medium">
              ${tag.trim()}
            </span>
          `).join('')}
        </div>
      </div>

      <!-- Action Links -->
      <div class="pt-4 border-t border-slate-800 flex items-center gap-3">
        ${project.live_url ? `
          <a 
            href="${project.live_url}" 
            target="_blank" 
            rel="noopener noreferrer"
            class="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm transition-all flex items-center gap-2 shadow-lg shadow-cyan-500/20"
          >
            <span>Launch Live Demo</span>
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg>
          </a>
        ` : ''}
        ${project.github_url ? `
          <a 
            href="${project.github_url}" 
            target="_blank" 
            rel="noopener noreferrer"
            class="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm transition-all flex items-center gap-2 border border-slate-700"
          >
            <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"></path></svg>
            <span>Inspect Source Code</span>
          </a>
        ` : ''}
      </div>
    </div>
  `;

  modal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
};

window.closeProjectModal = () => {
  const modal = document.getElementById('project-detail-modal');
  if (modal) {
    modal.classList.add('hidden');
    document.body.style.overflow = '';
  }
};

// ============================================================================
// INTERACTIVE CONTACT FORM
// ============================================================================
function initContactForm() {
  const form = document.getElementById('contact-form');
  const submitBtn = document.getElementById('contact-submit-btn');
  const btnText = document.getElementById('contact-btn-text');
  const btnSpinner = document.getElementById('contact-btn-spinner');

  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const sender_name = document.getElementById('sender_name').value.trim();
    const sender_email = document.getElementById('sender_email').value.trim();
    const subject = document.getElementById('subject').value.trim();
    const message = document.getElementById('message').value.trim();

    // Client Validation
    if (!sender_name || sender_name.length < 2) {
      showToast('Please enter your full name (at least 2 characters).', 'error');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!sender_email || !emailRegex.test(sender_email)) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    if (!subject || subject.length < 3) {
      showToast('Please provide a descriptive subject.', 'error');
      return;
    }
    if (!message || message.length < 10) {
      showToast('Please write a message of at least 10 characters.', 'error');
      return;
    }

    // Set loading state
    submitBtn.disabled = true;
    if (btnText) btnText.textContent = 'Transmitting Message...';
    if (btnSpinner) btnSpinner.classList.remove('hidden');

    try {
      const res = await API.submitMessage({
        sender_name,
        sender_email,
        subject,
        message,
      });

      showToast(res.message || 'Thank you! Your message has been sent successfully.', 'success');
      form.reset();
    } catch (error) {
      showToast(error.message || 'Failed to deliver message. Please try again or reach out on LinkedIn/Telegram.', 'error');
    } finally {
      submitBtn.disabled = false;
      if (btnText) btnText.textContent = 'Send Message';
      if (btnSpinner) btnSpinner.classList.add('hidden');
    }
  });
}

// ============================================================================
// CV / RESUME MODAL
// ============================================================================
function initCvModal() {
  const openButtons = document.querySelectorAll('.open-cv-btn');
  const modal = document.getElementById('cv-modal');

  openButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      if (modal) {
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
      }
    });
  });

  window.closeCvModal = () => {
    if (modal) {
      modal.classList.add('hidden');
      document.body.style.overflow = '';
    }
  };
}

// ============================================================================
// SCROLL SPY FOR NAVBAR ACTIVE STATES
// ============================================================================
function initScrollSpy() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    let current = '';
    const scrollY = window.pageYOffset;

    sections.forEach((section) => {
      const sectionHeight = section.offsetHeight;
      const sectionTop = section.offsetTop - 120;
      const sectionId = section.getAttribute('id');

      if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
        current = sectionId;
      }
    });

    navLinks.forEach((link) => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  });
}
