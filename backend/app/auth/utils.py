from flask_bcrypt import Bcrypt
from pymongo import MongoClient

bcrypt = Bcrypt()

# Connect to MongoDB
client = MongoClient("mongodb://localhost:27017/")
db = client.agroscan
users_collection = db.users

def register_user(full_name, username, email, phone, password):
    # Check duplicates
    if users_collection.find_one({"username": username}):
        return False, "Username already exists"
    if users_collection.find_one({"email": email}):
        return False, "Email already registered"

    # Hash password
    hashed_pw = bcrypt.generate_password_hash(password).decode('utf-8')

    # Insert user
    users_collection.insert_one({
        "full_name": full_name,
        "username": username,
        "email": email,
        "phone": phone,
        "password": hashed_pw,
        "role": "user",
        "active": True
    })
    return True, "User registered successfully"

def login_user(identifier, password):
    user = users_collection.find_one({
        "$or": [
            {"username": identifier},
            {"email": identifier}
        ]
    })

    if user and bcrypt.check_password_hash(user["password"], password):
        return (
            True,
            "Login successful",
            user.get("role", "user"),
            user.get("full_name", ""),
            user.get("username"),  # ✅ return actual username
            str(user["_id"])  # ✅ Return user ID as string
        )

    return False, "Invalid username/email or password", None, None, None



