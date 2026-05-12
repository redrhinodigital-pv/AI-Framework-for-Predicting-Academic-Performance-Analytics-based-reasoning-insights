"""
Database models for the Student Analytics System
"""

from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash
from extensions import db


class User(db.Model):
    """User model for authentication and profile management"""
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(255), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    role = db.Column(db.Enum('admin', 'faculty', 'student'), nullable=False)
    department = db.Column(db.String(100))
    phone = db.Column(db.String(20))
    
    # Role-specific fields
    employee_id = db.Column(db.String(50))  # For faculty
    roll_no = db.Column(db.String(50))  # For student
    semester = db.Column(db.Integer)  # For student
    batch = db.Column(db.String(20))  # For student
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationship to student academic data
    student_data = db.relationship('Student', backref='user', lazy=True)
    
    def set_password(self, password):
        """Hash and set the password"""
        self.password_hash = generate_password_hash(password, method='pbkdf2:sha256')
    
    def check_password(self, password):
        """Verify the password"""
        return check_password_hash(self.password_hash, password)
    
    def to_dict(self):
        """Convert user to dictionary (excluding password)"""
        return {
            'id': self.id,
            'email': self.email,
            'name': self.name,
            'role': self.role,
            'department': self.department,
            'phone': self.phone,
            'employee_id': self.employee_id,
            'roll_no': self.roll_no,
            'semester': self.semester,
            'batch': self.batch,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }


class Student(db.Model):
    """Student academic data model"""
    __tablename__ = 'students'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True)
    
    # Basic Info
    roll_no = db.Column(db.String(50), unique=True, nullable=False, index=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(255))
    department = db.Column(db.String(100), nullable=False, index=True)
    semester = db.Column(db.Integer, nullable=False)
    batch = db.Column(db.String(20), nullable=False)
    
    # Academic Performance
    attendance = db.Column(db.Numeric(5, 2), nullable=False)
    internal_marks = db.Column(db.Numeric(5, 2), nullable=False)
    assignment_score = db.Column(db.Numeric(5, 2), nullable=False)
    previous_gpa = db.Column(db.Numeric(3, 2), nullable=False)
    current_gpa = db.Column(db.Numeric(3, 2))
    
    # ML Predictions
    predicted_gpa = db.Column(db.Numeric(3, 2))
    risk_level = db.Column(db.Enum('low', 'medium', 'high'), default='low', index=True)
    pass_fail_probability = db.Column(db.Numeric(5, 2))
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        """Convert student to dictionary"""
        return {
            'id': self.id,
            'user_id': self.user_id,
            'roll_no': self.roll_no,
            'name': self.name,
            'email': self.email,
            'department': self.department,
            'semester': self.semester,
            'batch': self.batch,
            'attendance': float(self.attendance) if self.attendance else 0,
            'internal_marks': float(self.internal_marks) if self.internal_marks else 0,
            'assignment_score': float(self.assignment_score) if self.assignment_score else 0,
            'previous_gpa': float(self.previous_gpa) if self.previous_gpa else 0,
            'current_gpa': float(self.current_gpa) if self.current_gpa else None,
            'predicted_gpa': float(self.predicted_gpa) if self.predicted_gpa else None,
            'risk_level': self.risk_level,
            'pass_fail_probability': float(self.pass_fail_probability) if self.pass_fail_probability else None,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }
