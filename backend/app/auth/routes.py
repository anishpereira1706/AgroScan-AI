from flask import Blueprint, request, jsonify, session
from app.auth.utils import register_user, login_user
from pymongo import MongoClient

auth_bp = Blueprint("auth", __name__)

# DB reference (for live check endpoints)
client = MongoClient("mongodb://localhost:27017/")
db = client.agroscan
users_collection = db.users

# ✅ Registration route
@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.json
    required_fields = ["fullName", "username", "email", "phone", "password"]
    if not all(field in data for field in required_fields):
        return jsonify({"success": False, "message": "Missing fields"}), 400

    success, message = register_user(
        data["fullName"],
        data["username"],
        data["email"],
        data["phone"],
        data["password"]
    )
    return jsonify({"success": success, "message": message}), 200 if success else 400

# ✅ Login
@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.json
    if "identifier" not in data or "password" not in data:
        return jsonify({"success": False, "message": "Missing credentials"}), 400

    # ⬇️ Unpack username as well
    success, msg, role, full_name, username, user_id = login_user(data["identifier"], data["password"])

    if success:
        session["user_id"] = user_id
        session["username"] = username  # ✅ Always store real username in session
        session["role"] = role
        session["full_name"] = full_name

        return jsonify({
            "success": True,
            "message": "Login successful",
            "role": role,
            "full_name": full_name
        }), 200

    return jsonify({"success": False, "message": msg}), 401

# ✅ Session check
@auth_bp.route("/check", methods=["GET"])
def check_login():
    if "username" in session:
        return jsonify({
            "loggedIn": True,
            "full_name": session.get("full_name", "User"),  # ✅ Return full name
            "role": session.get("role", "user")
        })
    return jsonify({"loggedIn": False})

# ✅ Get user details for logged-in user
@auth_bp.route("/user-details", methods=["GET"])
def get_user_details():
    if "user_id" not in session:
        return jsonify({"error": "Unauthorized"}), 401

    try:
        from bson import ObjectId
        user = users_collection.find_one(
            {"_id": ObjectId(session["user_id"])},
            {"email": 1, "phone": 1, "full_name": 1, "username": 1}
        )

        if user:
            return jsonify({
                "email": user.get("email", ""),
                "phone": user.get("phone", ""),
                "full_name": user.get("full_name", ""),
                "username": user.get("username", "")
            })
        else:
            return jsonify({"error": "User not found"}), 404

    except Exception as e:
        print(f"Error getting user details: {e}")
        return jsonify({"error": "Internal server error"}), 500


# ✅ Logout
@auth_bp.route("/logout", methods=["GET"])
def logout():
    session.clear()
    return jsonify({"message": "Logged out"}), 200

# ✅ Live username check
@auth_bp.route("/check-username", methods=["POST"])
def check_username():
    username = request.json.get("username")
    exists = users_collection.find_one({"username": username}) is not None
    return jsonify({"exists": exists})

# ✅ Live email check
@auth_bp.route("/check-email", methods=["POST"])
def check_email():
    email = request.json.get("email")
    exists = users_collection.find_one({"email": email}) is not None
    return jsonify({"exists": exists})
