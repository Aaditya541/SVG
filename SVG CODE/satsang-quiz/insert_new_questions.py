"""
insert_new_questions.py
Run: python insert_new_questions.py
Reads questions from js_questions.json and inserts into MySQL.
"""
import json, sys
from models.db import get_connection


def insert_all(questions):
    conn = get_connection()
    cur  = conn.cursor()
    ok = skip = 0
    try:
        for q in questions:
            opts = q.get("options", [])
            if len(opts) < 4:
                skip += 1
                continue
            cur.execute(
                "INSERT INTO questions "
                "(question_text, option_a, option_b, option_c, option_d, "
                " correct_answer, topic, level) "
                "VALUES (%s,%s,%s,%s,%s,%s,%s,%s)",
                (q["question"], opts[0], opts[1], opts[2], opts[3],
                 int(q["correctAnswer"]),
                 q.get("topic", "Sawal-Jawab"),
                 q.get("level", "BASIC LEVEL"))
            )
            ok += 1
        conn.commit()
        print(f"✅ Inserted: {ok}  |  Skipped: {skip}")
    except Exception as e:
        conn.rollback()
        print(f"❌ Error: {e}")
    finally:
        cur.close()
        conn.close()


if __name__ == "__main__":
    try:
        with open("js_questions.json", encoding="utf-8") as f:
            data = json.load(f)
        insert_all(data)
    except FileNotFoundError:
        print("❌ js_questions.json not found.")
        print("   Please create js_questions.json with your questions array.")
        sys.exit(1)
