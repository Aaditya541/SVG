"""
models/db.py — MySQL connection pool helper
"""
import mysql.connector
from mysql.connector import Error
from config import Config


def get_connection():
    """Return a new MySQL connection."""
    try:
        return mysql.connector.connect(
            host=Config.DB_HOST,
            port=Config.DB_PORT,
            user=Config.DB_USER,
            password=Config.DB_PASSWORD,
            database=Config.DB_NAME,
            charset="utf8mb4",
            use_unicode=True,
            autocommit=False,
        )
    except Error as exc:
        raise RuntimeError(f"DB connection failed: {exc}") from exc


def query(sql: str, params=None, *, fetch=False):
    """
    Execute *sql* with optional *params*.

    fetch=True  → returns list[dict]
    fetch=False → returns lastrowid (int)
    """
    conn = get_connection()
    cur  = conn.cursor(dictionary=True)
    try:
        cur.execute(sql, params or ())
        if fetch:
            return cur.fetchall()
        conn.commit()
        return cur.lastrowid
    except Error as exc:
        conn.rollback()
        raise RuntimeError(f"Query error: {exc}") from exc
    finally:
        cur.close()
        conn.close()


def init_db():
    """
    Create the database and all tables on first run.
    Reads quiz.sql relative to the project root.
    """
    import os, re

    # Step 1 — connect WITHOUT selecting a DB so we can CREATE it
    try:
        conn = mysql.connector.connect(
            host=Config.DB_HOST,
            port=Config.DB_PORT,
            user=Config.DB_USER,
            password=Config.DB_PASSWORD,
            charset="utf8mb4",
        )
    except Error as exc:
        raise RuntimeError(f"Cannot connect to MySQL: {exc}") from exc

    cur = conn.cursor()
    try:
        cur.execute(
            f"CREATE DATABASE IF NOT EXISTS `{Config.DB_NAME}` "
            "CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
        )
        cur.execute(f"USE `{Config.DB_NAME}`")

        # Create tables inline (no file I/O dependency)
        ddl_statements = [
            """CREATE TABLE IF NOT EXISTS users (
                id               INT AUTO_INCREMENT PRIMARY KEY,
                name             VARCHAR(100)  NOT NULL,
                country          VARCHAR(100)  NOT NULL DEFAULT '',
                state            VARCHAR(100)  NOT NULL DEFAULT '',
                city             VARCHAR(100)  NOT NULL DEFAULT '',
                phone            VARCHAR(25)   NOT NULL DEFAULT '',
                dob              DATE,
                qualified_level2 TINYINT(1)    NOT NULL DEFAULT 0,
                total_matches    INT           NOT NULL DEFAULT 0,
                total_corrects   INT           NOT NULL DEFAULT 0,
                created_at       TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
                updated_at       TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP
                                                        ON UPDATE CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci""",

            """CREATE TABLE IF NOT EXISTS quiz_results (
                id          INT AUTO_INCREMENT PRIMARY KEY,
                user_id     INT            NOT NULL,
                score       INT            NOT NULL DEFAULT 0,
                total       INT            NOT NULL DEFAULT 0,
                percentage  DECIMAL(5,2)   NOT NULL DEFAULT 0.00,
                topics      VARCHAR(255)   NOT NULL DEFAULT '',
                time_taken  VARCHAR(50)    NOT NULL DEFAULT '',
                played_at   TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci""",

            """CREATE TABLE IF NOT EXISTS questions (
                id             INT AUTO_INCREMENT PRIMARY KEY,
                question_text  TEXT         NOT NULL,
                option_a       TEXT         NOT NULL,
                option_b       TEXT         NOT NULL,
                option_c       TEXT         NOT NULL,
                option_d       TEXT         NOT NULL,
                correct_answer TINYINT(1)   NOT NULL,
                topic          VARCHAR(100) NOT NULL DEFAULT 'Sawal-Jawab',
                level          VARCHAR(50)  NOT NULL DEFAULT 'BASIC LEVEL'
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci""",
        ]
        for stmt in ddl_statements:
            cur.execute(stmt)

        conn.commit()
        print(f"[DB] Database '{Config.DB_NAME}' and tables are ready.")
    finally:
        cur.close()
        conn.close()
