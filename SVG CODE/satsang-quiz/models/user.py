"""
models/user.py — User CRUD operations
"""
from models.db import query


def get_all_users():
    rows = query(
        "SELECT id, name, country, state, city, phone, dob, email, "
        "qualified_level2, total_matches, total_corrects "
        "FROM users ORDER BY name",
        fetch=True,
    )
    for r in rows:
        if r.get("dob"):
            r["dob"] = str(r["dob"])
    return rows


def get_user_by_email(email: str):
    """Return user matching email (None if not found)."""
    if not email:
        return None
    rows = query(
        "SELECT id, name, country, state, city, phone, dob, email, "
        "qualified_level2, total_matches, total_corrects "
        "FROM users WHERE email = %s LIMIT 1",
        (email.strip().lower(),),
        fetch=True,
    )
    if not rows:
        return None
    u = rows[0]
    if u.get("dob"):
        u["dob"] = str(u["dob"])
    return u


def get_user_by_id(user_id: int):
    rows = query(
        "SELECT id, name, country, state, city, phone, dob, email, "
        "qualified_level2, total_matches, total_corrects "
        "FROM users WHERE id = %s",
        (user_id,),
        fetch=True,
    )
    if not rows:
        return None
    u = rows[0]
    if u.get("dob"):
        u["dob"] = str(u["dob"])

    # Attach game history (last 30 entries)
    logs = query(
        "SELECT id, score, total, percentage, topics, time_taken, played_at "
        "FROM quiz_results WHERE user_id = %s "
        "ORDER BY played_at DESC LIMIT 30",
        (user_id,),
        fetch=True,
    )
    for log in logs:
        log["played_at"] = str(log["played_at"])
    u["logs"] = logs
    return u


def create_user(name, country, state, city, phone, dob, qualified_level2, email=None):
    return query(
        "INSERT INTO users (name, country, state, city, phone, dob, qualified_level2, email) "
        "VALUES (%s, %s, %s, %s, %s, %s, %s, %s)",
        (name, country, state, city, phone, dob or None,
         int(qualified_level2), (email.strip().lower() if email else None)),
    )


def update_user(user_id, name, country, state, city, phone, dob, qualified_level2, email=None):
    query(
        "UPDATE users SET name=%s, country=%s, state=%s, city=%s, "
        "phone=%s, dob=%s, qualified_level2=%s, email=%s WHERE id=%s",
        (name, country, state, city, phone, dob or None,
         int(qualified_level2),
         (email.strip().lower() if email else None),
         user_id),
    )


def increment_stats(user_id: int, score: int):
    query(
        "UPDATE users SET total_matches = total_matches + 1, "
        "total_corrects = total_corrects + %s WHERE id = %s",
        (score, user_id),
    )
