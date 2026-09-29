/* =========================================================
   SAFESPHERE — ONLINE SCAMS
   Interactive Module
   Backend Integrated Final Version
   ========================================================= */

"use strict";


/* =========================================================
   CONFIG
   ========================================================= */

const API_URL =
    "https://safesphere-backend-c0tp.onrender.com/api/interactions";

const MODULE_NAME =
    "Online Scams";

const STATE_KEY =
    "safesphereScamsState";


/* =========================================================
   PARTICIPANT DATA
   ========================================================= */

function getParticipantData() {

    try {

        return JSON.parse(
            localStorage.getItem("participantData")
        ) || {};

    } catch (error) {

        return {};

    }

}


/* =========================================================
   SESSION ID
   ========================================================= */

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


/* =========================================================
   DEFAULT STATE
   ========================================================= */

const defaultState = {

    startedAt:
        Date.now(),

    investigation: {

        selectedFlags: [],

        completed:
            false

    },

    decision: {

        answered:
            false,

        choice:
            null,

        correct:
            false

    },

    job: {

        investigated:
            false

    },

    checklist: {

        sender:
            false,

        urgency:
            false,

        link:
            false,

        money:
            false,

        verify:
            false

    },

    scenarios: {

        friend:
            false,

        delivery:
            false,

        otp:
            false

    },

    experience: {

        shared:
            false

    },

    finalChallenge: {

        answered:
            false,

        choice:
            null,

        correct:
            false

    },

    completionSent:
        false

};


/* =========================================================
   LOAD STATE
   ========================================================= */

function getState() {

    try {

        const saved =
            JSON.parse(
                localStorage.getItem(
                    STATE_KEY
                )
            );

        if (!saved) {

            return {

                ...defaultState,

                investigation: {
                    ...defaultState.investigation
                },

                decision: {
                    ...defaultState.decision
                },

                job: {
                    ...defaultState.job
                },

                checklist: {
                    ...defaultState.checklist
                },

                scenarios: {
                    ...defaultState.scenarios
                },

                experience: {
                    ...defaultState.experience
                },

                finalChallenge: {
                    ...defaultState.finalChallenge
                }

            };

        }

        return {

            ...defaultState,

            ...saved,

            completionSent:
                saved.completionSent === true,

            investigation: {

                ...defaultState.investigation,

                ...(saved.investigation || {})

            },

            decision: {

                ...defaultState.decision,

                ...(saved.decision || {})

            },

            job: {

                ...defaultState.job,

                ...(saved.job || {})

            },

            checklist: {

                ...defaultState.checklist,

                ...(saved.checklist || {})

            },

            scenarios: {

                ...defaultState.scenarios,

                ...(saved.scenarios || {})

            },

            experience: {

                ...defaultState.experience,

                ...(saved.experience || {})

            },

            finalChallenge: {

                ...defaultState.finalChallenge,

                ...(saved.finalChallenge || {})

            }

        };

    } catch (error) {

        return {

            ...defaultState,

            investigation: {
                ...defaultState.investigation
            },

            decision: {
                ...defaultState.decision
            },

            job: {
                ...defaultState.job
            },

            checklist: {
                ...defaultState.checklist
            },

            scenarios: {
                ...defaultState.scenarios
            },

            experience: {
                ...defaultState.experience
            },

            finalChallenge: {
                ...defaultState.finalChallenge
            }

        };

    }

}


let state =
    getState();


/* =========================================================
   SAVE STATE
   ========================================================= */

function saveState() {

    try {

        localStorage.setItem(

            STATE_KEY,

            JSON.stringify(state)

        );

    } catch (error) {

        console.warn(
            "Could not save Scams state:",
            error.message
        );

    }

}


/* =========================================================
   BACKEND TRACKING
   ========================================================= */

async function saveInteraction(

    activity,

    action,

    payload = {}

) {

    const participant =
        getParticipantData();


    /*
     * The backend requires participantId
     * as a top-level field.
     */

    const numericParticipantId =
        Number(participant.participantId);


    if (
        !Number.isFinite(
            numericParticipantId
        ) ||
        numericParticipantId <= 0
    ) {

        console.warn(
            "SafeSphere Online Scams: participant ID is missing."
        );

        return false;

    }


    const body = {

        /*
         * IMPORTANT:
         * Backend expects participantId.
         */

        participantId:
            numericParticipantId,


        /*
         * Backend expects sessionId.
         */

        sessionId:
            getSessionId(),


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
                    "3.0",


                participant: {

                    participantId:
                        numericParticipantId,

                    ageGroup:
                        participant.ageGroup || null,

                    category:
                        participant.category || null,

                    institution:
                        participant.institution || null

                },


                ...payload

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
                        JSON.stringify(body)

                }

            );


        if (!response.ok) {

            console.warn(
                "Scam interaction was not saved:",
                response.status
            );

            return false;

        }


        const data =
            await response.json();


        if (!data.success) {

            console.warn(
                "Scam interaction response:",
                data
            );

            return false;

        }


        console.log(
            "✅ Scam interaction saved:",
            data
        );


        return true;


    } catch (error) {

        console.warn(
            "⚠️ Scam interaction tracking unavailable:",
            error.message
        );

        return false;

    }

}


/* =========================================================
   INVESTIGATION 01
   ========================================================= */

const flagDetails = {

    reward: {

        title:
            "Unexpected reward",

        explanation:
            "You were promised a reward you did not appear to request or enter for. Unexpected rewards are a common way to create excitement before asking for a click or information.",

        action:
            "Do not claim it through the message. Check whether you actually entered the promotion and verify it through an official source."

    },


    urgency: {

        title:
            "Artificial urgency",

        explanation:
            "The 15-minute deadline is designed to reduce the time available for careful checking.",

        action:
            "Pause. Verify the situation through an official website, app or known contact route."

    },


    link: {

        title:
            "Unverified link",

        explanation:
            "The message directs you to a link instead of giving you a trusted route to verify the reward.",

        action:
            "Do not use the message link. Open the official service yourself."

    },


    information: {

        title:
            "Request for personal information",

        explanation:
            "The message asks you to enter details before you can receive the reward.",

        action:
            "Do not enter personal information until the request has been independently verified."

    }

};


/* =========================================================
   INVESTIGATION ELEMENTS
   ========================================================= */

const flagButtons =
    document.querySelectorAll(
        "[data-flag]"
    );


/* =========================================================
   UPDATE INVESTIGATION
   ========================================================= */

function updateInvestigation() {

    const selected =
        state.investigation.selectedFlags;

    const count =
        selected.length;

    const countElement =
        document.getElementById(
            "flag-count"
        );

    const messageElement =
        document.getElementById(
            "flag-message"
        );

    const explanationElement =
        document.getElementById(
            "flag-explanation"
        );

    const actionElement =
        document.getElementById(
            "investigation-action"
        );


    if (
        !countElement ||
        !messageElement ||
        !explanationElement ||
        !actionElement
    ) {

        return;

    }


    countElement.textContent =
        count;


    if (count === 0) {

        messageElement.textContent =
            "Start by examining the message.";

        explanationElement.textContent =
            "Look for pressure, unexpected requests, unusual links and requests for information.";

        actionElement.textContent =
            "Select a warning sign to begin.";

    }


    else if (count === 1) {

        const detail =
            flagDetails[selected[0]];


        if (detail) {

            messageElement.textContent =
                detail.title;

            explanationElement.textContent =
                detail.explanation;

            actionElement.textContent =
                detail.action;

        }

    }


    else if (count < 4) {

        const latest =
            flagDetails[
                selected[selected.length - 1]
            ];


        messageElement.textContent =
            `${count} warning signs identified.`;


        if (latest) {

            explanationElement.textContent =
                latest.explanation;

        }


        actionElement.textContent =
            "Keep checking the message. Multiple pressure tactics appearing together deserve extra caution.";

    }


    else {

        messageElement.textContent =
            "You identified the main warning pattern.";

        explanationElement.textContent =
            "The message combines an unexpected reward, a deadline, an unverified link and a request for personal information.";

        actionElement.textContent =
            "Do not use the message link. Verify the offer independently through a trusted official route.";


        /*
         * Save investigation only once,
         * when all warning signs are identified.
         */

        if (
            !state.investigation.completed
        ) {

            state.investigation.completed =
                true;


            saveInteraction(

                "scam-investigation",

                "completed",

                {

                    selected_warning_signs:
                        [...selected],

                    warning_sign_count:
                        selected.length,

                    takeaway:
                        "Identify pressure and verify independently."

                }

            );

        }

    }


    saveState();

    updateTracker();

}


/* =========================================================
   INVESTIGATION BUTTONS
   ========================================================= */

flagButtons.forEach(

    button => {

        button.addEventListener(

            "click",

            () => {

                const flag =
                    button.dataset.flag;


                if (!flag) {

                    return;

                }


                const selected =
                    state.investigation.selectedFlags;


                if (
                    selected.includes(flag)
                ) {

                    state.investigation.selectedFlags =
                        selected.filter(

                            item =>
                                item !== flag

                        );


                    button.classList.remove(
                        "selected"
                    );

                }

                else {

                    state.investigation.selectedFlags =
                        [

                            ...selected,

                            flag

                        ];


                    button.classList.add(
                        "selected"
                    );

                }


                /*
                 * No backend record is created
                 * for every individual click.
                 *
                 * The completed investigation is
                 * saved by updateInvestigation().
                 */

                updateInvestigation();

            }

        );

    }

);


/* =========================================================
   RESTORE INVESTIGATION
   ========================================================= */

state.investigation.selectedFlags.forEach(

    flag => {

        const button =
            document.querySelector(
                `[data-flag="${flag}"]`
            );


        if (button) {

            button.classList.add(
                "selected"
            );

        }

    }

);


/* =========================================================
   INVESTIGATION 02
   ========================================================= */

const decisionFeedback =
    document.getElementById(
        "decision-feedback"
    );


document.querySelectorAll(
    "[data-decision]"
).forEach(

    button => {

        button.addEventListener(

            "click",

            () => {

                const choice =
                    button.dataset.decision;


                if (!choice) {

                    return;

                }


                /*
                 * Prevent duplicate database
                 * records when the participant
                 * clicks the same decision again.
                 */

                const firstAnswer =
                    !state.decision.answered;


                state.decision.answered =
                    true;


                state.decision.choice =
                    choice;


                state.decision.correct =
                    choice === "app";


                document
                    .querySelectorAll(
                        "[data-decision]"
                    )
                    .forEach(

                        item => {

                            item.classList.remove(
                                "selected"
                            );

                        }

                    );


                button.classList.add(
                    "selected"
                );


                if (decisionFeedback) {

                    if (
                        choice === "app"
                    ) {

                        decisionFeedback.textContent =
                            "Good choice. Open the official app or type the known website yourself. Do not rely on the link or contact details supplied by the message.";

                    }

                    else if (
                        choice === "click"
                    ) {

                        decisionFeedback.textContent =
                            "That gives the message a direct route to you. Instead, stop and open the official app or website yourself.";

                    }

                    else {

                        decisionFeedback.textContent =
                            "Replying still keeps you inside the message. Use an independent official route to verify the situation.";

                    }


                    decisionFeedback.classList.add(
                        "show"
                    );

                }


                /*
                 * Save only the first completed
                 * decision.
                 */

                if (firstAnswer) {

                    saveInteraction(

                        "verify-before-act",

                        "decision",

                        {

                            choice:
                                choice,

                            correct:
                                state.decision.correct

                        }

                    );

                }


                saveState();

                updateTracker();

            }

        );

    }

);


/* =========================================================
   JOB SCAM
   ========================================================= */

const jobButton =
    document.getElementById(
        "job-investigate"
    );


const jobResult =
    document.getElementById(
        "job-result"
    );


if (
    jobButton &&
    jobResult
) {

    jobButton.addEventListener(

        "click",

        () => {

            /*
             * Prevent repeated database
             * records if the button is clicked
             * multiple times.
             */

            const firstInvestigation =
                !state.job.investigated;


            state.job.investigated =
                true;


            jobResult.innerHTML = `

                <strong>
                    What stands out?
                </strong>

                <br><br>

                The offer combines several warning signs:
                unusually attractive pay, immediate selection,
                an upfront registration fee, limited contact
                through WhatsApp and no official company website.

                <br><br>

                <strong>
                    Safe next move:
                </strong>

                Verify the organisation and opportunity through
                independent official sources before paying or
                sharing personal information.

            `;


            jobResult.classList.add(
                "show"
            );


            if (firstInvestigation) {

                saveInteraction(

                    "job-scam",

                    "investigated",

                    {

                        warning_signs: [

                            "unusually attractive offer",

                            "upfront registration fee",

                            "immediate selection",

                            "limited contact method",

                            "no official company website"

                        ]

                    }

                );

            }


            saveState();

            updateTracker();

        }

    );

}


/* =========================================================
   FIVE-SECOND CHECKLIST
   ========================================================= */

const checklistInputs =
    document.querySelectorAll(
        "[data-check]"
    );


function updateChecklist() {

    let completed =
        0;


    checklistInputs.forEach(

        input => {

            const key =
                input.dataset.check;


            if (!key) {

                return;

            }


            state.checklist[key] =
                input.checked;


            if (
                input.checked
            ) {

                completed++;

            }

        }

    );


    const total =
        checklistInputs.length || 5;


    const percentage =
        Math.round(
            (completed / total) * 100
        );


    const scoreElement =
        document.getElementById(
            "scam-check-score"
        );


    const message =
        document.getElementById(
            "scam-check-message"
        );


    if (scoreElement) {

        scoreElement.textContent =
            `${percentage}%`;

    }


    if (message) {

        if (completed === 0) {

            message.textContent =
                "Start the check.";

        }

        else if (completed < 3) {

            message.textContent =
                "Pause and complete a few more checks before acting.";

        }

        else if (completed < total) {

            message.textContent =
                "You are building a useful verification habit.";

        }

        else {

            message.textContent =
                "All five checks completed. You have a clear verification routine.";

        }

    }


    /*
     * Save only when all checklist checks
     * have been completed.
     */

    if (
        completed === total &&
        !state.checklist.completed
    ) {

        /*
         * The existing checklist state is
         * preserved. A completion marker is
         * kept separately so that the same
         * completion is not sent repeatedly.
         */

        state.checklist.completed =
            true;


        saveInteraction(

            "five-second-check",

            "completed",

            {

                checks:
                    {
                        ...state.checklist
                    },

                completed_checks:
                    completed,

                completion_percent:
                    percentage

            }

        );

    }


    saveState();

    updateTracker();

}


/* =========================================================
   CHECKLIST EVENTS
   ========================================================= */

checklistInputs.forEach(

    input => {

        input.addEventListener(

            "change",

            updateChecklist

        );

    }

);


/* =========================================================
   RESTORE CHECKLIST
   ========================================================= */

checklistInputs.forEach(

    input => {

        const key =
            input.dataset.check;


        if (!key) {

            return;

        }


        input.checked =
            Boolean(
                state.checklist[key]
            );

    }

);


/* =========================================================
   EVERYDAY SCENARIOS
   ========================================================= */

document.querySelectorAll(
    "[data-scenario]"
).forEach(

    button => {

        button.addEventListener(

            "click",

            () => {

                const scenario =
                    button.dataset.scenario;


                if (!scenario) {

                    return;

                }


                const card =
                    button.closest(
                        ".scenario-card"
                    );


                if (!card) {

                    return;

                }


                const answer =
                    card.querySelector(
                        ".scenario-answer"
                    );


                if (answer) {

                    answer.classList.toggle(
                        "show"
                    );

                }


                /*
                 * Save the scenario only the
                 * first time it is opened.
                 */

                const firstOpen =
                    !state.scenarios[scenario];


                state.scenarios[
                    scenario
                ] = true;


                if (firstOpen) {

                    saveInteraction(

                        "everyday-scenario",

                        "opened",

                        {

                            scenario:
                                scenario

                        }

                    );

                }


                saveState();

                updateTracker();

            }

        );

    }

);


/* =========================================================
   SCAM EXPERIENCE
   ========================================================= */

const experienceForm =
    document.getElementById(
        "experience-form"
    );


if (experienceForm) {

    experienceForm.addEventListener(

        "submit",

        event => {

            event.preventDefault();


            const typeElement =
                document.getElementById(
                    "experience-type"
                );


            const warningElement =
                document.getElementById(
                    "experience-warning"
                );


            const textElement =
                document.getElementById(
                    "experience-text"
                );


            const feedback =
                document.getElementById(
                    "experience-feedback"
                );


            if (
                !typeElement ||
                !warningElement ||
                !textElement ||
                !feedback
            ) {

                return;

            }


            const type =
                typeElement.value;


            const warning =
                warningElement.value;


            const text =
                textElement.value.trim();


            if (
                !type ||
                !warning ||
                !text
            ) {

                feedback.textContent =
                    "Please complete all three fields.";

                return;

            }


            if (
                text.length < 15
            ) {

                feedback.textContent =
                    "Please describe the situation in a little more detail.";

                return;

            }


            const sensitivePattern =
                /\b(?:otp|one[- ]time password|password|cvv|pin|upi id|account number|card number)\b/i;


            if (
                sensitivePattern.test(text)
            ) {

                feedback.textContent =
                    "Please remove passwords, OTPs, PINs, card/account details or other private information before sharing.";

                return;

            }


            /*
             * Prevent duplicate experience
             * submissions during the same
             * saved participant session.
             */

            if (
                state.experience.shared
            ) {

                feedback.textContent =
                    "Your experience has already been shared for this SafeSphere session.";

                return;

            }


            saveInteraction(

                "scam-experience",

                "submitted",

                {

                    experience_type:
                        type,

                    main_warning_sign:
                        warning,

                    experience:
                        text

                }

            );


            state.experience.shared =
                true;


            saveState();


            experienceForm.reset();


            feedback.textContent =
                "Thank you. Your experience has been shared for SafeSphere's educational project.";


            updateTracker();

        }

    );

}


/* =========================================================
   FINAL CHALLENGE
   ========================================================= */

const finalFeedback =
    document.getElementById(
        "final-scam-feedback"
    );


document.querySelectorAll(
    "[data-final]"
).forEach(

    button => {

        button.addEventListener(

            "click",

            () => {

                const choice =
                    button.dataset.final;


                if (!choice) {

                    return;

                }


                /*
                 * Save only the first final
                 * challenge answer.
                 */

                const firstAnswer =
                    !state.finalChallenge.answered;


                state.finalChallenge.answered =
                    true;


                state.finalChallenge.choice =
                    choice;


                state.finalChallenge.correct =
                    choice === "verify";


                document
                    .querySelectorAll(
                        "[data-final]"
                    )
                    .forEach(

                        item => {

                            item.classList.remove(
                                "selected"
                            );

                        }

                    );


                button.classList.add(
                    "selected"
                );


                if (finalFeedback) {

                    if (
                        choice === "verify"
                    ) {

                        finalFeedback.textContent =
                            "Correct. The safest next step is to open the official website or app yourself instead of trusting the urgent message link.";

                    }

                    else if (
                        choice === "click"
                    ) {

                        finalFeedback.textContent =
                            "This follows the pressure created by the message. Stop and verify independently before logging in.";

                    }

                    else {

                        finalFeedback.textContent =
                            "Ignoring may avoid the immediate click, but verification is useful when you are genuinely concerned about your account.";

                    }


                    finalFeedback.classList.add(
                        "show"
                    );

                }


                if (firstAnswer) {

                    saveInteraction(

                        "final-challenge",

                        "answered",

                        {

                            choice:
                                choice,

                            correct:
                                state.finalChallenge.correct

                        }

                    );

                }


                saveState();

                updateTracker();

            }

        );

    }

);


/* =========================================================
   TRACKER ELEMENTS
   ========================================================= */

const trackerItems = {

    investigation:
        document.getElementById(
            "tracker-investigation"
        ),

    decision:
        document.getElementById(
            "tracker-decision"
        ),

    job:
        document.getElementById(
            "tracker-job"
        ),

    checklist:
        document.getElementById(
            "tracker-checklist"
        ),

    scenarios:
        document.getElementById(
            "tracker-scenarios"
        ),

    experience:
        document.getElementById(
            "tracker-experience"
        ),

    challenge:
        document.getElementById(
            "tracker-challenge"
        )

};


/* =========================================================
   TRACKER ITEM
   ========================================================= */

function setTrackerItem(

    element,

    completed,

    optional = false

) {

    if (!element) {

        return;

    }


    element.classList.toggle(
        "completed",
        completed
    );


    const status =
        element.querySelector("b");


    if (!status) {

        return;

    }


    if (completed) {

        status.textContent =
            "Completed";

    }

    else if (optional) {

        status.textContent =
            "Optional";

    }

    else {

        status.textContent =
            "Not started";

    }

}


/* =========================================================
   UPDATE TRACKER
   ========================================================= */

function updateTracker() {

    const investigationDone =
        state.investigation.completed;


    const decisionDone =
        state.decision.answered;


    const jobDone =
        state.job.investigated;


    const checklistDone =
        Object.keys(
            state.checklist
        )
        .filter(
            key =>
                key !== "completed"
        )
        .every(
            key =>
                Boolean(
                    state.checklist[key]
                )
        );


    const scenarioDone =
        Object.values(
            state.scenarios
        ).some(Boolean);


    const experienceDone =
        state.experience.shared;


    const challengeDone =
        state.finalChallenge.answered;


    /* -----------------------------------------------------
       Individual tracker items
       ----------------------------------------------------- */

    setTrackerItem(

        trackerItems.investigation,

        investigationDone

    );


    setTrackerItem(

        trackerItems.decision,

        decisionDone

    );


    setTrackerItem(

        trackerItems.job,

        jobDone

    );


    setTrackerItem(

        trackerItems.checklist,

        checklistDone

    );


    setTrackerItem(

        trackerItems.scenarios,

        scenarioDone

    );


    setTrackerItem(

        trackerItems.experience,

        experienceDone,

        true

    );


    setTrackerItem(

        trackerItems.challenge,

        challengeDone

    );


    /* -----------------------------------------------------
       Core completion
       ----------------------------------------------------- */

    const coreActivities = [

        investigationDone,

        decisionDone,

        jobDone,

        checklistDone,

        scenarioDone,

        challengeDone

    ];


    const completedCore =
        coreActivities.filter(Boolean).length;


    const percentage =
        Math.round(

            (
                completedCore /
                coreActivities.length
            ) * 100

        );


    /* -----------------------------------------------------
       Progress display
       ----------------------------------------------------- */

    const trackerPercent =
        document.getElementById(
            "tracker-percent"
        );


    const trackerProgressBar =
        document.getElementById(
            "tracker-progress-bar"
        );


    if (trackerPercent) {

        trackerPercent.textContent =
            `${percentage}%`;

    }


    if (trackerProgressBar) {

        trackerProgressBar.style.width =
            `${percentage}%`;

    }


    /* -----------------------------------------------------
       Tracker message
       ----------------------------------------------------- */

    const status =
        document.getElementById(
            "tracker-status"
        );


    const nextTitle =
        document.getElementById(
            "tracker-next-title"
        );


    const nextText =
        document.getElementById(
            "tracker-next-text"
        );


    if (
        !status ||
        !nextTitle ||
        !nextText
    ) {

        return;

    }


    if (percentage === 100) {

        status.textContent =
            "Core Scam module completed.";

        nextTitle.textContent =
            "You completed the Scam Safety journey.";

        nextText.textContent =
            "The most useful habit to carry forward is simple: pause when a message creates pressure, verify independently, and protect your information.";

    }


    else if (!investigationDone) {

        status.textContent =
            "Start with the investigation.";

        nextTitle.textContent =
            "Investigate before deciding.";

        nextText.textContent =
            "Go to Investigation 01 and identify the warning signs in the sample message.";

    }


    else if (!decisionDone) {

        status.textContent =
            "Investigation complete. Keep going.";

        nextTitle.textContent =
            "Practise independent verification.";

        nextText.textContent =
            "Try Investigation 02 and choose how you would verify an unexpected account warning.";

    }


    else if (!jobDone) {

        status.textContent =
            "You are learning the pattern.";

        nextTitle.textContent =
            "Test an attractive opportunity.";

        nextText.textContent =
            "Investigate the internship example and look for the pressure points.";

    }


    else if (!checklistDone) {

        status.textContent =
            "Complete your practical checks.";

        nextTitle.textContent =
            "Build your 5-second routine.";

        nextText.textContent =
            "Run through the checklist before moving to the final challenge.";

    }


    else if (!scenarioDone) {

        status.textContent =
            "One more practical step.";

        nextTitle.textContent =
            "Try an everyday situation.";

        nextText.textContent =
            "Open one of the three scenarios and compare your response with the safer approach.";

    }


    else if (!challengeDone) {

        status.textContent =
            "Almost there.";

        nextTitle.textContent =
            "Complete the final challenge.";

        nextText.textContent =
            "Use what you learned to decide how you would handle an urgent account warning.";

    }


    /* -----------------------------------------------------
       BACKEND MODULE COMPLETION
       ----------------------------------------------------- */

    if (

        percentage === 100 &&

        !state.completionSent

    ) {

        /*
         * Set this immediately so repeated
         * tracker updates cannot create
         * duplicate completion records.
         */

        state.completionSent =
            true;


        saveInteraction(

            "scam-module",

            "completed",

            {

                completion_percent:
                    percentage,

                experience_shared:
                    experienceDone

            }

        );


        saveState();

    }

}


/* =========================================================
   INITIALIZE
   ========================================================= */

updateInvestigation();

updateTracker();