# Yechale Embiale — Full-Stack Developer Portfolio Web Application

A complete, production-ready Full-Stack Personal Portfolio web application engineered for **Yechale Embiale** (*Full-Stack Web & Mobile App Developer* with an Information Systems background).

Featuring a **PostgreSQL** relational database with 3NF normalized tables, a **Node.js & Express.js** RESTful API with JWT authentication and bcrypt password hashing, and a responsive frontend with developer dark-mode styling, dynamic project loading, and a protected administrative dashboard.

---

## 🏗️ Architecture & Technology Stack

| Layer | Technologies & Tools |
| :--- | :--- |
| **Frontend** | HTML5, CSS3, Tailwind CSS (via CDN), Vanilla JavaScript (ES6+ Fetch API), Glassmorphism, Theme Engine (Dark/Light toggle) |
| **Backend API** | Node.js, Express.js (RESTful Architecture), JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `cors`, `dotenv` |
| **Database** | PostgreSQL 14+ (`pg` connection pool, normalized schemas, indexes, triggers, seed data) |
| **Admin Security** | Bearer Token JWT verification, password hashing, parameterized SQL queries against SQL injection |

---

## 📁 Project Directory Structure

```text
c:\Yechu_portfolio\
├── backend\
│   ├── config\
│   │   └── db.js                 # PostgreSQL connection pool with query helpers & resiliency
│   ├── controllers\
│   │   ├── authController.js     # Admin login & JWT verification
│   │   ├── projectController.js  # Projects CRUD operations (public GET, protected POST/PUT/DELETE)
│   │   └── messageController.js  # Contact form inbox (public POST, protected GET/PATCH/DELETE)
│   ├── middleware\
│   │   ├── authMiddleware.js     # Bearer JWT verification middleware
│   │   └── errorHandler.js       # Centralized HTTP error handling
│   ├── routes\
│   │   ├── authRoutes.js         # /api/auth endpoints
│   │   ├── projectRoutes.js      # /api/projects endpoints
│   │   └── messageRoutes.js      # /api/messages endpoints
│   ├── scripts\
│   │   └── initDb.js             # Automated database creation, schema migration, and admin seeding
│   ├── .env                      # Local environment configuration
│   ├── .env.example              # Environment variables template
│   ├── package.json              # Backend dependencies and scripts
│   └── server.js                 # Express server & static asset mount
├── database\
│   └── schema.sql                # Complete PostgreSQL schema (tables, indexes, triggers, seeds)
├── frontend\
│   ├── css\
│   │   └── styles.css            # Dark/light theme styles, glassmorphism, animations, toasts
│   ├── js\
│   │   ├── api.js                # Reusable API client, token management, toast notifications
│   │   ├── app.js                # Main portfolio dynamic UI, filters, modal, contact submission
│   │   └── admin.js              # Admin portal authentication, project CRUD & message inbox
│   ├── index.html                # Main public portfolio web application
│   └── admin.html                # Protected administrative control center
└── README.md                     # Complete setup, configuration, and API reference
```

---

## ⚙️ Step-by-Step Local Setup Guide

Follow these simple steps in **VS Code** or your Windows terminal (`PowerShell` / `CMD`).

### Step 1: Open the Project in VS Code

```powershell
cd c:\Yechu_portfolio
code .
```

---

### Step 2: Install Backend Dependencies

Navigate into the `backend` folder and install the required npm packages:

```powershell
cd backend
npm install
```

---

### Step 3: Configure Environment Variables

The `backend/.env` file is already created for you. If needed, customize your PostgreSQL credentials:

```ini
PORT=5000
NODE_ENV=development

# PostgreSQL Connection Credentials
DB_HOST=localhost
DB_PORT=5432
DB_NAME=yechu_portfolio_db
DB_USER=postgres
DB_PASSWORD=postgres

# Security
JWT_SECRET=super_secret_jwt_key_yechale_portfolio_2026_change_in_production
JWT_EXPIRES_IN=24h

# Default Admin Credentials
DEFAULT_ADMIN_USER=admin
DEFAULT_ADMIN_PASS=Admin@12345
```

---

### Step 4: Initialize the PostgreSQL Database

You have two convenient ways to set up the database:

#### Option A: One-Command Automated Setup (Recommended)
Run the automated initialization script, which automatically creates the `yechu_portfolio_db` database, executes the `schema.sql` file, and configures the default admin account with a bcrypt hash:

```powershell
npm run db:init
```

#### Option B: Manual PostgreSQL CLI (`psql`)
If you prefer running via `psql`:

```powershell
# 1. Connect to PostgreSQL and create the database:
psql -U postgres -c "CREATE DATABASE yechu_portfolio_db;"

# 2. Run the schema & seed script:
psql -U postgres -d yechu_portfolio_db -f "..\database\schema.sql"
```

---

### Step 5: Start the Backend Server

Inside `c:\Yechu_portfolio\backend`:

```powershell
npm start
```

*For live reload during development:*
```powershell
npm run dev
```

The server will display:
```text
====================================================
🚀 Portfolio API Server is running!
📍 Local URL:     http://localhost:5000
💼 Main Site:     http://localhost:5000/
🔐 Admin Panel:   http://localhost:5000/admin.html
🩺 Health API:    http://localhost:5000/api/health
📁 Static files:  c:\Yechu_portfolio\frontend
====================================================
```

---

### Step 6: View the Application

Open your browser and navigate to:
- **Public Portfolio:** [http://localhost:5000](http://localhost:5000)
- **Admin Dashboard:** [http://localhost:5000/admin.html](http://localhost:5000/admin.html)

> **Pro Tip:** The frontend is also completely standalone! If you prefer using VS Code **Live Server** (Port `5500`), simply right-click `frontend/index.html` and choose **"Open with Live Server"**. `frontend/js/api.js` automatically routes API requests to `http://localhost:5000/api`.

---

## 🔐 Admin Authentication & Credentials

| Credential | Value |
| :--- | :--- |
| **Login URL** | `/admin.html` (or click the **Admin** link in the navbar) |
| **Default Username** | `admin` |
| **Default Password** | `Admin@12345` |
| **Token Type** | Bearer JWT (expires in 24 hours) |

### Admin Capabilities:
1. **Dynamic Project Management:**
   - Add new projects with title, category, elevator pitch, problem solved, tech stack tags, screenshots, and live/GitHub links.
   - Edit any existing project.
   - Delete projects with confirmation.
2. **Contact Form Inquiries Management:**
   - View visitor messages in real-time.
   - Filter between all messages and unread messages.
   - View detailed message modal.
   - Mark messages as read/unread.
   - Reply directly to the sender via a pre-filled email client link.
   - Delete inquiries.

---

## 📡 RESTful API Reference

### 1. Authentication
- `POST /api/auth/login` — Public: Authenticate admin with username & password, returns JWT token.
- `GET /api/auth/verify` — Protected: Verifies Bearer JWT validity.

### 2. Projects
- `GET /api/projects` — Public: Fetch all showcase projects (supports `?category=Mobile` or `?category=Web/Full-Stack`).
- `GET /api/projects/:id` — Public: Fetch single project by ID.
- `POST /api/projects` — Protected: Create new project (Admin only).
- `PUT /api/projects/:id` — Protected: Update project by ID (Admin only).
- `DELETE /api/projects/:id` — Protected: Delete project by ID (Admin only).

### 3. Contact Messages
- `POST /api/messages` — Public: Submit contact form message with validation.
- `GET /api/messages` — Protected: Retrieve visitor messages (supports `?unread_only=true`).
- `PATCH /api/messages/:id/read` — Protected: Toggle read/unread status.
- `DELETE /api/messages/:id` — Protected: Delete message.

### 4. Health
- `GET /api/health` — System status, uptime, and database connection state.

---

## 👨‍💻 Author Details
- **Developer:** Yechale Embiale
- **Title:** Full-Stack Web & Mobile App Developer
- **Background:** Information Systems Specialist
- **Tagline:** *"Engineering scalable backend architectures and seamless web & mobile experiences."*
- **GitHub:** [https://github.com/yechale](https://github.com/yechale)
- **LinkedIn:** [https://linkedin.com/in/yechale-embiale](https://linkedin.com/in/yechale-embiale)
- **Telegram:** [@yechale_dev](https://t.me/yechale_dev)
