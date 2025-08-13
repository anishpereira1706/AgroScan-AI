from flask import Blueprint, jsonify, request, session
from app.admin.utils import get_all_users, delete_user_by_username, toggle_user_active_status
from app.admin.utils import get_all_predictions, delete_prediction_by_id
from bson import ObjectId
import os
import json

admin_bp = Blueprint("admin", __name__)

# 🔒 Middleware-like admin check
def require_admin():
    if session.get("role") != "admin":
        return jsonify({"error": "Unauthorized"}), 403
    return None

@admin_bp.route("/admin/users", methods=["GET"])
def fetch_users():
    auth_error = require_admin()
    if auth_error:
        return auth_error

    search = request.args.get("search")
    users = get_all_users(search)
    return jsonify({"users": users})


@admin_bp.route("/admin/users/<username>", methods=["DELETE"])
def delete_user(username):
    auth_error = require_admin()
    if auth_error:
        return auth_error

    if delete_user_by_username(username):
        return jsonify({"success": True, "message": f"User {username} deleted"})
    else:
        return jsonify({"success": False, "message": f"User {username} not found"}), 404


@admin_bp.route("/admin/users/toggle-active/<user_id>", methods=["PATCH"])
def toggle_user_status(user_id):
    auth_error = require_admin()
    if auth_error:
        return auth_error

    if toggle_user_active_status(user_id):
        return jsonify({"success": True, "message": "User status toggled"})
    else:
        return jsonify({"success": False, "message": "User not found"}), 404


@admin_bp.route("/admin/predictions", methods=["GET"])
def admin_get_predictions():
    if session.get("role") != "admin":
        return jsonify({"error": "Unauthorized"}), 403

    predictions = get_all_predictions()
    return jsonify({"predictions": predictions}), 200


@admin_bp.route("/admin/predictions/<prediction_id>", methods=["DELETE"])
def admin_delete_prediction(prediction_id):
    if session.get("role") != "admin":
        return jsonify({"error": "Unauthorized"}), 403

    success = delete_prediction_by_id(ObjectId(prediction_id))
    if success:
        return jsonify({"success": True})
    return jsonify({"success": False, "message": "Prediction not found"}), 404


PREVENTION_FILE = os.path.join("app", "model", "prevention.json")

# 📌 Get full prevention data
@admin_bp.route("/admin/prevention", methods=["GET"])
def get_prevention_data():
    try:
        with open(PREVENTION_FILE) as f:
            data = json.load(f)
        return jsonify({"data": data})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# 📌 Update cause and cure of a single disease
@admin_bp.route("/admin/prevention/update", methods=["PUT"])
def update_prevention_entry():
    data = request.json
    name = data.get("name")
    cause = data.get("cause")
    cure = data.get("cure")

    if not name or cause is None or cure is None:
        return jsonify({"error": "Missing fields"}), 400

    try:
        with open(PREVENTION_FILE) as f:
            entries = json.load(f)

        found = False
        for entry in entries:
            if entry["name"] == name:
                entry["cause"] = cause
                entry["cure"] = cure
                found = True
                break

        if not found:
            return jsonify({"error": "Entry not found"}), 404

        with open(PREVENTION_FILE, "w") as f:
            json.dump(entries, f, indent=2)

        return jsonify({"success": True, "message": "Updated successfully"})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@admin_bp.route("/admin/iot-recommendation", methods=["GET"])
def get_iot_recommendation():
    try:
        file_path = os.path.join("app", "iot", "iot_recommendations.json")
        with open(file_path) as f:
            data = json.load(f)
        return jsonify({"data": data})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@admin_bp.route("/admin/iot-recommendation", methods=["POST"])
def update_iot_recommendation():
    try:
        new_data = request.json.get("data")
        if not isinstance(new_data, dict):
            return jsonify({"error": "Invalid data format"}), 400

        file_path = os.path.join("app", "iot", "iot_recommendations.json")
        with open(file_path, "w") as f:
            json.dump(new_data, f, indent=2)

        return jsonify({"success": True, "message": "IoT recommendations updated successfully"})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@admin_bp.route("/admin/alternate-crops", methods=["GET"])
def get_alternate_crops():
    try:
        file_path = os.path.join("app", "iot", "alternate_crops.json")
        with open(file_path) as f:
            data = json.load(f)
        return jsonify({"data": data})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@admin_bp.route("/admin/alternate-crops", methods=["POST"])
def update_alternate_crops():
    try:
        new_data = request.json.get("data")
        if not isinstance(new_data, list):  # ✅ Expect list of crops
            return jsonify({"error": "Invalid data format"}), 400

        file_path = os.path.join("app", "iot", "alternate_crops.json")
        with open(file_path, "w") as f:
            json.dump(new_data, f, indent=2)

        return jsonify({"success": True, "message": "Alternate crop data updated successfully"})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

