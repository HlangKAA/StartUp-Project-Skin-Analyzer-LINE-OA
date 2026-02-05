from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, Text, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from src.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    line_user_id = Column(String(50), unique=True, index=True) # LINE user IDs are typically 33 chars
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    analysis_results = relationship("AnalysisResult", back_populates="owner")

class AnalysisResult(Base):
    __tablename__ = "analysis_results"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    image_path = Column(String(255), nullable=True) # Optional: path to stored image
    skin_type = Column(String(50))
    confidence_score = Column(Float, nullable=True) # Optional: if model returns prob
    
    # Store recommendations as JSON. 
    # Note: SQLite supports JSON type in newer versions, Postgres has native JSONB. 
    # SQLAlchemy handles basic JSON type abstraction well.
    recommendations = Column(JSON, nullable=True) 
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    owner = relationship("User", back_populates="analysis_results")
