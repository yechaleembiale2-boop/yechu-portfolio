-- ============================================================================
-- Database Schema for Yechale Embiale Personal Portfolio
-- Database: PostgreSQL 14+
-- Architect: Senior Full-Stack Software Architect
-- ============================================================================

-- Ensure uuid extension is available if needed
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. ADMINS TABLE
-- Stores administrative credentials for portfolio management
CREATE TABLE IF NOT EXISTS admins (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    email VARCHAR(150),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. PROJECTS TABLE
-- Stores showcase projects with categories, technical breakdown, and links
CREATE TABLE IF NOT EXISTS projects (
    id SERIAL PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    category VARCHAR(50) NOT NULL, -- e.g., 'Mobile', 'Web/Full-Stack'
    description TEXT NOT NULL,
    problem_solved TEXT,
    tech_stack TEXT[] NOT NULL DEFAULT '{}',
    image_url TEXT,
    live_url TEXT,
    github_url TEXT,
    featured BOOLEAN DEFAULT false,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. MESSAGES TABLE
-- Stores incoming inquiries submitted via the portfolio contact form
CREATE TABLE IF NOT EXISTS messages (
    id SERIAL PRIMARY KEY,
    sender_name VARCHAR(100) NOT NULL,
    sender_email VARCHAR(150) NOT NULL,
    subject VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT false,
    reply_sent BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- INDEXES FOR PERFORMANCE OPTIMIZATION
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_projects_category ON projects(category);
CREATE INDEX IF NOT EXISTS idx_projects_featured ON projects(featured);
CREATE INDEX IF NOT EXISTS idx_projects_created_at ON projects(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_is_read ON messages(is_read);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at DESC);

-- ============================================================================
-- AUTOMATIC TIMESTAMP TRIGGER
-- ============================================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS trg_projects_updated_at ON projects;
CREATE TRIGGER trg_projects_updated_at
    BEFORE UPDATE ON projects
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_admins_updated_at ON admins;
CREATE TRIGGER trg_admins_updated_at
    BEFORE UPDATE ON admins
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- SEED DATA
-- Default Admin Account:
-- Username: admin
-- Password: Admin@12345
-- Hash generated with bcryptjs (salt rounds: 10)
-- ============================================================================
INSERT INTO admins (username, password_hash, email)
VALUES (
    'admin',
    '$2a$10$7Z8lRj0V9qW1wNl.Y4fDReuN4q3n2aJvJ1Wf0YQkR1aXf0G2lK2gO', -- Valid bcrypt placeholder (updated via initDb.js)
    'yechale.embiale@gmail.com'
)
ON CONFLICT (username) DO NOTHING;

-- ============================================================================
-- SEED PROJECTS (Real-world Systems engineered by Yechale Embiale)
-- ============================================================================
INSERT INTO projects (title, category, description, problem_solved, tech_stack, image_url, live_url, github_url, featured, sort_order)
VALUES
(
    'Smart Class Scheduler',
    'Mobile',
    'An automated, intelligent scheduling and timetable distribution platform engineered for higher education institutions, resolving lecture conflicts and syncing changes to mobile devices.',
    'University departments suffered from manual timetable compilation which frequently resulted in double-booked lecture halls, instructor scheduling clashes, and delayed room assignment announcements. Architected a constraint-satisfaction conflict detection engine paired with a reactive Flutter mobile application featuring offline calendar caching and instant timetable synchronization.',
    ARRAY['Flutter', 'Dart', 'Node.js', 'Express', 'CodeIgniter', 'PostgreSQL'],
    'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=80',
    'https://smart-class-scheduler.demo.yechale.dev',
    'https://github.com/yechale/smart-class-scheduler',
    true,
    1
),
(
    'Student & Hospital Management System',
    'Web/Full-Stack',
    'An integrated institutional enterprise management system unifying clinic healthcare operations, electronic health records (EHR), and student academic lifecycle tracking with strict RBAC.',
    'Paper-based clinical visit recording and disconnected student registrar systems caused privacy vulnerabilities and lengthy wait times. Modeled a 3NF normalized PostgreSQL schema with indexed audit trails, role-based access control (Doctor, Nurse, Registrar, Admin), and secure patient record lookups that curtailed record retrieval latency by over 65%.',
    ARRAY['CodeIgniter', 'PHP', 'PostgreSQL', 'JavaScript', 'Bootstrap', 'REST APIs'],
    'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1200&q=80',
    'https://hospital-system.demo.yechale.dev',
    'https://github.com/yechale/student-hospital-system',
    true,
    2
),
(
    'REST API & RBAC Starter Kit',
    'Web/Full-Stack',
    'A high-throughput, enterprise-ready RESTful backend scaffolding with JWT authentication, refresh token rotation, hierarchical role-based permissions, and automated schema migration.',
    'Development teams frequently rebuild authentication from scratch with security oversights like unhashed credentials, missing rate-limits, or flawed token invalidation. Engineered a secure microservice-ready boilerplate implementing parameter sanitization, brute-force protection, connection pooling, and automated API documentation that passed load tests at 2,500+ requests/sec.',
    ARRAY['Node.js', 'Express.js', 'PostgreSQL', 'JWT', 'Bcrypt', 'Jest'],
    'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80',
    'https://api-rbac-starter.demo.yechale.dev/docs',
    'https://github.com/yechale/nodejs-rest-rbac-starter',
    true,
    3
),
(
    'AgriLogistics Cross-Platform Tracker',
    'Mobile',
    'A cross-platform mobile delivery and fleet management system providing real-time GPS telemetry, route dispatching, and offline delivery verification for supply chain operations.',
    'Logistics drivers operating in rural supply corridors faced sporadic network connectivity, leading to lost delivery records and dispatch delays. Developed an offline-first SQLite synchronization engine with Flutter, seamlessly uploading buffered consignment data to a PostgreSQL backend whenever cellular connectivity resumes.',
    ARRAY['Flutter', 'Dart', 'Node.js', 'WebSockets', 'PostgreSQL', 'Google Maps API'],
    'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&q=80',
    'https://agrilogistics.demo.yechale.dev',
    'https://github.com/yechale/agrilogistics-tracker',
    false,
    4
)
ON CONFLICT DO NOTHING;

-- ============================================================================
-- SEED MESSAGES (Initial demo inquiries)
-- ============================================================================
INSERT INTO messages (sender_name, sender_email, subject, message, is_read)
VALUES
(
    'Abebe Kebede',
    'abebe.tech@example.com',
    'Collaboration on Enterprise Mobile App',
    'Hi Yechale, I reviewed your Smart Class Scheduler project and your work with Flutter and PostgreSQL. We have an upcoming mobile and web project for a regional logistics platform and would love to discuss your availability as our Full-Stack lead.',
    false
),
(
    'Dr. Sara Yohannes',
    'sara.y@healthcloud.org',
    'Consulting for Clinic EMR Database Migration',
    'Hello Yechale, we are modernizing our clinic database and need an Information Systems specialist with deep experience in normalized relational database design and secure REST APIs. Please get in touch!',
    true
)
ON CONFLICT DO NOTHING;
