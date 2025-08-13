from flask import Flask, send_from_directory
from flask_cors import CORS
from app.routes import api_bp
from app.auth.routes import auth_bp
from app.admin.routes import admin_bp
from app.iot.routes import iot
from app.contact.routes import contact_bp
import os

def create_app():
    app = Flask(__name__)
    app.secret_key = "agroscan-session-key-123"

    # ✅ Enable CORS with credentials and allow your frontend
    CORS(app, supports_credentials=True, origins=["http://localhost:5173"])

    # ✅ Register Blueprints
    app.register_blueprint(api_bp)
    app.register_blueprint(auth_bp, url_prefix="/auth")
    app.register_blueprint(admin_bp)
    app.register_blueprint(iot)
    app.register_blueprint(contact_bp)

    # ✅ Serve uploaded images with correct MIME types
    @app.route('/uploads/<path:filename>')  # <-- Use `path:` for safety
    def serve_uploaded_image(filename):
        upload_folder = os.path.join(app.root_path, 'static', 'uploads')
        return send_from_directory(upload_folder, filename)

    return app

