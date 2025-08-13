import numpy as np
import tensorflow as tf
import os
import json  # <-- Only new import needed

def load_model():
    model_path = os.path.join(os.path.dirname(__file__), 'agroscan_efficientnet_finetuned.keras')
    model = tf.keras.models.load_model(model_path)

    # Changed from text file to JSON loading
    class_file = os.path.join(os.path.dirname(__file__), 'class_names.json')
    with open(class_file, "r") as f:
        class_names = json.load(f)  # <-- Only changed line in this function

    return model, class_names

def predict_image(model, class_names, image_array):
    predictions = model.predict(image_array, verbose=0)  # Added verbose=0 for clean output
    predicted_index = np.argmax(predictions[0])
    predicted_class = class_names[predicted_index]
    confidence = float(np.round(predictions[0][predicted_index], 4))  # Better rounding

    return {
        "class": predicted_class,
        "confidence": confidence
    }