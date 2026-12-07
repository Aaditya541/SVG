"""
db.py - MySQL Database connection and helper functions
"""

import os
import mysql.connector
from mysql.connector import Error
from dotenv import load_dotenv

load_dotenv()


def get_connection():
    """Create and return a MySQL database connection."""
    try:
        conn = mysql.connector.connect(
            host=os.getenv('DB_HOST', 'localhost'),
            port=int(os.getenv('DB_PORT', 3306)),
            user=os.getenv('DB_USER', 'root'),
            password=os.getenv('DB_PASSWORD', ''),
            database=os.getenv('DB_NAME', 'satsang_quiz'),
            charset='utf8mb4',
            use_unicode=True
        )
        return conn
    except Error as e:
        raise Exception(f"Database connection failed: {e}")


def execute_query(query, params=None, fetch=False):
    """
    Execute a SQL query.
    - fetch=True  -> returns list of dict rows (SELECT)
    - fetch=False -> returns lastrowid (INSERT/UPDATE/DELETE)
    """
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute(query, params or ())
        if fetch:
            result = cursor.fetchall()
            return result
        else:
            conn.commit()
            return cursor.lastrowid
    except Error as e:
        conn.rollback()
        raise Exception(f"Query failed: {e}")
    finally:
        cursor.close()
        conn.close()
