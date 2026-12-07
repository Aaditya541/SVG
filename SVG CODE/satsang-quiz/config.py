"""
config.py — Application configuration
Edit DB_PASSWORD to match your MySQL setup.
"""
import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    SECRET_KEY      = os.getenv("SECRET_KEY", "satsang_quiz_secret_2024")
    DEBUG           = os.getenv("FLASK_DEBUG", "true").lower() == "true"

    DB_HOST         = os.getenv("DB_HOST", "localhost")
    DB_PORT         = int(os.getenv("DB_PORT", 3306))
    DB_USER         = os.getenv("DB_USER", "root")
    DB_PASSWORD     = os.getenv("DB_PASSWORD", "")      # ← Your MySQL password
    DB_NAME         = os.getenv("DB_NAME", "satsang_quiz")
