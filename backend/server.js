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


    // -------------------------------------------------
    // VALIDATION
    // -------------------------------------------------

    if (!name || !ageGroup || !category) {

        return res.status(400).json({
            success: false,
            message: "Name, age group and category are required."
        });

    }


    const cleanName =
        String(name)
            .trim()
            .substring(0, 100);

    const cleanAgeGroup =
        String(ageGroup)
            .trim()
            .substring(0, 30);

    const cleanCategory =
        String(category)
            .trim()
            .substring(0, 50);

    const cleanInstitution =
        institution
            ? String(institution)
                .trim()
                .substring(0, 150)
            : null;


    if (!cleanName || !cleanAgeGroup || !cleanCategory) {

        return res.status(400).json({
            success: false,
            message: "Invalid participant details."
        });

    }


    // -------------------------------------------------
    // INSERT PARTICIPANT
    // -------------------------------------------------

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
        cleanName,
        cleanAgeGroup,
        cleanCategory,
        cleanInstitution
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


        console.log(
            `✅ Participant created: ${result.insertId}`
        );


        res.status(201).json({

            success: true,

            message:
                "Participant registered successfully!",

            participantId:
                result.insertId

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

                data:
                    results

            });

        }
    );

});


// =====================================================
// SAVE QUIZ RESULTS
// =====================================================

app.post("/api/quiz-results", (req, res) => {

    const {
        participantId,
        age,
        score,
        totalQuestions,
        correctAnswers,
        timeTaken
    } = req.body;


    // -------------------------------------------------
    // VALIDATION
    // -------------------------------------------------

    if (
        participantId === undefined ||
        participantId === null ||
        participantId === "" ||
        score === undefined ||
        totalQuestions === undefined ||
        correctAnswers === undefined
    ) {

        return res.status(400).json({

            success: false,

            message:
                "Participant ID and required quiz information are missing."

        });

    }


    const numericParticipantId =
        Number(participantId);

    const numericScore =
        Number(score);

    const numericTotalQuestions =
        Number(totalQuestions);

    const numericCorrectAnswers =
        Number(correctAnswers);

    const numericTimeTaken =
        Number(timeTaken) || 0;


    if (
        !Number.isInteger(numericParticipantId) ||
        numericParticipantId <= 0
    ) {

        return res.status(400).json({

            success: false,

            message:
                "Invalid participant ID."

        });

    }


    if (
        !Number.isFinite(numericScore) ||
        !Number.isFinite(numericTotalQuestions) ||
        !Number.isFinite(numericCorrectAnswers)
    ) {

        return res.status(400).json({

            success: false,

            message:
                "Invalid quiz result values."

        });

    }


    // -------------------------------------------------
    // VERIFY PARTICIPANT
    // -------------------------------------------------

    const participantSQL = `
        SELECT
            participant_id,
            name
        FROM participants
        WHERE participant_id = ?
    `;


    db.query(
        participantSQL,
        [numericParticipantId],
        (participantError, participantRows) => {

            if (participantError) {

                console.error(
                    "❌ Participant verification error:",
                    participantError.message
                );

                return res.status(500).json({

                    success: false,

                    message:
                        "Could not verify participant."

                });

            }


            if (participantRows.length === 0) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Participant not found."

                });

            }


            // -------------------------------------------------
            // GET PARTICIPANT NAME FROM DATABASE
            // -------------------------------------------------

            const participantName =
                participantRows[0].name;


            // -------------------------------------------------
            // HANDLE AGE
            // -------------------------------------------------

            let participantAge = null;


            if (
                age !== undefined &&
                age !== null &&
                age !== ""
            ) {

                const numericAge =
                    Number(age);

                if (Number.isFinite(numericAge)) {

                    participantAge =
                        numericAge;

                }

            }


            // -------------------------------------------------
            // INSERT QUIZ RESULT
            // -------------------------------------------------

            const sql = `
                INSERT INTO quiz_results
                (
                    participant_id,
                    name,
                    age,
                    score,
                    total_questions,
                    correct_answers,
                    time_taken
                )
                VALUES (?, ?, ?, ?, ?, ?, ?)
            `;


            const values = [

                numericParticipantId,

                String(participantName)
                    .trim()
                    .substring(0, 100),

                participantAge,

                numericScore,

                numericTotalQuestions,

                numericCorrectAnswers,

                numericTimeTaken

            ];


            db.query(
                sql,
                values,
                (err, result) => {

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


                    console.log(
                        `✅ Quiz result saved for participant ${numericParticipantId}`
                    );


                    res.status(201).json({

                        success: true,

                        message:
                            "Quiz result saved successfully!",

                        resultId:
                            result.insertId

                    });

                }
            );

        }
    );

});


// =====================================================
// SAVE USER INTERACTIONS
// =====================================================

app.post("/api/interactions", (req, res) => {

    const {
        participantId,
        sessionId,
        age,
        module,
        activity,
        action,
        result
    } = req.body;


    // -------------------------------------------------
    // VALIDATION
    // -------------------------------------------------

    if (
        participantId === undefined ||
        participantId === null ||
        participantId === "" ||
        !module ||
        !activity
    ) {

        return res.status(400).json({

            success: false,

            message:
                "participantId, module and activity are required."

        });

    }


    const numericParticipantId =
        Number(participantId);


    if (
        !Number.isInteger(numericParticipantId) ||
        numericParticipantId <= 0
    ) {

        return res.status(400).json({

            success: false,

            message:
                "Invalid participant ID."

        });

    }


    // -------------------------------------------------
    // VERIFY PARTICIPANT
    // -------------------------------------------------

    const participantSQL = `
        SELECT
            participant_id,
            name
        FROM participants
        WHERE participant_id = ?
    `;


    db.query(
        participantSQL,
        [numericParticipantId],
        (participantError, participantRows) => {

            if (participantError) {

                console.error(
                    "❌ Participant verification error:",
                    participantError.message
                );

                return res.status(500).json({

                    success: false,

                    message:
                        "Could not verify participant."

                });

            }


            if (participantRows.length === 0) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Participant not found."

                });

            }


            // -------------------------------------------------
            // GET PARTICIPANT NAME FROM DATABASE
            // -------------------------------------------------

            const participantName =
                participantRows[0].name;


            // -------------------------------------------------
            // SESSION ID
            // -------------------------------------------------

            const cleanSessionId =
                sessionId
                    ? String(sessionId)
                        .trim()
                        .substring(0, 100)
                    : `participant-${numericParticipantId}`;


            // -------------------------------------------------
            // AGE
            // -------------------------------------------------

            let participantAge = null;


            if (
                age !== undefined &&
                age !== null &&
                age !== ""
            ) {

                const numericAge =
                    Number(age);

                if (Number.isFinite(numericAge)) {

                    participantAge =
                        numericAge;

                }

            }


            // -------------------------------------------------
            // MODULE / ACTIVITY
            // -------------------------------------------------

            const cleanModule =
                String(module)
                    .trim()
                    .substring(0, 100);

            const cleanActivity =
                String(activity)
                    .trim()
                    .substring(0, 150);


            // -------------------------------------------------
            // ACTION
            // -------------------------------------------------

            const cleanAction =
                action !== undefined &&
                action !== null &&
                action !== ""

                    ? String(action)
                        .trim()
                        .substring(0, 100)

                    : null;


            // -------------------------------------------------
            // RESULT
            // -------------------------------------------------

            let cleanResult = null;


            if (
                result !== undefined &&
                result !== null
            ) {

                if (typeof result === "string") {

                    cleanResult =
                        result.substring(0, 5000);

                } else {

                    try {

                        cleanResult =
                            JSON.stringify(result)
                                .substring(0, 5000);

                    } catch (error) {

                        cleanResult = null;

                    }

                }

            }


            // -------------------------------------------------
            // INSERT INTERACTION
            // -------------------------------------------------

            const sql = `
                INSERT INTO interactions
                (
                    participant_id,
                    session_id,
                    name,
                    age,
                    module,
                    activity,
                    action,
                    result
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            `;


            const values = [

                numericParticipantId,

                cleanSessionId,

                String(participantName)
                    .trim()
                    .substring(0, 100),

                participantAge,

                cleanModule,

                cleanActivity,

                cleanAction,

                cleanResult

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


                    console.log(
                        `✅ Interaction saved for participant ${numericParticipantId}`
                    );


                    res.status(201).json({

                        success: true,

                        message:
                            "Interaction saved successfully!",

                        interactionId:
                            resultData.insertId

                    });

                }
            );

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