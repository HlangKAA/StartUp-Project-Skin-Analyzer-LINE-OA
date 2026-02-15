from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, Text, JSON, Date
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from sqlalchemy import text
from src.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    line_user_id = Column(String(50), unique=True, index=True)  # LINE user IDs are typically 33 chars
    
    # Profile fields (fetched from LINE API)
    display_name = Column(String(100), nullable=True)
    picture_url = Column(String(512), nullable=True)
    status_message = Column(String(500), nullable=True)
    
    # New Profile Fields
    gender = Column(String(20), nullable=True)
    birth_date = Column(Date, nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    analysis_results = relationship("AnalysisResult", back_populates="owner")


class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    brand = Column(String(100), nullable=True)
    describe = Column(Text, nullable=True)  # Product description
    properties = Column(JSON, nullable=True)  # Additional properties
    price = Column(Float, nullable=True)
    img_path = Column(String(255), nullable=True)  # Local path e.g. "products/cushion_01.jpg"
    target_skin_type = Column(String(50), nullable=True)  # dry, oily, normal, all
    product_type = Column(String(100), nullable=True)  # moisturizer, cleanser, serum, etc.
    shopee_url = Column(Text, nullable=True)
    lazada_url = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class AnalysisResult(Base):
    __tablename__ = "analysis_results"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    image_path = Column(String(255), nullable=True)  # Optional: path to stored image
    skin_type = Column(String(50))
    confidence_score = Column(Float, nullable=True)  # Optional: if model returns prob
    
    # Store recommendations as JSON
    recommendations = Column(JSON, nullable=True) 
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    owner = relationship("User", back_populates="analysis_results")


class Favorite(Base):
    __tablename__ = "favorites"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    product_id = Column(Integer, ForeignKey("products.id"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="favorites")
    product = relationship("Product")

# Add back_populates to User model
User.favorites = relationship("Favorite", back_populates="user")


class Feedback(Base):
    __tablename__ = "feedbacks"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    line_user_id = Column(String(50), nullable=True)

    # Star ratings (1-5)
    accuracy_rating = Column(Integer, nullable=False)
    usability_rating = Column(Integer, nullable=False)
    speed_rating = Column(Integer, nullable=False)

    # Text feedback
    liked_most = Column(Text, nullable=True)
    problems = Column(Text, nullable=True)
    feature_request = Column(Text, nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", foreign_keys=[user_id])
