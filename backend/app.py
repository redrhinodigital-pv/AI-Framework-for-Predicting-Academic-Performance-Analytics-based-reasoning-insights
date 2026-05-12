from flask import Flask
from flask_cors import CORS
from config import Config
from extensions import db

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    db.init_app(app)

    # ✅ Correct CORS setup
    CORS(app, supports_credentials=True)

    from routes.auth import auth_bp
    from routes.students import students_bp
    from routes.users import users_bp

    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(students_bp, url_prefix='/api/students')
    app.register_blueprint(users_bp, url_prefix='/api/users')

    from models import User, Student

    with app.app_context():
        db.create_all()

    @app.route('/api/health')
    def health_check():
        return {"status": "healthy"}

    return app


if __name__ == "__main__":
    app = create_app()
    app.run(debug=True)
