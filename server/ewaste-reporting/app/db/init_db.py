from sqlalchemy import create_engine, text
from sqlalchemy.engine import make_url
from sqlalchemy.exc import OperationalError

from app.core.config import get_settings


def ensure_database_exists(database_url: str | None = None) -> bool:
    """Create the target PostgreSQL database if it does not already exist.

    Returns True if a new database was created, False if it already existed or is not PostgreSQL.
    """
    raw_url = database_url or get_settings().normalized_database_url
    url = make_url(raw_url)
    if not url.drivername.startswith("postgresql") or not url.database:
        return False

    target_db = url.database
    try:
        target_engine = create_engine(url, pool_pre_ping=True)
        with target_engine.connect():
            return False
    except OperationalError as exc:
        if f'database "{target_db}" does not exist' not in str(exc):
            raise
    finally:
        if "target_engine" in locals():
            target_engine.dispose()

    admin_url = url.set(database="postgres")
    admin_engine = create_engine(admin_url, isolation_level="AUTOCOMMIT")
    safe_db_name = target_db.replace('"', '""')
    try:
        with admin_engine.connect() as conn:
            exists = conn.execute(
                text("SELECT 1 FROM pg_database WHERE datname = :name"),
                {"name": target_db},
            ).scalar()
            if not exists:
                conn.execute(text(f'CREATE DATABASE "{safe_db_name}"'))
                return True
            return False
    finally:
        admin_engine.dispose()


if __name__ == "__main__":
    created = ensure_database_exists()
    db_name = make_url(get_settings().normalized_database_url).database
    if created:
        print(f"Created PostgreSQL database '{db_name}'.")
    else:
        print(f"Database '{db_name}' is ready.")
