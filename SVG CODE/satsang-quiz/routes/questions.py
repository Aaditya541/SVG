"""
routes/questions.py — Questions API endpoints
"""
from flask import Blueprint, request, jsonify
from models import question as q_model

questions_bp = Blueprint("questions", __name__, url_prefix="/api/questions")


@questions_bp.route("", methods=["GET"])
def list_questions():
    topic = request.args.get("topic")
    level = request.args.get("level")
    return jsonify(
        success=True,
        questions=q_model.get_questions(topic=topic, level=level),
        topics=q_model.get_distinct_topics(),
    )


@questions_bp.route("", methods=["POST"])
def add_question():
    d    = request.get_json(force=True) or {}
    opts = d.get("options", [])
    if len(opts) < 4:
        return jsonify(success=False, error="4 options required"), 400

    qid = q_model.add_question(
        question_text=d.get("question", ""),
        options=opts,
        correct_answer=int(d.get("correctAnswer", 0)),
        topic=d.get("topic", "Sawal-Jawab"),
        level=d.get("level", "BASIC LEVEL"),
    )
    return jsonify(success=True, id=qid), 201


@questions_bp.route("/bulk", methods=["POST"])
def bulk_questions():
    d    = request.get_json(force=True) or {}
    qs   = d.get("questions", [])
    ins, skp = q_model.bulk_insert(qs)
    return jsonify(success=True, inserted=ins, skipped=skp), 201
