import asyncio
from sqlalchemy.ext.asyncio import create_async_engine
from app.config import settings

from sqlalchemy import text

async def test_db():
    print(f"Connecting to: {settings.DATABASE_URL}")
    engine = create_async_engine(settings.DATABASE_URL)
    try:
        async with engine.connect() as conn:
            await conn.execute(text("SELECT 1"))
        print("Database connection SUCCESS")
    except Exception as e:
        print(f"Database connection FAILED: {e}")
    finally:
        await engine.dispose()

if __name__ == "__main__":
    asyncio.run(test_db())
