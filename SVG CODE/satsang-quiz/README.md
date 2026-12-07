# Satsang Quiz - Python Flask + MySQL

## ⚡ Setup Steps

### 1. MySQL Database Setup
MySQL Workbench અથવા phpMyAdmin ખોલો અને `schema.sql` run કરો:
```sql
source schema.sql
```
અથવા MySQL command line:
```
mysql -u root -p < schema.sql
```

### 2. .env File Edit કરો
`.env` file ખોલો અને MySQL password ભરો:
```
DB_PASSWORD=your_actual_password
```

### 3. Python Libraries Install
```
pip install -r requirements.txt
```

### 4. Questions Seed કરો (પ્રથમ વખત)
```
python seed_questions.py
```

### 5. Flask Server Start
```
python app.py
```

### 6. Browser ખોલો
```
http://localhost:5000
```

---

## 📁 Project Structure
```
satsang-quiz/
├── app.py              ← Flask backend (API endpoints)
├── db.py               ← MySQL connection helper
├── schema.sql          ← Database tables
├── seed_questions.py   ← Questions ને MySQL માં insert કરે
├── requirements.txt    ← Python packages
├── .env                ← DB credentials (edit this!)
├── templates/
│   └── index.html      ← Frontend HTML
└── static/
    ├── style.css       ← Styles
    └── script.js       ← Frontend JS (uses Flask APIs)
```

## 🗄️ Database Tables
| Table | Description |
|-------|-------------|
| `users` | Profile data (name, city, stats) |
| `questions` | Quiz questions |
| `game_logs` | History of each quiz played |

## 🔌 API Endpoints
| Method | URL | Description |
|--------|-----|-------------|
| GET | `/api/users` | All users |
| POST | `/api/users` | Create user |
| PUT | `/api/users/<id>` | Update user |
| GET | `/api/users/<id>` | User + logs |
| POST | `/api/game-log` | Save quiz result |
| GET | `/api/leaderboard` | Leaderboard |
| GET | `/api/questions` | All questions |
| POST | `/api/questions/bulk` | Bulk insert |
| GET | `/api/admin/users` | Admin user list |
