# CareerCompass+

AI-powered internship & job analytics platform.

## Features
- Aggregates live jobs from LinkedIn (SerpAPI), Internshala, Naukri (RapidAPI), Indeed
- Normalized schema, MongoDB caching, refresh every 6 hours (cron)
- FastAPI AI: resume parsing, semantic matching (top 5), missing/trending skills
- React + Tailwind + Chart.js frontend: Home, Login, Browse, AI Recs, Analytics, Post Job, Admin
- Auth: JWT with roles (Student, HR, Admin)
- Production security: Helmet, rate limiting, validation, compression, CORS
- Dockerized services; CI/CD via GitHub Actions; deploy on Render (backend/ai) & Netlify (frontend)

## Monorepo Structure
- `backend/` Node.js + Express API
- `ai-service/` FastAPI + sentence-transformers + spaCy
- `frontend/` React + Vite + Tailwind

## Environment
Create `.env` files based on the examples:
- Backend (set in Render or local):
```
PORT=8080
LOG_LEVEL=info
CORS_ORIGIN=http://localhost:5173
MONGODB_URI=<your MongoDB Atlas URI>
MONGODB_DB=careercompass
JWT_SECRET=<strong secret>
SERPAPI_KEY=<your serpapi key>
RAPIDAPI_KEY=<your rapidapi key>
AI_SERVICE_URL=<ai base url>
```
- AI Service:
```
MONGODB_URI=<your MongoDB>
MONGODB_DB=careercompass
CORS_ORIGIN=http://localhost:5173
EMBEDDING_MODEL=all-MiniLM-L6-v2
```
- Frontend:
```
VITE_API_URL=http://localhost:8080
```

## Local Development
```
docker compose up --build
```
- Frontend: http://localhost:5173
- Backend: http://localhost:8080/health
- AI: http://localhost:8000/health

## API Overview
- `POST /api/auth/register`, `POST /api/auth/login`
- `GET /api/jobs` query jobs, `POST /api/jobs/aggregate` (auth)
- `POST /api/posts/job` (HR/Admin)
- `GET /api/admin/stats`, `DELETE /api/admin/jobs?source=...` (Admin)
- `GET /api/ai/health`, `POST /api/ai/analyze` (JWT, multipart file)

## Deployment
- Backend: Render web service using `backend/render.yaml`
- AI: Render web service using `ai-service/render.yaml`
- Frontend: Netlify (see `netlify.toml`) with `VITE_API_URL` set to backend URL
- CI/CD: `.github/workflows/ci.yml` and `deploy.yml`

## Demo
- Frontend (Netlify): https://your-netlify-site.netlify.app
- Backend (Render): https://careercompass-backend.onrender.com
- AI (Render): https://careercompass-ai.onrender.com

Replace above with your live URLs after deployment.

## Security Notes
- Rate limiting enabled; JWT secrets in env; input validation via Celebrate/Joi
- Avoid storing resumes; only process in-memory and forward to AI service

## License
MIT
