USE defaultdb;

CREATE TABLE IF NOT EXISTS quiz_results (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    age INT NOT NULL,
    score INT NOT NULL,
    total_questions INT NOT NULL,
    correct_answers INT NOT NULL,
    time_taken INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS interactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    session_id VARCHAR(100) NOT NULL,
    name VARCHAR(100),
    age INT,
    module VARCHAR(100) NOT NULL,
    activity VARCHAR(150) NOT NULL,
    action VARCHAR(100),
    result TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

show tables;
USE defaultdb;
SHOW TABLES;

USE defaultdb;

CREATE TABLE IF NOT EXISTS participants (
    participant_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    age_group VARCHAR(30) NOT NULL,
    category VARCHAR(50) NOT NULL,
    institution VARCHAR(150),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

use defaultdb;
show tables;
SELECT * FROM interactions;
USE defaultdb;

SELECT *
FROM participants
ORDER BY participant_id DESC;
USE defaultdb;

SELECT *
FROM interactions
ORDER BY id DESC;
USE defaultdb;

SELECT *
FROM quiz_results
ORDER BY id DESC;

SELECT *
FROM interactions
ORDER BY id DESC
LIMIT 20;
USE defaultdb;

SELECT *
FROM interactions
WHERE module = 'Digital Footprint'
ORDER BY id DESC
LIMIT 30;
SELECT COUNT(*) AS total_interactions
FROM interactions;
SELECT
    module,
    COUNT(*) AS activity_count
FROM interactions
GROUP BY module
ORDER BY activity_count DESC;
USE defaultdb;

SELECT *
FROM interactions
ORDER BY id DESC
LIMIT 30;

USE defaultdb;

SELECT * 
FROM participants
ORDER BY participant_id DESC
LIMIT 10;

SELECT *
FROM interactions
ORDER BY id DESC
LIMIT 30;

SELECT *
FROM quiz_results
ORDER BY id DESC
LIMIT 10;
SELECT *
FROM interactions
WHERE module = 'Home'
ORDER BY id DESC
LIMIT 20;

SELECT
    id,
    session_id,
    name,
    age,
    module,
    activity,
    action,
    created_at
FROM interactions
WHERE module = 'Online Scams'
ORDER BY id DESC
LIMIT 20;