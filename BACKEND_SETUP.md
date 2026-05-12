# Python Flask Backend Setup Guide

This guide explains how to set up a Python Flask backend with MySQL database for the Student Academic Performance Analytics System.

---

## Prerequisites

### 1. Install Python (3.8 or higher)
Download from: https://www.python.org/downloads/

Verify installation:
```bash
python --version
```

### 2. Install MySQL Server & MySQL Workbench
Download MySQL Installer from: https://dev.mysql.com/downloads/installer/

During installation, select:
- MySQL Server
- MySQL Workbench
- MySQL Shell (optional)

**Remember your root password!**

---

## Step 1: Create the Database

### Open MySQL Workbench and connect to your local MySQL server.

Run these SQL commands:

```sql
-- Create the database
CREATE DATABASE student_analytics;
USE student_analytics;

-- Create users table
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    role ENUM('admin', 'faculty', 'student') NOT NULL,
    department VARCHAR(100),
    phone VARCHAR(20),
    employee_id VARCHAR(50),
    roll_no VARCHAR(50),
    semester INT,
    batch VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Create students table (for academic data)
CREATE TABLE students (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    roll_no VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255),
    department VARCHAR(100) NOT NULL,
    semester INT NOT NULL,
    batch VARCHAR(20) NOT NULL,
    attendance DECIMAL(5,2) NOT NULL,
    internal_marks DECIMAL(5,2) NOT NULL,
    assignment_score DECIMAL(5,2) NOT NULL,
    previous_gpa DECIMAL(3,2) NOT NULL,
    current_gpa DECIMAL(3,2),
    predicted_gpa DECIMAL(3,2),
    risk_level ENUM('low', 'medium', 'high') DEFAULT 'low',
    pass_fail_probability DECIMAL(5,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Create an index for faster queries
CREATE INDEX idx_students_department ON students(department);
CREATE INDEX idx_students_risk_level ON students(risk_level);
CREATE INDEX idx_users_role ON users(role);

-- Insert a default admin user (password: admin123)
INSERT INTO users (email, password_hash, name, role, department) 
VALUES ('admin@university.edu', 'pbkdf2:sha256:600000$admin$hashedpassword', 'System Admin', 'admin', 'Administration');
```

---

## Step 2: Set Up the Flask Backend

### Create a new folder for your backend:

```bash
mkdir student-analytics-backend
cd student-analytics-backend
```

### Create a virtual environment:

```bash
# Windows
python -m venv venv
venv\Scripts\activate

# Mac/Linux
python3 -m venv venv
source venv/bin/activate
```

### Install required packages:

```bash
pip install flask flask-cors flask-sqlalchemy pymysql python-dotenv flask-jwt-extended werkzeug pandas numpy scikit-learn
```

### Create requirements.txt:

```bash
pip freeze > requirements.txt
```

---

## Step 3: Create the Backend Files

Create the following folder structure:

```
student-analytics-backend/
├── app.py
├── config.py
├── models.py
├── routes/
│   ├── __init__.py
│   ├── auth.py
│   ├── students.py
│   └── users.py
├── ml/
│   ├── __init__.py
│   └── predictor.py
├── .env
└── requirements.txt
```

---

## Step 4: Configuration Files

### .env file:

```env
MYSQL_HOST=localhost
MYSQL_USER=root
MYSQL_PASSWORD=your_mysql_password
MYSQL_DATABASE=student_analytics
SECRET_KEY=your-secret-key-here-make-it-long-and-random
JWT_SECRET_KEY=another-secret-key-for-jwt
```

### config.py:

```python
import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    MYSQL_HOST = os.getenv('MYSQL_HOST', 'localhost')
    MYSQL_USER = os.getenv('MYSQL_USER', 'root')
    MYSQL_PASSWORD = os.getenv('MYSQL_PASSWORD', '')
    MYSQL_DATABASE = os.getenv('MYSQL_DATABASE', 'student_analytics')
    
    SQLALCHEMY_DATABASE_URI = f"mysql+pymysql://{MYSQL_USER}:{MYSQL_PASSWORD}@{MYSQL_HOST}/{MYSQL_DATABASE}"
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    SECRET_KEY = os.getenv('SECRET_KEY', 'dev-secret-key')
    JWT_SECRET_KEY = os.getenv('JWT_SECRET_KEY', 'jwt-secret-key')
```

---

## Step 5: Run the Backend

```bash
# Make sure virtual environment is activated
python app.py
```

The backend will run on `http://localhost:5000`

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/signup | Register new user |
| POST | /api/auth/login | Login user |
| GET | /api/auth/profile | Get current user profile |
| PUT | /api/auth/profile | Update profile |
| GET | /api/students | Get all students (admin/faculty) |
| POST | /api/students | Add single student |
| POST | /api/students/upload | Upload CSV file |
| GET | /api/students/:id | Get student by ID |
| PUT | /api/students/:id | Update student |
| DELETE | /api/students/:id | Delete student |
| POST | /api/predict | Get ML prediction |

---

## Connecting React Frontend to Flask Backend

Update your React app to use the Flask API by setting the API base URL:

```typescript
// src/lib/api.ts
const API_BASE_URL = 'http://localhost:5000/api';
```

---

## Troubleshooting

### MySQL Connection Error
- Ensure MySQL Server is running
- Check your password in .env file
- Verify database exists: `SHOW DATABASES;`

### CORS Error
- Flask-CORS is configured to allow all origins in development
- For production, specify your frontend URL

### Port Already in Use
```bash
# Find process using port 5000
# Windows:
netstat -ano | findstr :5000
# Kill it:
taskkill /PID <PID> /F

# Mac/Linux:
lsof -i :5000
kill -9 <PID>
```

---

## Next Steps

1. Set up the MySQL database using the SQL commands above
2. Create the Flask backend files (provided in the backend folder)
3. Update the React frontend to call the Flask APIs
4. Test the complete flow

Need the complete Flask backend code files? They're provided in the `backend/` folder of this project!
