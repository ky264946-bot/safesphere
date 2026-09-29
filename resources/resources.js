/* =========================================
   SAFESPHERE RESOURCES
   Backend Integrated Version
========================================= */


/* =========================================
   CONFIGURATION
========================================= */

const API_URL =
    "https://safesphere-backend-c0tp.onrender.com/api/interactions";

const MODULE_NAME =
    "Resources";

const STATE_KEY =
    "safesphereResourcesState";

const SESSION_KEY =
    "safesphereSessionId";


/* =========================================
   PARTICIPANT + SESSION
========================================= */

function getParticipantData() {

    try {

        return JSON.parse(
            localStorage.getItem("participantData")
        ) || {};

    } catch (error) {

        return {};

    }
}


const participant =
    getParticipantData();


/*
 * Participant ID is the main link between
 * Welcome registration and database records.
 */

const participantId =
    Number(participant.participantId) || null;


function getSessionId() {

    const participantData =
        getParticipantData();


    /*
     * Use participant ID whenever the
     * participant has registered.
     */

    if (participantData.participantId) {

        return (
            "participant-" +
            participantData.participantId
        );
    }


    /*
     * Guest session
     */

    let sessionId =
        localStorage.getItem(
            SESSION_KEY
        );


    if (!sessionId) {

        sessionId =
            "guest-" +
            Date.now() +
            "-" +
            Math.random()
                .toString(36)
                .substring(2, 8);


        localStorage.setItem(
            SESSION_KEY,
            sessionId
        );
    }


    return sessionId;
}


const sessionId =
    getSessionId();


/* =========================================
   BACKEND INTERACTION TRACKING
========================================= */

async function saveInteraction(
    activity,
    action,
    result = {}
) {

    const participantData =
        getParticipantData();


    /*
     * A registered participant must have
     * a valid participant ID.
     */

    const numericParticipantId =
        Number(participantData.participantId);


    if (
        !Number.isFinite(
            numericParticipantId
        ) ||
        numericParticipantId <= 0
    ) {

        console.warn(
            "SafeSphere Resources: participant ID is missing."
        );

        return false;
    }


    const interaction = {

        /*
         * Backend expects participantId,
         * not participant_id.
         */

        participantId:
            numericParticipantId,


        /*
         * Backend expects sessionId,
         * not session_id.
         */

        sessionId:
            sessionId,


        name:
            participantData.name || null,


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
                    "1.0",


                participant: {

                    participantId:
                        numericParticipantId,

                    ageGroup:
                        participantData.ageGroup || null,

                    category:
                        participantData.category || null,

                    institution:
                        participantData.institution || null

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


        const data =
            await response
                .json()
                .catch(() => ({}));


        if (
            !response.ok ||
            !data.success
        ) {

            console.warn(
                "SafeSphere Resources interaction was not saved:",
                data.message ||
                `HTTP ${response.status}`
            );

            return false;
        }


        console.log(
            "Resources interaction saved:",
            data
        );


        return true;


    } catch (error) {

        /*
         * Resources continues working even
         * if the backend is temporarily unavailable.
         */

        console.warn(
            "Resources backend unavailable:",
            error.message
        );

        return false;
    }
}


/* =========================================
   GUIDES
========================================= */

const guides = {

    link: {

        title:
            "I received a suspicious link",

        intro:
            "Don't click simply because a message looks official, urgent or familiar.",

        steps: [

            {
                title:
                    "Pause",

                text:
                    "Do not click immediately. Urgency can make people act before checking."
            },

            {
                title:
                    "Check the sender",

                text:
                    "Look carefully at the account, email address or phone number that sent the message."
            },

            {
                title:
                    "Inspect the destination",

                text:
                    "Check the domain and spelling. Be careful with unusual URLs, shortened links or unexpected login pages."
            },

            {
                title:
                    "Open the official service yourself",

                text:
                    "If the message claims there is a problem with your account, bank or delivery, open the official app or website independently."
            },

            {
                title:
                    "Report or remove it",

                text:
                    "If the message is suspicious, use appropriate reporting tools and remove it when appropriate."
            }

        ],

        warning:
            "Never enter a password, OTP, PIN or other sensitive information into a page opened from an unexpected message."

    },


    scam: {

        title:
            "I think it is a scam",

        intro:
            "Scams can use urgency, fear, excitement, authority or promises that sound unusually attractive.",

        steps: [

            {
                title:
                    "Stop communicating",

                text:
                    "Do not send money or personal information while you are still unsure."
            },

            {
                title:
                    "Identify the pressure",

                text:
                    "Look for urgent deadlines, threats, unexpected fees, prizes or requests for secrecy."
            },

            {
                title:
                    "Verify independently",

                text:
                    "Contact the organisation through an official website, app, phone number or another trusted channel."
            },

            {
                title:
                    "Keep useful evidence",

                text:
                    "Save relevant screenshots, messages, payment information or suspicious links when safe."
            },

            {
                title:
                    "Report when appropriate",

                text:
                    "Use the platform's reporting tools and appropriate official reporting channels when necessary."
            }

        ],

        warning:
            "If you have already sent money or shared financial information, contact your bank or payment provider through its official contact channel as soon as possible."

    },


    hacked: {

        title:
            "My account may be hacked",

        intro:
            "Unexpected login alerts, changed passwords or activity you did not perform can be warning signs.",

        steps: [

            {
                title:
                    "Secure the account",

                text:
                    "If you can still log in, change your password through the official service."
            },

            {
                title:
                    "Use a unique password",

                text:
                    "Do not reuse the new password on another service."
            },

            {
                title:
                    "Enable stronger authentication",

                text:
                    "Turn on two-factor authentication or another additional authentication method when available."
            },

            {
                title:
                    "Review active sessions",

                text:
                    "Look for devices or sessions you do not recognise and sign them out where possible."
            },

            {
                title:
                    "Check recovery settings",

                text:
                    "Review recovery email addresses, phone numbers and other account-security settings."
            }

        ],

        warning:
            "If you cannot access the account, use the platform's official recovery process. Be cautious of people who claim they can recover an account for a fee."

    },


    bullying: {

        title:
            "Someone is bullying me",

        intro:
            "Repeated harassment or threats online should not be dismissed as something you simply have to tolerate.",

        steps: [

            {
                title:
                    "Don't escalate",

                text:
                    "Avoid responding with threats or abuse. If possible, stop engaging with the person."
            },

            {
                title:
                    "Save evidence",

                text:
                    "Keep relevant screenshots, usernames, dates and messages."
            },

            {
                title:
                    "Block the account",

                text:
                    "Use the platform's blocking controls to reduce further unwanted contact."
            },

            {
                title:
                    "Report the behaviour",

                text:
                    "Use the platform's reporting tools for harassment, threats or abusive content."
            },

            {
                title:
                    "Tell someone you trust",

                text:
                    "Speak to a trusted friend, family member, teacher or another appropriate support person."
            }

        ],

        warning:
            "If someone makes a credible threat of immediate physical harm, seek help from a trusted person and appropriate emergency or law-enforcement services."

    },


    privacy: {

        title:
            "I am worried about privacy",

        intro:
            "You can reduce exposure by reviewing what you share and who can access it.",

        steps: [

            {
                title:
                    "Review your profile",

                text:
                    "Look at your profile as another person might see it and identify information you do not need to make public."
            },

            {
                title:
                    "Check privacy settings",

                text:
                    "Review profile visibility, tagging, mentions, location sharing and story settings."
            },

            {
                title:
                    "Remove unnecessary details",

                text:
                    "Consider whether public posts reveal your address, routine, location, contact information or other sensitive details."
            },

            {
                title:
                    "Review old posts",

                text:
                    "Older posts may still contain information you no longer want publicly available."
            },

            {
                title:
                    "Check connected apps",

                text:
                    "Review applications and services connected to your social accounts and remove access you no longer need."
            }

        ],

        warning:
            "Screenshots, downloads and reposts can continue to exist even after an original post is deleted."

    },


    otp: {

        title:
            "Someone asked for my OTP",

        intro:
            "An OTP or verification code is designed to help prove that you are the person accessing an account or service.",

        steps: [

            {
                title:
                    "Do not share it",

                text:
                    "Never give an unexpected caller, message sender or stranger your OTP."
            },

            {
                title:
                    "Stop the conversation",

                text:
                    "If someone is pressuring you to reveal the code, stop following their instructions."
            },

            {
                title:
                    "Check your account",

                text:
                    "Open the official app or website independently and check for unusual activity."
            },

            {
                title:
                    "Secure your credentials",

                text:
                    "If you entered your password or other sensitive information, secure the account through its official process."
            },

            {
                title:
                    "Contact the organisation officially",

                text:
                    "Use a verified number or official website rather than a contact detail supplied by the suspicious message."
            }

        ],

        warning:
            "An unexpected OTP can be a sign that someone is attempting to access an account or start a transaction using your details."

    }

};


/* =========================================
   STATE
========================================= */

let selectedSituation =
    null;

let completedGuide =
    false;

let completedGuideSituation =
    null;

let currentGuideSteps =
    0;

let planCompleted =
    0;

let checklistCompleted =
    0;


/*
 * Prevent duplicate toolkit completion
 * records after refresh or repeated updates.
 */

let toolkitCompletionSent =
    false;

let toolkitCompletionSending =
    false;


/* =========================================
   LOCAL STORAGE
========================================= */

function loadResourceState() {

    try {

        return JSON.parse(
            localStorage.getItem(
                STATE_KEY
            )
        ) || {};

    } catch (error) {

        return {};
    }
}


function saveResourceState() {

    const state = {

        situation:
            selectedSituation,

        guideCompleted:
            completedGuide,

        completedGuideSituation:
            completedGuideSituation,

        planCompleted:
            planCompleted,

        checklistCompleted:
            checklistCompleted,

        toolkitCompletionSent:
            toolkitCompletionSent,

        updatedAt:
            new Date().toISOString()

    };


    localStorage.setItem(
        STATE_KEY,
        JSON.stringify(state)
    );
}


/* =========================================
   SELECT SITUATION
========================================= */

function selectSituation(
    type,
    button
) {

    const data =
        guides[type];


    if (!data) {

        return;
    }


    selectedSituation =
        type;

    currentGuideSteps =
        0;


    completedGuide =
        completedGuideSituation === type;


    document
        .querySelectorAll(
            ".situation-card"
        )
        .forEach(
            card => {

                card.classList.remove(
                    "selected"
                );

            }
        );


    if (button) {

        button.classList.add(
            "selected"
        );
    }


    const guideTitle =
        document.getElementById(
            "guideTitle"
        );

    const guideIntro =
        document.getElementById(
            "guideIntro"
        );

    const steps =
        document.getElementById(
            "guideSteps"
        );


    if (guideTitle) {

        guideTitle.textContent =
            data.title;
    }


    if (guideIntro) {

        guideIntro.textContent =
            data.intro;
    }


    if (steps) {

        steps.innerHTML = "";


        data.steps.forEach(
            (step, index) => {

                const element =
                    document.createElement(
                        "div"
                    );


                element.className =
                    "guide-step";


                element.innerHTML = `

                    <div class="guide-step-number">
                        ${index + 1}
                    </div>

                    <div>

                        <strong>
                            ${step.title}
                        </strong>

                        <p>
                            ${step.text}
                        </p>

                    </div>

                    <div class="step-check">
                        ✓
                    </div>

                `;


                element.addEventListener(
                    "click",
                    () => {

                        element.classList.toggle(
                            "completed"
                        );


                        updateGuideProgress();

                    }
                );


                steps.appendChild(
                    element
                );

            }
        );
    }


    const guideWarning =
        document.getElementById(
            "guideWarning"
        );


    if (guideWarning) {

        guideWarning.innerHTML =
            `<strong>Remember:</strong> ${data.warning}`;
    }


    const guideStatus =
        document.getElementById(
            "guideStatus"
        );


    if (guideStatus) {

        guideStatus.textContent =
            `0 / ${data.steps.length} steps`;
    }


    const completeButton =
        document.getElementById(
            "completeGuideBtn"
        );


    if (completeButton) {

        if (completedGuide) {

            completeButton.textContent =
                "✓ Guide completed";

            completeButton.classList.add(
                "done"
            );

        } else {

            completeButton.textContent =
                "Mark this guide complete";

            completeButton.classList.remove(
                "done"
            );

        }

    }


    const guide =
        document.getElementById(
            "guide"
        );


    if (guide) {

        guide.classList.add(
            "show"
        );


        guide.scrollIntoView({

            behavior:
                "smooth",

            block:
                "center"

        });
    }


    saveResourceState();

    updateFinalTracker();
}


/* =========================================
   GUIDE PROGRESS
========================================= */

function updateGuideProgress() {

    const steps =
        document.querySelectorAll(
            ".guide-step"
        );


    let completed =
        0;


    steps.forEach(
        step => {

            if (
                step.classList.contains(
                    "completed"
                )
            ) {

                completed++;
            }

        }
    );


    currentGuideSteps =
        completed;


    const guideStatus =
        document.getElementById(
            "guideStatus"
        );


    if (guideStatus) {

        guideStatus.textContent =
            `${completed} / ${steps.length} steps`;
    }


    if (
        completed === steps.length &&
        steps.length > 0
    ) {

        if (guideStatus) {

            guideStatus.textContent =
                "All steps reviewed";
        }
    }


    /*
     * Progress is kept locally only.
     *
     * Individual step clicks are NOT
     * sent to the database.
     */

    saveResourceState();

    updateFinalTracker();
}


/* =========================================
   COMPLETE GUIDE
========================================= */

function completeGuide() {

    const steps =
        document.querySelectorAll(
            ".guide-step"
        );


    if (
        steps.length === 0
    ) {

        return;
    }


    if (
        currentGuideSteps <
        steps.length
    ) {

        alert(
            "Review each action step before marking this guide complete."
        );

        return;
    }


    /*
     * Prevent the same guide completion
     * from being sent repeatedly.
     */

    if (
        completedGuide &&
        completedGuideSituation ===
            selectedSituation
    ) {

        return;
    }


    completedGuide =
        true;

    completedGuideSituation =
        selectedSituation;


    const button =
        document.getElementById(
            "completeGuideBtn"
        );


    if (button) {

        button.textContent =
            "✓ Guide completed";

        button.classList.add(
            "done"
        );
    }


    /*
     * Only the meaningful completion
     * is stored in the database.
     */

    saveInteraction(
        "Immediate Action Guide",
        "guide_completed",
        {
            situation:
                selectedSituation,

            completedSteps:
                currentGuideSteps,

            totalSteps:
                steps.length
        }
    );


    saveResourceState();

    updateFinalTracker();
}


/* =========================================
   RESPONSE PLAN
========================================= */

function updatePlan() {

    const boxes =
        document.querySelectorAll(
            ".plan-card input"
        );


    planCompleted =
        0;


    boxes.forEach(
        box => {

            if (box.checked) {

                planCompleted++;
            }

        }
    );


    const total =
        boxes.length;


    const percentage =
        total > 0
            ? (planCompleted / total) * 100
            : 0;


    const planCount =
        document.getElementById(
            "planCount"
        );


    const planBar =
        document.getElementById(
            "planBar"
        );


    if (planCount) {

        planCount.textContent =
            `${planCompleted} / ${total} completed`;
    }


    if (planBar) {

        planBar.style.width =
            percentage + "%";
    }


    const message =
        document.getElementById(
            "planMessage"
        );


    if (
        planCompleted === 0
    ) {

        if (message) {

            message.textContent =
                "Build your response plan one step at a time.";
        }

    } else if (
        planCompleted < total
    ) {

        if (message) {

            message.textContent =
                "Good start. Think about what your next safe action would be.";
        }

    } else {

        if (message) {

            message.textContent =
                "✓ Response plan completed. You now have a simple framework to follow when something goes wrong.";
        }


        /*
         * Only record completion once for
         * the current saved state.
         */

        const state =
            loadResourceState();


        if (
            !state.planCompleted ||
            state.planCompleted < total
        ) {

            saveInteraction(
                "Response Plan",
                "plan_completed",
                {
                    completed:
                        planCompleted,

                    total:
                        total
                }
            );
        }
    }


    saveResourceState();

    updateFinalTracker();
}


/* =========================================
   SAFETY CHECKLIST
========================================= */

function updateChecklist() {

    const boxes =
        document.querySelectorAll(
            ".check-items input"
        );


    checklistCompleted =
        0;


    boxes.forEach(
        box => {

            if (box.checked) {

                checklistCompleted++;
            }

        }
    );


    const total =
        boxes.length;


    const percentage =
        total > 0
            ? (checklistCompleted / total) * 100
            : 0;


    const checkCount =
        document.getElementById(
            "checkCount"
        );


    const miniProgress =
        document.getElementById(
            "miniProgress"
        );


    if (checkCount) {

        checkCount.textContent =
            `${checklistCompleted} / ${total} completed`;
    }


    if (miniProgress) {

        miniProgress.style.width =
            percentage + "%";
    }


    const message =
        document.getElementById(
            "checklistMessage"
        );


    if (
        checklistCompleted === 0
    ) {

        if (message) {

            message.textContent =
                "Complete the checklist to see your result.";
        }

    } else if (
        checklistCompleted < 4
    ) {

        if (message) {

            message.textContent =
                "Good start. There are still important checks to make before acting.";
        }

    } else if (
        checklistCompleted < total
    ) {

        if (message) {

            message.textContent =
                "You're checking the important things. Finish the checklist before making your decision.";
        }

    } else {

        if (message) {

            message.textContent =
                "✓ All seven checks completed. Slow down, verify independently and protect your information.";
        }


        /*
         * Only save checklist completion
         * the first time it reaches the total.
         */

        const state =
            loadResourceState();


        if (
            !state.checklistCompleted ||
            state.checklistCompleted < total
        ) {

            saveInteraction(
                "Safety Checklist",
                "checklist_completed",
                {
                    completed:
                        checklistCompleted,

                    total:
                        total
                }
            );
        }
    }


    saveResourceState();

    updateFinalTracker();
}


/* =========================================
   OFFICIAL RESOURCE
========================================= */

/*
 * Kept for compatibility in case the HTML
 * calls this function.
 *
 * Opening an official resource is normal
 * browsing and is intentionally NOT saved
 * as an interaction.
 */

function trackOfficialResource(
    name
) {

    console.log(
        "Official resource opened:",
        name
    );
}


/* =========================================
   FINAL TRACKER
========================================= */

async function updateFinalTracker() {

    let completed =
        0;


    const situationItem =
        document.getElementById(
            "finalSituation"
        );


    const guideItem =
        document.getElementById(
            "finalGuide"
        );


    const planItem =
        document.getElementById(
            "finalPlan"
        );


    const checklistItem =
        document.getElementById(
            "finalChecklist"
        );


    /*
     * Situation
     */

    if (
        selectedSituation
    ) {

        completed++;


        if (situationItem) {

            const marker =
                situationItem.querySelector(
                    "b"
                );

            if (marker) {

                marker.textContent =
                    "✓";
            }
        }

    } else {

        if (situationItem) {

            const marker =
                situationItem.querySelector(
                    "b"
                );

            if (marker) {

                marker.textContent =
                    "—";
            }
        }
    }


    /*
     * Guide
     */

    if (
        completedGuide
    ) {

        completed++;


        if (guideItem) {

            const marker =
                guideItem.querySelector(
                    "b"
                );

            if (marker) {

                marker.textContent =
                    "✓";
            }
        }

    } else {

        if (guideItem) {

            const marker =
                guideItem.querySelector(
                    "b"
                );

            if (marker) {

                marker.textContent =
                    "—";
            }
        }
    }


    /*
     * Response plan
     */

    if (
        planCompleted === 4
    ) {

        completed++;


        if (planItem) {

            const marker =
                planItem.querySelector(
                    "b"
                );

            if (marker) {

                marker.textContent =
                    "✓";
            }
        }

    } else {

        if (planItem) {

            const marker =
                planItem.querySelector(
                    "b"
                );

            if (marker) {

                marker.textContent =
                    "—";
            }
        }
    }


    /*
     * Checklist
     */

    if (
        checklistCompleted === 7
    ) {

        completed++;


        if (checklistItem) {

            const marker =
                checklistItem.querySelector(
                    "b"
                );

            if (marker) {

                marker.textContent =
                    "✓";
            }
        }

    } else {

        if (checklistItem) {

            const marker =
                checklistItem.querySelector(
                    "b"
                );

            if (marker) {

                marker.textContent =
                    "—";
            }
        }
    }


    const percentage =
        Math.round(
            (completed / 4) * 100
        );


    const finalBar =
        document.getElementById(
            "finalBar"
        );


    if (finalBar) {

        finalBar.style.width =
            percentage + "%";
    }


    const finalProgressText =
        document.getElementById(
            "finalProgressText"
        );


    if (finalProgressText) {

        finalProgressText.textContent =
            `${percentage}% toolkit explored`;
    }


    const finalProgressCount =
        document.getElementById(
            "finalProgressCount"
        );


    if (finalProgressCount) {

        finalProgressCount.textContent =
            `${completed} / 4 activities`;
    }


    const message =
        document.getElementById(
            "finalMessage"
        );


    if (!message) {

        return;
    }


    if (
        completed === 0
    ) {

        message.textContent =
            "Start anywhere above. Your progress will appear here.";

    } else if (
        completed === 1
    ) {

        message.textContent =
            "You've started building your response toolkit. Keep going.";

    } else if (
        completed === 2
    ) {

        message.textContent =
            "You're building useful safety habits. Two more activities remain.";

    } else if (
        completed === 3
    ) {

        message.textContent =
            "Almost there. Complete the remaining activity to finish your toolkit.";

    } else {

        message.textContent =
            "✓ Toolkit complete. You explored a situation, built an action guide, created a response plan and completed the safety checklist.";
    }


    /*
     * Save final completion only once.
     */

    if (
        completed === 4 &&
        !toolkitCompletionSent &&
        !toolkitCompletionSending
    ) {

        toolkitCompletionSending =
            true;


        const saved =
            await saveInteraction(
                "Resources",
                "toolkit_completed",
                {
                    situation:
                        selectedSituation,

                    guideCompleted:
                        completedGuide,

                    responsePlan:
                        planCompleted,

                    safetyChecklist:
                        checklistCompleted,

                    completionPercentage:
                        percentage
                }
            );


        if (saved) {

            toolkitCompletionSent =
                true;

            saveResourceState();
        }


        toolkitCompletionSending =
            false;
    }
}


/* =========================================
   SCROLL
========================================= */

function scrollToToolkit() {

    const toolkit =
        document.getElementById(
            "toolkit"
        );


    if (!toolkit) {

        return;
    }


    toolkit.scrollIntoView({

        behavior:
            "smooth"

    });
}


/* =========================================
   LOAD SAVED STATE
========================================= */

function loadSavedProgress() {

    const state =
        loadResourceState();


    if (!state) {

        return;
    }


    planCompleted =
        Number(
            state.planCompleted || 0
        );


    checklistCompleted =
        Number(
            state.checklistCompleted || 0
        );


    selectedSituation =
        state.situation || null;


    completedGuide =
        state.guideCompleted || false;


    completedGuideSituation =
        state.completedGuideSituation ||
        null;


    toolkitCompletionSent =
        state.toolkitCompletionSent === true;


    /*
     * The tracker remembers progress.
     *
     * Checkboxes are intentionally not
     * automatically restored because the
     * current page may have been refreshed.
     */

    updateFinalTracker();
}


/* =========================================
   INITIALISE
========================================= */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        loadSavedProgress();


        updateFinalTracker();

    }
);