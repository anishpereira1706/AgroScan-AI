from pymongo import MongoClient
from bson import ObjectId
from datetime import datetime
import os

# MongoDB connection
client = MongoClient("mongodb://localhost:27017/")
db = client.agroscan
users_collection = db.users
predictions_collection = db.predictions

#Get all user data
def get_all_users(search=None):
    query = {"role": {"$ne": "admin"}}  # exclude admin

    if search:
        # Case-insensitive search on full_name, username, or email
        query["$or"] = [
            {"full_name": {"$regex": search, "$options": "i"}},
            {"username": {"$regex": search, "$options": "i"}},
            {"email": {"$regex": search, "$options": "i"}},
        ]

    users = users_collection.find(
        query,
        {
            "_id": 1,
            "full_name": 1,
            "username": 1,
            "email": 1,
            "phone": 1,
            "active": 1
        }
    )

    result = []
    for user in users:
        user["_id"] = str(user["_id"])
        result.append(user)
    return result

#Delete user
def delete_user_by_username(username):
    result = users_collection.delete_one({"username": username})
    return result.deleted_count == 1

#user Status toggle
def toggle_user_active_status(user_id):
    user = users_collection.find_one({"_id": ObjectId(user_id)})
    if not user:
        return False

    new_status = not user.get("active", True)
    users_collection.update_one({"_id": ObjectId(user_id)}, {"$set": {"active": new_status}})
    return True

# Get all user predictions
def get_all_predictions():
    results = []
    for p in predictions_collection.find():
        user_id = p.get("user_id")
        user = users_collection.find_one({"_id": ObjectId(user_id)}, {"full_name": 1, "username": 1})
        
        full_name = user.get("full_name", "Unknown") if user else "Unknown"
        username = user.get("username", "Unknown") if user else "Unknown"

        class_name = p["prediction"].get("class", "")
        parts = class_name.split("___")
        crop = parts[0] if len(parts) > 0 else "Unknown"
        disease = parts[1] if len(parts) > 1 else "Healthy / Unknown"

        results.append({
            "id": str(p["_id"]),
            "user_id": user_id,
            "username": username,
            "full_name": full_name,
            "crop": crop,
            "disease": disease,
            "confidence": round(p["prediction"].get("confidence", 0) * 100, 2),
            "timestamp": p["timestamp"].strftime("%d %b %Y, %I:%M %p") if "timestamp" in p else "N/A",
            "image_filename": p.get("image_filename", "N/A")
        })
    return results

def delete_prediction_by_id(prediction_id):
    prediction = predictions_collection.find_one({"_id": ObjectId(prediction_id)})
    if not prediction:
        return False

    # ✅ Delete associated image file
    image_filename = prediction.get("image_filename")
    if image_filename:
        image_path = os.path.join("app", "static", "uploads", image_filename)
        if os.path.exists(image_path):
            try:
                os.remove(image_path)
                print(f"✅ Deleted image file: {image_filename}")
            except Exception as e:
                print(f"❌ Error deleting image file: {e}")
        else:
            print(f"⚠️ Image file not found: {image_filename}")

    # ✅ Delete the prediction from MongoDB
    result = predictions_collection.delete_one({"_id": prediction_id})
    return result.deleted_count == 1