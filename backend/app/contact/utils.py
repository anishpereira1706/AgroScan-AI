from pymongo import MongoClient
from bson import ObjectId
from datetime import datetime

# MongoDB connection
client = MongoClient("mongodb://localhost:27017/")
db = client.agroscan
contacts_collection = db.contacts
users_collection = db.users

def save_contact_message(user_id, name, email, subject, message, phone=None):
    """Save a contact message to the database"""
    try:
        contact_data = {
            "user_id": user_id,  # Can be None for anonymous users
            "name": name,
            "email": email,
            "phone": phone,
            "subject": subject,
            "message": message,
            "status": "unread",  # unread, read, replied, closed
            "priority": "normal",  # low, normal, high, urgent
            "timestamp": datetime.utcnow(),
            "admin_reply": None,
            "admin_reply_timestamp": None,
            "admin_id": None
        }
        
        result = contacts_collection.insert_one(contact_data)
        return str(result.inserted_id)
    except Exception as e:
        print(f"Error saving contact message: {e}")
        return None

def get_user_contact_messages(user_id):
    """Get all contact messages for a specific user"""
    try:
        messages = list(contacts_collection.find(
            {"user_id": user_id}
        ).sort("timestamp", -1))
        
        for message in messages:
            message["_id"] = str(message["_id"])
            if message.get("timestamp"):
                message["timestamp"] = message["timestamp"].strftime("%Y-%m-%d %H:%M:%S")
            if message.get("admin_reply_timestamp"):
                message["admin_reply_timestamp"] = message["admin_reply_timestamp"].strftime("%Y-%m-%d %H:%M:%S")
        
        return messages
    except Exception as e:
        print(f"Error getting user contact messages: {e}")
        return []

def get_all_contact_messages(status_filter=None, search=None):
    """Get all contact messages for admin (with optional filtering)"""
    try:
        query = {}
        
        if status_filter and status_filter != "all":
            query["status"] = status_filter
            
        if search:
            query["$or"] = [
                {"name": {"$regex": search, "$options": "i"}},
                {"email": {"$regex": search, "$options": "i"}},
                {"subject": {"$regex": search, "$options": "i"}},
                {"message": {"$regex": search, "$options": "i"}}
            ]
        
        messages = list(contacts_collection.find(query).sort("timestamp", -1))
        
        # Enrich with user data
        for message in messages:
            message["_id"] = str(message["_id"])
            
            # Get user details if user_id exists
            if message.get("user_id"):
                user = users_collection.find_one(
                    {"_id": ObjectId(message["user_id"])},
                    {"full_name": 1, "username": 1}
                )
                if user:
                    message["user_full_name"] = user.get("full_name", "Unknown")
                    message["username"] = user.get("username", "Unknown")
                else:
                    message["user_full_name"] = "User Not Found"
                    message["username"] = "Unknown"
            else:
                message["user_full_name"] = "Anonymous"
                message["username"] = "Anonymous"
            
            # Format timestamps
            if message.get("timestamp"):
                message["timestamp"] = message["timestamp"].strftime("%Y-%m-%d %H:%M:%S")
            if message.get("admin_reply_timestamp"):
                message["admin_reply_timestamp"] = message["admin_reply_timestamp"].strftime("%Y-%m-%d %H:%M:%S")
        
        return messages
    except Exception as e:
        print(f"Error getting all contact messages: {e}")
        return []

def update_contact_status(contact_id, status):
    """Update the status of a contact message"""
    try:
        result = contacts_collection.update_one(
            {"_id": ObjectId(contact_id)},
            {"$set": {"status": status}}
        )
        return result.modified_count > 0
    except Exception as e:
        print(f"Error updating contact status: {e}")
        return False

def update_contact_priority(contact_id, priority):
    """Update the priority of a contact message"""
    try:
        result = contacts_collection.update_one(
            {"_id": ObjectId(contact_id)},
            {"$set": {"priority": priority}}
        )
        return result.modified_count > 0
    except Exception as e:
        print(f"Error updating contact priority: {e}")
        return False

def add_admin_reply(contact_id, admin_id, reply_message):
    """Add admin reply to a contact message"""
    try:
        result = contacts_collection.update_one(
            {"_id": ObjectId(contact_id)},
            {
                "$set": {
                    "admin_reply": reply_message,
                    "admin_reply_timestamp": datetime.utcnow(),
                    "admin_id": admin_id,
                    "status": "replied"
                }
            }
        )
        return result.modified_count > 0
    except Exception as e:
        print(f"Error adding admin reply: {e}")
        return False

def delete_contact_message(contact_id):
    """Delete a contact message"""
    try:
        result = contacts_collection.delete_one({"_id": ObjectId(contact_id)})
        return result.deleted_count > 0
    except Exception as e:
        print(f"Error deleting contact message: {e}")
        return False

def get_contact_stats():
    """Get contact message statistics for admin dashboard"""
    try:
        total = contacts_collection.count_documents({})
        unread = contacts_collection.count_documents({"status": "unread"})
        replied = contacts_collection.count_documents({"status": "replied"})
        closed = contacts_collection.count_documents({"status": "closed"})
        
        return {
            "total": total,
            "unread": unread,
            "replied": replied,
            "closed": closed
        }
    except Exception as e:
        print(f"Error getting contact stats: {e}")
        return {"total": 0, "unread": 0, "replied": 0, "closed": 0}
