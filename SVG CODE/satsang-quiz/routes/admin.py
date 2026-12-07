"""
routes/admin.py — Admin panel page + API
"""
from flask import Blueprint, request, jsonify, render_template
from models.db import query

admin_bp = Blueprint("admin", __name__)


# ── Standalone Admin Page ─────────────────────────────────────
@admin_bp.route("/admin")
def admin_page():
    return render_template("admin.html")


# ── Admin API: Users list with filters ───────────────────────
@admin_bp.route("/api/admin/users", methods=["GET"])
def admin_users():
    name    = request.args.get("name", "").strip()
    country = request.args.get("country", "").strip()
    state   = request.args.get("state", "").strip()
    city    = request.args.get("city", "").strip()

    clauses, params = [], []
    if name:    clauses.append("name LIKE %s");    params.append(f"%{name}%")
    if country: clauses.append("country = %s");    params.append(country)
    if state:   clauses.append("state = %s");      params.append(state)
    if city:    clauses.append("city = %s");        params.append(city)

    where = ("WHERE " + " AND ".join(clauses)) if clauses else ""
    rows  = query(
        f"SELECT id, name, country, state, city, phone, dob, "
        f"qualified_level2, total_matches, total_corrects "
        f"FROM users {where} ORDER BY total_corrects DESC",
        params or None, fetch=True,
    )
    for r in rows:
        if r.get("dob"):
            r["dob"] = str(r["dob"])
    return jsonify(success=True, users=rows)


# ── Admin API: Overall stats ──────────────────────────────────
@admin_bp.route("/api/admin/stats", methods=["GET"])
def admin_stats():
    total_users = query("SELECT COUNT(*) AS cnt FROM users",        fetch=True)[0]["cnt"]
    total_games = query("SELECT COUNT(*) AS cnt FROM quiz_results", fetch=True)[0]["cnt"]
    total_q     = query("SELECT COUNT(*) AS cnt FROM questions",    fetch=True)[0]["cnt"]
    return jsonify(success=True,
                   total_users=total_users,
                   total_games=total_games,
                   total_questions=total_q)
