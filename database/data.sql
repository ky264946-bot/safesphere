/* =========================================================
   SAFESPHERE
   COMPLETE FRESH DATABASE SETUP
   ========================================================= */

CREATE DATABASE IF NOT EXISTS defaultdb;

USE defaultdb;


/* =========================================================
   1. REMOVE OLD TABLES
      Child tables first because of foreign keys
   ========================================================= */

DROP TABLE IF EXISTS interactions;

DROP TABLE IF EXISTS quiz_results;

DROP TABLE IF EXISTS participants;


/* =========================================================
   2. CREATE PARTICIPANTS TABLE
   ========================================================= */

CREATE TABLE participants (
    participant_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    age_group VARCHAR(30) NOT NULL,
    category VARCHAR(50) NOT NULL,
    institution VARCHAR(150),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


/* =========================================================
   3. CREATE INTERACTIONS TABLE
   ========================================================= */

CREATE TABLE interactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    participant_id INT NULL,
    session_id VARCHAR(100) NOT NULL,
    name VARCHAR(100),
    age INT NULL,
    module VARCHAR(100) NOT NULL,
    activity VARCHAR(150) NOT NULL,
    action VARCHAR(100),
    result TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_interactions_participant
        FOREIGN KEY (participant_id)
        REFERENCES participants(participant_id)
        ON DELETE SET NULL
        ON UPDATE CASCADE
);


/* =========================================================
   4. CREATE QUIZ RESULTS TABLE
   ========================================================= */

CREATE TABLE quiz_results (
    id INT AUTO_INCREMENT PRIMARY KEY,
    participant_id INT NULL,
    name VARCHAR(100) NOT NULL,
    age INT NULL,
    score INT NOT NULL,
    total_questions INT NOT NULL,
    correct_answers INT NOT NULL,
    time_taken INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_quiz_results_participant
        FOREIGN KEY (participant_id)
        REFERENCES participants(participant_id)
        ON DELETE SET NULL
        ON UPDATE CASCADE
);


/* =========================================================
   5. VERIFY TABLES
   ========================================================= */

SHOW TABLES;


/* =========================================================
   6. VERIFY PARTICIPANTS
   ========================================================= */

DESCRIBE participants;


/* =========================================================
   7. VERIFY INTERACTIONS
   ========================================================= */

DESCRIBE interactions;


/* =========================================================
   8. VERIFY QUIZ RESULTS
   ========================================================= */

DESCRIBE quiz_results;


/* =========================================================
   9. VERIFY EMPTY DATABASE
   ========================================================= */

SELECT
    'participants' AS table_name,
    COUNT(*) AS total_records
FROM participants

UNION ALL

SELECT
    'interactions',
    COUNT(*)
FROM interactions

UNION ALL

SELECT
    'quiz_results',
    COUNT(*)
FROM quiz_results;