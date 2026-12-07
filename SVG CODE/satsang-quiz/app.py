"""
app.py — Satsang Quiz  |  Flask + MySQL
========================================
Setup:
  1. Edit .env  →  set DB_PASSWORD
  2. pip install -r requirements.txt
  3. python app.py          (DB + tables created automatically)
  4. Open  http://localhost:5000
"""

from flask import Flask, render_template
from flask_cors import CORS
from config import Config
from models.db import init_db
from models.question import seed_if_empty

# ── Blueprints ────────────────────────────────────────────────
from routes.users     import users_bp
from routes.questions import questions_bp
from routes.game      import game_bp
from routes.admin     import admin_bp

# ── App factory ───────────────────────────────────────────────
def create_app():
    app = Flask(
        __name__,
        template_folder="templates",
        static_folder="static",
        static_url_path="/static",
    )
    app.config.from_object(Config)
    CORS(app)

    # Register API blueprints
    app.register_blueprint(users_bp)
    app.register_blueprint(questions_bp)
    app.register_blueprint(game_bp)
    app.register_blueprint(admin_bp)

    # Serve the single-page frontend
    @app.route("/")
    def index():
        return render_template("index.html")

    return app


# ── Entry point ───────────────────────────────────────────────
if __name__ == "__main__":
    # 1. Create DB + tables
    init_db()

    # 2. Seed questions if table is empty
    seed_if_empty()

    # 3. Start Flask
    app = create_app()
    print("\n✅  Satsang Quiz running at  http://localhost:5000\n")
    app.run(
        host="0.0.0.0",
        port=5000,
        debug=Config.DEBUG,
    )
