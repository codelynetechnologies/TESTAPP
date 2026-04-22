# Face Recognition Attendance System

Modular monorepo with three decoupled services:

- `frontend`: React + Vite + TailwindCSS
- `backend`: Node.js + Express REST API
- `face-service`: FastAPI service for face recognition

## Project Structure

```text
face-attendance/
├── backend/
│   ├── db/
│   │   └── migrations/
│   │       └── 001_init_schema.sql
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js
│   │   │   ├── env.js
│   │   │   └── logger.js
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   │   └── errorHandler.js
│   │   ├── routes/
│   │   │   └── index.js
│   │   ├── services/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   ├── eslint.config.js
│   └── package.json
├── face-service/
│   ├── app/
│   │   ├── api/
│   │   │   └── routes.py
│   │   ├── core/
│   │   │   └── settings.py
│   │   ├── schemas/
│   │   │   └── face.py
│   │   ├── services/
│   │   │   └── face_engine.py
│   │   └── main.py
│   ├── .env.example
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
├── .env.example
├── .gitignore
├── docker-compose.yml
├── package.json
└── README.md
```

## Prerequisites

- Node.js 20+
- npm 10+
- Python 3.11+
- Docker Desktop (for PostgreSQL)

## Environment Setup

Create environment files from examples:

```bash
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
cp face-service/.env.example face-service/.env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
Copy-Item face-service/.env.example face-service/.env
```

## Database Setup (PostgreSQL)

Start PostgreSQL with Docker:

```bash
docker compose up -d
```

Default DB credentials are defined in `docker-compose.yml` and `.env.example`.

## Install Dependencies

Frontend:

```bash
cd frontend
npm install
```

Backend:

```bash
cd backend
npm install
```

Face service:

```bash
cd face-service
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

On Windows PowerShell:

```powershell
cd face-service
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

## Run Services

Run backend:

```bash
cd backend
npm run dev
```

Run frontend:

```bash
cd frontend
npm run dev
```

Run face service:

```bash
cd face-service
uvicorn app.main:app --reload --port 8000
```

## Health Checks

- Backend: `http://localhost:5000/api/health`
- Face service: `http://localhost:8000/api/health`
- Frontend: `http://localhost:5173`

## Notes

- This commit provides complete base configuration and service bootstrapping.
- Business modules (auth, employees, attendance, embedding workflow) can now be added on top of this structure.
