// =====================================================
// SAFESPHERE QUIZ
// =====================================================

const API_URL =
    "https://safesphere-backend-c0tp.onrender.com";

const MODULE_NAME =
    "Safety Quiz";


// =====================================================
// PARTICIPANT DATA
// =====================================================

function getParticipantData() {

    try {

        return JSON.parse(
            localStorage.getItem("participantData")
        ) || {};

    }

    catch {

        return {};

    }

}


// =====================================================
// PARTICIPANT ACCESS GUARD
// =====================================================

function requireParticipant() {

    const participant =
        getParticipantData();


    /*
     * If the participant has not completed
     * the Welcome page, send them there.
     */

    if (
        !participant.participantId ||
        !participant.name
    ) {

        window.location.replace(
            "../welcome/welcome.html"
        );

        return false;

    }


    return true;

}


// =====================================================
// REQUIRE PARTICIPANT BEFORE QUIZ
// =====================================================

requireParticipant();


// =====================================================
// SESSION ID
// =====================================================

function getSessionId() {

    const participant =
        getParticipantData();


    if (participant.participantId) {

        return `participant-${participant.participantId}`;

    }


    let sessionId =
        localStorage.getItem(
            "safesphereSessionId"
        );


    if (!sessionId) {

        sessionId =
            `guest-${Date.now()}-${Math.random()
                .toString(36)
                .slice(2, 8)}`;


        localStorage.setItem(
            "safesphereSessionId",
            sessionId
        );

    }


    return sessionId;

}


// =====================================================
// PARTICIPANT VARIABLES
// =====================================================

let participantData =
    getParticipantData();


let userData = {

    name:
        participantData.name || "",

    participantId:
        participantData.participantId || null,

    ageGroup:
        participantData.ageGroup || "",

    category:
        participantData.category || "",

    institution:
        participantData.institution || ""

};


// =====================================================
// INTERACTION TRACKING
// =====================================================

async function saveInteraction(
    activity,
    action,
    payload = {}
) {

    const participant =
        getParticipantData();


    /*
     * Every interaction is connected
     * directly to the participant record.
     */

    const interactionData = {

        participantId:
            participant.participantId || null,

        sessionId:
            getSessionId(),

        name:
            participant.name ||
            userData.name ||
            "Guest",

        /*
         * Welcome collects ageGroup,
         * not exact age.
         */

        age:
            null,

        module:
            MODULE_NAME,

        activity:
            activity,

        action:
            action,

        result:
            JSON.stringify({

                version:
                    "4.0",

                participant: {

                    participantId:
                        participant.participantId ||
                        null,

                    ageGroup:
                        participant.ageGroup ||
                        null,

                    category:
                        participant.category ||
                        null,

                    institution:
                        participant.institution ||
                        null

                },

                ...payload

            })

    };


    try {

        const response =
            await fetch(
                `${API_URL}/api/interactions`,
                {

                    method:
                        "POST",

                    headers: {

                        "Content-Type":
                            "application/json"

                    },

                    body:
                        JSON.stringify(
                            interactionData
                        )

                }
            );


        const data =
            await response
                .json()
                .catch(() => ({}));


        if (
            !response.ok ||
            !data.success
        ) {

            console.warn(
                "Quiz interaction was not saved:",
                data.message ||
                `HTTP ${response.status}`
            );

            return;

        }


        console.log(
            "Quiz interaction saved:",
            data
        );

    }

    catch (error) {

        /*
         * Backend failure should never
         * stop the Quiz.
         */

        console.warn(
            "Quiz interaction tracking unavailable:",
            error.message
        );

    }

}


// =====================================================
// QUIZ QUESTIONS
// =====================================================

const sections = [

    // =================================================
    // SECTION 1
    // =================================================

    {

        name:
            "Social Media Safety",

        questions: [

            {

                topic:
                    "PRIVACY",

                question:
                    "You are posting a photo from college. Your location is visible in the background. What should you do?",

                options: [

                    "Post it immediately",

                    "Check whether the location reveals private information",

                    "Add your home address",

                    "Tag everyone you know"

                ],

                answer:
                    1,

                explanation:
                    "Photos can reveal locations and other information. Check what is visible before posting."

            },


            {

                topic:
                    "SHARING",

                question:
                    "A new online friend asks for your home address. What should you do?",

                options: [

                    "Send it to them",

                    "Send your live location",

                    "Avoid sharing your address",

                    "Ask them for their address first"

                ],

                answer:
                    2,

                explanation:
                    "Your home address is personal information and should not be shared with unknown people online."

            },


            {

                topic:
                    "PROFILE PRIVACY",

                question:
                    "You want to reduce who can see your social-media posts. Which setting should you check?",

                options: [

                    "Profile privacy settings",

                    "Phone brightness",

                    "Notification sound",

                    "Wallpaper settings"

                ],

                answer:
                    0,

                explanation:
                    "Privacy settings control who can access or interact with your online content."

            },


            {

                topic:
                    "TAGGING",

                question:
                    "A friend tags you in a photo that reveals information you did not want to share publicly. What is a safer action?",

                options: [

                    "Ignore it every time",

                    "Ask the friend to remove it or adjust the tag",

                    "Share the photo again",

                    "Add your location"

                ],

                answer:
                    1,

                explanation:
                    "You can communicate with the person who posted the content and use available tagging or privacy controls."

            },


            {

                topic:
                    "POSTING",

                question:
                    "Before posting something publicly, what is a useful question to ask yourself?",

                options: [

                    "Will everyone like it?",

                    "Could this reveal information I want to keep private?",

                    "Can I post it quickly?",

                    "Will it get many likes?"

                ],

                answer:
                    1,

                explanation:
                    "Thinking about what information a post reveals can help you avoid accidental oversharing."

            }

        ]

    },


    // =================================================
    // SECTION 2
    // =================================================

    {

        name:
            "Digital Footprint",

        questions: [

            {

                topic:
                    "DIGITAL FOOTPRINT",

                question:
                    "Which activity can become part of your digital footprint?",

                options: [

                    "Posting a public comment",

                    "Thinking about a post",

                    "Reading a book offline",

                    "Walking outside"

                ],

                answer:
                    0,

                explanation:
                    "Public online activity such as comments can contribute to your digital footprint."

            },


            {

                topic:
                    "ONLINE HISTORY",

                question:
                    "Why should you think before posting something publicly?",

                options: [

                    "Online content may remain accessible or be copied",

                    "Posts always disappear immediately",

                    "Nobody can take screenshots",

                    "Only your friends can see everything"

                ],

                answer:
                    0,

                explanation:
                    "Online content can be copied, shared or remain accessible even after you remove the original post."

            },


            {

                topic:
                    "COMMENTS",

                question:
                    "You are angry and want to post an insulting public comment. What is safer?",

                options: [

                    "Post immediately",

                    "Tag more people",

                    "Pause before posting",

                    "Share the comment everywhere"

                ],

                answer:
                    2,

                explanation:
                    "Pausing gives you time to consider whether the comment could create problems later."

            },


            {

                topic:
                    "PHOTOS",

                question:
                    "A photo can contribute to your digital footprint because it may reveal:",

                options: [

                    "Only the camera brand",

                    "Location, people or other personal information",

                    "Nothing about you",

                    "Only the photo size"

                ],

                answer:
                    1,

                explanation:
                    "Photos can reveal personal details such as locations, people, events or other visible information."

            },


            {

                topic:
                    "FUTURE IMPACT",

                question:
                    "Which habit can help maintain a safer digital footprint?",

                options: [

                    "Post without checking",

                    "Share everything publicly",

                    "Think about future consequences before posting",

                    "Accept every online request"

                ],

                answer:
                    2,

                explanation:
                    "Considering future consequences helps you make more responsible decisions about what you put online."

            }

        ]

    },


    // =================================================
    // SECTION 3
    // =================================================

    {

        name:
            "Scams",

        questions: [

            {

                topic:
                    "PHISHING",

                question:
                    "You receive a message saying you won a prize and must click a link within 10 minutes. What should you do?",

                options: [

                    "Click immediately",

                    "Forward it to friends",

                    "Check the sender and verify the offer independently",

                    "Give the sender your OTP"

                ],

                answer:
                    2,

                explanation:
                    "Urgency is commonly used to pressure people into acting without checking."

            },


            {

                topic:
                    "BANK SCAMS",

                question:
                    "A message claims to be from your bank and asks for your OTP. What should you do?",

                options: [

                    "Send the OTP",

                    "Share your PIN too",

                    "Do not share the OTP and contact the bank through an official channel",

                    "Reply asking for another OTP"

                ],

                answer:
                    2,

                explanation:
                    "An OTP should not be shared with someone contacting you unexpectedly. Use an official bank channel to verify the situation."

            },


            {

                topic:
                    "DELIVERY SCAMS",

                question:
                    "You receive a delivery message with a link asking for a small payment. What should you do first?",

                options: [

                    "Click the link immediately",

                    "Verify the delivery through the official delivery service",

                    "Enter your card details",

                    "Forward the message to everyone"

                ],

                answer:
                    1,

                explanation:
                    "Verify delivery information through an official website or app rather than trusting an unexpected link."

            },


            {

                topic:
                    "FAKE JOBS",

                question:
                    "Someone offers you a job online but asks you to pay money before receiving the offer letter. What should you do?",

                options: [

                    "Pay immediately",

                    "Send your bank password",

                    "Verify the organisation and offer independently",

                    "Share the offer with everyone"

                ],

                answer:
                    2,

                explanation:
                    "Unexpected payment demands should be treated carefully. Verify the organisation and offer through independent official sources."

            },


            {

                topic:
                    "IMPERSONATION",

                question:
                    "A friend's account suddenly messages you asking for money. What should you do first?",

                options: [

                    "Send the money immediately",

                    "Verify the request through another trusted method",

                    "Ask for their password",

                    "Forward the request"

                ],

                answer:
                    1,

                explanation:
                    "An account can be compromised or impersonated. Verify unusual requests through another trusted communication method."

            }

        ]

    },


    // =================================================
    // SECTION 4
    // =================================================

    {

        name:
            "Account Security",

        questions: [

            {

                topic:
                    "PASSWORDS",

                question:
                    "You use the same password for Instagram, email and your college account. What is safer?",

                options: [

                    "Use the same password everywhere",

                    "Make the password shorter",

                    "Use different strong passwords",

                    "Share the password with a friend"

                ],

                answer:
                    2,

                explanation:
                    "Different passwords reduce the risk of one compromised account affecting your other accounts."

            },


            {

                topic:
                    "TWO-FACTOR AUTHENTICATION",

                question:
                    "What does two-factor authentication add to an account?",

                options: [

                    "A second layer of verification",

                    "A public profile",

                    "More followers",

                    "A longer username"

                ],

                answer:
                    0,

                explanation:
                    "Two-factor authentication adds another verification step beyond the password."

            },


            {

                topic:
                    "PASSWORD SHARING",

                question:
                    "A friend asks for your account password because they say they need to help you. What should you do?",

                options: [

                    "Share it",

                    "Send it temporarily",

                    "Keep your password private",

                    "Post it in the group chat"

                ],

                answer:
                    2,

                explanation:
                    "Passwords are sensitive account credentials and should be kept private."

            },


            {

                topic:
                    "ACCOUNT ACCESS",

                question:
                    "You notice an unfamiliar login to your account. What should you do?",

                options: [

                    "Ignore it",

                    "Review account security and change your password if needed",

                    "Share the login details",

                    "Post the login publicly"

                ],

                answer:
                    1,

                explanation:
                    "An unfamiliar login should be investigated using the account's security controls."

            },


            {

                topic:
                    "VERIFICATION",

                question:
                    "Which habit is most useful when you are unsure about something online?",

                options: [

                    "Act quickly",

                    "Trust the first message",

                    "Pause and verify",

                    "Share it immediately"

                ],

                answer:
                    2,

                explanation:
                    "Pausing and verifying gives you time to identify misleading information, scams or security risks."

            }

        ]

    }

];


// =====================================================
// QUIZ VARIABLES
// =====================================================

let currentSection =
    0;

let currentQuestion =
    0;

let score =
    0;

let correctAnswers =
    0;

let sectionScores =
    [0, 0, 0, 0];

let startTime =
    null;


// =====================================================
// ELEMENTS
// =====================================================

const userForm =
    document.getElementById(
        "userForm"
    );


const detailsSection =
    document.getElementById(
        "detailsSection"
    );


const quizSection =
    document.getElementById(
        "quizSection"
    );


const resultSection =
    document.getElementById(
        "resultSection"
    );


const formMessage =
    document.getElementById(
        "formMessage"
    );


const participantStatus =
    document.getElementById(
        "participantStatus"
    );


const quizParticipantName =
    document.getElementById(
        "quizParticipantName"
    );


const quizParticipantId =
    document.getElementById(
        "quizParticipantId"
    );


const quizParticipantAgeGroup =
    document.getElementById(
        "quizParticipantAgeGroup"
    );


const quizParticipantCategory =
    document.getElementById(
        "quizParticipantCategory"
    );


const sectionLabel =
    document.getElementById(
        "sectionLabel"
    );


const sectionName =
    document.getElementById(
        "sectionName"
    );


const questionCounter =
    document.getElementById(
        "questionCounter"
    );


const questionTopic =
    document.getElementById(
        "questionTopic"
    );


const questionText =
    document.getElementById(
        "questionText"
    );


const optionsContainer =
    document.getElementById(
        "optionsContainer"
    );


const explanation =
    document.getElementById(
        "explanation"
    );


const nextBtn =
    document.getElementById(
        "nextBtn"
    );


const progressBar =
    document.getElementById(
        "progressBar"
    );


const liveScore =
    document.getElementById(
        "liveScore"
    );


// =====================================================
// LOAD PARTICIPANT
// =====================================================

function loadParticipantData() {

    participantData =
        getParticipantData();


    if (
        !participantData.participantId ||
        !participantData.name
    ) {

        participantStatus.classList.add(
            "hidden"
        );


        quizParticipantName.textContent =
            "Not connected";


        quizParticipantId.textContent =
            "—";


        quizParticipantAgeGroup.textContent =
            "—";


        quizParticipantCategory.textContent =
            "—";


        formMessage.textContent =
            "Please complete the SafeSphere Welcome page first.";

        return false;

    }


    userData.name =
        participantData.name;


    userData.participantId =
        participantData.participantId;


    userData.ageGroup =
        participantData.ageGroup ||
        "";


    userData.category =
        participantData.category ||
        "";


    userData.institution =
        participantData.institution ||
        "";


    quizParticipantName.textContent =
        participantData.name;


    quizParticipantId.textContent =
        participantData.participantId;


    quizParticipantAgeGroup.textContent =
        participantData.ageGroup ||
        "Not provided";


    quizParticipantCategory.textContent =
        participantData.category ||
        "Not provided";


    participantStatus.classList.remove(
        "hidden"
    );


    return true;

}


loadParticipantData();


// =====================================================
// START QUIZ
// =====================================================

userForm.addEventListener(
    "submit",
    function(event) {

        event.preventDefault();


        /*
         * Re-read Welcome data in case
         * participant information changed.
         */

        if (
            !loadParticipantData()
        ) {

            return;

        }


        formMessage.textContent =
            "";


        currentSection =
            0;


        currentQuestion =
            0;


        score =
            0;


        correctAnswers =
            0;


        sectionScores =
            [0, 0, 0, 0];


        startTime =
            Date.now();


        liveScore.textContent =
            "0";


        detailsSection.classList.add(
            "hidden"
        );


        quizSection.classList.remove(
            "hidden"
        );


        resultSection.classList.add(
            "hidden"
        );


        saveInteraction(
            "quiz",
            "started",
            {

                totalQuestions:
                    20,

                sections:
                    sections.map(
                        section =>
                            section.name
                    ),

                participantId:
                    participantData.participantId

            }
        );


        updateSectionProgress();


        loadQuestion();


        quizSection.scrollIntoView({
            behavior:
                "smooth"
        });

    }
);


// =====================================================
// LOAD QUESTION
// =====================================================

function loadQuestion() {

    const section =
        sections[
            currentSection
        ];


    const question =
        section.questions[
            currentQuestion
        ];


    sectionLabel.textContent =
        `SECTION 0${currentSection + 1}`;


    sectionName.textContent =
        section.name;


    questionCounter.textContent =
        `Question ${currentQuestion + 1} of 5`;


    questionTopic.textContent =
        question.topic;


    questionText.textContent =
        question.question;


    optionsContainer.innerHTML =
        "";


    explanation.classList.add(
        "hidden"
    );


    nextBtn.classList.add(
        "hidden"
    );


    const progress =
        (
            (currentQuestion + 1) /
            5
        ) * 100;


    progressBar.style.width =
        `${progress}%`;


    question.options.forEach(
        function(
            option,
            index
        ) {

            const button =
                document.createElement(
                    "button"
                );


            button.type =
                "button";


            button.className =
                "option-btn";


            button.textContent =
                option;


            button.addEventListener(
                "click",
                function() {

                    checkAnswer(
                        index,
                        button
                    );

                }
            );


            optionsContainer.appendChild(
                button
            );

        }
    );

}


// =====================================================
// CHECK ANSWER
// =====================================================

function checkAnswer(
    selectedIndex,
    selectedButton
) {

    const section =
        sections[
            currentSection
        ];


    const question =
        section.questions[
            currentQuestion
        ];


    const buttons =
        document.querySelectorAll(
            ".option-btn"
        );


    buttons.forEach(
        button => {

            button.disabled =
                true;

        }
    );


    const isCorrect =
        selectedIndex ===
        question.answer;


    if (isCorrect) {

        selectedButton.classList.add(
            "correct"
        );


        score +=
            5;


        correctAnswers++;


        sectionScores[
            currentSection
        ]++;


        liveScore.textContent =
            score;

    }

    else {

        selectedButton.classList.add(
            "wrong"
        );


        buttons[
            question.answer
        ].classList.add(
            "correct"
        );

    }


    explanation.innerHTML =

        `<strong>${
            isCorrect
                ? "Good choice!"
                : "Think about this:"
        }</strong><br><br>${
            question.explanation
        }`;


    explanation.classList.remove(
        "hidden"
    );


    saveInteraction(
        "quiz-question",
        isCorrect
            ? "correct"
            : "incorrect",
        {

            section:
                section.name,

            questionNumber:
                currentQuestion + 1,

            topic:
                question.topic,

            selectedCorrectly:
                isCorrect

        }
    );


    nextBtn.classList.remove(
        "hidden"
    );

}


// =====================================================
// NEXT QUESTION
// =====================================================

nextBtn.addEventListener(
    "click",
    function() {

        currentQuestion++;


        if (
            currentQuestion >= 5
        ) {

            completeCurrentSection();

        }

        else {

            loadQuestion();


            window.scrollTo({

                top:
                    quizSection.offsetTop - 80,

                behavior:
                    "smooth"

            });

        }

    }
);


// =====================================================
// COMPLETE CURRENT SECTION
// =====================================================

function completeCurrentSection() {

    const section =
        sections[
            currentSection
        ];


    const sectionScore =
        sectionScores[
            currentSection
        ];


    saveInteraction(
        "quiz-section",
        "completed",
        {

            section:
                section.name,

            sectionNumber:
                currentSection + 1,

            correct:
                sectionScore,

            total:
                5

        }
    );


    if (
        currentSection >=
        sections.length - 1
    ) {

        finishQuiz();

        return;

    }


    currentSection++;


    currentQuestion =
        0;


    updateSectionProgress();


    loadQuestion();


    window.scrollTo({

        top:
            quizSection.offsetTop - 80,

        behavior:
            "smooth"

    });

}


// =====================================================
// SECTION PROGRESS
// =====================================================

function updateSectionProgress() {

    for (
        let i = 1;
        i <= 4;
        i++
    ) {

        const step =
            document.getElementById(
                `step${i}`
            );


        if (!step) {

            continue;

        }


        step.classList.remove(
            "active",
            "completed"
        );


        if (
            i - 1 <
            currentSection
        ) {

            step.classList.add(
                "completed"
            );

        }

        else if (
            i - 1 ===
            currentSection
        ) {

            step.classList.add(
                "active"
            );

        }

    }

}


// =====================================================
// AWARENESS LEVEL
// =====================================================

function getAwarenessResult(
    finalScore
) {

    if (
        finalScore >= 90
    ) {

        return {

            level:
                "Highly Aware",

            message:
                "Your answers show strong awareness across the main SafeSphere safety areas. Keep using the same pause, check and verify habits in real situations."

        };

    }


    if (
        finalScore >= 75
    ) {

        return {

            level:
                "Well Aware",

            message:
                "You have a solid understanding of important online safety habits. A few weaker areas can become stronger through practical use of the SafeSphere modules."

        };

    }


    if (
        finalScore >= 50
    ) {

        return {

            level:
                "Developing Awareness",

            message:
                "You already recognise some important online safety choices. Use your section results to identify the areas where a little more practice can help."

        };

    }


    return {

        level:
            "Getting Started",

        message:
            "The quiz has highlighted several online safety concepts to explore. Use the SafeSphere modules as a practical learning path rather than treating the result as a final judgment."

    };

}


// =====================================================
// AREA ANALYSIS
// =====================================================

function getAreaAnalysis() {

    const areaNames = [

        "Social Media Safety",

        "Digital Footprint",

        "Scams",

        "Account Security"

    ];


    let strongestIndex =
        0;


    let weakestIndex =
        0;


    for (
        let i = 1;
        i < sectionScores.length;
        i++
    ) {

        if (
            sectionScores[i] >
            sectionScores[
                strongestIndex
            ]
        ) {

            strongestIndex =
                i;

        }


        if (
            sectionScores[i] <
            sectionScores[
                weakestIndex
            ]
        ) {

            weakestIndex =
                i;

        }

    }


    return {

        strongest:
            areaNames[
                strongestIndex
            ],

        weakest:
            areaNames[
                weakestIndex
            ]

    };

}


// =====================================================
// NEXT STEP
// =====================================================

function getNextStep(
    weakestArea
) {

    const recommendations = {

        "Social Media Safety": {

            title:
                "Review your Social Media Safety habits",

            text:
                "Revisit privacy settings, oversharing, tagging and safe posting decisions.",

            link:
                "../social-media-safety/privacy.html"

        },


        "Digital Footprint": {

            title:
                "Review your Digital Footprint",

            text:
                "Try the Footprint Self-Audit and Public Profile Combination Lab to understand what your online activity can reveal.",

            link:
                "../digital-footprint/footprint.html"

        },


        "Scams": {

            title:
                "Practise recognising scam patterns",

            text:
                "Try the Scam Investigation Lab and practise verifying unexpected requests before acting.",

            link:
                "../scams/scams.html"

        },


        "Account Security": {

            title:
                "Strengthen your Account Security habits",

            text:
                "Review password practices, two-factor authentication and unfamiliar account access.",

            link:
                "../resources/resources.html"

        }

    };


    return recommendations[
        weakestArea
    ];

}


// =====================================================
// FINISH QUIZ
// =====================================================

function finishQuiz() {

    const timeTaken =
        Math.round(
            (
                Date.now() -
                startTime
            ) / 1000
        );


    quizSection.classList.add(
        "hidden"
    );


    resultSection.classList.remove(
        "hidden"
    );


    const awareness =
        getAwarenessResult(
            score
        );


    const areas =
        getAreaAnalysis();


    const nextStep =
        getNextStep(
            areas.weakest
        );


    // =================================================
    // PARTICIPANT
    // =================================================

    document.getElementById(
        "resultName"
    ).textContent =
        userData.name;


    document.getElementById(
        "resultParticipantId"
    ).textContent =
        userData.participantId ||
        "—";


    // =================================================
    // OVERALL SCORE
    // =================================================

    document.getElementById(
        "finalScore"
    ).textContent =
        score;


    document.getElementById(
        "correctAnswers"
    ).textContent =
        correctAnswers;


    document.getElementById(
        "totalQuestions"
    ).textContent =
        "20";


    // =================================================
    // AWARENESS
    // =================================================

    document.getElementById(
        "awarenessLevel"
    ).textContent =
        awareness.level;


    document.getElementById(
        "awarenessMessage"
    ).textContent =
        awareness.message;


    // =================================================
    // AREA ANALYSIS
    // =================================================

    document.getElementById(
        "strongestArea"
    ).textContent =
        areas.strongest;


    document.getElementById(
        "focusArea"
    ).textContent =
        areas.weakest;


    // =================================================
    // MODULE-WISE SCORES
    // =================================================

    document.getElementById(
        "safetyScore"
    ).textContent =
        `${sectionScores[0]}/5`;


    document.getElementById(
        "footprintScore"
    ).textContent =
        `${sectionScores[1]}/5`;


    document.getElementById(
        "scamScore"
    ).textContent =
        `${sectionScores[2]}/5`;


    document.getElementById(
        "securityScore"
    ).textContent =
        `${sectionScores[3]}/5`;


    // =================================================
    // NEXT STEP
    // =================================================

    document.getElementById(
        "recommendedTitle"
    ).textContent =
        nextStep.title;


    document.getElementById(
        "recommendedModule"
    ).textContent =
        nextStep.text;


    const resourceButton =
        document.querySelector(
            ".resource-btn"
        );


    if (resourceButton) {

        resourceButton.textContent =
            "Explore This Area";


        resourceButton.href =
            nextStep.link;

    }


    // =================================================
    // SAVE QUIZ RESULT
    // =================================================

    saveQuizResult(
        timeTaken,
        awareness.level,
        areas
    );


    // =================================================
    // FINAL INTERACTION
    // =================================================

    saveInteraction(
        "quiz",
        "completed",
        {

            participantId:
                userData.participantId,

            score:
                score,

            totalQuestions:
                20,

            correctAnswers:
                correctAnswers,

            percentage:
                score,

            awarenessLevel:
                awareness.level,

            strongestArea:
                areas.strongest,

            focusArea:
                areas.weakest,

            sectionScores: {

                socialMediaSafety:
                    sectionScores[0],

                digitalFootprint:
                    sectionScores[1],

                scams:
                    sectionScores[2],

                accountSecurity:
                    sectionScores[3]

            },

            timeTaken:
                timeTaken

        }
    );


    // =================================================
    // LOCAL BACKUP
    // =================================================

    try {

        localStorage.setItem(

            "safesphereQuizResult",

            JSON.stringify({

                participantId:
                    userData.participantId,

                name:
                    userData.name,

                ageGroup:
                    userData.ageGroup,

                category:
                    userData.category,

                score:
                    score,

                correctAnswers:
                    correctAnswers,

                awarenessLevel:
                    awareness.level,

                strongestArea:
                    areas.strongest,

                focusArea:
                    areas.weakest,

                sectionScores:
                    sectionScores,

                timeTaken:
                    timeTaken,

                completedAt:
                    new Date().toISOString()

            })

        );

    }

    catch {

        // Ignore localStorage errors

    }


    resultSection.scrollIntoView({

        behavior:
            "smooth"

    });

}


// =====================================================
// SAVE QUIZ RESULT TO MYSQL
// =====================================================

async function saveQuizResult(
    timeTaken,
    awarenessLevel,
    areas
) {

    const participant =
        getParticipantData();


    /*
     * The backend uses participantId to
     * identify the participant and gets
     * the participant name from MySQL.
     *
     * Exact age is intentionally NULL
     * because Welcome collects ageGroup,
     * not an exact age.
     */

    const result = {

        participantId:
            participant.participantId ||
            null,

        age:
            null,

        score:
            score,

        totalQuestions:
            20,

        correctAnswers:
            correctAnswers,

        timeTaken:
            timeTaken

    };


    /*
     * Do not attempt to save a quiz result
     * without a valid participant ID.
     */

    if (!result.participantId) {

        console.warn(
            "Quiz result was not saved: participantId is missing."
        );

        return;

    }


    try {

        const response =
            await fetch(
                `${API_URL}/api/quiz-results`,
                {

                    method:
                        "POST",

                    headers: {

                        "Content-Type":
                            "application/json"

                    },

                    body:
                        JSON.stringify(
                            result
                        )

                }
            );


        const data =
            await response
                .json()
                .catch(() => ({}));


        if (
            !response.ok ||
            !data.success
        ) {

            console.warn(

                "Quiz result was not saved:",

                data.message ||
                `HTTP ${response.status}`

            );

            return;

        }


        console.log(
            "Quiz result saved:",
            data
        );

    }

    catch (error) {

        /*
         * Quiz continues even if
         * backend is temporarily unavailable.
         */

        console.warn(

            "Quiz result could not be saved:",

            error.message

        );

    }

}


// =====================================================
// RETRY QUIZ
// =====================================================

document.getElementById(
    "retryBtn"
).addEventListener(
    "click",
    function() {

        /*
         * Identity is NOT cleared.
         *
         * The participant remains the
         * same person from Welcome.
         */

        currentSection =
            0;


        currentQuestion =
            0;


        score =
            0;


        correctAnswers =
            0;


        sectionScores =
            [0, 0, 0, 0];


        liveScore.textContent =
            "0";


        resultSection.classList.add(
            "hidden"
        );


        detailsSection.classList.remove(
            "hidden"
        );


        loadParticipantData();


        formMessage.textContent =
            "";


        detailsSection.scrollIntoView({

            behavior:
                "smooth"

        });

    }
);