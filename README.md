# Incident Report Analyzer (IRA) 🛡️🤖

Incident Report Analyzer is a production-ready Generative AI safety operations application. It enables safety officers, analysts, and administrators to submit raw textual safety reports, extract texts from file attachments (PDF, DOCX, and TXT), and automatically generate deep safety analyses powered by Large Language Models (LLMs). 

The system supports **Gemini API**, **Grok API**, and **local Ollama instances** to generate structured Root Cause Analysis (RCA), Contributing Factors, Corrective Actions, Preventive Measures, Executive Summaries, and Risk Level Assessments.

---

## 🏗️ Technical Architecture

The application is structured as a decoupled modern SaaS application:

*   **Frontend**: React.js (Vite, React Router, Context API) styled with premium custom Dark Mode/Light Mode Vanilla CSS, incorporating interactive visualization widgets (Recharts).
*   **Backend**: Node.js + Express REST API configured with security headers (Helmet) and API route-based rate limiting (express-rate-limit).
*   **Database**: MySQL database storing users, settings, incidents, analysis records, and full system audit logs.
*   **AI Integration Layer**: A unified LLM adapter pattern service supporting Gemini, Grok, and local Ollama integrations with structured JSON response enforcement.

```
┌────────────────────────────────────────────────────────┐
│                      Web Browser                       │
│             React.js Client (Vite React)               │
└──────────────────────────┬─────────────────────────────┘
                           │ HTTPS / JSON / JWT
                           ▼
┌────────────────────────────────────────────────────────┐
│                   Node.js Express API                  │
│  (Rate Limiter, Helmet Security Headers, Auth Guard)   │
└──────────────────────────┬─────────────────────────────┘
                           ├─────────────────────────────┐
                           ▼ (SQL / Parameterized Queries)▼ (REST / SDK)
┌─────────────────────────────────────┐        ┌───────────────────────┐
│            MySQL Database           │        │   AI Engines Router   │
│  (Users, Incidents, Analyses,       │        │  (Gemini, Grok, local │
│   Audit Logs, Settings Configurations)      │  Ollama Instances)    │
└─────────────────────────────────────┘        └───────────────────────┘
```

---

## 🔒 Security Hardening

To ensure enterprise-grade security, the application incorporates:
1.  **SQL Injection Protection**: All database queries are fully parameterized via `mysql2/promise` and protected against SQL injection. Dynamic parameters like column sorting are explicitly validated against a whitelist.
2.  **API Rate Limiting**: Limiters are configured via `express-rate-limit` per route category:
    *   *General Routes*: Maximum 200 requests / 15 minutes.
    *   *Authentication (Login/Register)*: Maximum 30 attempts / 15 minutes to block brute-force attacks.
    *   *AI Analysis (LLM Calls)*: Maximum 15 requests / 15 minutes to protect API keys and prevent resource exhaustion.
3.  **HTTP Headers Protection**: Configured `helmet` middleware blocks Clickjacking, MIME-type sniffing, cross-site scripting (XSS) leaks, and enforces strict transport security.
4.  **JWT-Based Authorization**: Secure stateless token payload storage and Role-Based Access Control (RBAC) separating **Admin**, **Safety Officer**, and **Analyst** permissions.
5.  **Sensitive Configurations**: Database and LLM API keys are encrypted at rest or stored in environment configurations.

---

## ⚙️ Environment Configuration

Both the frontend and backend require environment settings.

### Backend Configurations
Create a `backend/.env` file in the `backend` folder (a default `.env` is initialized during setup):
```env
PORT=5000
NODE_ENV=development

# MySQL Database Configuration
DB_HOST=localhost
DB_USER="YOUR USERNAME"
DB_PASSWORD="YOUR PASSWORD"
DB_NAME=incident_report_analyzer
DB_PORT=3306

# JWT Authentication
JWT_SECRET=incident_report_analyzer_jwt_super_secret_key_2026
JWT_EXPIRES_IN=7d

# Default AI LLM API Keys (Can also be set in the Admin settings page)
GEMINI_API_KEY=your_gemini_api_key_here
GROK_API_KEY=your_grok_api_key_here
OLLAMA_ENDPOINT=http://localhost:11434
```

### Frontend Configurations
Create a `frontend/.env` file (optional, defaults to port `5000` API url):
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 🚀 Getting Started

Follow these steps to run the application locally on Windows.

### Prerequisites
*   Node.js (v18+)
*   MySQL Server (v8.0+) running on port 3306

### 1. Bootstrap the Database & Mock Data
Run the seeding script to automatically create the database schemas, configure tables, and load mock incident analyses and audit logs:
```bash
cd backend
node seed.js
```

### 2. Start the Backend API Server
Installs dependencies and runs the Express API server on `http://localhost:5000`:
```bash
cd backend
npm install
npm run dev
```

### 3. Start the Frontend React Client
Installs Vite client dependencies and runs the web dashboard on `http://localhost:5173`:
```bash
cd ../frontend
npm install --legacy-peer-deps
npm run dev
```

---

## 👥 Seed Credentials for Testing

Use these accounts to test the Role-Based Access Control (RBAC):

| Role | Email | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@company.com` | `admin123` | Full access, settings changes, deleting reports, viewing audit logs. |
| **Safety Officer** | `officer@company.com` | `officer123` | Submit incidents, trigger analysis, edit files, view logs. |
| **Analyst** | `analyst@company.com` | `analyst123` | Read reports and details, view dashboard charts. Cannot view audit logs or settings. |

---

## 📊 Core Application Features & Screens

1.  **Login & Registration**: Secure authentication panel featuring smooth glassmorphism design and input validations.
2.  **Safety Command Dashboard**: Shows overall metrics (Total Reports, Analyzed Count, Risk Levels) and charts (Monthly Trend and Category Breakdown) built using Recharts, with a list of recent activities.
3.  **Incident Submission**: Drag-and-drop intake screen with text extraction supporting PDF, DOCX, and TXT files, allowing reporters to pre-populate details.
4.  **Reports Ledger**: Fully searchable index of all incidents. Allows sorting and multi-filtering (Risk Level, Department, Category, Date range).
5.  **AI Analysis Results**: Generates full Safety analysis report (RCA, recommendations, preventive actions, risk tiering) using the active model, supporting Copy to Clipboard, RAW JSON Export, and Print layout.
6.  **System Settings**: Admin panel to dynamically switch between Gemini, Grok, and Ollama and save credentials.
7.  **Audit Logs**: Action history showing who did what (login, edits, creations, settings update, analysis triggers) with timestamps. Only accessible to Admins and Safety Officers.
