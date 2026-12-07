"""
models/game_log.py — Quiz result persistence
"""
from models.db import query


def save_result(user_id, score, total, percentage, topics, time_taken):
    return query(
        "INSERT INTO quiz_results "
        "(user_id, score, total, percentage, topics, time_taken) "
        "VALUES (%s, %s, %s, %s, %s, %s)",
        (user_id, score, total, round(float(percentage), 2), topics, time_taken),
    )


def get_leaderboard(scope="global", country=None, state=None, city=None):
    """
    Returns ranked users.
    scope: 'global' | 'country' | 'state' | 'city'
    """
    clauses, params = [], []

    if scope == "country" and country:
        clauses.append("country = %s")
        params.append(country)
    elif scope == "state" and state:
        clauses.append("state = %s")
        params.append(state)
    elif scope == "city" and city:
        clauses.append("city = %s")
        params.append(city)

    where = ("WHERE " + " AND ".join(clauses)) if clauses else ""
    return query(
        f"SELECT id, name, country, state, city, total_matches, total_corrects "
        f"FROM users {where} "
        f"ORDER BY total_corrects DESC, total_matches ASC "
        f"LIMIT 100",
        params or None,
        fetch=True,
    )
