# FinanceTracker Backend

FastAPI backend for the FinanceTracker application.

## Tech Stack
- **FastAPI**: Modern, fast (high-performance) web framework.
- **SQLAlchemy (Async)**: SQL toolkit and Object Relational Mapper.
- **PostgreSQL**: Local database.
- **Alembic**: Database migrations.
- **Pydantic v2**: Data validation and settings management.
- **JWT**: Token-based authentication.

## Setup Instructions

1. **Create Virtual Environment**:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

2. **Install Requirements**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Configure Environment**:
   - Copy `.env.example` to `.env`.
   - Update `DATABASE_URL` with your local PostgreSQL credentials.

4. **Create Database**:
   - Ensure PostgreSQL is running.
   - Create a database named `financetracker`.

5. **Run Migrations**:
   ```bash
   alembic upgrade head
   ```

6. **Start Server**:
   ```bash
   uvicorn app.main:app --reload
   ```

The API will be available at `http://localhost:8000`.
Documentation: `http://localhost:8000/docs`.
