const express = require("express");
const cors = require("cors");
const crypto = require("crypto");

const db = require("./db");

const app = express();


// =====================================================
// MIDDLEWARE
// =====================================================

// Allowed frontend origins
const allowedOrigins = [

    // -------------------------------------------------
    // SafeSphere Netlify websites
    // -------------------------------------------------

    "https://safesphere-social-safety.netlify.app",
    "https://safesphere-p.netlify.app",

    // -------------------------------------------------
    // Local development
    // -------------------------------------------------

    "http://localhost:3000",
    "http://127.0.0.1:3000",

    "http://localhost:5000",
    "http://127.0.0.1:5000",

    "http://localhost:5500",
    "http://127.0.0.1:5500",

    "http://localhost:5173",
    "http://127.0.0.1:5173"

];


// =====================================================
// CORS CONFIGURATION
// =====================================================

const corsOptions = {

    origin: function (origin, callback) {

        // -------------------------------------------------
        // Requests without Origin
        // -------------------------------------------------
        // Allows direct backend testing and server-to-server
        // requests.
        // -------------------------------------------------

        if (!origin) {

            return callback(null, true);

        }


        // -------------------------------------------------
        // Exact allowed origins
        // -------------------------------------------------

        if (allowedOrigins.includes(origin)) {

            return callback(null, true);

        }


        // -------------------------------------------------
        // Allow localhost / 127.0.0.1 development ports
        // -------------------------------------------------

        const localOriginPattern =
            /^https?:\/\/(localhost|127\.0\.0\.1):\d+$/;


        if (
            localOriginPattern.test(origin)
        ) {

            return callback(null, true);

        }


        // -------------------------------------------------
        // Reject unknown origins
        // -------------------------------------------------

        return callback(
            new Error("Not allowed by CORS")
        );

    },


    methods: [

        "GET",
        "POST",
        "PUT",
        "DELETE",
        "OPTIONS"

    ],


    allowedHeaders: [

        "Content-Type",
        "Authorization"

    ],


    credentials: false,


    optionsSuccessStatus: 204

};


// Apply CORS
app.use(
    cors(corsOptions)
);


// Explicitly handle browser preflight requests
app.options(
    /.*/,
    cors(corsOptions)
);


// Parse JSON request bodies
app.use(
    express.json()
);


// =====================================================
// ADMIN CONFIGURATION
// =====================================================

const ADMIN_USERNAME =
    process.env.ADMIN_USERNAME || "";

const ADMIN_PASSWORD =
    process.env.ADMIN_PASSWORD || "";

const ADMIN_SECRET =
    process.env.ADMIN_SECRET || "";


const adminSessions =
    new Map();


// =====================================================
// ADMIN TOKEN
// =====================================================

function createAdminToken() {

    const randomPart =
        crypto
            .randomBytes(32)
            .toString("hex");


    const rawToken =
        randomPart +
        "." +
        Date.now() +
        "." +
        ADMIN_SECRET;


    return crypto
        .createHash("sha256")
        .update(rawToken)
        .digest("hex");

}


// =====================================================
// ADMIN AUTHENTICATION MIDDLEWARE
// =====================================================

function requireAdmin(
    req,
    res,
    next
) {

    const authorization =
        req.headers.authorization || "";


    if (
        !authorization.startsWith("Bearer ")
    ) {

        return res.status(401).json({

            success: false,

            message:
                "Admin authentication required."

        });

    }


    const token =
        authorization
            .substring(7)
            .trim();


    if (
        !token ||
        !adminSessions.has(token)
    ) {

        return res.status(401).json({

            success: false,

            message:
                "Invalid or expired admin session."

        });

    }


    const session =
        adminSessions.get(token);


    const SESSION_DURATION =
        8 * 60 * 60 * 1000;


    if (
        Date.now() - session.createdAt
        > SESSION_DURATION
    ) {

        adminSessions.delete(token);


        return res.status(401).json({

            success: false,

            message:
                "Admin session expired. Please login again."

        });

    }


    next();

}


// =====================================================
// HOME
// =====================================================

app.get(
    "/",
    (req, res) => {

        res.json({

            success: true,

            message:
                "SafeSphere Backend is running!"

        });

    }
);


// =====================================================
// DATABASE TEST
// =====================================================

app.get(
    "/api/test-db",
    (req, res) => {

        db.query(
            "SELECT 1 AS test",
            (err, results) => {

                if (err) {

                    console.error(
                        "Database test failed:",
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

    }
);


// =====================================================
// PARTICIPANTS
// =====================================================

app.post(
    "/api/participants",
    (req, res) => {

        const {

            name,
            ageGroup,
            category,
            institution,
            registrationKey

        } = req.body;


        // -------------------------------------------------
        // Required fields
        // Institution is intentionally NOT required.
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


        // -------------------------------------------------
        // Clean participant data
        // -------------------------------------------------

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


        // -------------------------------------------------
        // Institution is OPTIONAL
        // Empty institution becomes NULL.
        // -------------------------------------------------

        const cleanInstitution =
            institution !== undefined &&
            institution !== null &&
            String(institution).trim() !== ""
                ? String(institution)
                    .trim()
                    .substring(0, 150)
                : null;


        const cleanRegistrationKey =
            String(registrationKey)
                .trim()
                .substring(0, 100);


        // -------------------------------------------------
        // Validate required cleaned values
        // -------------------------------------------------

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
        // Check existing registration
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
            (checkError, rows) => {

                if (checkError) {

                    console.error(
                        "Registration check failed:",
                        checkError.message
                    );


                    return res.status(500).json({

                        success: false,

                        message:
                            "Could not check participant registration."

                    });

                }


                // -------------------------------------------------
                // Existing participant
                // -------------------------------------------------

                if (rows.length > 0) {

                    const participant =
                        rows[0];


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


                // -------------------------------------------------
                // Insert new participant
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

                            // -------------------------------------------------
                            // Handle duplicate registration key safely
                            // -------------------------------------------------

                            if (
                                insertError.code ===
                                "ER_DUP_ENTRY"
                            ) {

                                db.query(
                                    checkSQL,
                                    [cleanRegistrationKey],
                                    (
                                        retryError,
                                        retryRows
                                    ) => {

                                        if (
                                            retryError ||
                                            retryRows.length === 0
                                        ) {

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
                                "Error saving participant:",
                                insertError.message
                            );


                            return res.status(500).json({

                                success: false,

                                message:
                                    "Could not save participant details."

                            });

                        }


                        // -------------------------------------------------
                        // Successful registration
                        // -------------------------------------------------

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

    }
);


// =====================================================
// QUIZ RESULTS
// =====================================================

app.post(
    "/api/quiz-results",
    (req, res) => {

        const {

            participantId,
            age,
            score,
            totalQuestions,
            correctAnswers,
            timeTaken

        } = req.body;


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
            (participantError, rows) => {

                if (participantError) {

                    console.error(
                        "Participant verification error:",
                        participantError.message
                    );


                    return res.status(500).json({

                        success: false,

                        message:
                            "Could not verify participant."

                    });

                }


                if (rows.length === 0) {

                    return res.status(404).json({

                        success: false,

                        message:
                            "Participant not found."

                    });

                }


                const participantName =
                    rows[0].name;


                let participantAge =
                    null;


                if (
                    age !== undefined &&
                    age !== null &&
                    age !== ""
                ) {

                    const numericAge =
                        Number(age);


                    if (
                        Number.isFinite(numericAge)
                    ) {

                        participantAge =
                            numericAge;

                    }

                }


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
                                "Error saving quiz result:",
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

                    }
                );

            }
        );

    }
);


// =====================================================
// USER INTERACTIONS
// =====================================================

app.post(
    "/api/interactions",
    (req, res) => {

        const {

            participantId,
            sessionId,
            age,
            module,
            activity,
            action,
            result

        } = req.body;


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
            (participantError, rows) => {

                if (participantError) {

                    console.error(
                        "Participant verification error:",
                        participantError.message
                    );


                    return res.status(500).json({

                        success: false,

                        message:
                            "Could not verify participant."

                    });

                }


                if (rows.length === 0) {

                    return res.status(404).json({

                        success: false,

                        message:
                            "Participant not found."

                    });

                }


                const participantName =
                    rows[0].name;


                const cleanSessionId =
                    sessionId
                        ? String(sessionId)
                            .trim()
                            .substring(0, 100)
                        : `participant-${numericParticipantId}`;


                let participantAge =
                    null;


                if (
                    age !== undefined &&
                    age !== null &&
                    age !== ""
                ) {

                    const numericAge =
                        Number(age);


                    if (
                        Number.isFinite(numericAge)
                    ) {

                        participantAge =
                            numericAge;

                    }

                }


                const cleanModule =
                    String(module)
                        .trim()
                        .substring(0, 100);


                const cleanActivity =
                    String(activity)
                        .trim()
                        .substring(0, 150);


                const cleanAction =
                    action !== undefined &&
                    action !== null &&
                    action !== ""
                        ? String(action)
                            .trim()
                            .substring(0, 100)
                        : null;


                let cleanResult =
                    null;


                if (
                    result !== undefined &&
                    result !== null
                ) {

                    if (
                        typeof result === "string"
                    ) {

                        cleanResult =
                            result.substring(
                                0,
                                5000
                            );

                    } else {

                        try {

                            cleanResult =
                                JSON.stringify(result)
                                    .substring(
                                        0,
                                        5000
                                    );

                        } catch {

                            cleanResult =
                                null;

                        }

                    }

                }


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
                                "Error saving interaction:",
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

            }
        );

    }
);


// =====================================================
// ADMIN LOGIN
// =====================================================

app.post(
    "/api/admin/login",
    (req, res) => {

        const {

            username,
            password

        } = req.body;


        if (
            !ADMIN_USERNAME ||
            !ADMIN_PASSWORD ||
            !ADMIN_SECRET
        ) {

            console.error(
                "Admin environment variables are missing."
            );


            return res.status(500).json({

                success: false,

                message:
                    "Admin login is not configured on the server."

            });

        }


        if (
            typeof username !== "string" ||
            typeof password !== "string"
        ) {

            return res.status(400).json({

                success: false,

                message:
                    "Username and password are required."

            });

        }


        const usernameMatch =
            username.trim() ===
            ADMIN_USERNAME;


        const enteredPassword =
            Buffer.from(password);


        const savedPassword =
            Buffer.from(ADMIN_PASSWORD);


        let passwordMatch =
            false;


        if (
            enteredPassword.length ===
            savedPassword.length
        ) {

            passwordMatch =
                crypto.timingSafeEqual(
                    enteredPassword,
                    savedPassword
                );

        }


        if (
            !usernameMatch ||
            !passwordMatch
        ) {

            return res.status(401).json({

                success: false,

                message:
                    "Invalid admin username or password."

            });

        }


        const token =
            createAdminToken();


        adminSessions.set(
            token,
            {
                createdAt:
                    Date.now()
            }
        );


        return res.status(200).json({

            success: true,

            message:
                "Admin login successful.",

            token

        });

    }
);


// =====================================================
// ADMIN LOGOUT
// =====================================================

app.post(
    "/api/admin/logout",
    requireAdmin,
    (req, res) => {

        const token =
            req.headers.authorization
                .substring(7)
                .trim();


        adminSessions.delete(
            token
        );


        res.json({

            success: true,

            message:
                "Admin logged out successfully."

        });

    }
);


// =====================================================
// ADMIN DASHBOARD
// =====================================================

app.get(
    "/api/admin/dashboard",
    requireAdmin,
    async (req, res) => {

        try {

            const queries = {

                participants: `

                    SELECT COUNT(*) AS total
                    FROM participants

                `,


                interactions: `

                    SELECT COUNT(*) AS total
                    FROM interactions

                `,


                quizResults: `

                    SELECT COUNT(*) AS total
                    FROM quiz_results

                `,


                modules: `

                    SELECT
                        module,
                        COUNT(*) AS total

                    FROM interactions

                    GROUP BY module

                    ORDER BY total DESC

                `,


                categories: `

                    SELECT
                        category,
                        COUNT(*) AS total

                    FROM participants

                    GROUP BY category

                    ORDER BY total DESC

                `,


                recentQuizResults: `

                    SELECT
                        id,
                        participant_id,
                        name,
                        score,
                        total_questions,
                        correct_answers,
                        time_taken,
                        created_at

                    FROM quiz_results

                    ORDER BY id DESC

                    LIMIT 10

                `

            };


            const [

                participantRows,
                interactionRows,
                quizRows,
                moduleRows,
                categoryRows,
                recentQuizRows

            ] = await Promise.all([

                queryDatabase(
                    queries.participants
                ),

                queryDatabase(
                    queries.interactions
                ),

                queryDatabase(
                    queries.quizResults
                ),

                queryDatabase(
                    queries.modules
                ),

                queryDatabase(
                    queries.categories
                ),

                queryDatabase(
                    queries.recentQuizResults
                )

            ]);


            res.json({

                success: true,

                dashboard: {

                    totalParticipants:
                        participantRows[0].total,

                    totalInteractions:
                        interactionRows[0].total,

                    totalQuizResults:
                        quizRows[0].total,

                    modules:
                        moduleRows,

                    categories:
                        categoryRows,

                    recentQuizResults:
                        recentQuizRows

                }

            });

        } catch (error) {

            console.error(
                "Admin dashboard error:",
                error.message
            );


            res.status(500).json({

                success: false,

                message:
                    "Could not load dashboard data."

            });

        }

    }
);


// =====================================================
// ADMIN - PARTICIPANTS
// =====================================================

app.get(
    "/api/admin/participants",
    requireAdmin,
    (req, res) => {

        const sql = `

            SELECT

                participant_id,
                name,
                age_group,
                category,
                institution,
                created_at

            FROM participants

            ORDER BY participant_id DESC

        `;


        db.query(
            sql,
            (err, rows) => {

                if (err) {

                    console.error(
                        "Admin participants error:",
                        err.message
                    );


                    return res.status(500).json({

                        success: false,

                        message:
                            "Could not load participants."

                    });

                }


                res.json({

                    success: true,

                    participants:
                        rows

                });

            }
        );

    }
);


// =====================================================
// ADMIN - INTERACTIONS
// =====================================================

app.get(
    "/api/admin/interactions",
    requireAdmin,
    (req, res) => {

        let limit =
            Number(req.query.limit) || 100;


        let offset =
            Number(req.query.offset) || 0;


        limit =
            Math.min(
                Math.max(
                    Math.floor(limit),
                    1
                ),
                500
            );


        offset =
            Math.max(
                Math.floor(offset),
                0
            );


        const sql = `

            SELECT

                id,
                participant_id,
                session_id,
                name,
                age,
                module,
                activity,
                action,
                result,
                created_at

            FROM interactions

            ORDER BY id DESC

            LIMIT ? OFFSET ?

        `;


        db.query(
            sql,
            [limit, offset],
            (err, rows) => {

                if (err) {

                    console.error(
                        "Admin interactions error:",
                        err.message
                    );


                    return res.status(500).json({

                        success: false,

                        message:
                            "Could not load interactions."

                    });

                }


                res.json({

                    success: true,

                    limit,

                    offset,

                    interactions:
                        rows

                });

            }
        );

    }
);


// =====================================================
// ADMIN - QUIZ RESULTS
// =====================================================

app.get(
    "/api/admin/quiz-results",
    requireAdmin,
    (req, res) => {

        const sql = `

            SELECT

                id,
                participant_id,
                name,
                age,
                score,
                total_questions,
                correct_answers,
                time_taken,
                created_at

            FROM quiz_results

            ORDER BY id DESC

        `;


        db.query(
            sql,
            (err, rows) => {

                if (err) {

                    console.error(
                        "Admin quiz results error:",
                        err.message
                    );


                    return res.status(500).json({

                        success: false,

                        message:
                            "Could not load quiz results."

                    });

                }


                res.json({

                    success: true,

                    quizResults:
                        rows

                });

            }
        );

    }
);


// =====================================================
// DATABASE QUERY HELPER
// =====================================================

function queryDatabase(
    sql,
    values = []
) {

    return new Promise(
        (resolve, reject) => {

            db.query(
                sql,
                values,
                (error, results) => {

                    if (error) {

                        reject(error);

                    } else {

                        resolve(results);

                    }

                }
            );

        }
    );

}


// =====================================================
// ERROR HANDLER
// =====================================================

app.use(
    (
        err,
        req,
        res,
        next
    ) => {

        console.error(
            "Server error:",
            err
        );


        res.status(500).json({

            success: false,

            message:
                "Internal server error."

        });

    }
);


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