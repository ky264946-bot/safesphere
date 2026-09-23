const express = require("express");
const cors = require("cors");

const db = require("./db");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "SafeSphere Backend is running!"
    });
});

app.get("/api/test-db", (req, res) => {

    db.query("SELECT 1 AS test", (err, results) => {

        if (err) {

            console.error("Database test failed:", err);

            return res.status(500).json({
                success: false,
                message: "Database connection failed.",
                error: err.message
            });
        }

        res.json({
            success: true,
            message: "SafeSphere database connected successfully!",
            data: results
        });
    });
});

app.post("/api/quiz-results", (req, res) => {

    const {
        name,
        age,
        score,
        totalQuestions,
        correctAnswers,
        timeTaken
    } = req.body;

    if (
        !name ||
        !age ||
        score === undefined ||
        !totalQuestions ||
        correctAnswers === undefined
    ) {
        return res.status(400).json({
            success: false,
            message: "Required quiz information is missing."
        });
    }

    const sql = `
        INSERT INTO quiz_results
        (
            name,
            age,
            score,
            total_questions,
            correct_answers,
            time_taken
        )
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    const values = [
        name,
        age,
        score,
        totalQuestions,
        correctAnswers,
        timeTaken || 0
    ];

    db.query(sql, values, (err, result) => {

        if (err) {

            console.error("Error saving quiz result:", err);

            return res.status(500).json({
                success: false,
                message: "Could not save quiz result.",
                error: err.message
            });
        }

        res.status(201).json({
            success: true,
            message: "Quiz result saved successfully!",
            resultId: result.insertId
        });
    });
});

app.post("/api/interactions", (req, res) => {

    const {
        sessionId,
        name,
        age,
        module,
        activity,
        action,
        result
    } = req.body;

    if (!sessionId || !module || !activity) {

        return res.status(400).json({
            success: false,
            message: "Required interaction information is missing."
        });
    }

    const sql = `
        INSERT INTO interactions
        (
            session_id,
            name,
            age,
            module,
            activity,
            action,
            result
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    const values = [
        sessionId,
        name || null,
        age || null,
        module,
        activity,
        action || null,
        result || null
    ];

    db.query(sql, values, (err, resultData) => {

        if (err) {

            console.error("Error saving interaction:", err);

            return res.status(500).json({
                success: false,
                message: "Could not save interaction.",
                error: err.message
            });
        }

        res.status(201).json({
            success: true,
            message: "Interaction saved successfully!",
            interactionId: resultData.insertId
        });
    });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 SafeSphere server running on port ${PORT}`);
});