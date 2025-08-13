from flask import Blueprint, request, jsonify, session
from app.model.predict import load_model, predict_image
from app.utils.preprocessing import preprocess_image
from pymongo import MongoClient
from werkzeug.utils import secure_filename
import datetime
import os
import json
from bson import ObjectId

api_bp = Blueprint("api", __name__)
model, class_names = load_model()

# Setup MongoDB
client = MongoClient("mongodb://localhost:27017/")
db = client.agroscan
predictions_collection = db.predictions
iot_data_collection = db.iot_data
prediction_iot_links_collection = db.prediction_iot_links


# ✅ Load prevention.json only once
with open(os.path.join("app", "model", "prevention.json")) as f:
    prevention_data = json.load(f)

UPLOAD_FOLDER = os.path.join("app", "static", "uploads")
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

@api_bp.route("/predict", methods=["POST"])
def predict():
    if "image" not in request.files:
        print("❌ No image part in request.")
        return jsonify({"error": "No image file provided"}), 400

   # username = session.get("username")
   # if not username:
    user_id = session.get("user_id")
    if not user_id:

        print("❌ Unauthorized access attempt.")
        return jsonify({"error": "Unauthorized. Please login first."}), 401

    image_file = request.files["image"]
    print("✅ Received image file:", image_file.filename)

    try:
        # ✅ Save uploaded image to disk
        safe_name = secure_filename(image_file.filename)
        filename = f"{datetime.datetime.now().strftime('%Y%m%d%H%M%S')}_{safe_name}"
        filepath = os.path.join(UPLOAD_FOLDER, filename)
        image_file.save(filepath)
        print("✅ Image saved to:", filepath)

        image = preprocess_image(open(filepath, 'rb'))  # Load from saved path
        print("✅ Preprocessing successful")

        prediction = predict_image(model, class_names, image)
        print("✅ Prediction:", prediction)

        predicted_class = prediction["class"]

        # ✅ Find cause and cure
        details = next(
            (item for item in prevention_data if item["name"] == predicted_class),
            {"cause": "Cause not found", "cure": "Cure not found"}
        )
        print("✅ Found details:", details)

        # ✅ Check if it's background detection - don't store in database
        if predicted_class == "Background_without_leaves":
            print("⚠️ Background detected - not storing in database")
            # Clean up the uploaded image since we're not storing the prediction
            try:
                os.remove(filepath)
                print("✅ Cleaned up uploaded image file")
            except Exception as e:
                print(f"⚠️ Failed to clean up image file: {e}")

            # Still return the prediction but without storing it
            return jsonify({
                "prediction": prediction,
                "details": {
                    "cause": "No plant leaf detected in the image",
                    "cure": "Please upload a clear image of a plant leaf for accurate disease detection"
                },
                "id": None  # No database ID since we're not storing it
            }), 200

        # ✅ Store valid predictions in MongoDB
        result = predictions_collection.insert_one({
           # "username": username,
            "user_id": user_id,
            "image_filename": filename,  # ✅ Store new filename
            "prediction": prediction,
            "details": details,
            "timestamp": datetime.datetime.now()
        })
        print("✅ Stored in MongoDB")


        return jsonify({
            "prediction": prediction,
            "details": details,
            "id": str(result.inserted_id)
        }), 200

    except Exception as e:
        print("❌ ERROR during prediction:", str(e))
        return jsonify({"error": str(e)}), 500

@api_bp.route("/history", methods=["GET"])
def history():
    user_id = session.get("user_id")  # ✅ Use user_id instead of username
    if not user_id:
        return jsonify({"error": "Unauthorized"}), 401

    records = predictions_collection.find({"user_id": user_id}).sort("timestamp", -1).limit(10)
    
    history = []
    for record in records:
        history.append({
            "_id": str(record.get("_id")),  # 🆔 Include ID as string if needed for frontend
            "image_filename": record.get("image_filename", ""),
            "prediction": record.get("prediction", {}),
            "details": record.get("details", {}),
            "timestamp": record.get("timestamp").strftime("%Y-%m-%d %H:%M:%S"),
        })

    return jsonify(history), 200

@api_bp.route("/advanced-history", methods=["GET"])
def get_advanced_history():
    user_id = session.get("user_id")
    predictions = list(predictions_collection.find({"user_id": user_id}).sort("timestamp", -1).limit(10))

    result = []
    for prediction in predictions:
        prediction_id = str(prediction["_id"])
        iot_link = prediction_iot_links_collection.find_one({"prediction_id": prediction_id})
        result.append({
            "_id": prediction_id,
            "image_filename": prediction["image_filename"],
            "prediction": prediction["prediction"],
            "details": prediction.get("details", {}),
            "timestamp": prediction["timestamp"],
            "iot_linked": iot_link is not None
        })

    return jsonify(result), 200


@api_bp.route('/prediction/<prediction_id>', methods=['GET'])
def get_prediction_by_id(prediction_id):
    try:
        prediction = predictions_collection.find_one({"_id": ObjectId(prediction_id)})
        if not prediction:
            return jsonify({"error": "Prediction not found"}), 404

        # Look for the linked IoT ID in the separate collection
        link = prediction_iot_links_collection.find_one({"prediction_id": prediction_id})
        if link:
            prediction["iot_id"] = link.get("iot_id")

        prediction["_id"] = str(prediction["_id"])
        return jsonify({"prediction": prediction}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@api_bp.route('/iot/<iot_id>', methods=['GET'])
def get_iot_by_id(iot_id):
    try:
        iot_doc = iot_data_collection.find_one({"_id": ObjectId(iot_id)})
        if not iot_doc:
            return jsonify({"error": "IoT data not found"}), 404

        return jsonify({
            "temperature": iot_doc["temperature"],
            "humidity": iot_doc["humidity"],
            "moisture": iot_doc["moisture"],
            "light": iot_doc["light"]
        }), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500








