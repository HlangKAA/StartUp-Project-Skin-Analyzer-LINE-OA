from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os
from dotenv import load_dotenv

load_dotenv()

# Get DATABASE_URL from environment variable, default to sqlite as fallback/placeholder
# Get DATABASE_URL from environment variable
# Example for MySQL: mysql+mysqlconnector://user:password@host:port/database_name
SQLALCHEMY_DATABASE_URL = os.getenv("DATABASE_URL")

# Connect arguments
connect_args = {}

# Check if using SQLite (for local dev fallback if needed)
engine_kwargs = {}
if SQLALCHEMY_DATABASE_URL and "sqlite" in SQLALCHEMY_DATABASE_URL:
    connect_args = {"check_same_thread": False}
    print("API USING DATABASE: SQLite")
elif SQLALCHEMY_DATABASE_URL and "mysql" in SQLALCHEMY_DATABASE_URL:
    print("API USING DATABASE: MySQL")
    # MySQL: pool_recycle should be passed to create_engine, not connect_args
    engine_kwargs["pool_recycle"] = 3600
else:
    print(f"WARNING: Unknown or missing DATABASE_URL. Value: {SQLALCHEMY_DATABASE_URL}")

if not SQLALCHEMY_DATABASE_URL:
    # Fallback to avoid crash if env not set, but warn user
    SQLALCHEMY_DATABASE_URL = "sqlite:///./skin_app_fallback.db"
    connect_args = {"check_same_thread": False}
    print("Fallback to local SQLite: skin_app_fallback.db")

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args=connect_args, **engine_kwargs
)

# Debug: Print DB Type (Masked)
if "sqlite" in SQLALCHEMY_DATABASE_URL:
    print("API USING DATABASE: SQLite")
else:
    print("API USING DATABASE: PostgreSQL/Others")

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
