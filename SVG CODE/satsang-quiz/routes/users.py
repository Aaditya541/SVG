"""
routes/users.py — User profile API endpoints
"""
from flask import Blueprint, request, jsonify
from models import user as user_model

users_bp = Blueprint("users", __name__, url_prefix="/api/users")


# ── Email login ───────────────────────────────────────────────
@users_bp.route("/login", methods=["POST"])
def email_login():
    """
    Login with email.
    Returns user data if email exists, else error.
    Frontend uses this to show only the logged-in user's profile.
    """
    d     = request.get_json(force=True) or {}
    email = (d.get("email") or "").strip().lower()
    if not email:
        return jsonify(success=False, error="Email ભરો"), 400

    user = user_model.get_user_by_email(email)
    if not user:
        return jsonify(success=False, error="not_found"), 404

    return jsonify(success=True, user=user)


# ── List all users (used for profile selection screen) ────────
@users_bp.route("", methods=["GET"])
def list_users():
    return jsonify(success=True, users=user_model.get_all_users())


# ── Create user ───────────────────────────────────────────────
@users_bp.route("", methods=["POST"])
def create_user():
    d = request.get_json(force=True) or {}
    name    = (d.get("name") or "").strip()
    country = (d.get("country") or "").strip()
    state   = (d.get("state") or "").strip()
    city    = (d.get("city") or "").strip()
    phone   = (d.get("phone") or "").strip()
    dob     = d.get("dob") or None
    qual    = bool(d.get("qualified_level2", False))
    email   = (d.get("email") or "").strip().lower() or None

    if not all([name, country, state, city, phone]):
        return jsonify(success=False, error="બધી માહિતી ભરો"), 400

    # Check duplicate email
    if email:
        existing = user_model.get_user_by_email(email)
        if existing:
            return jsonify(success=False, error="email_exists",
                           user_id=existing["id"]), 409

    user_id = user_model.create_user(name, country, state, city, phone,
                                      dob, qual, email)
    return jsonify(success=True, user_id=user_id), 201


# ── Get single user ───────────────────────────────────────────
@users_bp.route("/<int:user_id>", methods=["GET"])
def get_user(user_id):
    u = user_model.get_user_by_id(user_id)
    if not u:
        return jsonify(success=False, error="User not found"), 404
    return jsonify(success=True, user=u)


# ── Update user ───────────────────────────────────────────────
@users_bp.route("/<int:user_id>", methods=["PUT"])
def update_user(user_id):
    d = request.get_json(force=True) or {}
    name    = (d.get("name") or "").strip()
    country = (d.get("country") or "").strip()
    state   = (d.get("state") or "").strip()
    city    = (d.get("city") or "").strip()
    phone   = (d.get("phone") or "").strip()
    dob     = d.get("dob") or None
    qual    = bool(d.get("qualified_level2", False))
    email   = (d.get("email") or "").strip().lower() or None

    if not all([name, country, state, city, phone]):
        return jsonify(success=False, error="બધી માહિતી ભરો"), 400

    user_model.update_user(user_id, name, country, state, city, phone,
                            dob, qual, email)
    return jsonify(success=True)
