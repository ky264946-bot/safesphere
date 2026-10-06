/* =====================================================
   SAFESPHERE HOME JAVASCRIPT
   FINAL MATCHED + BACKEND INTEGRATED VERSION
===================================================== */

"use strict";


/* =====================================================
   CONFIG
===================================================== */

const SAFE_SPHERE_API =
    "https://safesphere-backend-c0tp.onrender.com";


/* =====================================================
   PAGE START
===================================================== */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        initNavbar();

        initReveal();

        initImageFallbacks();

        initShield();

        initDailyMission();

        initQuickSafetyCheck();

    }
);


/* =====================================================
   SAFE LOCAL STORAGE
===================================================== */

function getStorageItem(
    key,
    fallback = null
) {

    try {

        const value =
            localStorage.getItem(key);

        return value !== null
            ? value
            : fallback;

    } catch (error) {

        return fallback;

    }

}


function setStorageItem(
    key,
    value
) {

    try {

        localStorage.setItem(
            key,
            value
        );

        return true;

    } catch (error) {

        return false;

    }

}


function removeStorageItem(
    key
) {

    try {

        localStorage.removeItem(key);

    } catch (error) {

        /* Storage unavailable. */

    }

}


/* =====================================================
   PARTICIPANT DATA
===================================================== */

function getParticipant() {

    /*
     * Current Welcome page storage.
     */
    const participantData =
        getStorageItem(
            "participantData"
        );


    if (participantData) {

        try {

            return JSON.parse(
                participantData
            );

        } catch (error) {

            /*
             * Continue to fallback storage.
             */

        }

    }


    /*
     * Backward-compatible fallback.
     */
    const saved =
        getStorageItem(
            "safesphereParticipant"
        );


    if (!saved) {

        return {};

    }


    try {

        return JSON.parse(
            saved
        );

    } catch (error) {

        return {};

    }

}


/* =====================================================
   BACKEND INTERACTION TRACKING
===================================================== */

function trackInteraction(
    activity,
    action = "",
    result = ""
) {

    const participant =
        getParticipant();


    /*
     * Try to reuse the existing session.
     */
    let sessionId =
        getStorageItem(
            "safesphereSessionId"
        );


    /*
     * If no session exists, create one.
     */
    if (!sessionId) {

        const participantId =
            participant.participantId ||
            getStorageItem(
                "participantId"
            );


        if (participantId) {

            sessionId =
                `participant-${participantId}`;

        } else {

            sessionId =
                "guest-" +
                Date.now() +
                "-" +
                Math.random()
                    .toString(36)
                    .substring(2, 8);

        }


        setStorageItem(
            "safesphereSessionId",
            sessionId
        );

    }


    /*
     * IMPORTANT:
     *
     * Backend expects:
     * sessionId
     *
     * NOT:
     * session_id
     */
    const data = {

    participantId:
        participant.participantId ||
        getStorageItem(
            "participantId"
        ) ||
        null,

    sessionId:
        sessionId,

    name:
        participant.name ||
        getStorageItem(
            "participantName"
        ) ||
        null,

    /*
     * Welcome currently stores
     * ageGroup rather than numeric age.
     *
     * We do not invent an age value.
     */
    age:
        participant.age ||
        null,

    module:
        "Home",

    activity:
        activity,

    action:
        action,

    result:
        String(result)

};


    /*
     * Send interaction to Render backend.
     *
     * Tracking is non-blocking.
     * If Render is unavailable,
     * Home continues working normally.
     */

    fetch(
        SAFE_SPHERE_API +
        "/api/interactions",
        {

            method: "POST",

            headers: {
                "Content-Type":
                    "application/json"
            },

            body:
                JSON.stringify(data)

        }
    )
    .then(response => {

        if (!response.ok) {

            throw new Error(
                "Interaction request failed"
            );

        }

        return response.json();

    })
    .then(responseData => {

        if (
            !responseData ||
            responseData.success !== true
        ) {

            console.warn(
                "Home interaction was not saved:",
                responseData
            );

        }

    })
    .catch(error => {

        /*
         * Backend errors must never
         * break the Home page.
         */

        console.warn(
            "Home interaction tracking unavailable:",
            error.message
        );

    });

}


/* =====================================================
   NAVBAR
===================================================== */

function initNavbar() {

    const navbar =
        document.querySelector(
            ".navbar"
        );


    const menuToggle =
        document.getElementById(
            "menuToggle"
        );


    const navLinks =
        document.getElementById(
            "navLinks"
        );


    if (!navbar) {

        return;

    }


    /* -------------------------------------------------
       NAVBAR SCROLL EFFECT
    ------------------------------------------------- */

    function updateNavbar() {

        if (window.scrollY > 10) {

            navbar.classList.add(
                "scrolled"
            );

        } else {

            navbar.classList.remove(
                "scrolled"
            );

        }

    }


    updateNavbar();


    window.addEventListener(
        "scroll",
        updateNavbar,
        {
            passive: true
        }
    );


    /* -------------------------------------------------
       MOBILE MENU
    ------------------------------------------------- */

    if (
        !menuToggle ||
        !navLinks
    ) {

        return;

    }


    function closeMenu() {

        navLinks.classList.remove(
            "open"
        );

        document.body.classList.remove(
            "menu-open"
        );


        menuToggle.setAttribute(
            "aria-expanded",
            "false"
        );


        menuToggle.setAttribute(
            "aria-label",
            "Open navigation menu"
        );


        menuToggle.textContent =
            "☰";

    }


    function openMenu() {

        navLinks.classList.add(
            "open"
        );

        document.body.classList.add(
            "menu-open"
        );


        menuToggle.setAttribute(
            "aria-expanded",
            "true"
        );


        menuToggle.setAttribute(
            "aria-label",
            "Close navigation menu"
        );


        menuToggle.textContent =
            "✕";

    }


    menuToggle.addEventListener(
        "click",
        event => {

            event.stopPropagation();


            if (
                navLinks.classList.contains(
                    "open"
                )
            ) {

                closeMenu();

            } else {

                openMenu();

            }

        }
    );


    /* -------------------------------------------------
       CLOSE WHEN NAV LINK CLICKED
    ------------------------------------------------- */

    navLinks
        .querySelectorAll("a")
        .forEach(link => {

            link.addEventListener(
                "click",
                () => {

                    closeMenu();

                }
            );

        });


    /* -------------------------------------------------
       CLOSE WHEN CLICKING OUTSIDE
    ------------------------------------------------- */

    document.addEventListener(
        "click",
        event => {

            if (
                !navLinks.classList.contains(
                    "open"
                )
            ) {

                return;

            }


            const clickedInsideMenu =
                navLinks.contains(
                    event.target
                );


            const clickedButton =
                menuToggle.contains(
                    event.target
                );


            if (
                !clickedInsideMenu &&
                !clickedButton
            ) {

                closeMenu();

            }

        }
    );


    /* -------------------------------------------------
       ESCAPE KEY
    ------------------------------------------------- */

    document.addEventListener(
        "keydown",
        event => {

            if (
                event.key === "Escape"
            ) {

                closeMenu();

            }

        }
    );


    /* -------------------------------------------------
       CLOSE MENU ON DESKTOP RESIZE
    ------------------------------------------------- */

    window.addEventListener(
        "resize",
        () => {

            if (
                window.innerWidth > 760
            ) {

                closeMenu();

            }

        }
    );

}


/* =====================================================
   REVEAL ANIMATION
===================================================== */

function initReveal() {

    const elements =
        document.querySelectorAll(
            ".reveal"
        );


    if (!elements.length) {

        return;

    }


    /*
     * If the browser does not support
     * IntersectionObserver, show everything.
     */

    if (
        !("IntersectionObserver" in window)
    ) {

        elements.forEach(
            element => {

                element.classList.add(
                    "visible"
                );

            }
        );

        return;

    }


    const observer =
        new IntersectionObserver(
            entries => {

                entries.forEach(
                    entry => {

                        if (
                            entry.isIntersecting
                        ) {

                            entry.target.classList.add(
                                "visible"
                            );


                            observer.unobserve(
                                entry.target
                            );

                        }

                    }
                );

            },
            {
                threshold: 0.08
            }
        );


    elements.forEach(
        element => {

            observer.observe(
                element
            );

        }
    );

}


/* =====================================================
   IMAGE FALLBACKS
===================================================== */

function initImageFallbacks() {

    const images =
        document.querySelectorAll(
            "img.safe-image"
        );


    images.forEach(
        image => {

            function handleImageError() {

                const container =
                    image.closest(
                        ".hero-image-card, .module-image, .safety-plan-image"
                    );


                if (!container) {

                    return;

                }


                container.classList.add(
                    "image-missing"
                );

            }


            image.addEventListener(
                "error",
                handleImageError
            );


            /*
             * Handles cached/missing images
             * that have already failed.
             */

            if (
                image.complete &&
                image.naturalWidth === 0
            ) {

                handleImageError();

            }

        }
    );

}


/* =====================================================
   SAFETY SHIELD
===================================================== */

function initShield() {

    const layers =
        document.querySelectorAll(
            ".shield-layer"
        );


    const percentElement =
        document.getElementById(
            "shieldPercent"
        );


    const messageElement =
        document.getElementById(
            "shieldMessage"
        );


    const progressRing =
        document.getElementById(
            "shieldProgressRing"
        );


    const resetButton =
        document.getElementById(
            "resetShield"
        );


    if (
        !layers.length ||
        !percentElement ||
        !messageElement ||
        !progressRing
    ) {

        return;

    }


    const STORAGE_KEY =
        "safesphereShieldProgress";


    let progress = {};


    /* -------------------------------------------------
       LOAD SAVED PROGRESS
    ------------------------------------------------- */

    const saved =
        getStorageItem(
            STORAGE_KEY
        );


    if (saved) {

        try {

            const parsed =
                JSON.parse(saved);


            if (
                parsed &&
                typeof parsed === "object" &&
                !Array.isArray(parsed)
            ) {

                progress = parsed;

            }

        } catch (error) {

            progress = {};

        }

    }


    /* -------------------------------------------------
       UPDATE SHIELD UI
    ------------------------------------------------- */

    function updateShield() {

        const total =
            layers.length;


        let completed =
            0;


        layers.forEach(
            layer => {

                const key =
                    layer.dataset.layer;


                if (
                    key &&
                    progress[key] === true
                ) {

                    completed++;

                }

            }
        );


        const percentage =
            Math.round(
                (completed / total) * 100
            );


        /* Percentage */

        percentElement.textContent =
            percentage + "%";


        /* Circle */

        const degrees =
            percentage * 3.6;


        progressRing.style.background =
            `conic-gradient(
                var(--primary) 0deg,
                var(--primary) ${degrees}deg,
                #eeeef5 ${degrees}deg,
                #eeeef5 360deg
            )`;


        /* Message */

        if (percentage === 0) {

            messageElement.textContent =
                "Start exploring the safety areas.";

        }

        else if (percentage < 40) {

            messageElement.textContent =
                "Good start. Keep exploring your safety shield.";

        }

        else if (percentage < 80) {

            messageElement.textContent =
                "Nice progress. Your digital safety awareness is growing.";

        }

        else if (percentage < 100) {

            messageElement.textContent =
                "Almost there. Complete the remaining safety layers.";

        }

        else {

            messageElement.textContent =
                "Your Safety Shield is complete! You can revisit these areas whenever you want.";

        }


        /* Completed layers */

        layers.forEach(
            layer => {

                const key =
                    layer.dataset.layer;


                const completedState =
                    key &&
                    progress[key] === true;


                layer.classList.toggle(
                    "completed",
                    Boolean(completedState)
                );


                if (completedState) {

                    layer.setAttribute(
                        "aria-current",
                        "true"
                    );

                } else {

                    layer.removeAttribute(
                        "aria-current"
                    );

                }

            }
        );

    }


    /* -------------------------------------------------
       INITIAL UI
    ------------------------------------------------- */

    updateShield();


    /* -------------------------------------------------
       LAYER CLICK
    ------------------------------------------------- */

    layers.forEach(
        layer => {

            layer.addEventListener(
                "click",
                () => {

                    const key =
                        layer.dataset.layer;


                    const name =
                        layer.dataset.name ||
                        key;


                    if (!key) {

                        return;

                    }


                    const alreadyCompleted =
                        progress[key] === true;


                    /*
                     * Mark layer as completed.
                     */

                    progress[key] =
                        true;


                    /*
                     * Save immediately.
                     */

                    setStorageItem(
                        STORAGE_KEY,
                        JSON.stringify(progress)
                    );


                    /*
                     * Update UI immediately.
                     */

                    updateShield();


                    /*
                     * Track only the first
                     * completion.
                     */

                    if (
                        !alreadyCompleted
                    ) {

                        trackInteraction(
                            "Safety Shield",
                            "Completed Layer",
                            name
                        );

                    }

                }
            );

        }
    );


    /* -------------------------------------------------
       RESET
    ------------------------------------------------- */

    if (resetButton) {

        resetButton.addEventListener(
            "click",
            event => {

                /*
                 * Prevent accidental navigation
                 * or other click behavior.
                 */

                event.preventDefault();


                progress = {};


                removeStorageItem(
                    STORAGE_KEY
                );


                updateShield();


                trackInteraction(
                    "Safety Shield",
                    "Reset Progress",
                    "0%"
                );

            }
        );

    }

}


/* =====================================================
   DAILY SAFETY MISSION
===================================================== */

function initDailyMission() {

    const title =
        document.getElementById(
            "missionTitle"
        );


    const text =
        document.getElementById(
            "missionText"
        );


    const button =
        document.getElementById(
            "newMission"
        );


    if (
        !title ||
        !text ||
        !button
    ) {

        return;

    }


    const missions = [

        {
            title:
                "Think before you share.",

            text:
                "Look at one social-media post you have recently seen. Ask yourself whether it reveals unnecessary personal information."
        },


        {
            title:
                "Check your privacy settings.",

            text:
                "Choose one social-media account and review who can see your posts, profile information and activity."
        },


        {
            title:
                "Pause before clicking.",

            text:
                "If a message contains an unfamiliar link, stop and verify where it came from before opening it."
        },


        {
            title:
                "Review an old account.",

            text:
                "Think about an account you no longer use. Consider whether it still contains information you do not need online."
        },


        {
            title:
                "Look for the red flags.",

            text:
                "Read an online message and look for urgency, unusual requests, suspicious links or promises that seem too good to be true."
        },


        {
            title:
                "Think about your digital trail.",

            text:
                "Remember that posts, comments, likes and tags can contribute to your digital footprint."
        }

    ];


    const STORAGE_KEY =
        "safesphereDailyMission";


    function chooseMission() {

        let index =
            Math.floor(
                Math.random() *
                missions.length
            );


        const previous =
            Number(
                getStorageItem(
                    STORAGE_KEY,
                    "-1"
                )
            );


        /*
         * Avoid showing the same mission twice
         * consecutively.
         */

        if (
            missions.length > 1 &&
            index === previous
        ) {

            index =
                (index + 1) %
                missions.length;

        }


        setStorageItem(
            STORAGE_KEY,
            String(index)
        );


        return missions[index];

    }


    button.addEventListener(
        "click",
        () => {

            const mission =
                chooseMission();


            title.textContent =
                mission.title;


            text.textContent =
                mission.text;


            trackInteraction(
                "Daily Safety Mission",
                "New Mission",
                mission.title
            );

        }
    );

}


/* =====================================================
   QUICK SAFETY CHECK
===================================================== */

function initQuickSafetyCheck() {

    const questionElement =
        document.getElementById(
            "checkQuestion"
        );


    const optionsContainer =
        document.getElementById(
            "checkOptions"
        );


    const feedback =
        document.getElementById(
            "checkFeedback"
        );


    const nextButton =
        document.getElementById(
            "nextQuestion"
        );


    const questionArea =
        document.getElementById(
            "checkQuestionArea"
        );


    const resultArea =
        document.getElementById(
            "checkResult"
        );


    const scoreElement =
        document.getElementById(
            "checkScore"
        );


    const resultTitle =
        document.getElementById(
            "checkResultTitle"
        );


    const resultText =
        document.getElementById(
            "checkResultText"
        );


    const restartButton =
        document.getElementById(
            "restartCheck"
        );


    const progressText =
        document.getElementById(
            "checkProgress"
        );


    const progressFill =
        document.getElementById(
            "checkProgressFill"
        );


    const progressBar =
        document.querySelector(
            ".check-progress"
        );


    if (
        !questionElement ||
        !optionsContainer ||
        !feedback ||
        !nextButton ||
        !questionArea ||
        !resultArea ||
        !scoreElement ||
        !resultTitle ||
        !resultText ||
        !restartButton ||
        !progressText ||
        !progressFill
    ) {

        return;

    }


    const questions = [

        {
            question:
                "You receive a follow request from someone you don't know. What should you do first?",

            options: [
                "Accept immediately",
                "Check the profile and decide whether the request is appropriate",
                "Send them your personal information"
            ],

            correct: 1,

            explanation:
                "Checking an unfamiliar profile before accepting helps you make a more informed privacy decision."
        },


        {
            question:
                "A message says you have won a prize and asks you to click a link immediately. What is the safest first step?",

            options: [
                "Click quickly before the offer expires",
                "Forward it to friends",
                "Pause and verify the message independently"
            ],

            correct: 2,

            explanation:
                "Urgency and unexpected rewards can be warning signs. Verify independently before interacting with the message."
        },


        {
            question:
                "Which action can help reduce unnecessary digital-footprint exposure?",

            options: [
                "Reviewing old public posts and unused accounts",
                "Posting the same personal information everywhere",
                "Using public visibility for every post"
            ],

            correct: 0,

            explanation:
                "Reviewing old content and unused accounts can help you identify information that no longer needs to remain public."
        }

    ];


    let currentQuestion =
        0;


    let score =
        0;


    let answered =
        false;


    /* -------------------------------------------------
       RENDER QUESTION
    ------------------------------------------------- */

    function renderQuestion() {

        const question =
            questions[currentQuestion];


        answered =
            false;


        questionElement.textContent =
            question.question;


        progressText.textContent =
            `Question ${currentQuestion + 1} of ${questions.length}`;


        const percentage =
            (
                (currentQuestion + 1) /
                questions.length
            ) * 100;


        progressFill.style.width =
            percentage + "%";


        if (progressBar) {

            progressBar.setAttribute(
                "aria-valuenow",
                String(currentQuestion + 1)
            );

        }


        optionsContainer.innerHTML =
            "";


        feedback.hidden =
            true;


        feedback.textContent =
            "";


        nextButton.hidden =
            true;


        question.options.forEach(
            (option, index) => {

                const optionButton =
                    document.createElement(
                        "button"
                    );


                optionButton.type =
                    "button";


                optionButton.className =
                    "check-option";


                optionButton.textContent =
                    option;


                optionButton.setAttribute(
                    "aria-label",
                    `Answer: ${option}`
                );


                optionButton.addEventListener(
                    "click",
                    () => {

                        selectAnswer(
                            optionButton,
                            index
                        );

                    }
                );


                optionsContainer.appendChild(
                    optionButton
                );

            }
        );

    }


    /* -------------------------------------------------
       ANSWER
    ------------------------------------------------- */

    function selectAnswer(
        selectedButton,
        selectedIndex
    ) {

        if (answered) {

            return;

        }


        answered =
            true;


        const question =
            questions[currentQuestion];


        const buttons =
            optionsContainer.querySelectorAll(
                ".check-option"
            );


        buttons.forEach(
            button => {

                button.disabled =
                    true;

            }
        );


        const correct =
            selectedIndex ===
            question.correct;


        if (correct) {

            score++;


            selectedButton.classList.add(
                "correct"
            );


            feedback.textContent =
                "✓ Correct. " +
                question.explanation;

        } else {

            selectedButton.classList.add(
                "wrong"
            );


            if (
                buttons[question.correct]
            ) {

                buttons[
                    question.correct
                ].classList.add(
                    "correct"
                );

            }


            feedback.textContent =
                "Not quite. " +
                question.explanation;

        }


        feedback.hidden =
            false;


        nextButton.textContent =
            currentQuestion ===
            questions.length - 1

                ? "See My Result →"

                : "Next Question →";


        nextButton.hidden =
            false;


        trackInteraction(
            "Quick Safety Check",
            `Question ${currentQuestion + 1}`,
            correct
                ? "Correct"
                : "Incorrect"
        );

    }


    /* -------------------------------------------------
       NEXT
    ------------------------------------------------- */

    nextButton.addEventListener(
        "click",
        () => {

            if (
                currentQuestion <
                questions.length - 1
            ) {

                currentQuestion++;

                renderQuestion();

            } else {

                showResult();

            }

        }
    );


    /* -------------------------------------------------
       RESULT
    ------------------------------------------------- */

    function showResult() {

        questionArea.hidden =
            true;


        resultArea.hidden =
            false;


        scoreElement.textContent =
            `${score}/${questions.length}`;


        if (score === 3) {

            resultTitle.textContent =
                "Strong Awareness";


            resultText.textContent =
                "You handled the situations thoughtfully. Keep applying the same pause-and-check habit online.";

        }

        else if (score === 2) {

            resultTitle.textContent =
                "Good Start";


            resultText.textContent =
                "You have a good foundation. Explore the SafeSphere modules to strengthen your awareness further.";

        }

        else {

            resultTitle.textContent =
                "Room to Explore";


            resultText.textContent =
                "These situations are worth practising. Explore SafeSphere and learn how to handle everyday digital risks.";

        }


        trackInteraction(
            "Quick Safety Check",
            "Completed",
            `${score}/${questions.length}`
        );

    }


    /* -------------------------------------------------
       RESTART
    ------------------------------------------------- */

    restartButton.addEventListener(
        "click",
        () => {

            currentQuestion =
                0;


            score =
                0;


            answered =
                false;


            questionArea.hidden =
                false;


            resultArea.hidden =
                true;


            renderQuestion();


            trackInteraction(
                "Quick Safety Check",
                "Restarted",
                ""
            );

        }
    );


    /* -------------------------------------------------
       START
    ------------------------------------------------- */

    renderQuestion();

}