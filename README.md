# eWasteCare (`my-ewaste-app`)

Full-stack E-Waste Reporting & Recycling Platform powered by **Python FastAPI**, **PostgreSQL**, **SQLAlchemy + Alembic**, **Roboflow**, and **React + Vite**.

## Project Structure

- `server/ewaste-reporting/` — Python FastAPI backend
- `client-side/` — React + Vite frontend
- `E-wasteDBBackup.backup` — Original PostgreSQL database backup

## Backend Setup (FastAPI)

```bash
cd server/ewaste-reporting
python -m venv .venv
# Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
python -m app.db.init_db
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

Interactive API docs: `http://localhost:8000/docs`

### Backend Tests & Linting

```bash
cd server/ewaste-reporting
pytest -v
ruff check app tests alembic
```

## Frontend Setup (React + Vite)

```bash
cd client-side
npm install
cp .env.example .env
npm run dev
```
