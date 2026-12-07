"""
routes/game.py — Game result + leaderboard endpoints
"""
from flask import Blueprint, request, jsonify
from models import game_log as gl_model
from models import user as user_model

game_bp = Blueprint("game", __name__, url_prefix="/api")


@game_bp.route("/game-log", methods=["POST"])
def save_game_log():
    d          = request.get_json(force=True) or {}
    user_id    = d.get("user_id")
    score      = int(d.get("score", 0))
    total      = int(d.get("total", 0))
    percentage = float(d.get("percentage", 0))
    topics     = d.get("topics", "")
    time_taken = d.get("time_taken", "")

    if not user_id:
        return jsonify(success=False, error="user_id required"), 400

    gl_model.save_result(user_id, score, total, percentage, topics, time_taken)
    user_model.increment_stats(int(user_id), score)
    return jsonify(success=True), 201


@game_bp.route("/leaderboard", methods=["GET"])
def leaderboard():
    scope   = request.args.get("filter", "global")
    user_id = request.args.get("user_id", type=int)

    country = state = city = None
    if scope in ("country", "state", "city") and user_id:
        u = user_model.get_user_by_id(user_id)
        if u:
            country = u.get("country")
            state   = u.get("state")
            city    = u.get("city")

    rows = gl_model.get_leaderboard(scope, country=country, state=state, city=city)
    return jsonify(success=True, leaderboard=rows)
