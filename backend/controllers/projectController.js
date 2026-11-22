/**
 * Projects Controller
 * Handles CRUD operations for portfolio showcase projects
 */
const { query } = require('../config/db');

// Fallback projects in case database is in the middle of initial setup
const FALLBACK_PROJECTS = [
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
    sort_order: 1,
    created_at: new Date().toISOString(),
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
    sort_order: 2,
    created_at: new Date().toISOString(),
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
    sort_order: 3,
    created_at: new Date().toISOString(),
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
    sort_order: 4,
    created_at: new Date().toISOString(),
  }
];

/**
 * Helper to normalize tech_stack into array
 */
const formatTechStack = (tech) => {
  if (!tech) return [];
  if (Array.isArray(tech)) return tech.map(t => String(t).trim()).filter(Boolean);
  if (typeof tech === 'string') {
    return tech.split(',').map(t => t.trim()).filter(Boolean);
  }
  return [];
};

/**
 * @route GET /api/projects
 * @desc Get all projects (public), optional ?category= filter
 */
const getProjects = async (req, res, next) => {
  try {
    const { category } = req.query;
    let sql = 'SELECT * FROM projects';
    const params = [];

    if (category && category !== 'All') {
      sql += ' WHERE LOWER(category) = LOWER($1)';
      params.push(category);
    }

    sql += ' ORDER BY sort_order ASC, featured DESC, created_at DESC';

    try {
      const result = await query(sql, params);
      if (result.rows.length > 0) {
        return res.status(200).json({
          success: true,
          count: result.rows.length,
          data: result.rows,
        });
      }
    } catch (dbErr) {
      console.warn('⚠️ DB query failed or table not seeded yet. Falling back to default project dataset:', dbErr.message);
    }

    // Return fallback list filtered if needed
    let fallback = FALLBACK_PROJECTS;
    if (category && category !== 'All') {
      fallback = fallback.filter(p => p.category.toLowerCase().includes(category.toLowerCase()));
    }

    return res.status(200).json({
      success: true,
      count: fallback.length,
      data: fallback,
      is_fallback: true,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route GET /api/projects/:id
 * @desc Get single project by ID
 */
const getProjectById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await query('SELECT * FROM projects WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      // Check fallback
      const fallbackItem = FALLBACK_PROJECTS.find(p => p.id === parseInt(id, 10));
      if (fallbackItem) {
        return res.status(200).json({ success: true, data: fallbackItem });
      }
      return res.status(404).json({
        success: false,
        message: `Project with ID ${id} not found.`,
      });
    }

    return res.status(200).json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route POST /api/projects
 * @desc Create a new project (Admin only)
 */
const createProject = async (req, res, next) => {
  try {
    const {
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
    } = req.body;

    if (!title || !category || !description) {
      return res.status(400).json({
        success: false,
        message: 'Title, category, and description are required fields.',
      });
    }

    const formattedTech = formatTechStack(tech_stack);

    const sql = `
      INSERT INTO projects (
        title, category, description, problem_solved,
        tech_stack, image_url, live_url, github_url,
        featured, sort_order
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *;
    `;

    const params = [
      title.trim(),
      category.trim(),
      description.trim(),
      problem_solved ? problem_solved.trim() : null,
      formattedTech,
      image_url ? image_url.trim() : null,
      live_url ? live_url.trim() : null,
      github_url ? github_url.trim() : null,
      Boolean(featured),
      parseInt(sort_order || '0', 10),
    ];

    const result = await query(sql, params);

    return res.status(201).json({
      success: true,
      message: 'Project created successfully.',
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route PUT /api/projects/:id
 * @desc Update an existing project (Admin only)
 */
const updateProject = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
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
    } = req.body;

    // Check if project exists
    const checkRes = await query('SELECT * FROM projects WHERE id = $1', [id]);
    if (checkRes.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Project with ID ${id} not found.`,
      });
    }

    const existing = checkRes.rows[0];
    const formattedTech = tech_stack !== undefined ? formatTechStack(tech_stack) : existing.tech_stack;

    const sql = `
      UPDATE projects
      SET
        title = $1,
        category = $2,
        description = $3,
        problem_solved = $4,
        tech_stack = $5,
        image_url = $6,
        live_url = $7,
        github_url = $8,
        featured = $9,
        sort_order = $10,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $11
      RETURNING *;
    `;

    const params = [
      title !== undefined ? title.trim() : existing.title,
      category !== undefined ? category.trim() : existing.category,
      description !== undefined ? description.trim() : existing.description,
      problem_solved !== undefined ? problem_solved.trim() : existing.problem_solved,
      formattedTech,
      image_url !== undefined ? image_url.trim() : existing.image_url,
      live_url !== undefined ? live_url.trim() : existing.live_url,
      github_url !== undefined ? github_url.trim() : existing.github_url,
      featured !== undefined ? Boolean(featured) : existing.featured,
      sort_order !== undefined ? parseInt(sort_order, 10) : existing.sort_order,
      id,
    ];

    const result = await query(sql, params);

    return res.status(200).json({
      success: true,
      message: 'Project updated successfully.',
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route DELETE /api/projects/:id
 * @desc Delete project (Admin only)
 */
const deleteProject = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await query('DELETE FROM projects WHERE id = $1 RETURNING id', [id]);

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: `Project with ID ${id} not found.`,
      });
    }

    return res.status(200).json({
      success: true,
      message: `Project ${id} deleted successfully.`,
      id: parseInt(id, 10),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
};
