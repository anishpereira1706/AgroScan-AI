# app/iot/utils.py

from pymongo import MongoClient
from datetime import datetime
import os
import json

# MongoDB Setup
client = MongoClient("mongodb://localhost:27017/")
db = client.agroscan
iot_collection = db.iot_data
prediction_iot_links_collection = db.prediction_iot_links

def save_iot_data(user_id, temperature, humidity, moisture, light):
    data = {
        "user_id": user_id,
        "temperature": temperature,
        "humidity": humidity,
        "moisture": moisture,
        "light": light,
        "timestamp": datetime.utcnow()
    }
    result = iot_collection.insert_one(data)
    return str(result.inserted_id)

def load_iot_recommendations():
    path = os.path.join(os.path.dirname(__file__), "iot_recommendations.json")
    with open(path, "r") as f:
        return json.load(f)

def load_alternate_crops():
    path = os.path.join(os.path.dirname(__file__), "alternate_crops.json")
    with open(path, "r") as f:
        return json.load(f)

def save_prediction_iot_link(user_id, prediction_id, iot_id):
    link_doc = {
        "user_id": user_id,
        "prediction_id": prediction_id,
        "iot_id": iot_id,
        "linked_at": datetime.utcnow()
    }
    result = prediction_iot_links_collection.insert_one(link_doc)
    return str(result.inserted_id)
