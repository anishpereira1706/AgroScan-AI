# app/iot/routes.py

from flask import Blueprint, jsonify, session, request
from app.iot.utils import save_iot_data
from app.iot.utils import load_iot_recommendations
from app.iot.utils import load_alternate_crops
from app.iot.utils import save_prediction_iot_link
import requests
from bson import ObjectId

iot = Blueprint('iot', __name__)

@iot.route("/get-soil-data", methods=["GET"])
def get_soil_data_from_esp32():
    try:
        # ✅ Get user ID from session
        user_id = session.get("user_id")
        if not user_id:
            return jsonify({"error": "User not authenticated"}), 401

        esp32_ip = "http://192.168.4.1/get-sensor-data"
        response = requests.get(esp32_ip, timeout=5)

        if response.status_code == 200:
            data = response.json()
            temperature = data.get("temperature")
            humidity = data.get("humidity")
            moisture = data.get("soil_moisture")
            light = data.get("light_intensity")

            if None in (temperature, humidity, moisture, light):
                return jsonify({"error": "Incomplete data from ESP32"}), 500

            inserted_id = save_iot_data(user_id, temperature, humidity, moisture, light)

            print(f"🛰️ IoT data saved with ID: {inserted_id}")

            return jsonify({
                "status": "success",
                "temperature": temperature,
                "humidity": humidity,
                "moisture": moisture,
                "light": light,
                "id": inserted_id
            }), 200
        else:
            return jsonify({"error": "Failed to get response from ESP32"}), 500

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@iot.route("/get-iot-advice", methods=["POST"])
def get_iot_advice():
    try:
        data = request.get_json()
        print("📦 Received /get-iot-advice payload:", data)
        data = request.json
        predicted_class = data.get("predicted_class")
        temperature = data.get("temperature")
        humidity = data.get("humidity")
        moisture = data.get("moisture")
        light = data.get("light")

        if None in (predicted_class, temperature, humidity, moisture, light):
            return jsonify({"error": "Missing input data"}), 400

        # Load JSON data
        recommendations = load_iot_recommendations()
        alternates = load_alternate_crops()
        rec = recommendations.get(predicted_class)

        if not rec:
            return jsonify({"error": "No recommendations found for this disease"}), 404

        optimal = rec["optimal_conditions"]
        improvement = rec.get("improvement_recommendations", {})

        def check(value, minmax):
            return minmax[0] <= value <= minmax[1]

        # Analyze current values vs. optimal
        result = {
            "temperature_status": "✅ OK" if check(temperature, optimal["temperature"]) else f"⚠️ {improvement.get('temperature', 'Temperature not optimal')}",
            "humidity_status": "✅ OK" if check(humidity, optimal["humidity"]) else f"⚠️ {improvement.get('humidity', 'Humidity not optimal')}",
            "moisture_status": "✅ OK" if check(moisture, optimal["moisture"]) else f"⚠️ {improvement.get('moisture', 'Moisture not optimal')}",
            "light_status": "✅ OK" if check(light, optimal["light"]) else f"⚠️ {improvement.get('light', 'Light not optimal')}",
            "ideal_soil_profile": rec.get("ideal_soil_profile", {}),
            "general_advice": rec.get("general_advice", "No advice provided.")
        }

        # 🔍 Advanced matching algorithm for more accurate crop recommendations
        best_crops = []
        for crop in alternates:
            conds = crop["suitable_conditions"]

            # Calculate precise match scores for each parameter
            def calculate_match_score(value, range_min, range_max):
                if range_min <= value <= range_max:
                    # Perfect match - calculate how centered the value is in the range
                    range_center = (range_min + range_max) / 2
                    range_width = range_max - range_min
                    if range_width == 0:
                        return 1.0  # Perfect match for exact values
                    distance_from_center = abs(value - range_center)
                    normalized_distance = distance_from_center / (range_width / 2)
                    return 1.0 - (normalized_distance * 0.2)  # 0.8 to 1.0 for matches
                else:
                    # Calculate how close we are to the acceptable range
                    if value < range_min:
                        distance = range_min - value
                        max_distance = range_min * 0.5  # Allow 50% deviation
                    else:
                        distance = value - range_max
                        max_distance = range_max * 0.5  # Allow 50% deviation

                    if distance > max_distance:
                        return 0.0  # Too far from acceptable range
                    else:
                        # Partial match based on proximity
                        proximity = 1.0 - (distance / max_distance)
                        return proximity * 0.6  # 0.0 to 0.6 for near matches

            # Calculate individual parameter scores
            temp_score = calculate_match_score(temperature, conds["temperature"][0], conds["temperature"][1])
            humidity_score = calculate_match_score(humidity, conds["humidity"][0], conds["humidity"][1])
            moisture_score = calculate_match_score(moisture, conds["moisture"][0], conds["moisture"][1])
            light_score = calculate_match_score(light, conds["light"][0], conds["light"][1])

            # Calculate weighted overall score
            # Temperature and humidity are most important for crop viability
            overall_score = (temp_score * 0.3 + humidity_score * 0.3 +
                           moisture_score * 0.2 + light_score * 0.2)

            # Only include crops with reasonable compatibility (>= 0.4 out of 1.0)
            if overall_score >= 0.4:
                # Convert to percentage for display
                match_percentage = int(overall_score * 100)

                best_crops.append({
                    "name": crop["name"],
                    "match_score": f"{match_percentage}%",
                    "reason": crop.get("reason", "Suitable based on current conditions"),
                    "raw_score": overall_score
                })

        # Sort by raw score and limit to top 4 crops
        sorted_crops = sorted(best_crops, key=lambda x: x["raw_score"], reverse=True)
        result["alternate_crops"] = [{k: v for k, v in crop.items() if k != "raw_score"} for crop in sorted_crops[:4]]

        return jsonify(result), 200

    except Exception as e:
        return jsonify({"error": "Internal server error"}), 500


@iot.route("/link-iot-prediction", methods=["POST"])
def link_iot_prediction():
    try:
        data = request.json
        prediction_id = data.get("prediction_id")
        iot_id = data.get("iot_id")
        user_id = session.get("user_id")

        if not (prediction_id and iot_id and user_id):
            return jsonify({"error": "Missing IDs or user not authenticated"}), 400

        # Save link logic here
        link_id = save_prediction_iot_link(user_id, prediction_id, iot_id)  # you implement this

        print(f"✅ Linked: user_id={user_id}, prediction_id={prediction_id}, iot_id={iot_id}, link_id={link_id}")

        return jsonify({"status": "linked", "link_id": link_id}), 200
    except Exception as e:
        print("ERROR in link_iot_prediction:", str(e))
        return jsonify({"error": str(e)}), 500


