# Finance Tracker

Finance Tracker is a full-stack project financial management system tailored for construction managers, contractors, and project-based businesses. It enables managers to track incoming and outgoing funds, workers to submit on-site expenses and receipts, and clients to monitor overall project spending in real time.

---

## 📷 Screenshots

*Note: Below are placeholders for screenshots of the application.*

### Landing Page
![Landing Page](screenshots/landing.png)

### Sign Up
![Sign Up](screenshots/signup.png)

### Manager Dashboard
![Manager Dashboard](screenshots/manager.png)

### Client Dashboard
![Client Dashboard](screenshots/client.png)

### Worker Dashboard
![Worker Dashboard](screenshots/worker.png)

---

## 🚀 Features by Role

### 🛠️ Manager
- **Project Management:** Create new projects, lock/unlock projects, and block/unblock members on a per-project basis.
- **Access Control:** Generate unique access codes (`Client Code` and `Worker Code`) for project access. View, reveal, copy, or regenerate access codes as needed.
- **Financial Tracking:** Add, edit, and delete incoming/outgoing records. Highlight new records with a prominent `NEW` badge.
- **Receipts:** Upload and manage receipt photos.
- **Activity Monitoring:** See the exact timestamp when a client last viewed the project dashboard.

### 💼 Client
- **Project Collaboration:** Join projects via a unique client access code and manage access to multiple projects.
- **Transparency:** Read-only view of all project records, totals, and receipts.
- **Real-time Monitoring:** Real-time updates with visual indicators (`NEW` badge) for new records.
- **Security:** Access is revoked immediately if the project is locked by the manager.

### 👷 Worker
- **Simplified Interface:** Join projects via a unique worker access code.
- **Expense Submissions:** Submit incoming and outgoing expense records and upload receipts.
- **Automated Logging:** The record date is automatically set to the current day.
- **Limited Access:**
  - Cannot see total balances, outgoing charts, or other workers' submissions.
  - Can edit or delete their own submissions within 24 hours of creation only (includes an active countdown timer).
  - Access is restricted if the project is locked by the manager.

### 👤 All Users
- **Profile Management:** View and edit personal profile details, add a phone number.
- **Secure Email Verification:** Change account email addresses via One-Time Password (OTP) verification.
- **Password Security:** Update account passwords securely.
- **Modern Experience:** Dark theme, mobile-first responsive layout, and real-time synchronization across all dashboards via WebSockets.

---

## 💻 Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React (v19) + Vite, React Router, Tailwind CSS, Lucide React icons, Axios, Native WebSocket client |
| **Backend** | FastAPI, PostgreSQL, SQLAlchemy (async), Alembic, Pydantic v2, JWT Authentication, bcrypt password hashing, Python WebSockets |
| **Storage** | Firebase Storage (for uploading and hosting receipts) |

---

## 👥 User Roles Architecture

```
           +------------------------------------------+
           |                 MANAGER                  |
           | - Creates projects & access codes        |
           | - Manages members & locks/unlocks project|
           | - Views full financials & receipts       |
           +--------------------+---------------------+
                                |
        +-----------------------+-----------------------+
        |                                               |
        v                                               v
+-----------------------------+                 +-----------------------------+
|           CLIENT            |                 |           WORKER            |
| - Joins via client code     |                 | - Joins via worker code     |
| - Read-only project view    |                 | - Submits expenses/receipts |
| - Real-time progress updates|                 | - Edits own records (24h)   |
| - Zero write permissions    |                 | - No totals or other workers|
+-----------------------------+                 +-----------------------------+
```

---

## 🛠️ Getting Started

### Prerequisites
- **Python** (v3.10 or higher)
- **Node.js** (v18 or higher)
- **PostgreSQL** database

### Step 1: Clone the Repository
```bash
git clone https://github.com/Meeeghy/Financial_management_system.git
cd Financial_management_system
```

### Step 2: Backend Setup
1. **Navigate to backend and create a virtual environment:**
   ```bash
   cd backend
   python -m venv venv
   ```
2. **Activate the virtual environment:**
   - **Windows:**
     ```powershell
     venv\Scripts\activate
     ```
   - **macOS/Linux:**
     ```bash
     source venv/bin/activate
     ```
3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```
4. **Configure environment variables:**
   Copy the example environment file and fill in your details:
   ```bash
   cp .env.example .env
   ```
5. **Run Database Migrations:**
   ```bash
   alembic upgrade head
   ```
6. **Start the FastAPI Server:**
   ```bash
   uvicorn app.main:app --reload
   ```
   The backend will be running at `http://127.0.0.1:8000`.

### Step 3: Frontend Setup
1. **Navigate to the frontend folder:**
   ```bash
   cd ../frontend
   ```
2. **Install dependencies:**
   ```bash
   npm install
   ```
3. **Start the Vite development server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

---

## 🔒 Environment Variables

Create a `.env` file in the `/backend` folder with the following variables:

| Variable | Type | Description |
| :--- | :--- | :--- |
| `DATABASE_URL` | String | Connection URI for the PostgreSQL database (e.g., `postgresql+asyncpg://user:pass@localhost:5432/dbname`) |
| `SECRET_KEY` | String | A secure random key used for hashing JWT tokens |
| `ALGORITHM` | String | Hashing algorithm for JWT (default: `HS256`) |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Integer | Expiration duration for access token in minutes (default: `60`) |
| `REFRESH_TOKEN_EXPIRE_DAYS` | Integer | Expiration duration for refresh token in days (default: `7`) |
| `FIREBASE_CREDENTIALS_PATH` | String | *(Optional)* Absolute path to the Firebase Service Account JSON credentials |
| `FIREBASE_STORAGE_BUCKET` | String | *(Optional)* Firebase storage bucket URI (e.g., `project-id.appspot.com`) |

---

## 🔌 API Endpoints

### Authentication
- `POST /api/v1/auth/register` — Register a new user
- `POST /api/v1/auth/login` — Authenticate user and return tokens
- `POST /api/v1/auth/refresh` — Refresh the expired access token
- `POST /api/v1/auth/logout` — Logout user (v1)
- `POST /api/v1/auth/logout/v2` — Logout user and blacklist token (v2)
- `POST /api/v1/auth/forgot-password` — Request a password reset
- `POST /api/v1/auth/reset-password` — Perform password reset
- `GET /api/v1/auth/me` — Get current logged-in user profile details
- `PATCH /api/v1/auth/me` — Update personal profile details
- `POST /api/v1/auth/change-email/request` — Request to change email address (sends OTP)
- `POST /api/v1/auth/change-email/confirm` — Verify OTP and commit new email
- `POST /api/v1/auth/change-password` — Change password for authenticated user
- `POST /api/v1/auth/add-phone/request` — Request to register/change phone number
- `POST /api/v1/auth/add-phone/confirm` — Confirm phone registration with verification code

### Projects
- `POST /api/v1/projects` — Create a new project (Manager only)
- `GET /api/v1/projects` — List all projects the user is involved in
- `GET /api/v1/projects/{project_id}` — Get detailed information of a project
- `PATCH /api/v1/projects/{project_id}` — Update project metadata
- `DELETE /api/v1/projects/{project_id}` — Delete a project (Manager only)
- `POST /api/v1/projects/{project_id}/lock` — Lock project to halt all modifications
- `POST /api/v1/projects/{project_id}/unlock` — Unlock project to allow worker submissions
- `POST /api/v1/projects/{project_id}/regenerate-codes` — Regenerate access codes
- `POST /api/v1/projects/join` — Join a project via access code (Client/Worker)
- `GET /api/v1/projects/{project_id}/members` — List members in a project
- `PATCH /api/v1/projects/{project_id}/members/{user_id}/block` — Block a member (Client/Worker) from a project
- `PATCH /api/v1/projects/{project_id}/members/{user_id}/unblock` — Unblock a blocked member
- `POST /api/v1/projects/{project_id}/seen` — Mark project as seen by client
- `GET /api/v1/projects/{project_id}/members/last-seen` — Retrieve timestamp of client's last view

### Records
- `GET /api/v1/projects/{project_id}/records` — List all records of a project (subject to role filters)
- `POST /api/v1/projects/{project_id}/records` — Create a financial record
- `PATCH /api/v1/projects/{project_id}/records/{record_id}` — Edit a financial record (subject to permissions & 24h limit)
- `DELETE /api/v1/projects/{project_id}/records/{record_id}` — Delete a financial record (subject to permissions & 24h limit)
- `POST /api/v1/upload/receipt` — Upload a file to Firebase Storage and retrieve the CDN URL

### WebSocket Real-time Connection
- `WEBSOCKET /api/v1/ws/projects/{project_id}` — Establishes persistent connection for real-time creation, update, and deletion updates of records.

---

## 📂 Project Structure

```
backend/app/
├── api/
│   └── v1/
│       ├── auth.py
│       ├── projects.py
│       ├── records.py
│       ├── router.py
│       └── ws.py
├── core/
│   ├── dependencies.py
│   ├── firebase.py
│   └── security.py
├── models/
│   ├── last_seen.py
│   ├── membership.py
│   ├── project.py
│   ├── record.py
│   └── user.py
├── schemas/
│   ├── membership.py
│   ├── project.py
│   ├── record.py
│   └── user.py
├── utils/
│   └── code_generator.py
├── config.py
├── database.py
└── main.py
```

```
frontend/src/
├── assets/
│   ├── hero.png
│   ├── logo-icon.svg
│   ├── logo.svg
│   └── vite.svg
├── components/
│   └── Logo.jsx
├── pages/
│   ├── About.jsx
│   ├── ClientDashboard.jsx
│   ├── Home.jsx
│   ├── LandingPage.jsx
│   ├── ManagerDashboard.jsx
│   ├── SignIn.jsx
│   ├── SignUp.jsx
│   └── WorkerDashboard.jsx
├── services/
│   ├── api.js
│   ├── auth.js
│   ├── projectService.js
│   ├── recordService.js
│   └── websocketService.js
├── App.css
├── App.jsx
├── index.css
└── main.jsx
```

---

## 🔄 Example Workflow

```
[Manager]                        [Worker]                        [Client]
    |                               |                               |
    |-- Create Project (e.g. "Villa")|                               |
    |-- Generates codes ------------|                               |
    |     (Client Code / Worker Code)|                               |
    |                               |-- Join Project ("Villa")      |
    |                               |     via Worker Code           |
    |                               |                               |
    |                               |-- Submits on-site expense ----|
    |                               |     (Receipt photo uploaded)  |
    |                               |                               |
    |<- (Real-time WS sync) --------|                               |
    |   [Record appears instantly]  |                               |
    |                               |                               |
    |                               |                               |-- Join Project ("Villa")
    |                               |                               |     via Client Code
    |                               |                               |
    |                               |<-- (Real-time WS sync) -------|-- Views read-only dashboard
    |                               |    [New record highlighted]   |     and overall spending
```

1. **Project Initiation:** The Manager creates a project and gets two randomly generated, secure joining codes (e.g. `CL-938291` for Client, `WK-849204` for Worker).
2. **Worker Onboarding & Logging:** The Worker registers, enters the Worker Code, and joins the project. On-site, the worker logs an equipment purchase, uploads a receipt image, and submits it.
3. **Instant Manager Visibility:** The transaction is broadcasted via WebSockets instantly. The record appears on the Manager's dashboard, flagged with a `NEW` badge.
4. **Client Monitoring:** The Client joins via the Client Code. They view the transaction records and total budget in real-time, verifying visual copies of receipts. The Manager dashboard immediately reflects the timestamp of when the Client opened this view.

---

## 🔒 Security Features
- **Passowrd Hashing:** Handled using `bcrypt` to protect user credentials.
- **Session Authentication:** Secured using stateless JWT access tokens and long-lived refresh tokens.
- **Secure Join Codes:** Hashed and verified using cryptographic best practices; stored safely in PostgreSQL.
- **Email OTP Verification:** Validates user identity via One-Time Passwords before confirming email changes.
- **Granular Project Access Control:** Project locking mechanism restricts modifications, and project-level blocking allows managers to expel compromised users.
- **Git Safety:** Credentials and configurations are read from `.env` (which is excluded from Git via `.gitignore`).

---

## 🗺️ Roadmap
- [ ] **Email Notifications:** Integrate SMTP / SendGrid to automate OTP delivery and daily digests.
- [ ] **Fully Customized Firebase Configuration:** Out-of-the-box storage configuration wizards.
- [ ] **Production Deployment:** Host the frontend on Vercel and the backend on Railway/Render.
- [ ] **Multi-language Support:** Add native support for Arabic localization.
- [ ] **PDF Exporting:** Implement structured PDF exports for financial statements and audits.

---

## ✍️ Author
- **Meeeghy** — [GitHub Profile](https://github.com/Meeeghy)
