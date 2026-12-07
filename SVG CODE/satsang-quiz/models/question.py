"""
models/question.py — Questions CRUD + seed
"""
from models.db import query, get_connection


def get_questions(topic=None, level=None):
    clauses, params = [], []
    if topic:
        clauses.append("topic = %s")
        params.append(topic)
    if level:
        clauses.append("level = %s")
        params.append(level)

    where = ("WHERE " + " AND ".join(clauses)) if clauses else ""
    rows = query(
        f"SELECT id, question_text, option_a, option_b, option_c, option_d, "
        f"correct_answer, topic, level FROM questions {where}",
        params or None,
        fetch=True,
    )
    result = []
    for r in rows:
        result.append({
            "id":            r["id"],
            "question":      r["question_text"],
            "options":       [r["option_a"], r["option_b"], r["option_c"], r["option_d"]],
            "correctAnswer": r["correct_answer"],
            "topic":         r["topic"],
            "level":         r["level"],
        })
    return result


def get_distinct_topics():
    rows = query("SELECT DISTINCT topic FROM questions ORDER BY topic", fetch=True)
    return [r["topic"] for r in rows]


def add_question(question_text, options, correct_answer, topic, level):
    return query(
        "INSERT INTO questions "
        "(question_text, option_a, option_b, option_c, option_d, correct_answer, topic, level) "
        "VALUES (%s, %s, %s, %s, %s, %s, %s, %s)",
        (question_text, options[0], options[1], options[2], options[3],
         int(correct_answer), topic, level),
    )


def bulk_insert(questions_list):
    """Insert many questions; returns (inserted, skipped) counts."""
    conn = get_connection()
    cur  = conn.cursor()
    inserted = skipped = 0
    try:
        for q in questions_list:
            opts = q.get("options", [])
            if len(opts) < 4:
                skipped += 1
                continue
            try:
                cur.execute(
                    "INSERT INTO questions "
                    "(question_text, option_a, option_b, option_c, option_d, "
                    " correct_answer, topic, level) "
                    "VALUES (%s,%s,%s,%s,%s,%s,%s,%s)",
                    (q["question"], opts[0], opts[1], opts[2], opts[3],
                     int(q["correctAnswer"]),
                     q.get("topic", "Sawal-Jawab"),
                     q.get("level", "BASIC LEVEL")),
                )
                inserted += 1
            except Exception:
                skipped += 1
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        cur.close()
        conn.close()
    return inserted, skipped


def seed_if_empty():
    """Seed the built-in questions only if the table is empty."""
    count = query("SELECT COUNT(*) AS cnt FROM questions", fetch=True)[0]["cnt"]
    if count > 0:
        # Check if new topics exist; if not, add missing ones
        from models.seed_data import ALL_QUESTIONS
        existing_topics = {r["topic"] for r in query("SELECT DISTINCT topic FROM questions", fetch=True)}
        new_qs = [q for q in ALL_QUESTIONS if q.get("topic") not in existing_topics]
        if new_qs:
            ins, skp = bulk_insert(new_qs)
            print(f"[DB] Added {ins} new questions for new topics ({skp} skipped).")
        else:
            print(f"[DB] questions table has {count} rows — all topics present.")
        return

    from models.seed_data import ALL_QUESTIONS
    ins, skp = bulk_insert(ALL_QUESTIONS)
    print(f"[DB] Seeded {ins} questions ({skp} skipped).")
