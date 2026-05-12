"""
User management routes
"""

from flask import Blueprint, request, jsonify
from models import User
from extensions import db

users_bp = Blueprint('users', __name__)


@users_bp.route('', methods=['GET'])
def get_users():
    """Get all users"""
    role_filter = request.args.get('role')
    
    if role_filter:
        users = User.query.filter_by(role=role_filter).all()
    else:
        users = User.query.all()
    
    return jsonify({
        'users': [u.to_dict() for u in users],
        'total': len(users)
    }), 200


@users_bp.route('/<int:user_id>', methods=['GET'])
def get_user(user_id):
    """Get a single user by ID"""
    user = User.query.get(user_id)
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    return jsonify({'user': user.to_dict()}), 200


@users_bp.route('/<int:user_id>', methods=['PUT'])
def update_user(user_id):
    """Update a user"""
    user = User.query.get(user_id)
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    data = request.get_json()
    
    if 'name' in data:
        user.name = data['name']
    if 'department' in data:
        user.department = data['department']
    if 'phone' in data:
        user.phone = data['phone']
    if 'role' in data:
        user.role = data['role']
    if 'employee_id' in data:
        user.employee_id = data['employee_id']
    if 'roll_no' in data:
        user.roll_no = data['roll_no']
    if 'semester' in data:
        user.semester = data['semester']
    if 'batch' in data:
        user.batch = data['batch']
    if 'password' in data:
        user.set_password(data['password'])
    
    try:
        db.session.commit()
        return jsonify({
            'message': 'User updated successfully',
            'user': user.to_dict()
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@users_bp.route('/<int:user_id>', methods=['DELETE'])
def delete_user(user_id):
    """Delete a user"""
    user = User.query.get(user_id)
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    try:
        db.session.delete(user)
        db.session.commit()
        return jsonify({'message': 'User deleted successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@users_bp.route('/faculty', methods=['GET'])
def get_faculty():
    """Get all faculty members"""
    faculty = User.query.filter_by(role='faculty').all()
    
    return jsonify({
        'faculty': [f.to_dict() for f in faculty],
        'total': len(faculty)
    }), 200


@users_bp.route('/students', methods=['GET'])
def get_student_users():
    """Get all student users"""
    students = User.query.filter_by(role='student').all()
    
    return jsonify({
        'students': [s.to_dict() for s in students],
        'total': len(students)
    }), 200
