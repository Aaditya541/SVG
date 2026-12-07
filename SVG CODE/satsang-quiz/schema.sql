-- =============================================
-- Satsang Quiz - MySQL Database Schema
-- =============================================

CREATE DATABASE IF NOT EXISTS satsang_quiz CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE satsang_quiz;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100)  NOT NULL,
    country     VARCHAR(100)  NOT NULL,
    state       VARCHAR(100)  NOT NULL,
    city        VARCHAR(100)  NOT NULL,
    phone       VARCHAR(20)   NOT NULL,
    dob         DATE,
    qualified_level2 TINYINT(1) DEFAULT 0,
    total_matches    INT DEFAULT 0,
    total_corrects   INT DEFAULT 0,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Game history / logs table
CREATE TABLE IF NOT EXISTS game_logs (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    user_id     INT NOT NULL,
    score       INT NOT NULL,
    total       INT NOT NULL,
    percentage  DECIMAL(5,2) NOT NULL,
    topics      VARCHAR(255),
    time_taken  VARCHAR(50),
    played_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Questions table
CREATE TABLE IF NOT EXISTS questions (
    id             INT AUTO_INCREMENT PRIMARY KEY,
    question_text  TEXT NOT NULL,
    option_a       TEXT NOT NULL,
    option_b       TEXT NOT NULL,
    option_c       TEXT NOT NULL,
    option_d       TEXT NOT NULL,
    correct_answer INT NOT NULL COMMENT '0=A, 1=B, 2=C, 3=D',
    topic          VARCHAR(100) DEFAULT 'Sawal-Jawab',
    level          VARCHAR(50)  DEFAULT 'BASIC LEVEL'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
