# Nagarathinam Mattress & Ilavam Panju Bed Shop

A high-performance, modern full-stack web application designed for **Nagarathinam Silk Cotton Mattress & Ilavam Panju Mattress/Pillows** (Madipakkam, Chennai).

This repository features:
- **Interactive Custom Mattress Planner**: Instant 3D visual preview scaling in real-time with Length, Width, and Thickness sliders, calculating precise pricing and generating click-to-inquire WhatsApp messages.
- **Admin Dashboard Console**: Tabbed dashboard to manage clients' callback inquiries, update standard storefront products, and fine-tune pricing multiplier coefficients dynamically.
- **Robust Tech Stack**: React (Vite frontend), FastAPI (Python backend), and PostgreSQL (relational database).

---

## Repository Structure

```text
├── .github/workflows/    # CI Pipeline for tests and builds
│   └── ci.yml
├── backend/              # FastAPI Application
│   ├── app/              # Python code files
│   ├── tests/            # Pytest test cases
│   ├── requirements.txt  # Python requirements
│   └── Dockerfile        # Container configuration
├── frontend/             # React Application (Vite)
│   ├── src/              # React source files
│   ├── package.json      # Frontend package configuration
│   ├── vite.config.js    # Dev proxy config
│   └── index.html        # HTML shell & SEO Metadata
├── docker-compose.yml    # Runs Database + Backend locally
└── README.md
```

---

## Local Development Setup

### 1. Database & Backend (via Docker Compose)

To spin up both the **PostgreSQL** database and the **FastAPI** server:

```bash
docker-compose up --build
```

- The API documentation will be available at: `http://localhost:8000/docs` (Swagger UI).
- The database is preloaded on startup with default products and dynamic settings.
- Default Admin account:
  - **Username**: `admin`
  - **Password**: `nagarathinam123` *(Can be updated or overridden in production)*

#### Running backend manually (without Docker):
If you have Python installed locally:
1. Navigate to backend: `cd backend`
2. Install dependencies: `pip install -r requirements.txt`
3. Run dev server: `uvicorn app.main:app --reload`

---

### 2. Frontend React Client

Ensure you have **Node.js** (v18+) installed:

1. Navigate to the frontend folder:
   ```bash
   cd frontend
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Launch development server:
   ```bash
   npm run dev
   ```
4. Access client in browser: `http://localhost:5173/`

---

## Pushing to GitHub

To push the project codebase to a new GitHub repository:

1. Create a new repository on your GitHub account (do not initialize with README).
2. Run the following commands in the project root directory:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: full-stack Nagarathinam Mattress Shop"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
   git push -u origin main
   ```

---

## Deploying the Live Web App

Since this is a full-stack application with a PostgreSQL database, you can deploy it easily using GitHub integrations:

### 1. Backend & Database (on Render / Railway)
- **Database**: Spin up a managed PostgreSQL database on Render or Railway. Copy the connection string.
- **FastAPI Backend**:
  1. Create a new **Web Service** on Render/Railway and connect it to your GitHub repository.
  2. Select `Dockerfile` as the build environment (the backend contains a ready-to-use Dockerfile).
  3. Set the directory path root to `backend/` or keep it at project root and set build command root.
  4. Define the following Environment Variables in the service settings:
     - `DATABASE_URL`: *Your managed PostgreSQL connection string*
     - `SECRET_KEY`: *A secure long random string for auth tokens*
  5. Deploy. You will receive a public backend URL (e.g., `https://my-mattress-backend.onrender.com`).

### 2. Frontend React App (on Vercel / Netlify / GitHub Pages)
- **Vercel/Netlify Deployment**:
  1. Create a new project on Vercel or Netlify and connect your GitHub repository.
  2. Set the root directory of the build to `frontend/`.
  3. Configure the Build Settings:
     - **Build Command**: `npm run build`
     - **Output Directory**: `dist`
  4. Ensure you specify the backend URL. To connect production frontend with production backend, update the `API_BASE` variable inside `frontend/src/App.jsx` from `""` (proxy default) to your deployed backend URL:
     ```javascript
     const API_BASE = 'https://my-mattress-backend.onrender.com';
     ```
  5. Deploy. You'll get a production storefront link (e.g., `https://nagarathinam-mattress.vercel.app`).
