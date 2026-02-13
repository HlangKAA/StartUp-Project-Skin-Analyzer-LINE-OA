from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os
from dotenv import load_dotenv

load_dotenv()

# Get DATABASE_URL from environment variable
# Supabase: postgresql://postgres:[password]@db.xxx.supabase.co:5432/postgres
# MySQL:    mysql+pymysql://user:password@host:port/database_name
# SQLite:   sqlite:///./local.db
SQLALCHEMY_DATABASE_URL = os.getenv("DATABASE_URL")

# Fix Supabase URL prefix (Supabase sometimes gives postgres:// but SQLAlchemy needs postgresql://)
if SQLALCHEMY_DATABASE_URL and SQLALCHEMY_DATABASE_URL.startswith("postgres://"):
    SQLALCHEMY_DATABASE_URL = SQLALCHEMY_DATABASE_URL.replace("postgres://", "postgresql://", 1)

# Connect arguments
connect_args = {}
engine_kwargs = {}

if SQLALCHEMY_DATABASE_URL and "sqlite" in SQLALCHEMY_DATABASE_URL:
    connect_args = {"check_same_thread": False}
    print("API USING DATABASE: SQLite")
elif SQLALCHEMY_DATABASE_URL and "postgresql" in SQLALCHEMY_DATABASE_URL:
    print("API USING DATABASE: PostgreSQL (Supabase)")
    engine_kwargs["pool_pre_ping"] = True
    engine_kwargs["pool_recycle"] = 3600
elif SQLALCHEMY_DATABASE_URL and "mysql" in SQLALCHEMY_DATABASE_URL:
    print("API USING DATABASE: MySQL")
    engine_kwargs["pool_recycle"] = 3600
else:
    print(f"WARNING: Unknown or missing DATABASE_URL. Value: {SQLALCHEMY_DATABASE_URL}")

if not SQLALCHEMY_DATABASE_URL:
    # Fallback to avoid crash if env not set
    SQLALCHEMY_DATABASE_URL = "sqlite:///./skin_app_fallback.db"
    connect_args = {"check_same_thread": False}
    print("Fallback to local SQLite: skin_app_fallback.db")

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args=connect_args, **engine_kwargs
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
