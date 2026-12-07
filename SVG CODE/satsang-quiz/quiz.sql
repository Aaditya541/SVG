-- ================================================================
-- quiz.sql  —  Satsang Quiz Database Schema + Seed Data
-- Run via Python: python app.py  (auto-creates on first run)
-- ================================================================

CREATE DATABASE IF NOT EXISTS satsang_quiz
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE satsang_quiz;

-- ── Users ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── Quiz Results / Game Logs ─────────────────────────────────
CREATE TABLE IF NOT EXISTS quiz_results (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    user_id     INT            NOT NULL,
    score       INT            NOT NULL DEFAULT 0,
    total       INT            NOT NULL DEFAULT 0,
    percentage  DECIMAL(5,2)   NOT NULL DEFAULT 0.00,
    topics      VARCHAR(255)   NOT NULL DEFAULT '',
    time_taken  VARCHAR(50)    NOT NULL DEFAULT '',
    played_at   TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── Questions ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS questions (
    id             INT AUTO_INCREMENT PRIMARY KEY,
    question_text  TEXT         NOT NULL,
    option_a       TEXT         NOT NULL,
    option_b       TEXT         NOT NULL,
    option_c       TEXT         NOT NULL,
    option_d       TEXT         NOT NULL,
    correct_answer TINYINT(1)   NOT NULL COMMENT '0=A 1=B 2=C 3=D',
    topic          VARCHAR(100) NOT NULL DEFAULT 'Sawal-Jawab',
    level          VARCHAR(50)  NOT NULL DEFAULT 'BASIC LEVEL'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
