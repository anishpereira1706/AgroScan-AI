import numpy as np
from PIL import Image
from tensorflow.keras.applications.efficientnet import preprocess_input
import io

def preprocess_image(image_file):
    image = Image.open(image_file).convert("RGB")
    image = image.resize((224, 224))
    image_array = preprocess_input(np.array(image))
    return np.expand_dims(image_array, axis=0) 