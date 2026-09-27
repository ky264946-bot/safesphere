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
// SAVE / FIND PARTICIPANT
// =====================================================

app.post("/api/participants", (req, res) => {

    const {
        name,
        ageGroup,
        category,
        institution,
        registrationKey
    } = req.body;


    // -------------------------------------------------
    // VALIDATION
    // -------------------------------------------------

    if (
        !name ||
        !ageGroup ||
        !category ||
        !registrationKey
    ) {

        return res.status(400).json({

            success: false,

            message:
                "Name, age group, category and registration key are required."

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

    const cleanRegistrationKey =
        String(registrationKey)
            .trim()
            .substring(0, 100);


    if (
        !cleanName ||
        !cleanAgeGroup ||
        !cleanCategory ||
        !cleanRegistrationKey
    ) {

        return res.status(400).json({

            success: false,

            message:
                "Invalid participant details."

        });

    }


    // -------------------------------------------------
    // CHECK EXISTING REGISTRATION
    // -------------------------------------------------

    const checkSQL = `
        SELECT
            participant_id,
            name,
            age_group,
            category,
            institution
        FROM participants
        WHERE registration_key = ?
        LIMIT 1
    `;


    db.query(
        checkSQL,
        [cleanRegistrationKey],
        (checkError, existingRows) => {

            if (checkError) {

                console.error(
                    "❌ Registration check failed:",
                    checkError.message
                );

                return res.status(500).json({

                    success: false,

                    message:
                        "Could not check participant registration."

                });

            }


            // -------------------------------------------------
            // EXISTING PARTICIPANT FOUND
            // -------------------------------------------------

            if (existingRows.length > 0) {

                const existingParticipant =
                    existingRows[0];


                console.log(
                    `♻️ Existing participant returned: ${existingParticipant.participant_id}`
                );


                return res.status(200).json({

                    success: true,

                    existing: true,

                    message:
                        "Participant already registered.",

                    participantId:
                        existingParticipant.participant_id,

                    participant: {

                        participantId:
                            existingParticipant.participant_id,

                        name:
                            existingParticipant.name,

                        ageGroup:
                            existingParticipant.age_group,

                        category:
                            existingParticipant.category,

                        institution:
                            existingParticipant.institution

                    }

                });

            }


            // -------------------------------------------------
            // CREATE NEW PARTICIPANT
            // -------------------------------------------------

            const insertSQL = `
                INSERT INTO participants
                (
                    name,
                    age_group,
                    category,
                    institution,
                    registration_key
                )
                VALUES (?, ?, ?, ?, ?)
            `;


            const values = [

                cleanName,

                cleanAgeGroup,

                cleanCategory,

                cleanInstitution,

                cleanRegistrationKey

            ];


            db.query(
                insertSQL,
                values,
                (insertError, result) => {

                    if (insertError) {

                        // -----------------------------------------
                        // HANDLE DUPLICATE KEY RACE CONDITION
                        // -----------------------------------------

                        if (
                            insertError.code ===
                            "ER_DUP_ENTRY"
                        ) {

                            console.log(
                                "♻️ Duplicate registration detected. Looking up existing participant."
                            );


                            db.query(
                                checkSQL,
                                [cleanRegistrationKey],
                                (retryError, retryRows) => {

                                    if (
                                        retryError ||
                                        retryRows.length === 0
                                    ) {

                                        console.error(
                                            "❌ Could not recover duplicate registration:",
                                            retryError
                                                ? retryError.message
                                                : "Participant not found."
                                        );

                                        return res.status(500).json({

                                            success: false,

                                            message:
                                                "Could not complete participant registration."

                                        });

                                    }


                                    const participant =
                                        retryRows[0];


                                    return res.status(200).json({

                                        success: true,

                                        existing: true,

                                        message:
                                            "Participant already registered.",

                                        participantId:
                                            participant.participant_id,

                                        participant: {

                                            participantId:
                                                participant.participant_id,

                                            name:
                                                participant.name,

                                            ageGroup:
                                                participant.age_group,

                                            category:
                                                participant.category,

                                            institution:
                                                participant.institution

                                        }

                                    });

                                }
                            );

                            return;
                        }


                        console.error(
                            "❌ Error saving participant:",
                            insertError.message
                        );


                        return res.status(500).json({

                            success: false,

                            message:
                                "Could not save participant details."

                        });

                    }


                    // -----------------------------------------
                    // NEW PARTICIPANT CREATED
                    // -----------------------------------------

                    console.log(
                        `✅ New participant created: ${result.insertId}`
                    );


                    res.status(201).json({

                        success: true,

                        existing: false,

                        message:
                            "Participant registered successfully!",

                        participantId:
                            result.insertId,

                        participant: {

                            participantId:
                                result.insertId,

                            name:
                                cleanName,

                            ageGroup:
                                cleanAgeGroup,

                            category:
                                cleanCategory,

                            institution:
                                cleanInstitution

                        }

                    });

                }
            );

        }
    );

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


            const participantName =
                participantRows[0].name;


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