"""
Student data routes - CRUD operations and CSV upload
"""

import io
import pandas as pd
from flask import Blueprint, request, jsonify
from models import User, Student
from extensions import db
from ml.predictor import predict_student_performance

students_bp = Blueprint('students', __name__)


@students_bp.route('', methods=['GET'])
def get_students():
    """Get all students"""
    students = Student.query.all()
    
    return jsonify({
        'students': [s.to_dict() for s in students],
        'total': len(students)
    }), 200


@students_bp.route('/<int:student_id>', methods=['GET'])
def get_student(student_id):
    """Get a single student by ID"""
    student = Student.query.get(student_id)
    
    if not student:
        return jsonify({'error': 'Student not found'}), 404
    
    return jsonify({'student': student.to_dict()}), 200


@students_bp.route('', methods=['POST'])
def add_student():
    """Add a single student"""
    data = request.get_json()
    
    required = ['roll_no', 'name', 'department', 'semester', 'batch', 
                'attendance', 'internal_marks', 'assignment_score', 'previous_gpa']
    
    for field in required:
        if field not in data:
            return jsonify({'error': f'{field} is required'}), 400
    
    if Student.query.filter_by(roll_no=data['roll_no']).first():
        return jsonify({'error': 'Roll number already exists'}), 409
    
    prediction = predict_student_performance(
        attendance=float(data['attendance']),
        internal_marks=float(data['internal_marks']),
        assignment_score=float(data['assignment_score']),
        previous_gpa=float(data['previous_gpa'])
    )
    
    student = Student(
        roll_no=data['roll_no'],
        name=data['name'],
        email=data.get('email'),
        department=data['department'],
        semester=int(data['semester']),
        batch=data['batch'],
        attendance=float(data['attendance']),
        internal_marks=float(data['internal_marks']),
        assignment_score=float(data['assignment_score']),
        previous_gpa=float(data['previous_gpa']),
        current_gpa=data.get('current_gpa'),
        predicted_gpa=prediction['predicted_gpa'],
        risk_level=prediction['risk_level'],
        pass_fail_probability=prediction['pass_probability']
    )
    
    try:
        db.session.add(student)
        db.session.commit()
        return jsonify({
            'message': 'Student added successfully',
            'student': student.to_dict()
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@students_bp.route('/upload', methods=['POST'])
def upload_csv():
    """Upload students from CSV file"""

    if 'file' not in request.files:
        return jsonify({'error': 'No file uploaded'}), 400
    
    file = request.files['file']
    
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400
    
    if not file.filename.endswith('.csv'):
        return jsonify({'error': 'Only CSV files are allowed'}), 400
    
    try:
        stream = io.StringIO(file.stream.read().decode("UTF8"), newline=None)
        df = pd.read_csv(stream)

        df.columns = df.columns.str.lower().str.strip().str.replace(' ', '_')

        added = 0
        skipped = 0

        for _, row in df.iterrows():
            if Student.query.filter_by(roll_no=str(row['roll_no'])).first():
                skipped += 1
                continue

            prediction = predict_student_performance(
                attendance=float(row['attendance']),
                internal_marks=float(row['internal_marks']),
                assignment_score=float(row['assignment_score']),
                previous_gpa=float(row['previous_gpa'])
            )

            student = Student(
                roll_no=str(row['roll_no']),
                name=str(row['name']),
                department=str(row['department']),
                semester=int(row['semester']),
                batch=str(row['batch']),
                attendance=float(row['attendance']),
                internal_marks=float(row['internal_marks']),
                assignment_score=float(row['assignment_score']),
                previous_gpa=float(row['previous_gpa']),
                predicted_gpa=prediction['predicted_gpa'],
                risk_level=prediction['risk_level'],
                pass_fail_probability=prediction['pass_probability']
            )

            db.session.add(student)
            added += 1

        db.session.commit()

        return jsonify({
            'message': f'Upload complete. Added: {added}, Skipped: {skipped}'
        }), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@students_bp.route('/<int:student_id>', methods=['PUT'])
def update_student(student_id):
    """Update a student record"""
    student = Student.query.get(student_id)

    if not student:
        return jsonify({'error': 'Student not found'}), 404

    data = request.get_json()

    # Update fields if provided
    updatable = ['name', 'email', 'department', 'semester', 'batch',
                 'attendance', 'internal_marks', 'assignment_score',
                 'previous_gpa', 'current_gpa']

    for field in updatable:
        if field in data:
            setattr(student, field, data[field])

    # Recalculate predictions
    from ml.predictor import predict_student_performance
    prediction = predict_student_performance(
        attendance=float(student.attendance),
        internal_marks=float(student.internal_marks),
        assignment_score=float(student.assignment_score),
        previous_gpa=float(student.previous_gpa)
    )
    student.predicted_gpa = prediction['predicted_gpa']
    student.risk_level = prediction['risk_level']
    student.pass_fail_probability = prediction['pass_probability']

    try:
        db.session.commit()
        return jsonify({'message': 'Student updated', 'student': student.to_dict()}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@students_bp.route('/by-email/<path:email>', methods=['GET'])
def get_student_by_email(email):
    """Get a student by email"""
    student = Student.query.filter_by(email=email).first()
    if not student:
        return jsonify({'error': 'Student not found'}), 404
    return jsonify({'student': student.to_dict()}), 200


@students_bp.route('/by-rollno/<string:roll_no>', methods=['GET'])
def get_student_by_rollno(roll_no):
    """Get a student by roll number"""
    student = Student.query.filter_by(roll_no=roll_no).first()
    if not student:
        return jsonify({'error': 'Student not found'}), 404
    return jsonify({'student': student.to_dict()}), 200


@students_bp.route('/clear', methods=['DELETE'])
def clear_all_students():
    """Delete all student records"""
    try:
        Student.query.delete()
        db.session.commit()
        return jsonify({'message': 'All students cleared'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@students_bp.route('/<int:student_id>', methods=['DELETE'])
def delete_student(student_id):
    """Delete a student"""
    student = Student.query.get(student_id)

    if not student:
        return jsonify({'error': 'Student not found'}), 404

    try:
        db.session.delete(student)
        db.session.commit()
        return jsonify({'message': 'Student deleted successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500
