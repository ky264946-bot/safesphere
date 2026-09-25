/* =========================================================
   SAFESPHERE
   SOCIAL MEDIA SAFETY MODULE
========================================================= */

document.addEventListener("DOMContentLoaded", function () {


    /* =====================================================
       PARTICIPANT / SESSION DATA
    ===================================================== */

    function getStoredObject(key) {

        try {
            return JSON.parse(localStorage.getItem(key) || "null");
        } catch (error) {
            return null;
        }

    }


    /*
     * Welcome page stores the participant as:
     * participantData
     *
     * Older keys are kept as fallbacks so previous testing
     * data does not break.
     */

    const participantObject =
        getStoredObject("participantData") ||
        getStoredObject("safesphereParticipant") ||
        {};


    const participantData = {

        participantId:
            participantObject.participantId ||
            localStorage.getItem("participantId") ||
            localStorage.getItem("safesphereParticipantId") ||
            null,

        name:
            participantObject.name ||
            localStorage.getItem("participantName") ||
            localStorage.getItem("safesphereParticipantName") ||
            null,

        /*
         * Welcome collects age group rather than exact age.
         * Therefore we intentionally keep age as null.
         */

        age: null,

        ageGroup:
            participantObject.ageGroup ||
            localStorage.getItem("safesphereAgeGroup") ||
            null,

        category:
            participantObject.category ||
            localStorage.getItem("safesphereCategory") ||
            null,

        institution:
            participantObject.institution ||
            localStorage.getItem("safesphereInstitution") ||
            null

    };


    /* =====================================================
       SESSION ID
    ===================================================== */

    /*
     * Registered participants use:
     *
     * participant-1
     * participant-2
     * participant-3
     *
     * etc.
     */

    let sessionId =
        participantData.participantId
            ? `participant-${participantData.participantId}`
            : localStorage.getItem("safesphereSessionId");


    /*
     * If the user opens this module directly without
     * registering through Welcome, create a guest session.
     */

    if (!sessionId) {

        sessionId =
            "guest-" +
            Date.now() +
            "-" +
            Math.random()
                .toString(36)
                .substring(2, 8);

    }


    /*
     * Keep the same session available to other modules.
     */

    localStorage.setItem(
        "safesphereSessionId",
        sessionId
    );


    /* =====================================================
       BACKEND URL
    ===================================================== */

    const API_BASE_URL =
        "https://safesphere-backend-c0tp.onrender.com";


    /* =====================================================
       BACKEND INTERACTION TRACKING
    ===================================================== */

    async function saveInteraction(data) {

        /*
         * Backend expects:
         *
         * sessionId
         *
         * NOT:
         *
         * session_id
         */

        const interaction = {

            sessionId:
                sessionId,

            name:
                participantData.name ||
                null,

            /*
             * Exact age is not collected by Welcome.
             */

            age:
                null,

            module:
                "Social Media Safety",

            activity:
                data.activity ||
                "",

            action:
                data.action ||
                "",

            result:
                JSON.stringify(
                    data.result || {}
                )

        };


        /*
         * PRIVACY PROTECTION
         *
         * SafeSphere must NEVER send:
         *
         * - actual passwords
         * - OTPs
         * - verification codes
         * - private messages
         * - bank/card information
         * - account credentials
         * - exact addresses
         *
         * The password checker sends only characteristics
         * such as strength level and length category.
         */

        try {

            const response =
                await fetch(
                    API_BASE_URL +
                    "/api/interactions",
                    {
                        method: "POST",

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

                const errorData =
                    await response
                        .json()
                        .catch(
                            function () {
                                return {};
                            }
                        );


                console.warn(
                    "SafeSphere interaction was not saved:",
                    errorData.message ||
                    "HTTP " +
                    response.status
                );


                return;

            }


            const savedData =
                await response
                    .json()
                    .catch(
                        function () {
                            return {};
                        }
                    );


            console.log(
                "SafeSphere interaction saved:",
                savedData
            );


        } catch (error) {

            /*
             * Tracking failure must never break
             * the actual website activities.
             */

            console.warn(
                "SafeSphere interaction tracking unavailable:",
                error.message
            );

        }

    }


    /* =====================================================
       IMAGE FALLBACKS
    ===================================================== */

    document
        .querySelectorAll("img")
        .forEach(function (image) {

            image.addEventListener(
                "error",
                function () {

                    const parent =
                        image.parentElement;


                    if (parent) {

                        parent.classList.add(
                            "image-fallback"
                        );

                    }

                }
            );

        });


    /* =====================================================
       MOBILE NAVIGATION
    ===================================================== */

    const mobileMenuButton =
        document.querySelector(
            "#mobile-menu-button"
        );


    const moduleNav =
        document.querySelector(
            "#module-nav-links"
        );


    if (
        mobileMenuButton &&
        moduleNav
    ) {

        mobileMenuButton.addEventListener(
            "click",
            function () {

                const open =
                    moduleNav.classList.toggle(
                        "open"
                    );


                mobileMenuButton.setAttribute(
                    "aria-expanded",
                    String(open)
                );

            }
        );


        moduleNav
            .querySelectorAll("a")
            .forEach(function (link) {

                link.addEventListener(
                    "click",
                    function () {

                        moduleNav.classList.remove(
                            "open"
                        );


                        mobileMenuButton.setAttribute(
                            "aria-expanded",
                            "false"
                        );

                    }
                );

            });

    }


    /* =====================================================
       ACTIVITY STATE
    ===================================================== */

    let privacyCorrect = 0;


    const privacyAnswered =
        new Set();


    let discoveredDetails =
        new Set();


    let decisionCompleted =
        new Set();


    let auditCompleted =
        new Map();


    let securityTipOpened =
        new Set();


    let passwordStrength =
        0;


    /* =====================================================
       PASSWORD STRENGTH CHECKER
    ===================================================== */

    const passwordInput =
        document.querySelector(
            "#password-input"
        );


    const passwordStrengthText =
        document.querySelector(
            "#password-strength"
        );


    const passwordStrengthBar =
        document.querySelector(
            "#password-strength-bar"
        );


    const passwordStrengthMessage =
        document.querySelector(
            "#password-strength-message"
        );


    const togglePassword =
        document.querySelector(
            "#toggle-password"
        );


    function evaluatePassword(password) {

        const rules = {

            length:
                password.length >= 12,

            upper:
                /[A-Z]/.test(password),

            lower:
                /[a-z]/.test(password),

            number:
                /[0-9]/.test(password),

            special:
                /[^A-Za-z0-9]/.test(password)

        };


        let score =
            Object.values(rules)
                .filter(Boolean)
                .length;


        /*
         * Small additional checks for obvious
         * weak patterns.
         */

        const repeated =
            /(.)\1{3,}/.test(password);


        const simpleSequence =
            /1234|abcd|qwerty/i.test(password);


        if (
            repeated ||
            simpleSequence
        ) {

            score =
                Math.max(
                    0,
                    score - 1
                );

        }


        return {
            rules,
            score
        };

    }


    function updatePasswordChecker() {

        if (!passwordInput) {
            return;
        }


        const password =
            passwordInput.value;


        const result =
            evaluatePassword(
                password
            );


        passwordStrength =
            result.score;


        document
            .querySelectorAll(
                ".password-rules div"
            )
            .forEach(function (ruleElement) {

                const rule =
                    ruleElement.dataset.rule;


                const passed =
                    result.rules[rule];


                ruleElement.classList.toggle(
                    "pass",
                    passed
                );


                const icon =
                    ruleElement.querySelector(
                        "span"
                    );


                if (icon) {

                    icon.textContent =
                        passed
                            ? "✓"
                            : "○";

                }

            });


        const percentage =
            password
                ? (result.score / 5) * 100
                : 0;


        if (passwordStrengthBar) {

            passwordStrengthBar.style.width =
                percentage + "%";

        }


        if (!password) {

            if (passwordStrengthText) {

                passwordStrengthText.textContent =
                    "Not checked";

            }


            if (passwordStrengthMessage) {

                passwordStrengthMessage.textContent =
                    "Start typing to check the characteristics of your example password.";

            }


            return;

        }


        if (result.score <= 1) {

            passwordStrengthText.textContent =
                "Needs improvement";


            passwordStrengthMessage.textContent =
                "Try increasing length and using a mix of character types.";

        }

        else if (result.score <= 3) {

            passwordStrengthText.textContent =
                "Moderate";


            passwordStrengthMessage.textContent =
                "You have some useful characteristics. More length and variety can improve it.";

        }

        else if (result.score === 4) {

            passwordStrengthText.textContent =
                "Strong";


            passwordStrengthMessage.textContent =
                "Good combination of length and character variety.";

        }

        else {

            passwordStrengthText.textContent =
                "Very strong pattern";


            passwordStrengthMessage.textContent =
                "This example meets all five basic characteristics checked by SafeSphere.";

        }

    }


    if (passwordInput) {

        passwordInput.addEventListener(
            "input",
            updatePasswordChecker
        );

    }


    if (togglePassword) {

        togglePassword.addEventListener(
            "click",
            function () {

                const showing =
                    passwordInput.type ===
                    "text";


                passwordInput.type =
                    showing
                        ? "password"
                        : "text";


                togglePassword.textContent =
                    showing
                        ? "Show"
                        : "Hide";

            }
        );

    }


    /*
     * We track only password characteristics.
     * NEVER the actual password.
     */

    if (passwordInput) {

        passwordInput.addEventListener(
            "blur",
            function () {

                if (!passwordInput.value) {
                    return;
                }


                const result =
                    evaluatePassword(
                        passwordInput.value
                    );


                saveInteraction({

                    activity:
                        "password-checker",

                    action:
                        "password-strength-checked",

                    result: {

                        strength_level:
                            result.score,

                        checks_passed:
                            result.score,

                        character_length_category:
                            passwordInput.value.length >= 12
                                ? "12-plus"
                                : passwordInput.value.length >= 8
                                    ? "8-to-11"
                                    : "under-8"

                    }

                });

            }
        );

    }


    /* =====================================================
       PASSWORD GENERATOR
    ===================================================== */

    const generatedPassword =
        document.querySelector(
            "#generated-password"
        );


    const generatePasswordButton =
        document.querySelector(
            "#generate-password"
        );


    const copyPasswordButton =
        document.querySelector(
            "#copy-password"
        );


    const generatorStatus =
        document.querySelector(
            "#generator-status"
        );


    function generateStrongPassword() {

        const upper =
            "ABCDEFGHJKLMNPQRSTUVWXYZ";


        const lower =
            "abcdefghijkmnopqrstuvwxyz";


        const numbers =
            "23456789";


        const special =
            "!@#$%^&*_-+=";


        const all =
            upper +
            lower +
            numbers +
            special;


        function randomCharacter(
            characters
        ) {

            return characters[
                Math.floor(
                    Math.random() *
                    characters.length
                )
            ];

        }


        let password =
            randomCharacter(upper) +
            randomCharacter(lower) +
            randomCharacter(numbers) +
            randomCharacter(special);


        while (
            password.length < 16
        ) {

            password +=
                randomCharacter(all);

        }


        return password
            .split("")
            .sort(
                () =>
                    Math.random() -
                    0.5
            )
            .join("");

    }


    if (generatePasswordButton) {

        generatePasswordButton.addEventListener(
            "click",
            function () {

                const generated =
                    generateStrongPassword();


                generatedPassword.textContent =
                    generated;


                generatorStatus.textContent =
                    "Generated locally. It was not sent to SafeSphere.";


                saveInteraction({

                    activity:
                        "password-generator",

                    action:
                        "password-generated",

                    result: {

                        length:
                            generated.length,

                        generated_locally:
                            true

                    }

                });

            }
        );

    }


    if (copyPasswordButton) {

        copyPasswordButton.addEventListener(
            "click",
            async function () {

                const value =
                    generatedPassword.textContent;


                if (
                    !value ||
                    value === "Click generate"
                ) {

                    generatorStatus.textContent =
                        "Generate a password first.";

                    return;

                }


                try {

                    await navigator.clipboard.writeText(
                        value
                    );


                    generatorStatus.textContent =
                        "Password copied to your clipboard.";

                } catch (error) {

                    generatorStatus.textContent =
                        "Copy was not available in this browser.";

                }

            }
        );

    }


    /* =====================================================
       PRIVACY CHECK
    ===================================================== */

    const privacyItems =
        document.querySelectorAll(
            ".privacy-item"
        );


    const privacyTitle =
        document.querySelector(
            "#privacy-feedback-title"
        );


    const privacyText =
        document.querySelector(
            "#privacy-feedback-text"
        );


    const privacyScore =
        document.querySelector(
            "#privacy-score"
        );


    const privacyScoreBar =
        document.querySelector(
            "#privacy-score-bar"
        );


    const privacyScoreMessage =
        document.querySelector(
            "#privacy-score-message"
        );


    function updatePrivacySummary() {

        if (privacyScore) {

            privacyScore.textContent =
                privacyCorrect +
                " / 6";

        }


        if (privacyScoreBar) {

            privacyScoreBar.style.width =
                (privacyCorrect / 6) *
                100 +
                "%";

        }


        if (
            privacyScoreMessage
        ) {

            if (
                privacyCorrect === 6
            ) {

                privacyScoreMessage.textContent =
                    "Privacy Check completed. You explored all six information types.";

            } else {

                privacyScoreMessage.textContent =
                    "Explore " +
                    (6 - privacyCorrect) +
                    " more item(s) to complete this activity.";

            }

        }


        updateAllSummaries();

    }


    privacyItems.forEach(
        function (item) {

            item.addEventListener(
                "click",
                function () {

                    const label =
                        item.querySelector(
                            "span:nth-child(2)"
                        );


                    const itemName =
                        label
                            ? label.textContent.trim()
                            : "Unknown item";


                    const isPrivate =
                        item.dataset.private ===
                        "true";


                    const wasAnswered =
                        privacyAnswered.has(
                            itemName
                        );


                    privacyItems.forEach(
                        function (other) {

                            other.classList.remove(
                                "selected-private",
                                "selected-safe"
                            );

                        }
                    );


                    if (isPrivate) {

                        item.classList.add(
                            "selected-private"
                        );


                        if (privacyTitle) {

                            privacyTitle.textContent =
                                "Good one to keep private.";

                        }


                        if (privacyText) {

                            privacyText.textContent =
                                "This information can reveal personal details that you may not want strangers or unnecessary audiences to access.";

                        }

                    } else {

                        item.classList.add(
                            "selected-safe"
                        );


                        if (privacyTitle) {

                            privacyTitle.textContent =
                                "Lower privacy risk.";

                        }


                        if (privacyText) {

                            privacyText.textContent =
                                "This is generally less sensitive, although context and how much you share can still matter.";

                        }

                    }


                    if (!wasAnswered) {

                        privacyAnswered.add(
                            itemName
                        );

                        privacyCorrect++;

                    }


                    updatePrivacySummary();


                    saveInteraction({

                        activity:
                            "privacy-check",

                        action:
                            "item-selected",

                        result: {

                            item:
                                itemName,

                            category:
                                item.dataset.category,

                            should_be_private:
                                isPrivate,

                            completed_items:
                                privacyCorrect

                        }

                    });

                }
            );

        }
    );


    /* =====================================================
       POST BEFORE YOU SHARE
    ===================================================== */

    const revealButtons =
        document.querySelectorAll(
            ".reveal-options button"
        );


    const revealCount =
        document.querySelector(
            "#reveal-count"
        );


    const revealMessage =
        document.querySelector(
            "#reveal-message"
        );


    const postComplete =
        document.querySelector(
            "#post-complete"
        );


    const revealMessages = {

        time:
            "The exact time can give someone information about when you are at a particular place.",

        location:
            "A location tag can reveal where you are or where you regularly spend time.",

        friends:
            "Tags can reveal who you spend time with and connect different social profiles.",

        routine:
            "Time + location information can sometimes reveal patterns in your routine."

    };


    revealButtons.forEach(
        function (button) {

            button.addEventListener(
                "click",
                function () {

                    const detail =
                        button.dataset.reveal;


                    if (
                        discoveredDetails.has(
                            detail
                        )
                    ) {

                        discoveredDetails.delete(
                            detail
                        );


                        button.classList.remove(
                            "active"
                        );

                    } else {

                        discoveredDetails.add(
                            detail
                        );


                        button.classList.add(
                            "active"
                        );

                    }


                    const total =
                        discoveredDetails.size;


                    if (revealCount) {

                        revealCount.textContent =
                            total;

                    }


                    if (revealMessage) {

                        if (total === 0) {

                            revealMessage.textContent =
                                "Start looking at the post.";

                        }

                        else if (total < 3) {

                            revealMessage.textContent =
                                revealMessages[
                                    detail
                                ];

                        }

                        else if (total === 4) {

                            revealMessage.textContent =
                                "You found all four details. Small pieces of information can reveal more when combined.";

                        }

                        else {

                            revealMessage.textContent =
                                "The more details a single post contains, the more information someone can piece together.";

                        }

                    }


                    if (
                        total === 4 &&
                        postComplete
                    ) {

                        postComplete.classList.add(
                            "show"
                        );

                    }


                    updateAllSummaries();


                    saveInteraction({

                        activity:
                            "post-before-share",

                        action:
                            "detail-toggled",

                        result: {

                            detail:
                                detail,

                            selected:
                                discoveredDetails.has(
                                    detail
                                ),

                            total_discovered:
                                total

                        }

                    });

                }
            );

        }
    );


    /* =====================================================
       PRIVACY DECISION CARDS
    ===================================================== */

    const decisionQuestion =
        document.querySelector(
            "#decision-question"
        );


    const decisionOptions =
        document.querySelector(
            "#decision-options"
        );


    const decisionFeedback =
        document.querySelector(
            "#decision-feedback"
        );


    const nextDecision =
        document.querySelector(
            "#next-decision"
        );


    const decisionNumber =
        document.querySelector(
            "#decision-number"
        );


    const decisionProgressBar =
        document.querySelector(
            "#decision-progress-bar"
        );


    const decisionScenarios = [

        {

            question:
                "Someone you do not know sends you a follow request.",

            options: [

                {
                    value: "accept",
                    text: "Accept immediately"
                },

                {
                    value: "check",
                    text: "Check the profile first"
                },

                {
                    value: "ignore",
                    text: "Ignore the request"
                }

            ],

            correct: [
                "check",
                "ignore"
            ],

            feedback:
                "Checking the profile or ignoring an unexpected request gives you more control over who gets access to your content."

        },


        {

            question:
                "A friend tags you in a public post that contains your school or workplace.",

            options: [

                {
                    value: "leave",
                    text: "Leave it without checking"
                },

                {
                    value: "review",
                    text: "Review the tag and audience"
                },

                {
                    value: "share",
                    text: "Share it again"
                }

            ],

            correct: [
                "review"
            ],

            feedback:
                "Reviewing tags and audience settings helps you understand where information about you is being shared."

        },


        {

            question:
                "An app asks for access to your location even though the feature does not need it.",

            options: [

                {
                    value: "allow",
                    text: "Allow it anyway"
                },

                {
                    value: "review",
                    text: "Review the permission first"
                },

                {
                    value: "ignore",
                    text: "Give access permanently"
                }

            ],

            correct: [
                "review"
            ],

            feedback:
                "Permissions should match what an app actually needs. Review unnecessary access before allowing it."

        },


        {

            question:
                "Someone asks you to post a photo that includes another person's private information.",

            options: [

                {
                    value: "post",
                    text: "Post it because they asked"
                },

                {
                    value: "check",
                    text: "Check whether sharing it is appropriate"
                },

                {
                    value: "public",
                    text: "Post it publicly"
                }

            ],

            correct: [
                "check"
            ],

            feedback:
                "Other people's privacy matters too. Pause and consider whether the information should be shared."

        }

    ];


    let currentScenario = 0;


    function loadDecisionScenario() {

        const scenario =
            decisionScenarios[
                currentScenario
            ];


        if (decisionQuestion) {

            decisionQuestion.textContent =
                scenario.question;

        }


        if (decisionNumber) {

            decisionNumber.textContent =
                "Scenario " +
                (currentScenario + 1) +
                " of " +
                decisionScenarios.length;

        }


        if (decisionProgressBar) {

            decisionProgressBar.style.width =
                (
                    (
                        currentScenario + 1
                    ) /
                    decisionScenarios.length
                ) *
                100 +
                "%";

        }


        if (!decisionOptions) {
            return;
        }


        decisionOptions.innerHTML =
            "";


        scenario.options.forEach(
            function (option) {

                const button =
                    document.createElement(
                        "button"
                    );


                button.type =
                    "button";


                button.textContent =
                    option.text;


                button.dataset.choice =
                    option.value;


                decisionOptions.appendChild(
                    button
                );


                button.addEventListener(
                    "click",
                    function () {

                        handleDecision(
                            button,
                            scenario
                        );

                    }
                );

            }
        );


        if (decisionFeedback) {

            decisionFeedback.classList.remove(
                "show"
            );


            decisionFeedback.textContent =
                "";

        }


        if (nextDecision) {

            nextDecision.classList.remove(
                "show"
            );


            nextDecision.textContent =
                currentScenario ===
                decisionScenarios.length - 1
                    ? "Scenarios completed ✓"
                    : "Next scenario →";

        }

    }


    function handleDecision(
        selectedButton,
        scenario
    ) {

        const choice =
            selectedButton.dataset.choice;


        const isCorrect =
            scenario.correct.includes(
                choice
            );


        if (decisionOptions) {

            decisionOptions
                .querySelectorAll("button")
                .forEach(
                    function (button) {

                        button.disabled =
                            true;

                    }
                );

        }


        if (isCorrect) {

            selectedButton.classList.add(
                "correct"
            );

        } else {

            selectedButton.classList.add(
                "incorrect"
            );


            scenario.correct.forEach(
                function (correctValue) {

                    const correctButton =
                        decisionOptions.querySelector(
                            `[data-choice="${correctValue}"]`
                        );


                    if (correctButton) {

                        correctButton.classList.add(
                            "correct"
                        );

                    }

                }
            );

        }


        if (decisionFeedback) {

            decisionFeedback.textContent =
                scenario.feedback;


            decisionFeedback.classList.add(
                "show"
            );

        }


        decisionCompleted.add(
            currentScenario
        );


        updateAllSummaries();


        if (nextDecision) {

            nextDecision.classList.add(
                "show"
            );

        }


        saveInteraction({

            activity:
                "privacy-decision-card",

            action:
                "scenario-answer",

            result: {

                scenario:
                    currentScenario + 1,

                selected_choice:
                    choice,

                correct:
                    isCorrect

            }

        });

    }


    if (nextDecision) {

        nextDecision.addEventListener(
            "click",
            function () {

                if (
                    currentScenario <
                    decisionScenarios.length - 1
                ) {

                    currentScenario++;

                    loadDecisionScenario();

                }

            }
        );

    }


    loadDecisionScenario();


    /* =====================================================
       PRIVACY SETTINGS / EXPOSURE
    ===================================================== */

    const settingToggles =
        document.querySelectorAll(
            ".setting-toggle"
        );


    const exposureScore =
        document.querySelector(
            "#exposure-score"
        );


    const exposureBar =
        document.querySelector(
            "#exposure-bar"
        );


    const exposureMessage =
        document.querySelector(
            "#exposure-message"
        );


    function updateExposure() {

        let totalRisk = 0;


        settingToggles.forEach(
            function (toggle) {

                if (
                    toggle.classList.contains(
                        "active"
                    )
                ) {

                    totalRisk += Number(
                        toggle.dataset.risk
                    );

                }

            }
        );


        if (exposureScore) {

            exposureScore.textContent =
                totalRisk +
                " / 10";

        }


        if (exposureBar) {

            exposureBar.style.width =
                (
                    totalRisk / 10
                ) *
                100 +
                "%";

        }


        if (exposureMessage) {

            if (totalRisk >= 7) {

                exposureMessage.textContent =
                    "Several selected settings increase demonstration exposure. Consider reviewing them.";

            }

            else if (totalRisk >= 4) {

                exposureMessage.textContent =
                    "Some selected settings could be reviewed to reduce unnecessary exposure.";

            }

            else {

                exposureMessage.textContent =
                    "The selected settings reduce unnecessary demonstration exposure.";

            }

        }


        updateAllSummaries();

    }


    settingToggles.forEach(
        function (toggle) {

            toggle.addEventListener(
                "click",
                function () {

                    toggle.classList.toggle(
                        "active"
                    );


                    const isActive =
                        toggle.classList.contains(
                            "active"
                        );


                    const onText =
                        toggle.dataset.on;


                    const offText =
                        toggle.dataset.off;


                    /*
                     * Keep the status text while
                     * preserving the indicator span.
                     */

                    toggle.childNodes.forEach(
                        function (node) {

                            if (
                                node.nodeType ===
                                Node.TEXT_NODE
                            ) {

                                node.textContent =
                                    isActive
                                        ? " " + onText
                                        : " " + offText;

                            }

                        }
                    );


                    if (
                        !Array.from(
                            toggle.childNodes
                        ).some(
                            node =>
                                node.nodeType ===
                                Node.TEXT_NODE &&
                                node.textContent.trim()
                        )
                    ) {

                        toggle.appendChild(
                            document.createTextNode(
                                " " +
                                (
                                    isActive
                                        ? onText
                                        : offText
                                )
                            )
                        );

                    }


                    updateExposure();


                    const parent =
                        toggle.parentElement;


                    const strong =
                        parent
                            ? parent.querySelector(
                                "strong"
                            )
                            : null;


                    saveInteraction({

                        activity:
                            "privacy-settings",

                        action:
                            "setting-changed",

                        result: {

                            setting:
                                strong
                                    ? strong.textContent.trim()
                                    : "Unknown setting",

                            enabled:
                                isActive,

                            exposure_score:
                                exposureScore
                                    ? exposureScore.textContent
                                    : "0 / 10"

                        }

                    });

                }
            );

        }
    );


    updateExposure();


    /* =====================================================
       ACCOUNT SECURITY EXPANDABLE TIPS
    ===================================================== */

    const securityPoints =
        document.querySelectorAll(
            ".security-point"
        );


    securityPoints.forEach(
        function (point) {

            point.addEventListener(
                "click",
                function () {

                    const wasActive =
                        point.classList.contains(
                            "active"
                        );


                    securityPoints.forEach(
                        function (other) {

                            other.classList.remove(
                                "active"
                            );

                        }
                    );


                    if (!wasActive) {

                        point.classList.add(
                            "active"
                        );

                    }


                    const strong =
                        point.querySelector(
                            "strong"
                        );


                    const tip =
                        strong
                            ? strong.textContent.trim()
                            : "Unknown security tip";


                    securityTipOpened.add(
                        tip
                    );


                    saveInteraction({

                        activity:
                            "account-security",

                        action:
                            "tip-opened",

                        result: {

                            tip:
                                tip,

                            tips_explored:
                                securityTipOpened.size

                        }

                    });

                }
            );

        }
    );


    /* =====================================================
       SECURITY AUDIT
    ===================================================== */

    const auditQuestions = [

        {

            question:
                "Do you use different passwords for important accounts?",

            yes:
                "Good habit. Different passwords reduce the impact if one account is compromised.",

            no:
                "Consider using different passwords for important accounts.",

            unsure:
                "Check your important accounts and avoid reusing the same password.",

            safe:
                "yes"

        },


        {

            question:
                "Have you enabled two-factor authentication where it is available?",

            yes:
                "Good. An additional verification step adds another layer of account protection.",

            no:
                "Consider enabling two-factor authentication on important accounts.",

            unsure:
                "Check the security settings of your important accounts.",

            safe:
                "yes"

        },


        {

            question:
                "Do you review devices or sessions connected to your accounts?",

            yes:
                "Good practice. Regular reviews can help you notice unfamiliar sessions.",

            no:
                "Consider checking active sessions periodically.",

            unsure:
                "Look for a 'Where you're logged in' or active sessions section.",

            safe:
                "yes"

        },


        {

            question:
                "Do you keep login and verification codes private?",

            yes:
                "Correct. Verification codes should remain private.",

            no:
                "Never share login or verification codes with another person.",

            unsure:
                "Treat verification codes as private account-security information.",

            safe:
                "yes"

        },


        {

            question:
                "Do you review app permissions before allowing access?",

            yes:
                "Good. Permissions should match what the app actually needs.",

            no:
                "Review unnecessary permissions and remove access you no longer need.",

            unsure:
                "Check the app's permission settings before granting access.",

            safe:
                "yes"

        },


        {

            question:
                "Do you review privacy settings from time to time?",

            yes:
                "Good habit. Privacy settings can be worth reviewing as platforms change.",

            no:
                "Consider making a regular privacy-settings review part of your routine.",

            unsure:
                "Open the privacy and security settings of your important accounts.",

            safe:
                "yes"

        }

    ];


    let currentAuditQuestion = 0;


    const auditQuestion =
        document.querySelector(
            "#audit-question"
        );


    const auditQuestionNumber =
        document.querySelector(
            ".audit-question-number"
        );


    const auditFeedback =
        document.querySelector(
            "#audit-feedback"
        );


    const auditNext =
        document.querySelector(
            "#audit-next"
        );


    const auditCount =
        document.querySelector(
            "#audit-count"
        );


    const auditProgressBar =
        document.querySelector(
            "#audit-progress-bar"
        );


    const auditResult =
        document.querySelector(
            "#audit-result"
        );


    const auditResultTitle =
        document.querySelector(
            "#audit-result-title"
        );


    const auditResultText =
        document.querySelector(
            "#audit-result-text"
        );


    const auditOptionButtons =
        document.querySelectorAll(
            ".audit-options button"
        );


    function loadAuditQuestion() {

        const question =
            auditQuestions[
                currentAuditQuestion
            ];


        if (auditQuestion) {

            auditQuestion.textContent =
                question.question;

        }


        if (auditQuestionNumber) {

            auditQuestionNumber.textContent =
                "CHECK " +
                (currentAuditQuestion + 1);

        }


        if (auditFeedback) {

            auditFeedback.classList.remove(
                "show"
            );


            auditFeedback.textContent =
                "";

        }


        if (auditNext) {

            auditNext.classList.remove(
                "show"
            );


            auditNext.textContent =
                currentAuditQuestion ===
                auditQuestions.length - 1
                    ? "View audit result ✓"
                    : "Next check →";

        }


        auditOptionButtons.forEach(
            function (button) {

                button.disabled =
                    false;


                button.classList.remove(
                    "selected"
                );

            }
        );


        if (auditCount) {

            auditCount.textContent =
                auditCompleted.size +
                " / " +
                auditQuestions.length;

        }


        if (auditProgressBar) {

            auditProgressBar.style.width =
                (
                    auditCompleted.size /
                    auditQuestions.length
                ) *
                100 +
                "%";

        }

    }


    auditOptionButtons.forEach(
        function (button) {

            button.addEventListener(
                "click",
                function () {

                    const answer =
                        button.dataset.auditAnswer;


                    const question =
                        auditQuestions[
                            currentAuditQuestion
                        ];


                    auditOptionButtons.forEach(
                        function (other) {

                            other.disabled =
                                true;


                            other.classList.remove(
                                "selected"
                            );

                        }
                    );


                    button.classList.add(
                        "selected"
                    );


                    auditCompleted.set(
                        currentAuditQuestion,
                        answer
                    );


                    let feedbackText;


                    if (
                        answer === "yes"
                    ) {

                        feedbackText =
                            question.yes;

                    }

                    else if (
                        answer === "no"
                    ) {

                        feedbackText =
                            question.no;

                    }

                    else {

                        feedbackText =
                            question.unsure;

                    }


                    if (auditFeedback) {

                        auditFeedback.textContent =
                            feedbackText;


                        auditFeedback.classList.add(
                            "show"
                        );

                    }


                    if (auditNext) {

                        auditNext.classList.add(
                            "show"
                        );

                    }


                    if (auditCount) {

                        auditCount.textContent =
                            auditCompleted.size +
                            " / " +
                            auditQuestions.length;

                    }


                    if (auditProgressBar) {

                        auditProgressBar.style.width =
                            (
                                auditCompleted.size /
                                auditQuestions.length
                            ) *
                            100 +
                            "%";

                    }


                    updateAllSummaries();


                    saveInteraction({

                        activity:
                            "security-audit",

                        action:
                            "question-answered",

                        result: {

                            question_number:
                                currentAuditQuestion + 1,

                            answer:
                                answer

                        }

                    });

                }
            );

        }
    );


    if (auditNext) {

        auditNext.addEventListener(
            "click",
            function () {

                if (
                    currentAuditQuestion <
                    auditQuestions.length - 1
                ) {

                    currentAuditQuestion++;

                    loadAuditQuestion();

                } else {

                    showAuditResult();

                }

            }
        );

    }


    function showAuditResult() {

        let yesCount = 0;

        let noCount = 0;

        let unsureCount = 0;


        auditCompleted.forEach(
            function (answer) {

                if (answer === "yes") {

                    yesCount++;

                }

                else if (answer === "no") {

                    noCount++;

                }

                else {

                    unsureCount++;

                }

            }
        );


        if (auditResult) {

            auditResult.classList.add(
                "show"
            );

        }


        if (
            auditResultTitle &&
            auditResultText
        ) {

            if (yesCount >= 5) {

                auditResultTitle.textContent =
                    "Strong security awareness";


                auditResultText.textContent =
                    "You reported several useful account-security habits. Keep reviewing them regularly.";

            }

            else if (yesCount >= 3) {

                auditResultTitle.textContent =
                    "Good foundation";


                auditResultText.textContent =
                    "You have several useful habits, with some areas that may be worth reviewing.";

            }

            else {

                auditResultTitle.textContent =
                    "Good place to improve";


                auditResultText.textContent =
                    "The audit identified several habits you can review to strengthen your account-security routine.";

            }

        }


        saveInteraction({

            activity:
                "security-audit",

            action:
                "audit-completed",

            result: {

                yes:
                    yesCount,

                no:
                    noCount,

                unsure:
                    unsureCount,

                total:
                    auditCompleted.size

            }

        });


        if (auditResult) {

            auditResult.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

        }

    }


    loadAuditQuestion();


    /* =====================================================
       FINAL CHALLENGE
    ===================================================== */

    const finalButtons =
        document.querySelectorAll(
            ".final-options button"
        );


    const finalFeedback =
        document.querySelector(
            "#final-feedback"
        );


    finalButtons.forEach(
        function (button) {

            button.addEventListener(
                "click",
                function () {

                    const answer =
                        button.dataset.final;


                    finalButtons.forEach(
                        function (other) {

                            other.classList.remove(
                                "selected"
                            );

                        }
                    );


                    button.classList.add(
                        "selected"
                    );


                    if (
                        answer === "send"
                    ) {

                        finalFeedback.textContent =
                            "Do not send it. Verification or login codes should remain private.";

                    }

                    else if (
                        answer === "refuse"
                    ) {

                        finalFeedback.textContent =
                            "Good decision. A verification code is intended to confirm access and should remain private.";

                    }

                    else {

                        finalFeedback.textContent =
                            "Good instinct. If a request seems unusual, verify the situation independently instead of sharing the code.";

                    }


                    finalFeedback.classList.add(
                        "show"
                    );


                    saveInteraction({

                        activity:
                            "final-safety-challenge",

                        action:
                            "answer-selected",

                        result: {

                            choice:
                                answer

                        }

                    });

                }
            );

        }
    );


    /* =====================================================
       SUMMARY / SNAPSHOT
    ===================================================== */

    function updateAllSummaries() {

        const privacyValue =
            privacyCorrect +
            " / 6";


        const postValue =
            discoveredDetails.size +
            " / 4";


        const decisionValue =
            decisionCompleted.size +
            " / 4";


        const auditValue =
            auditCompleted.size +
            " / 6";


        const settingsValue =
            exposureScore
                ? exposureScore.textContent
                : "0 / 10";


        const elements = {

            "summary-privacy":
                privacyValue,

            "summary-post":
                postValue,

            "summary-decisions":
                decisionValue,

            "summary-audit":
                auditValue,

            "snapshot-privacy":
                privacyValue,

            "snapshot-post":
                postValue,

            "snapshot-decisions":
                decisionValue,

            "snapshot-audit":
                auditValue,

            "snapshot-settings":
                settingsValue

        };


        Object.keys(elements)
            .forEach(function (id) {

                const element =
                    document.getElementById(id);


                if (element) {

                    element.textContent =
                        elements[id];

                }

            });

    }


    /* =====================================================
       MODULE OPENED
    ===================================================== */

    saveInteraction({

        activity:
            "module",

        action:
            "module-opened",

        result: {

            page:
                "social-media-safety",

            participant_present:
                !!participantData.participantId,

            participant_category:
                participantData.category ||
                null,

            age_group:
                participantData.ageGroup ||
                null

        }

    });


    updateAllSummaries();


});