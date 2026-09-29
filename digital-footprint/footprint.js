/* =========================================================
   SAFE SPHERE
   DIGITAL FOOTPRINT MODULE
   Version 3.3
   Backend Integrated + Duplicate Tracking Protected
   ========================================================= */


/* =========================================================
   CONFIGURATION
   ========================================================= */

const API_URL =
    "https://safesphere-backend-c0tp.onrender.com/api/interactions";

const MODULE_NAME =
    "Digital Footprint";

const STATE_KEY =
    "safeSphereDigitalFootprintState";

const SESSION_KEY =
    "safesphereSessionId";


/* =========================================================
   PARTICIPANT DATA
   ========================================================= */

function getParticipantData() {

    try {

        const saved =
            localStorage.getItem("participantData");

        if (!saved) {
            return {};
        }

        const data =
            JSON.parse(saved);

        return data &&
            typeof data === "object"
            ? data
            : {};

    } catch (error) {

        console.warn(
            "SafeSphere participant data could not be loaded."
        );

        return {};
    }
}


const participant =
    getParticipantData();


/* =========================================================
   PARTICIPANT ID
   ========================================================= */

const participantId =
    Number(participant.participantId) || null;


/* =========================================================
   STABLE SESSION
   ========================================================= */

function getSessionId() {

    if (participantId) {

        const participantSession =
            "participant-" +
            participantId;

        localStorage.setItem(
            SESSION_KEY,
            participantSession
        );

        return participantSession;
    }


    const existing =
        localStorage.getItem(
            SESSION_KEY
        );

    if (existing) {
        return existing;
    }


    const id =
        "guest-" +
        Date.now() +
        "-" +
        Math.random()
            .toString(36)
            .substring(2, 8);


    localStorage.setItem(
        SESSION_KEY,
        id
    );


    return id;
}


const sessionId =
    getSessionId();


/* =========================================================
   MODULE STATE
   ========================================================= */

let footprintState = {

    auditAnswers: {},

    selectedDetails: [],

    cleanupActions: [],

    challengeAnswer: null,

    challengeCorrect: false,

    shareAttempted: false,

    toolsCompleted: [],

    started: false,

    completionSent: false,

    /*
     * Prevent duplicate Self-Audit completion
     * records after page refresh.
     */
    auditCompletionSent: false,

    /*
     * Prevent identical Action Planner
     * states from being saved repeatedly.
     */
    lastCleanupSignature: null
};


/* =========================================================
   LOAD STATE
   ========================================================= */

function loadState() {

    try {

        const saved =
            localStorage.getItem(
                STATE_KEY
            );

        if (!saved) {
            return;
        }


        const parsed =
            JSON.parse(saved);


        if (
            !parsed ||
            typeof parsed !== "object"
        ) {
            return;
        }


        footprintState = {

            ...footprintState,

            ...parsed,

            auditAnswers:
                parsed.auditAnswers || {},

            selectedDetails:
                Array.isArray(
                    parsed.selectedDetails
                )
                    ? parsed.selectedDetails
                    : [],

            cleanupActions:
                Array.isArray(
                    parsed.cleanupActions
                )
                    ? parsed.cleanupActions
                    : [],

            toolsCompleted:
                Array.isArray(
                    parsed.toolsCompleted
                )
                    ? parsed.toolsCompleted
                    : [],

            auditCompletionSent:
                parsed.auditCompletionSent === true,

            lastCleanupSignature:
                parsed.lastCleanupSignature || null
        };


    } catch (error) {

        console.warn(
            "SafeSphere state could not be loaded."
        );
    }
}


/* =========================================================
   SAVE STATE
   ========================================================= */

function saveState() {

    try {

        localStorage.setItem(
            STATE_KEY,
            JSON.stringify(
                footprintState
            )
        );

    } catch (error) {

        console.warn(
            "SafeSphere state could not be saved."
        );
    }
}


/* =========================================================
   BACKEND INTERACTION
   ========================================================= */

async function sendInteraction(
    activity,
    action,
    result = {}
) {

    /*
     * Registered participant is required.
     */

    if (
        !Number.isInteger(participantId) ||
        participantId <= 0
    ) {

        console.warn(
            "⚠️ Digital Footprint: valid participantId is missing."
        );

        return false;
    }


    const interaction = {

        participantId:

            participantId,

        sessionId:

            sessionId,

        name:

            participant.name || null,

        age:

            participant.age
                ? Number(participant.age)
                : null,

        module:

            MODULE_NAME,

        activity:

            activity,

        action:

            action,

        result:

            JSON.stringify({

                version:
                    "3.3",

                participant: {

                    participantId:
                        participantId,

                    ageGroup:
                        participant.ageGroup || null,

                    category:
                        participant.category || null,

                    institution:
                        participant.institution || null
                },

                ...result
            })
    };


    try {

        const response =
            await fetch(
                API_URL,
                {
                    method:
                        "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body:
                        JSON.stringify(
                            interaction
                        )
                }
            );


        if (!response.ok) {

            let errorData = null;

            try {

                errorData =
                    await response.json();

            } catch (error) {

                errorData = null;
            }


            console.warn(
                "❌ Digital Footprint interaction was not saved:",
                response.status,
                errorData
            );

            return false;
        }


        const data =
            await response.json();


        if (data.success) {

            console.log(
                "✅ Digital Footprint interaction saved:",
                activity,
                action,
                "Participant:",
                participantId
            );

            return true;

        }


        console.warn(
            "⚠️ Backend did not confirm interaction:",
            data
        );

        return false;


    } catch (error) {

        console.warn(
            "⚠️ Digital Footprint backend unavailable:",
            error.message
        );

        return false;
    }
}


/* =========================================================
   GENERIC TOOL COMPLETION
   ========================================================= */

function markToolCompleted(
    toolName
) {

    if (
        !footprintState.toolsCompleted.includes(
            toolName
        )
    ) {

        footprintState.toolsCompleted.push(
            toolName
        );


        saveState();


        sendInteraction(
            "Tool Completion",
            "completed",
            {
                tool:
                    toolName,

                completedTools:
                    footprintState.toolsCompleted
            }
        );
    }


    checkModuleCompletion();

    updateSnapshot();
}


/* =========================================================
   MODULE COMPLETION
   ========================================================= */

function checkModuleCompletion() {

    const requiredTools = [

        "self-audit",

        "exposure-lab",

        "action-planner",

        "context-check"
    ];


    const allCompleted =
        requiredTools.every(
            tool =>
                footprintState
                    .toolsCompleted
                    .includes(tool)
        );


    if (
        allCompleted &&
        !footprintState.completionSent
    ) {

        /*
         * Set immediately so rapid interactions
         * cannot create multiple completion requests.
         */
        footprintState.completionSent =
            true;


        saveState();


        sendInteraction(
            "Digital Footprint Module",
            "completed",
            {
                completedTools:
                    footprintState.toolsCompleted,

                auditCompleted:
                    Object.keys(
                        footprintState.auditAnswers
                    ).length === 6,

                exposureDetails:
                    footprintState.selectedDetails.length,

                cleanupActions:
                    footprintState.cleanupActions.length,

                challengeCorrect:
                    footprintState.challengeCorrect
            }
        );


        console.log(
            "🎉 Digital Footprint module completed."
        );
    }
}


/* =========================================================
   FOOTPRINT AUDIT QUESTIONS
   ========================================================= */

const footprintQuestions = [

    {
        id: "old_posts",

        question:
            "Do you regularly review old public posts on your social media accounts?",

        yes:
            "You already have a useful review habit.",

        sometimes:
            "Occasional reviews are useful, but older content can easily be forgotten.",

        no:
            "Old public posts are a good place to begin your footprint review."
    },


    {
        id: "old_accounts",

        question:
            "Do you know which old social media accounts you still have?",

        yes:
            "You have a clearer picture of your active and inactive accounts.",

        sometimes:
            "There may still be accounts worth checking.",

        no:
            "Finding old accounts can prevent forgotten public information from staying online."
    },


    {
        id: "public_information",

        question:
            "Have you checked whether personal information is visible publicly on your profiles?",

        yes:
            "Good — continue checking whether the information still needs to be public.",

        sometimes:
            "A privacy review can help you identify details you may have overlooked.",

        no:
            "Checking public profile information should be one of your first actions."
    },


    {
        id: "username_reuse",

        question:
            "Do you know whether you reuse the same username across different platforms?",

        yes:
            "Knowing this helps you understand how separate public profiles may become connected.",

        sometimes:
            "It is worth checking older and less-used accounts as well.",

        no:
            "Username reuse is worth checking because the same name can connect public accounts."
    },


    {
        id: "tags",

        question:
            "Do you regularly check posts and photos where other people have tagged you?",

        yes:
            "You are considering content beyond the posts you create yourself.",

        sometimes:
            "Tagged content can be easy to overlook, so occasional reviews help.",

        no:
            "Other people's posts can contribute to your footprint too."
    },


    {
        id: "connected_apps",

        question:
            "Do you know which apps and services are still connected to your accounts?",

        yes:
            "You are keeping track of another important part of your digital trail.",

        sometimes:
            "A connected-app review can reveal services you no longer use.",

        no:
            "Reviewing connected apps is a useful cleanup step."
    }

];


/* =========================================================
   AUDIT VARIABLES
   ========================================================= */

let currentCheckQuestion = 0;


/* =========================================================
   START AUDIT
   ========================================================= */

function startFootprintCheck() {

    scrollToTool(
        "footprint-check"
    );


    if (!footprintState.started) {

        footprintState.started =
            true;


        saveState();


    }


    loadCheckQuestion();
}


/* =========================================================
   LOAD AUDIT QUESTION
   ========================================================= */

function loadCheckQuestion() {

    const question =
        footprintQuestions[
            currentCheckQuestion
        ];


    if (!question) {
        return;
    }


    const questionBox =
        document.getElementById(
            "checkQuestion"
        );


    const questionNumber =
        document.getElementById(
            "checkQuestionNumber"
        );


    const progress =
        document.getElementById(
            "checkProgress"
        );


    const percent =
        document.getElementById(
            "checkPercent"
        );


    if (questionNumber) {

        questionNumber.textContent =
            `Question ${
                currentCheckQuestion + 1
            } of ${
                footprintQuestions.length
            }`;
    }


    const progressValue =
        Math.round(
            (
                currentCheckQuestion /
                footprintQuestions.length
            ) * 100
        );


    if (progress) {

        progress.style.width =
            `${progressValue}%`;
    }


    if (percent) {

        percent.textContent =
            `${progressValue}%`;
    }


    if (questionBox) {

        questionBox.innerHTML = `

            <p class="question-kicker">
                FOOTPRINT HABIT
            </p>

            <h3>
                ${question.question}
            </h3>

        `;
    }


    const optionButtons =
        document.querySelectorAll(
            ".check-option"
        );


    optionButtons.forEach(
        button => {

            button.disabled =
                false;

            button.classList.remove(
                "answered"
            );

            button.setAttribute(
                "aria-pressed",
                "false"
            );
        }
    );


    const previousAnswer =
        footprintState.auditAnswers[
            question.id
        ];


    if (previousAnswer) {

        const previousButton =
            document.querySelector(
                `.check-option[data-answer="${previousAnswer}"]`
            );


        if (previousButton) {

            previousButton.classList.add(
                "answered"
            );

            previousButton.setAttribute(
                "aria-pressed",
                "true"
            );
        }
    }
}


/* =========================================================
   ANSWER AUDIT QUESTION
   ========================================================= */

function answerFootprintCheck(
    answer
) {

    const question =
        footprintQuestions[
            currentCheckQuestion
        ];


    if (!question) {
        return;
    }


    /*
     * Prevent accidental double-clicks.
     */
    const optionButtons =
        document.querySelectorAll(
            ".check-option"
        );


    optionButtons.forEach(
        button => {
            button.disabled = true;
        }
    );


    footprintState.auditAnswers[
        question.id
    ] =
        answer;


    saveState();


    const selectedButton =
        document.querySelector(
            `.check-option[data-answer="${answer}"]`
        );


    optionButtons.forEach(
        button => {

            button.classList.remove(
                "answered"
            );

            button.setAttribute(
                "aria-pressed",
                "false"
            );
        }
    );


    if (selectedButton) {

        selectedButton.classList.add(
            "answered"
        );

        selectedButton.setAttribute(
            "aria-pressed",
            "true"
        );
    }


    setTimeout(
        () => {

            currentCheckQuestion++;


            if (
                currentCheckQuestion >=
                footprintQuestions.length
            ) {

                markToolCompleted(
                    "self-audit"
                );


                showFootprintCheckResult(
                    true
                );

            } else {

                loadCheckQuestion();
            }

        },
        280
    );
}


/* =========================================================
   AUDIT RESULT
   ========================================================= */

function showFootprintCheckResult(
    shouldTrack = true
) {

    const answers =
        Object.values(
            footprintState.auditAnswers
        );


    const answered =
        answers.length;


    const needsReview =
        answers.filter(
            answer =>
                answer === "no" ||
                answer === "sometimes"
        ).length;


    const resultTitle =
        document.getElementById(
            "visibilityTitle"
        );


    const resultText =
        document.getElementById(
            "visibilityText"
        );


    const score =
        document.getElementById(
            "checkScore"
        );


    const reviewPercent =
        document.getElementById(
            "visibilityPercent"
        );


    const nextStep =
        document.getElementById(
            "auditNextStep"
        );


    if (score) {

        score.textContent =
            `${answered}/6`;
    }


    if (reviewPercent) {

        reviewPercent.textContent =
            `${needsReview}/6`;
    }


    let title;
    let message;
    let next;


    if (needsReview === 0) {

        title =
            "You already have a strong review habit.";


        message =
            "Your answers show that you regularly think about different parts of your digital trail. Keep checking them as your accounts and online activity change.";


        next =
            "Use the Exposure Lab to see how separate details can become connected.";

    } else if (needsReview <= 2) {

        title =
            "You have a good starting point.";


        message =
            `${needsReview} area${
                needsReview === 1
                    ? ""
                    : "s"
            } could use a closer review. Your next step is to check those areas rather than trying to clean everything at once.`;


        next =
            "Try the Exposure Lab, then use the Action Planner to choose your first cleanup steps.";

    } else {

        title =
            "Several parts of your footprint are worth reviewing.";


        message =
            `${needsReview} of the six areas need more attention. This does not mean your accounts are unsafe — it shows where a practical review could be useful.`;


        next =
            "Start with public profile information, old accounts and tagged content.";
    }


    if (resultTitle) {
        resultTitle.textContent =
            title;
    }


    if (resultText) {
        resultText.textContent =
            message;
    }


    if (nextStep) {
        nextStep.textContent =
            next;
    }


    /*
     * IMPORTANT:
     * When the page is refreshed, the saved audit result
     * is displayed again but is NOT sent to the backend.
     */
    if (
        shouldTrack &&
        !footprintState.auditCompletionSent &&
        answered === footprintQuestions.length
    ) {

        /*
         * Mark before sending so a second call caused
         * by rapid UI activity cannot create another row.
         */
        footprintState.auditCompletionSent =
            true;


        saveState();


        sendInteraction(
            "Footprint Self-Audit",
            "completed",
            {
                answeredQuestions:
                    answered,

                areasNeedingReview:
                    needsReview,

                answers:
                    footprintState.auditAnswers
            }
        );
    }


    updateSnapshot();
}


/* =========================================================
   RESET AUDIT
   ========================================================= */

function resetFootprintCheck() {

    currentCheckQuestion =
        0;


    footprintState.auditAnswers =
        {};


    footprintState.toolsCompleted =
        footprintState.toolsCompleted.filter(
            tool =>
                tool !== "self-audit"
        );


    footprintState.auditCompletionSent =
        false;


    footprintState.completionSent =
        false;


    saveState();


    sendInteraction(
        "Footprint Self-Audit",
        "reset",
        {}
    );


    loadCheckQuestion();


    const resultTitle =
        document.getElementById(
            "visibilityTitle"
        );


    const resultText =
        document.getElementById(
            "visibilityText"
        );


    const score =
        document.getElementById(
            "checkScore"
        );


    const reviewPercent =
        document.getElementById(
            "visibilityPercent"
        );


    const nextStep =
        document.getElementById(
            "auditNextStep"
        );


    if (resultTitle) {

        resultTitle.textContent =
            "Your result will appear here.";
    }


    if (resultText) {

        resultText.textContent =
            "Complete the six questions to receive a practical review plan rather than a score.";
    }


    if (score) {

        score.textContent =
            "0/6";
    }


    if (reviewPercent) {

        reviewPercent.textContent =
            "—";
    }


    if (nextStep) {

        nextStep.textContent =
            "Your next steps will appear after the audit.";
    }


    updateSnapshot();
}


/* =========================================================
   EXPOSURE LAB DATA
   ========================================================= */

const exposureDetails = {

    name: {

        label:
            "Full name",

        inference:
            "A real name can make other public information easier to associate with the same person.",

        checks: [

            "Check whether your full name is necessary in every public profile.",

            "Review what appears alongside your name.",

            "Look at older public accounts using the same name."

        ],

        action:
            "Keep your public identity details limited to what each platform actually requires."
    },


    school: {

        label:
            "School or workplace",

        inference:
            "A school or workplace can add context about where you spend part of your time and who you may know.",

        checks: [

            "Review whether your school or workplace is visible to everyone.",

            "Check whether old posts also reveal your routine.",

            "Review tagged posts connected with the institution."

        ],

        action:
            "Ask whether the institution needs to be public or whether a less specific description is enough."
    },


    username: {

        label:
            "Same username",

        inference:
            "Reusing a username can make separate public accounts easier to connect.",

        checks: [

            "List the platforms where you use the same public username.",

            "Review older accounts you no longer use.",

            "Check whether those accounts contain information you would not post today."

        ],

        action:
            "Know where your public usernames appear and clean up accounts you no longer maintain."
    },


    routine: {

        label:
            "Routine or regular places",

        inference:
            "Repeated location or routine clues can reveal patterns even when no exact address is posted.",

        checks: [

            "Review posts that repeatedly mention the same places.",

            "Check location tags on photos and stories.",

            "Avoid making regular routines unnecessarily public."

        ],

        action:
            "Remove or limit routine clues that do not need to be publicly visible."
    },


    photos: {

        label:
            "Photos and tags",

        inference:
            "Photos can reveal people, places, events and context that may not be obvious from the caption.",

        checks: [

            "Review tagged photos on your profiles.",

            "Check the audience of older images.",

            "Remove or hide tags you do not want associated with your profile."

        ],

        action:
            "Review the image itself, the caption and the audience — not just whether the photo looks harmless."
    },


    events: {

        label:
            "Events and interests",

        inference:
            "Repeated events and interests can reveal patterns about your activities, groups and routines.",

        checks: [

            "Review public event activity.",

            "Check whether interests are visible to everyone.",

            "Look for combinations with school, workplace or location details."

        ],

        action:
            "Keep public interests useful and intentional instead of automatically sharing every activity."
    }

};


/* =========================================================
   EXPOSURE LAB STATE
   ========================================================= */

const selectedExposureDetails =
    new Set();


/* =========================================================
   TOGGLE EXPOSURE DETAIL
   ========================================================= */

function toggleExposureDetail(
    button
) {

    const type =
        button.dataset.type;


    if (!type) {
        return;
    }


    if (
        selectedExposureDetails.has(
            type
        )
    ) {

        selectedExposureDetails.delete(
            type
        );


        button.setAttribute(
            "aria-pressed",
            "false"
        );


        button.classList.remove(
            "selected"
        );

    } else {

        selectedExposureDetails.add(
            type
        );


        button.setAttribute(
            "aria-pressed",
            "true"
        );


        button.classList.add(
            "selected"
        );
    }


    footprintState.selectedDetails =
        Array.from(
            selectedExposureDetails
        );


    saveState();


    updateExposureLab();
}


/* =========================================================
   UPDATE EXPOSURE LAB
   ========================================================= */

function updateExposureLab(
    shouldTrack = true
) {

    const selected =
        Array.from(
            selectedExposureDetails
        );


    const count =
        selected.length;


    const percent =
        Math.round(
            (count / 6) * 100
        );


    const selectedCount =
        document.getElementById(
            "selectedCount"
        );


    const exposurePercent =
        document.getElementById(
            "publicExposurePercent"
        );


    const exposureFill =
        document.getElementById(
            "exposureFill"
        );


    const badge =
        document.getElementById(
            "visibilityBadge"
        );


    const title =
        document.getElementById(
            "exposureTitle"
        );


    const message =
        document.getElementById(
            "exposureMessage"
        );


    const inference =
        document.getElementById(
            "exposureInference"
        );


    const checks =
        document.getElementById(
            "exposureChecks"
        );


    const action =
        document.getElementById(
            "exposureAction"
        );


    if (selectedCount) {

        selectedCount.textContent =
            `${count} ${
                count === 1
                    ? "detail"
                    : "details"
            } selected`;
    }


    if (exposurePercent) {

        exposurePercent.textContent =
            `${percent}%`;
    }


    if (exposureFill) {

        exposureFill.style.width =
            `${percent}%`;
    }


    let level;


    if (count <= 2) {

        level =
            "LOW";


        if (badge) {

            badge.className =
                "visibility-badge low";

            badge.textContent =
                "LOW";
        }

    } else if (count <= 4) {

        level =
            "MEDIUM";


        if (badge) {

            badge.className =
                "visibility-badge medium";

            badge.textContent =
                "MEDIUM";
        }

    } else {

        level =
            "HIGH";


        if (badge) {

            badge.className =
                "visibility-badge high";

            badge.textContent =
                "HIGH";
        }
    }


    if (count === 0) {

        if (title) {

            title.textContent =
                "Start by selecting one or more details.";
        }


        if (message) {

            message.textContent =
                "The tool becomes useful when you create a combination. Select a few details that could hypothetically be public.";
        }


        if (inference) {

            inference.textContent =
                "No combination selected yet.";
        }


        if (checks) {

            checks.innerHTML =
                "<li>Select details to generate your checklist.</li>";
        }


        if (action) {

            action.textContent =
                "Review only the information you actually want public.";
        }


        updateSnapshot();

        return;
    }


    const selectedData =
        selected.map(
            type =>
                exposureDetails[type]
        );


    const labels =
        selectedData.map(
            item =>
                item.label
        );


    let combinationMessage;


    if (count === 1) {

        combinationMessage =
            "One public detail by itself may reveal limited context, but it is still worth checking whether it really needs to be visible.";

    } else if (count <= 3) {

        combinationMessage =
            "These details can begin to create context about identity, interests or online connections when they appear together.";

    } else if (count <= 5) {

        combinationMessage =
            "This combination creates a much clearer public picture. Different details may reinforce each other and make separate accounts or routines easier to connect.";

    } else {

        combinationMessage =
            "With all six types of information available, a public profile could provide a broad picture of identity, connections, interests and routines.";
    }


    if (title) {

        title.textContent =
            `${level} demonstration visibility — ${
                labels
                    .slice(0, 3)
                    .join(", ")
            }${
                labels.length > 3
                    ? " and more"
                    : ""
            }`;
    }


    if (message) {

        message.textContent =
            combinationMessage;
    }


    let inferenceText;


    if (
        selected.includes("name") &&
        selected.includes("school")
    ) {

        inferenceText =
            "Identity + institution can make a profile easier to place in a real-world context.";

    } else if (
        selected.includes("username") &&
        selected.includes("name")
    ) {

        inferenceText =
            "A name plus a reused username can make separate public accounts easier to associate.";

    } else if (
        selected.includes("routine") &&
        (
            selected.includes("school") ||
            selected.includes("events")
        )
    ) {

        inferenceText =
            "Routine clues combined with places or events can reveal patterns in someone's activities.";

    } else if (
        selected.includes("photos") &&
        (
            selected.includes("school") ||
            selected.includes("routine") ||
            selected.includes("events")
        )
    ) {

        inferenceText =
            "Photos can add visual context to places, people and activities already visible in a profile.";

    } else if (count >= 4) {

        inferenceText =
            "Several ordinary details can reinforce one another and create a much clearer public picture.";

    } else {

        inferenceText =
            "The main lesson is the connection between details, not any single detail by itself.";
    }


    if (inference) {

        inference.textContent =
            inferenceText;
    }


    const checkSet =
        new Set();


    selectedData.forEach(
        item => {

            item.checks.forEach(
                check =>
                    checkSet.add(check)
            );
        }
    );


    if (checks) {

        checks.innerHTML =
            Array.from(
                checkSet
            )
                .slice(0, 5)
                .map(
                    item =>
                        `<li>${item}</li>`
                )
                .join("");
    }


    let actionText;


    if (
        selected.includes("username") &&
        selected.includes("photos")
    ) {

        actionText =
            "Review older accounts and tagged photos together. You may find that information you forgot about is still connected to the same public identity.";

    } else if (
        selected.includes("routine") &&
        selected.includes("school")
    ) {

        actionText =
            "Review routine and institution-related posts first. Ask whether each clue really needs to be public.";

    } else if (count >= 4) {

        actionText =
            "Do not try to delete everything. Start with the details that create the strongest connections and reduce unnecessary public information.";

    } else {

        actionText =
            "Open the relevant privacy settings and review whether each selected detail still needs to be public.";
    }


    if (action) {

        action.textContent =
            actionText;
    }


    if (
        shouldTrack &&
        count >= 2
    ) {

        markToolCompleted(
            "exposure-lab"
        );
    }


    updateSnapshot();
}


/* =========================================================
   ACTION PLANNER
   ========================================================= */

function updateCleanup(
    shouldTrack = true
) {

    const checkboxes =
        document.querySelectorAll(
            "[data-cleanup]"
        );


    const selected = [];


    checkboxes.forEach(
        checkbox => {

            if (checkbox.checked) {

                selected.push(
                    checkbox.dataset.cleanup
                );
            }
        }
    );


    footprintState.cleanupActions =
        selected;


    saveState();


    const count =
        selected.length;


    const total =
        checkboxes.length;


    const percent =
        total > 0
            ? Math.round(
                (count / total) * 100
            )
            : 0;


    const cleanupCount =
        document.getElementById(
            "cleanupCount"
        );


    const cleanupPercent =
        document.getElementById(
            "cleanupPercent"
        );


    const cleanupFill =
        document.getElementById(
            "cleanupFill"
        );


    const cleanupMessage =
        document.getElementById(
            "cleanupMessage"
        );


    const recommended =
        document.getElementById(
            "recommendedCleanup"
        );


    if (cleanupCount) {

        cleanupCount.textContent =
            `${count} of ${total} actions selected`;
    }


    if (cleanupPercent) {

        cleanupPercent.textContent =
            `${percent}%`;
    }


    if (cleanupFill) {

        cleanupFill.style.width =
            `${percent}%`;
    }


    if (count === 0) {

        if (cleanupMessage) {

            cleanupMessage.textContent =
                "Choose the actions you want to take after this activity.";
        }


        if (recommended) {

            recommended.textContent =
                "Review your old public posts first.";
        }

    } else if (count <= 2) {

        if (cleanupMessage) {

            cleanupMessage.textContent =
                "You have chosen a focused starting plan. Complete these actions before moving on to more cleanup.";
        }


        if (recommended) {

            recommended.textContent =
                getRecommendedCleanup(
                    selected
                );
        }

    } else if (count <= 4) {

        if (cleanupMessage) {

            cleanupMessage.textContent =
                "Your plan covers several important parts of your footprint. Work through it gradually rather than trying to change everything at once.";
        }


        if (recommended) {

            recommended.textContent =
                getRecommendedCleanup(
                    selected
                );
        }

    } else {

        if (cleanupMessage) {

            cleanupMessage.textContent =
                "You have created a broad review plan. Use it as a checklist and revisit it periodically.";
        }


        if (recommended) {

            recommended.textContent =
                "Start with public personal information and privacy settings.";
        }
    }


    /*
     * Track only meaningful completion.
     *
     * The Action Planner should not create a database
     * record for every checkbox change. Once the participant
     * has selected at least one useful action, the activity
     * is considered completed. Duplicate completion records
     * are prevented by markToolCompleted().
     */

    const cleanupSignature =
        JSON.stringify(
            selected
        );


    if (
        shouldTrack &&
        count > 0 &&
        cleanupSignature !==
            footprintState.lastCleanupSignature
    ) {

        footprintState.lastCleanupSignature =
            cleanupSignature;


        saveState();


        markToolCompleted(
            "action-planner"
        );
    }



    updateSnapshot();
}


/* =========================================================
   RECOMMENDED CLEANUP
   ========================================================= */

function getRecommendedCleanup(
    selected
) {

    const priority = [

        {
            id:
                "personal-info",

            text:
                "Remove unnecessary public personal information."
        },

        {
            id:
                "privacy",

            text:
                "Review who can see your profile and posts."
        },

        {
            id:
                "old-posts",

            text:
                "Review old public posts."
        },

        {
            id:
                "tags",

            text:
                "Review tagged photos and posts."
        },

        {
            id:
                "unused-accounts",

            text:
                "Check old accounts you no longer use."
        },

        {
            id:
                "connections",

            text:
                "Review connected apps and services."
        }

    ];


    const first =
        priority.find(
            item =>
                selected.includes(
                    item.id
                )
        );


    return first
        ? first.text
        : "Review your old public posts first.";
}


/* =========================================================
   CONTEXT CHECK
   ========================================================= */

function answerChallenge(
    option,
    button
) {

    const options =
        document.querySelectorAll(
            ".decision-option"
        );


    options.forEach(
        item => {

            item.classList.remove(
                "selected",
                "correct",
                "incorrect"
            );


            item.setAttribute(
                "aria-pressed",
                "false"
            );
        }
    );


    if (!button) {
        return;
    }


    button.classList.add(
        "selected"
    );


    button.setAttribute(
        "aria-pressed",
        "true"
    );


    const feedback =
        document.getElementById(
            "challengeFeedback"
        );


    const correct =
        option === "review";


    /*
     * Store the previous answer BEFORE updating it.
     * This allows us to correctly determine whether
     * the participant changed their answer.
     */
    const previousAnswer =
        footprintState.challengeAnswer;


    footprintState.challengeAnswer =
        option;


    footprintState.challengeCorrect =
        correct;


    saveState();



    if (correct) {

        button.classList.add(
            "correct"
        );


        if (feedback) {

            feedback.innerHTML = `
                <strong>Good decision.</strong>
                The useful first step is to review the old profile,
                tags and reused username. You do not need to delete
                everything automatically. The goal is to understand
                what is public and decide intentionally what should remain.
            `;
        }

    } else {

        button.classList.add(
            "incorrect"
        );


        if (feedback) {

            feedback.innerHTML = `
                <strong>Think about the review step first.</strong>
                Old information can still matter, but deleting everything
                immediately is not always necessary. Check what exists,
                decide what is still relevant, and then clean it up.
            `;
        }
    }


    markToolCompleted(
        "context-check"
    );


    /*
     * Record a changed Context Check answer only when
     * the participant actually selected a different
     * option. The previous answer must be compared
     * before it is overwritten.
     */
    if (
        previousAnswer !== option
    ) {

        sendInteraction(
            "Footprint Context Check",
            "answered",
            {
                selectedOption:
                    option,

                correct:
                    correct
            }
        );
    }



    updateSnapshot();
}


/* =========================================================
   SNAPSHOT
   ========================================================= */

function updateSnapshot() {

    const auditCount =
        Object.keys(
            footprintState.auditAnswers
        ).length;


    const detailCount =
        selectedExposureDetails.size;


    const cleanupCount =
        footprintState.cleanupActions.length;


    const visibility =
        Math.round(
            (detailCount / 6) * 100
        );


    const completedTools =
        footprintState.toolsCompleted.length;


    const snapshotCheck =
        document.getElementById(
            "snapshotCheck"
        );


    const snapshotTraces =
        document.getElementById(
            "snapshotTraces"
        );


    const snapshotVisibility =
        document.getElementById(
            "snapshotVisibility"
        );


    const snapshotCleanup =
        document.getElementById(
            "snapshotCleanup"
        );


    const snapshotChallenge =
        document.getElementById(
            "snapshotChallenge"
        );


    const snapshotCompletion =
        document.getElementById(
            "snapshotCompletion"
        );


    const snapshotLevel =
        document.getElementById(
            "snapshotVisibilityLevel"
        );


    const snapshotTakeaway =
        document.getElementById(
            "snapshotTakeaway"
        );


    if (snapshotCheck) {

        snapshotCheck.textContent =
            `${auditCount}/6`;
    }


    if (snapshotTraces) {

        snapshotTraces.textContent =
            `${detailCount}/6`;
    }


    if (snapshotVisibility) {

        snapshotVisibility.textContent =
            `${visibility}%`;
    }


    if (snapshotCleanup) {

        snapshotCleanup.textContent =
            `${cleanupCount}/6`;
    }


    if (snapshotChallenge) {

        if (
            footprintState.challengeAnswer ===
            null
        ) {

            snapshotChallenge.textContent =
                "Not attempted";

        } else if (
            footprintState.challengeCorrect
        ) {

            snapshotChallenge.textContent =
                "Correct";

        } else {

            snapshotChallenge.textContent =
                "Reviewed";
        }
    }


    if (snapshotCompletion) {

        snapshotCompletion.textContent =
            `${Math.min(
                completedTools,
                4
            )}/4`;
    }


    if (detailCount === 0) {

        if (snapshotLevel) {

            snapshotLevel.textContent =
                "You have not built a public profile yet.";
        }


        if (snapshotTakeaway) {

            snapshotTakeaway.textContent =
                "Try the Exposure Lab to understand how ordinary public details can become connected.";
        }


        return;
    }


    let level;


    if (detailCount <= 2) {

        level =
            "A small public picture";

    } else if (detailCount <= 4) {

        level =
            "A connected public picture";

    } else {

        level =
            "A broad public picture";
    }


    if (snapshotLevel) {

        snapshotLevel.textContent =
            level;
    }


    let takeaway;


    if (
        selectedExposureDetails.has(
            "username"
        ) &&
        selectedExposureDetails.has(
            "name"
        )
    ) {

        takeaway =
            "Your most useful next check is whether the same identity can be connected across older accounts. Review reused usernames and accounts you no longer maintain.";

    } else if (
        selectedExposureDetails.has(
            "routine"
        ) &&
        (
            selectedExposureDetails.has(
                "school"
            ) ||
            selectedExposureDetails.has(
                "events"
            )
        )
    ) {

        takeaway =
            "Your selected details show why routine clues matter. Review location tags, repeated places and public event information.";

    } else if (
        selectedExposureDetails.has(
            "photos"
        )
    ) {

        takeaway =
            "Photos can carry more context than captions alone. Review tagged images and check what other people can see from your profile.";

    } else if (
        cleanupCount > 0
    ) {

        takeaway =
            `You have already selected ${cleanupCount} cleanup action${
                cleanupCount === 1
                    ? ""
                    : "s"
            }. Turn the plan into real account reviews when you have time.`;

    } else {

        takeaway =
            "The key lesson is connection: information that looks harmless alone can provide more context when several details appear together.";
    }


    if (snapshotTakeaway) {

        snapshotTakeaway.textContent =
            takeaway;
    }
}


/* =========================================================
   SHARE SAFESPHERE
   ========================================================= */

async function shareSafeSphere() {

    const shareData = {

        title:
            "SafeSphere — Digital Footprint",

        text:
            "Try SafeSphere's Digital Footprint tools to see how public details can connect and what you can review.",

        url:
            window.location.href
    };


    const feedback =
        document.getElementById(
            "shareFeedback"
        );


    try {

        let method =
            "copy_link";


        if (
            navigator.share
        ) {

            await navigator.share(
                shareData
            );


            method =
                "native_share";


            if (feedback) {

                feedback.textContent =
                    "SafeSphere share opened.";
            }

        } else if (
            navigator.clipboard &&
            navigator.clipboard.writeText
        ) {

            await navigator.clipboard.writeText(
                window.location.href
            );


            if (feedback) {

                feedback.textContent =
                    "Link copied. Send it to a friend.";
            }

        } else {

            if (feedback) {

                feedback.textContent =
                    "Copy the page link from your browser to share SafeSphere.";
            }
        }


        /*
         * Sharing is intentionally local/UI-based.
         * It is not saved as a backend interaction.
         */
        footprintState.shareAttempted =
            true;


        saveState();



    } catch (error) {

        if (feedback) {

            feedback.textContent =
                "You can share SafeSphere with a friend whenever you're ready.";
        }
    }
}


/* =========================================================
   SCROLL TO TOOL
   ========================================================= */

function scrollToTool(
    id
) {

    const element =
        document.getElementById(
            id
        );


    if (!element) {
        return;
    }


    element.scrollIntoView({

        behavior:
            "smooth",

        block:
            "start"
    });
}


/* =========================================================
   RESTORE UI FROM STATE
   ========================================================= */

function restoreSavedState() {

    /*
     * Restore exposure selections.
     */

    selectedExposureDetails.clear();


    footprintState.selectedDetails
        .forEach(
            type => {

                const button =
                    document.querySelector(
                        `.detail-card[data-type="${type}"]`
                    );


                if (button) {

                    selectedExposureDetails.add(
                        type
                    );


                    button.setAttribute(
                        "aria-pressed",
                        "true"
                    );


                    button.classList.add(
                        "selected"
                    );
                }
            }
        );


    /*
     * Restore cleanup selections.
     */

    document
        .querySelectorAll(
            "[data-cleanup]"
        )
        .forEach(
            checkbox => {

                checkbox.checked =
                    footprintState
                        .cleanupActions
                        .includes(
                            checkbox.dataset.cleanup
                        );
            }
        );


    /*
     * Restore challenge.
     */

    if (
        footprintState.challengeAnswer
    ) {

        const challengeButton =
            document.querySelector(
                `.decision-option[data-option="${footprintState.challengeAnswer}"]`
            );


        if (challengeButton) {

            challengeButton.classList.add(
                footprintState.challengeCorrect
                    ? "correct"
                    : "incorrect"
            );


            challengeButton.classList.add(
                "selected"
            );


            challengeButton.setAttribute(
                "aria-pressed",
                "true"
            );


            const feedback =
                document.getElementById(
                    "challengeFeedback"
                );


            if (feedback) {

                if (
                    footprintState.challengeCorrect
                ) {

                    feedback.innerHTML = `
                        <strong>Good decision.</strong>
                        The useful first step is to review the old profile,
                        tags and reused username. You do not need to delete
                        everything automatically. The goal is to understand
                        what is public and decide intentionally what should remain.
                    `;

                } else {

                    feedback.innerHTML = `
                        <strong>Think about the review step first.</strong>
                        Old information can still matter, but deleting everything
                        immediately is not always necessary. Check what exists,
                        decide what is still relevant, and then clean it up.
                    `;
                }
            }
        }
    }


    /*
     * Restore UI only.
     *
     * These false values are important because
     * refreshing the page must NOT create new
     * interaction records.
     */

    updateExposureLab(false);

    updateCleanup(false);

    updateSnapshot();
}


/* =========================================================
   INITIALIZATION
   ========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        /*
         * Participant guard should already redirect
         * users without participantData.
         */

        if (
            !Number.isInteger(participantId) ||
            participantId <= 0
        ) {

            console.warn(
                "⚠️ Digital Footprint opened without a participant ID."
            );

            return;
        }


        /*
         * Load saved module state.
         */

        loadState();


        /*
         * Restore previous selections.
         */

        restoreSavedState();


        /*
         * Initial audit question.
         */

        loadCheckQuestion();


        /*
         * Keep local module state only.
         * Opening the module is normal browsing and
         * is intentionally not saved as an interaction.
         */

        if (!footprintState.started) {

            footprintState.started =
                true;


            saveState();
        }



        /*
         * If the audit was already completed,
         * display its result only.
         *
         * The second parameter is FALSE,
         * so no duplicate backend completion
         * record is generated after refresh.
         */

        if (
            Object.keys(
                footprintState.auditAnswers
            ).length ===
            footprintQuestions.length
        ) {

            showFootprintCheckResult(
                false
            );
        }


        updateSnapshot();
    }
);