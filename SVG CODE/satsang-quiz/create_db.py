"""
create_db.py
MySQL database અને tables automatically create કરે.
Usage: python create_db.py
"""

import os
import mysql.connector
from dotenv import load_dotenv

load_dotenv()

# ── Step 1: Connect without selecting a database ──────────────
conn = mysql.connector.connect(
    host=os.getenv('DB_HOST', 'localhost'),
    port=int(os.getenv('DB_PORT', 3306)),
    user=os.getenv('DB_USER', 'root'),
    password=os.getenv('DB_PASSWORD', ''),
    charset='utf8mb4'
)
cursor = conn.cursor()

DB_NAME = os.getenv('DB_NAME', 'satsang_quiz')

# ── Step 2: Create database ───────────────────────────────────
cursor.execute(
    f"CREATE DATABASE IF NOT EXISTS `{DB_NAME}` "
    "CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
)
cursor.execute(f"USE `{DB_NAME}`")
print(f"✅ Database '{DB_NAME}' ready.")

# ── Step 3: Create tables ─────────────────────────────────────
tables = [
    """
    CREATE TABLE IF NOT EXISTS users (
        id               INT AUTO_INCREMENT PRIMARY KEY,
        name             VARCHAR(100)  NOT NULL,
        country          VARCHAR(100)  NOT NULL,
        state            VARCHAR(100)  NOT NULL,
        city             VARCHAR(100)  NOT NULL,
        phone            VARCHAR(20)   NOT NULL,
        dob              DATE,
        qualified_level2 TINYINT(1)    DEFAULT 0,
        total_matches    INT           DEFAULT 0,
        total_corrects   INT           DEFAULT 0,
        created_at       TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
        updated_at       TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
                                       ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    """,
    """
    CREATE TABLE IF NOT EXISTS game_logs (
        id          INT AUTO_INCREMENT PRIMARY KEY,
        user_id     INT            NOT NULL,
        score       INT            NOT NULL,
        total       INT            NOT NULL,
        percentage  DECIMAL(5,2)   NOT NULL,
        topics      VARCHAR(255),
        time_taken  VARCHAR(50),
        played_at   TIMESTAMP      DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    """,
    """
    CREATE TABLE IF NOT EXISTS questions (
        id             INT AUTO_INCREMENT PRIMARY KEY,
        question_text  TEXT    NOT NULL,
        option_a       TEXT    NOT NULL,
        option_b       TEXT    NOT NULL,
        option_c       TEXT    NOT NULL,
        option_d       TEXT    NOT NULL,
        correct_answer INT     NOT NULL COMMENT '0=A 1=B 2=C 3=D',
        topic          VARCHAR(100) DEFAULT 'Sawal-Jawab',
        level          VARCHAR(50)  DEFAULT 'BASIC LEVEL'
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    """
]

for sql in tables:
    cursor.execute(sql)
    conn.commit()

print("✅ Tables created: users, game_logs, questions")

cursor.close()
conn.close()
print("\n🎉 Database setup complete! Now run:  python seed_questions.py")
