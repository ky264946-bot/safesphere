const express = require("express");
const cors = require("cors");

const db = require("./db");

const app = express();


// =====================================================
// MIDDLEWARE
// =====================================================

app.use(cors());
app.use(express.json());


// =====================================================
// HOME / SERVER TEST
// =====================================================

app.get("/", (req, res) => {

    res.json({
        success: true,
        message: "SafeSphere Backend is running!"
    });

});


// =====================================================
// SAVE PARTICIPANT DETAILS
// =====================================================

app.post("/api/participants", (req, res) => {

    const {
        name,
        ageGroup,
        category,
        institution
    } = req.body;


    // Required field validation

    if (!name || !ageGroup || !category) {

        return res.status(400).json({
            success: false,
            message: "Name, age group and category are required."
        });

    }


    const sql = `
        INSERT INTO participants
        (
            name,
            age_group,
            category,
            institution
        )
        VALUES (?, ?, ?, ?)
    `;


    const values = [
        String(name).trim().substring(0, 100),
        String(ageGroup).substring(0, 30),
        String(category).substring(0, 50),
        institution
            ? String(institution).trim().substring(0, 150)
            : null
    ];


    db.query(sql, values, (err, result) => {

        if (err) {

            console.error(
                "❌ Error saving participant:",
                err.message
            );

            return res.status(500).json({
                success: false,
                message: "Could not save participant details."
            });

        }


        res.status(201).json({

            success: true,

            message: "Participant registered successfully!",

            participantId: result.insertId

        });

    });

});


// =====================================================
// DATABASE TEST
// =====================================================

app.get("/api/test-db", (req, res) => {

    db.query(
        "SELECT 1 AS test",
        (err, results) => {

            if (err) {

                console.error(
                    "❌ Database test failed:",
                    err.message
                );

                return res.status(500).json({

                    success: false,

                    message:
                        "Database connection failed."

                });

            }


            res.json({

                success: true,

                message:
                    "SafeSphere database connected successfully!",

                data: results

            });

        }
    );

});


// =====================================================
// SAVE QUIZ RESULTS
// =====================================================

app.post("/api/quiz-results", (req, res) => {

    const {
        name,
        age,
        score,
        totalQuestions,
        correctAnswers,
        timeTaken
    } = req.body;


    // Required field validation

    if (
        !name ||
        age === undefined ||
        age === null ||
        score === undefined ||
        !totalQuestions ||
        correctAnswers === undefined
    ) {

        return res.status(400).json({

            success: false,

            message:
                "Required quiz information is missing."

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

        String(name).trim().substring(0, 100),

        Number(age),

        Number(score),

        Number(totalQuestions),

        Number(correctAnswers),

        Number(timeTaken) || 0

    ];


    db.query(sql, values, (err, result) => {

        if (err) {

            console.error(
                "❌ Error saving quiz result:",
                err.message
            );

            return res.status(500).json({

                success: false,

                message:
                    "Could not save quiz result."

            });

        }


        res.status(201).json({

            success: true,

            message:
                "Quiz result saved successfully!",

            resultId:
                result.insertId

        });

    });

});


// =====================================================
// SAVE USER INTERACTIONS
// =====================================================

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


    // Required field validation

    if (
        !sessionId ||
        !module ||
        !activity
    ) {

        return res.status(400).json({

            success: false,

            message:
                "sessionId, module and activity are required."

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

        String(sessionId)
            .substring(0, 100),

        name
            ? String(name)
                .trim()
                .substring(0, 100)
            : null,

        age !== undefined &&
        age !== null &&
        age !== ""
            ? Number(age)
            : null,

        String(module)
            .substring(0, 100),

        String(activity)
            .substring(0, 150),

        action
            ? String(action)
                .substring(0, 100)
            : null,

        result !== undefined &&
        result !== null
            ? (
                typeof result === "string"
                    ? result.substring(0, 5000)
                    : JSON.stringify(result)
                        .substring(0, 5000)
              )
            : null

    ];


    db.query(
        sql,
        values,
        (err, resultData) => {

            if (err) {

                console.error(
                    "❌ Error saving interaction:",
                    err.message
                );

                return res.status(500).json({

                    success: false,

                    message:
                        "Could not save interaction."

                });

            }


            res.status(201).json({

                success: true,

                message:
                    "Interaction saved successfully!",

                interactionId:
                    resultData.insertId

            });

        }
    );

});


// =====================================================
// START SERVER
// =====================================================

const PORT =
    process.env.PORT || 5000;


app.listen(
    PORT,
    "0.0.0.0",
    () => {

        console.log(
            `🚀 SafeSphere server running on port ${PORT}`
        );

    }
);