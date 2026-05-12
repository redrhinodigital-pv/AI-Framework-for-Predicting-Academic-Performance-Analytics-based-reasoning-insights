from flask import Blueprint, request, jsonify
from models import User
from extensions import db

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/signup', methods=['POST'])
def signup():
    data = request.get_json()

    required = ['email', 'password', 'name', 'role']
    for field in required:
        if field not in data:
            return jsonify({'error': f'{field} required'}), 400

    if User.query.filter_by(email=data['email']).first():
        return jsonify({'error': 'Email exists'}), 409

    user = User(
        email=data['email'],
        name=data['name'],
        role=data['role']
    )

    user.set_password(data['password'])

    db.session.add(user)
    db.session.commit()

    return jsonify({
        'message': 'User registered',
        'user': user.to_dict()
    }), 201


@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()

    user = User.query.filter_by(email=data['email']).first()

    if not user or not user.check_password(data['password']):
        return jsonify({'error': 'Invalid credentials'}), 401

    return jsonify({
        'message': 'Login successful',
        'user': user.to_dict()
    }), 200
