from flask import Blueprint, request, jsonify, session
from app.contact.utils import (
    save_contact_message, 
    get_user_contact_messages,
    get_all_contact_messages,
    update_contact_status,
    update_contact_priority,
    add_admin_reply,
    delete_contact_message,
    get_contact_stats
)

contact_bp = Blueprint("contact", __name__)

# 🔒 Admin check middleware
def require_admin():
    if session.get("role") != "admin":
        return jsonify({"error": "Unauthorized"}), 403
    return None

@contact_bp.route("/contact/submit", methods=["POST"])
def submit_contact():
    """Submit a new contact message"""
    try:
        data = request.json
        required_fields = ["name", "email", "subject", "message"]
        
        if not all(field in data for field in required_fields):
            return jsonify({"success": False, "message": "Missing required fields"}), 400
        
        # Get user_id from session (can be None for anonymous users)
        user_id = session.get("user_id")
        
        contact_id = save_contact_message(
            user_id=user_id,
            name=data["name"],
            email=data["email"],
            subject=data["subject"],
            message=data["message"],
            phone=data.get("phone")
        )
        
        if contact_id:
            return jsonify({
                "success": True, 
                "message": "Your message has been sent successfully! We'll get back to you soon.",
                "contact_id": contact_id
            }), 200
        else:
            return jsonify({"success": False, "message": "Failed to send message"}), 500
            
    except Exception as e:
        print(f"Error in submit_contact: {e}")
        return jsonify({"success": False, "message": "Internal server error"}), 500

@contact_bp.route("/contact/my-messages", methods=["GET"])
def get_my_messages():
    """Get contact messages for the logged-in user"""
    try:
        user_id = session.get("user_id")
        if not user_id:
            return jsonify({"error": "Unauthorized. Please login first."}), 401
        
        messages = get_user_contact_messages(user_id)
        return jsonify({"messages": messages}), 200
        
    except Exception as e:
        print(f"Error in get_my_messages: {e}")
        return jsonify({"error": "Internal server error"}), 500

# Admin routes
@contact_bp.route("/admin/contacts", methods=["GET"])
def admin_get_contacts():
    """Get all contact messages for admin"""
    auth_error = require_admin()
    if auth_error:
        return auth_error
    
    try:
        status_filter = request.args.get("status", "all")
        search = request.args.get("search")
        
        messages = get_all_contact_messages(status_filter, search)
        return jsonify({"contacts": messages}), 200
        
    except Exception as e:
        print(f"Error in admin_get_contacts: {e}")
        return jsonify({"error": "Internal server error"}), 500

@contact_bp.route("/admin/contacts/stats", methods=["GET"])
def admin_get_contact_stats():
    """Get contact message statistics"""
    auth_error = require_admin()
    if auth_error:
        return auth_error
    
    try:
        stats = get_contact_stats()
        return jsonify({"stats": stats}), 200
        
    except Exception as e:
        print(f"Error in admin_get_contact_stats: {e}")
        return jsonify({"error": "Internal server error"}), 500

@contact_bp.route("/admin/contacts/<contact_id>/status", methods=["PATCH"])
def admin_update_contact_status(contact_id):
    """Update contact message status"""
    auth_error = require_admin()
    if auth_error:
        return auth_error
    
    try:
        data = request.json
        status = data.get("status")
        
        if status not in ["unread", "read", "replied", "closed"]:
            return jsonify({"error": "Invalid status"}), 400
        
        success = update_contact_status(contact_id, status)
        if success:
            return jsonify({"success": True, "message": "Status updated successfully"}), 200
        else:
            return jsonify({"success": False, "message": "Failed to update status"}), 500
            
    except Exception as e:
        print(f"Error in admin_update_contact_status: {e}")
        return jsonify({"error": "Internal server error"}), 500

@contact_bp.route("/admin/contacts/<contact_id>/priority", methods=["PATCH"])
def admin_update_contact_priority(contact_id):
    """Update contact message priority"""
    auth_error = require_admin()
    if auth_error:
        return auth_error
    
    try:
        data = request.json
        priority = data.get("priority")
        
        if priority not in ["low", "normal", "high", "urgent"]:
            return jsonify({"error": "Invalid priority"}), 400
        
        success = update_contact_priority(contact_id, priority)
        if success:
            return jsonify({"success": True, "message": "Priority updated successfully"}), 200
        else:
            return jsonify({"success": False, "message": "Failed to update priority"}), 500
            
    except Exception as e:
        print(f"Error in admin_update_contact_priority: {e}")
        return jsonify({"error": "Internal server error"}), 500

@contact_bp.route("/admin/contacts/<contact_id>/reply", methods=["POST"])
def admin_reply_contact(contact_id):
    """Add admin reply to contact message"""
    auth_error = require_admin()
    if auth_error:
        return auth_error
    
    try:
        data = request.json
        reply_message = data.get("reply")
        
        if not reply_message:
            return jsonify({"error": "Reply message is required"}), 400
        
        admin_id = session.get("user_id")
        success = add_admin_reply(contact_id, admin_id, reply_message)
        
        if success:
            return jsonify({"success": True, "message": "Reply added successfully"}), 200
        else:
            return jsonify({"success": False, "message": "Failed to add reply"}), 500
            
    except Exception as e:
        print(f"Error in admin_reply_contact: {e}")
        return jsonify({"error": "Internal server error"}), 500

@contact_bp.route("/admin/contacts/<contact_id>", methods=["DELETE"])
def admin_delete_contact(contact_id):
    """Delete a contact message"""
    auth_error = require_admin()
    if auth_error:
        return auth_error
    
    try:
        success = delete_contact_message(contact_id)
        if success:
            return jsonify({"success": True, "message": "Contact message deleted successfully"}), 200
        else:
            return jsonify({"success": False, "message": "Failed to delete contact message"}), 500
            
    except Exception as e:
        print(f"Error in admin_delete_contact: {e}")
        return jsonify({"error": "Internal server error"}), 500
