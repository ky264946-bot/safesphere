document.addEventListener("DOMContentLoaded", () => {

    /* =====================================================
       PARTICIPANT / SESSION DATA
    ====================================================== */

    function getStoredObject(key) {
        try {
            return JSON.parse(localStorage.getItem(key) || "{}");
        } catch {
            return {};
        }
    }

    const participantData =
        getStoredObject("participantData");

    const legacyParticipantData =
        getStoredObject("safesphereParticipant");

    const participant =
        Object.keys(participantData).length
            ? participantData
            : legacyParticipantData;

    const participantId =
        participant.participantId ||
        participant.id ||
        "guest";

    const participantName =
        participant.name ||
        participant.fullName ||
        "Guest";

    const ageGroup =
        participant.ageGroup ||
        "";

    const category =
        participant.category ||
        "";

    const institution =
        participant.institution ||
        "";

    let sessionId =
        localStorage.getItem("safesphereSessionId");

    /*
       Keep the session connected to the current participant.
       This prevents a new participant from accidentally using
       the previous participant's session.
    */
    const expectedSessionId =
        participantId !== "guest"
            ? `participant-${participantId}`
            : null;

    if (
        !sessionId ||
        (
            expectedSessionId &&
            sessionId !== expectedSessionId
        )
    ) {
        sessionId =
            expectedSessionId ||
            `guest-${Date.now()}-${Math.random()
                .toString(36)
                .slice(2, 8)}`;

        localStorage.setItem(
            "safesphereSessionId",
            sessionId
        );
    }


    /* =====================================================
       BACKEND
    ====================================================== */

    const API_BASE_URL =
        "https://safesphere-backend-c0tp.onrender.com";


    /*
       Save only meaningful educational interactions.

       IMPORTANT:
       - participantId is sent separately.
       - Password values are NEVER stored.
       - Module opening is NOT tracked.
       - Individual audit answers are NOT tracked.
       - Completion-level results are tracked where appropriate.
    */

    async function saveInteraction(data) {

        try {

            const numericParticipantId =
                Number(participantId);

            if (
                !Number.isInteger(numericParticipantId) ||
                numericParticipantId <= 0
            ) {
                console.warn(
                    "SafeSphere interaction not saved: invalid participant ID."
                );

                return;
            }

            const payload = {
                participantId:
                    numericParticipantId,

                sessionId,

                name:
                    participantName || null,

                age:
                    null,

                module:
                    "Social Media Safety",

                activity:
                    data.activity || "",

                action:
                    data.action || "",

                result:
                    JSON.stringify({
                        ...(data.result || {}),
                        ageGroup,
                        category,
                        institution
                    })
            };

            const response =
                await fetch(
                    `${API_BASE_URL}/api/interactions`,
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body:
                            JSON.stringify(payload)
                    }
                );

            if (!response.ok) {

                console.warn(
                    "SafeSphere interaction could not be saved:",
                    response.status
                );

            }

        } catch (error) {

            console.warn(
                "SafeSphere interaction could not be saved:",
                error
            );

        }
    }


    /* =====================================================
       IMAGE FALLBACK
    ====================================================== */

    document
        .querySelectorAll("img")
        .forEach((img) => {

            img.addEventListener("error", () => {

                const parent =
                    img.parentElement;

                if (parent) {

                    parent.classList.add(
                        "image-fallback"
                    );

                }

            });

        });


    /* =====================================================
       MOBILE NAVIGATION
    ====================================================== */

    const mobileMenuButton =
        document.getElementById(
            "mobile-menu-button"
        );

    const moduleNavLinks =
        document.getElementById(
            "module-nav-links"
        );

    if (
        mobileMenuButton &&
        moduleNavLinks
    ) {

        mobileMenuButton.addEventListener(
            "click",
            () => {

                const isOpen =
                    moduleNavLinks.classList.toggle(
                        "open"
                    );

                mobileMenuButton.setAttribute(
                    "aria-expanded",
                    String(isOpen)
                );

            }
        );


        moduleNavLinks
            .querySelectorAll("a")
            .forEach((link) => {

                link.addEventListener(
                    "click",
                    () => {

                        moduleNavLinks
                            .classList
                            .remove("open");

                        mobileMenuButton
                            .setAttribute(
                                "aria-expanded",
                                "false"
                            );

                    }
                );

            });

    }


    /* =====================================================
       GLOBAL STATE
    ====================================================== */

    let privacyCorrect = 0;

    const privacyAnswered =
        new Set();

    const discoveredDetails =
        new Set();

    const decisionCompleted =
        new Set();

    const auditCompleted =
        new Map();

    const securityTipOpened =
        new Set();

    let passwordStrength = 0;

    let postPrivacyCompletionSaved = false;

    let securityAuditCompletionSaved = false;


    /* =====================================================
       PASSWORD CHECKER
    ====================================================== */

    const passwordInput =
        document.getElementById(
            "password-input"
        );

    const togglePassword =
        document.getElementById(
            "toggle-password"
        );

    const passwordStrengthText =
        document.getElementById(
            "password-strength"
        );

    const passwordStrengthBar =
        document.getElementById(
            "password-strength-bar"
        );

    const passwordStrengthMessage =
        document.getElementById(
            "password-strength-message"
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


        if (
            /(.)\1\1\1/.test(password) ||
            /1234|abcd|qwerty/i.test(password)
        ) {

            score -= 1;

        }


        score =
            Math.max(
                0,
                Math.min(5, score)
            );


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


        if (!password) {

            passwordStrength = 0;


            if (passwordStrengthText) {

                passwordStrengthText.textContent =
                    "Not checked";

            }


            if (passwordStrengthBar) {

                passwordStrengthBar.style.width =
                    "0%";

            }


            if (passwordStrengthMessage) {

                passwordStrengthMessage.textContent =
                    "Add a password to check its basic security characteristics.";

            }


            document
                .querySelectorAll(
                    "#password-rules [data-rule]"
                )
                .forEach((ruleElement) => {

                    ruleElement.classList
                        .remove("pass");


                    const icon =
                        ruleElement
                            .querySelector(
                                "span:first-child"
                            );


                    if (icon) {

                        icon.textContent =
                            "○";

                    }

                });


            return;

        }


        const result =
            evaluatePassword(password);


        passwordStrength =
            result.score;


        document
            .querySelectorAll(
                "#password-rules [data-rule]"
            )
            .forEach((ruleElement) => {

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
                        "span:first-child"
                    );


                if (icon) {

                    icon.textContent =
                        passed ? "✓" : "○";

                }

            });


        const labels = [

            "Very weak",
            "Weak",
            "Fair",
            "Good",
            "Strong",
            "Very strong"

        ];


        const messages = [

            "Try adding more variety and length.",
            "This password needs several improvements.",
            "You have some useful elements, but it can be stronger.",
            "Good start. A little more complexity can help.",
            "Strong password characteristics detected.",
            "Excellent. This sample meets all the basic checks."

        ];


        if (passwordStrengthText) {

            passwordStrengthText.textContent =
                labels[passwordStrength];

        }


        if (passwordStrengthBar) {

            passwordStrengthBar.style.width =
                `${(passwordStrength / 5) * 100}%`;

        }


        if (passwordStrengthMessage) {

            passwordStrengthMessage.textContent =
                messages[passwordStrength];

        }

    }


    if (passwordInput) {

        passwordInput.addEventListener(
            "input",
            updatePasswordChecker
        );


        /*
           Save only the password characteristics.
           The actual password is NEVER sent.
        */
        passwordInput.addEventListener(
            "blur",
            () => {

                const password =
                    passwordInput.value;

                if (!password) {
                    return;
                }


                const result =
                    evaluatePassword(password);


                saveInteraction({

                    activity:
                        "Password Checker",

                    action:
                        "checked",

                    result: {

                        strength:
                            result.score,

                        checksPassed:
                            Object.values(
                                result.rules
                            ).filter(Boolean).length,

                        lengthCategory:
                            password.length >= 12
                                ? "12+"
                                : password.length >= 8
                                    ? "8-11"
                                    : "under-8"

                    }

                });

            }
        );

    }


    if (
        togglePassword &&
        passwordInput
    ) {

        togglePassword.addEventListener(
            "click",
            () => {

                const showing =
                    passwordInput.type === "text";


                passwordInput.type =
                    showing
                        ? "password"
                        : "text";


                togglePassword.textContent =
                    showing
                        ? "Show"
                        : "Hide";


                togglePassword.setAttribute(
                    "aria-pressed",
                    String(!showing)
                );

            }
        );

    }


    /* =====================================================
       PASSWORD GENERATOR
    ====================================================== */

    const generatedPassword =
        document.getElementById(
            "generated-password"
        );

    const generatePasswordButton =
        document.getElementById(
            "generate-password"
        );

    const copyPasswordButton =
        document.getElementById(
            "copy-password"
        );

    const generatorStatus =
        document.getElementById(
            "generator-status"
        );


    function shuffleArray(array) {

        for (
            let i = array.length - 1;
            i > 0;
            i--
        ) {

            const j =
                Math.floor(
                    Math.random() * (i + 1)
                );


            [
                array[i],
                array[j]
            ] = [
                array[j],
                array[i]
            ];

        }


        return array;

    }


    function createPassword() {

        const upper =
            "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

        const lower =
            "abcdefghijklmnopqrstuvwxyz";

        const numbers =
            "0123456789";

        const special =
            "!@#$%^&*_-+=";


        const all =
            upper +
            lower +
            numbers +
            special;


        const characters = [

            upper[
                Math.floor(
                    Math.random() *
                    upper.length
                )
            ],

            lower[
                Math.floor(
                    Math.random() *
                    lower.length
                )
            ],

            numbers[
                Math.floor(
                    Math.random() *
                    numbers.length
                )
            ],

            special[
                Math.floor(
                    Math.random() *
                    special.length
                )
            ]

        ];


        while (
            characters.length < 16
        ) {

            characters.push(
                all[
                    Math.floor(
                        Math.random() *
                        all.length
                    )
                ]
            );

        }


        return shuffleArray(
            characters
        ).join("");

    }


    if (generatePasswordButton) {

        generatePasswordButton.addEventListener(
            "click",
            () => {

                const password =
                    createPassword();


                if (generatedPassword) {

                    generatedPassword.textContent =
                        password;

                }


                if (generatorStatus) {

                    generatorStatus.textContent =
                        "Generated locally in your browser.";

                }


                saveInteraction({

                    activity:
                        "Password Generator",

                    action:
                        "generated",

                    result: {

                        length:
                            16,

                        generated_locally:
                            true

                    }

                });

            }
        );

    }


    /*
       Copying a password is NOT recorded.
       The generated password itself is sensitive
       and is never sent to the backend.
    */

    if (copyPasswordButton) {

        copyPasswordButton.addEventListener(
            "click",
            async () => {

                const password =
                    generatedPassword
                        ? generatedPassword.textContent.trim()
                        : "";


                if (
                    !password ||
                    password === "Click generate"
                ) {

                    if (generatorStatus) {

                        generatorStatus.textContent =
                            "Generate a password first.";

                    }

                    return;

                }


                try {

                    if (
                        navigator.clipboard &&
                        navigator.clipboard.writeText
                    ) {

                        await navigator
                            .clipboard
                            .writeText(password);

                    } else {

                        const temporary =
                            document.createElement(
                                "textarea"
                            );


                        temporary.value =
                            password;


                        temporary.style.position =
                            "fixed";


                        temporary.style.opacity =
                            "0";


                        document.body.appendChild(
                            temporary
                        );


                        temporary.select();


                        document.execCommand(
                            "copy"
                        );


                        temporary.remove();

                    }


                    if (generatorStatus) {

                        generatorStatus.textContent =
                            "Password copied.";

                    }

                } catch (error) {

                    console.warn(
                        "Copy failed:",
                        error
                    );


                    if (generatorStatus) {

                        generatorStatus.textContent =
                            "Copy was blocked. You can select the password manually.";

                    }

                }

            }
        );

    }


    /* =====================================================
       PRIVACY CHECK
    ====================================================== */

    const privacyItems =
        document.querySelectorAll(
            ".privacy-item"
        );

    const privacyScore =
        document.getElementById(
            "privacy-score"
        );

    const privacyScoreBar =
        document.getElementById(
            "privacy-score-bar"
        );

    const privacyScoreMessage =
        document.getElementById(
            "privacy-score-message"
        );

    const privacyFeedbackTitle =
        document.getElementById(
            "privacy-feedback-title"
        );

    const privacyFeedbackText =
        document.getElementById(
            "privacy-feedback-text"
        );


    function updatePrivacyScore() {

        if (privacyScore) {

            privacyScore.textContent =
                `${privacyCorrect} / ${privacyItems.length}`;

        }


        if (privacyScoreBar) {

            const percentage =
                privacyItems.length
                    ? (
                        privacyCorrect /
                        privacyItems.length
                    ) * 100
                    : 0;


            privacyScoreBar.style.width =
                `${percentage}%`;

        }


        if (privacyScoreMessage) {

            if (privacyCorrect === 0) {

                privacyScoreMessage.textContent =
                    "Find all the information that deserves extra protection.";

            } else if (
                privacyCorrect <
                privacyItems.length
            ) {

                privacyScoreMessage.textContent =
                    `${privacyItems.length - privacyCorrect} more choice${
                        privacyItems.length - privacyCorrect === 1
                            ? ""
                            : "s"
                    } to review.`;

            } else {

                privacyScoreMessage.textContent =
                    "You identified all the information that should receive extra protection.";

            }

        }

    }


    privacyItems.forEach((item) => {

        item.addEventListener(
            "click",
            () => {

                const label =
                    item.querySelector(
                        "span:nth-child(2)"
                    )?.textContent
                    .trim();


                const shouldBePrivate =
                    item.dataset.private === "true";


                const alreadyAnswered =
                    privacyAnswered.has(label);


                if (
                    item.classList.contains(
                        "selected-private"
                    ) ||
                    item.classList.contains(
                        "selected-safe"
                    )
                ) {

                    item.classList.remove(
                        "selected-private",
                        "selected-safe"
                    );


                    return;

                }


                if (shouldBePrivate) {

                    item.classList.add(
                        "selected-private"
                    );


                    if (privacyFeedbackTitle) {

                        privacyFeedbackTitle.textContent =
                            "Good privacy choice";

                    }


                    if (privacyFeedbackText) {

                        privacyFeedbackText.textContent =
                            "This type of information is better kept private or shared only with trusted people.";

                    }

                } else {

                    item.classList.add(
                        "selected-safe"
                    );


                    if (privacyFeedbackTitle) {

                        privacyFeedbackTitle.textContent =
                            "Lower-risk information";

                    }


                    if (privacyFeedbackText) {

                        privacyFeedbackText.textContent =
                            "This is generally less sensitive, although context and how much you share still matter.";

                    }

                }


                if (!alreadyAnswered) {

                    privacyAnswered.add(label);

                    privacyCorrect++;

                    updatePrivacyScore();


                    saveInteraction({

                        activity:
                            "Privacy Check",

                        action:
                            "selected",

                        result: {

                            item:
                                label,

                            category:
                                item.dataset.category,

                            should_be_private:
                                shouldBePrivate,

                            completed_items:
                                privacyCorrect

                        }

                    });

                }

            }
        );

    });


    /* =====================================================
       POST REVEAL
    ====================================================== */

    const revealButtons =
        document.querySelectorAll(
            "[data-reveal]"
        );

    const revealCount =
        document.getElementById(
            "reveal-count"
        );

    const revealMessage =
        document.getElementById(
            "reveal-message"
        );

    const postComplete =
        document.getElementById(
            "post-complete"
        );


    function updateRevealResult() {

        const count =
            discoveredDetails.size;


        if (revealCount) {

            revealCount.textContent =
                count;

        }


        if (revealMessage) {

            if (count === 0) {

                revealMessage.textContent =
                    "Look carefully at the post.";

            } else if (count < 4) {

                revealMessage.textContent =
                    "Good catch. Look for the other details.";

            } else {

                revealMessage.textContent =
                    "You found all the details this post reveals.";

            }

        }


        if (postComplete) {

            postComplete.classList.toggle(
                "show",
                count === 4
            );

        }


        /*
           Save only when the complete activity
           has been discovered.
        */
        if (
            count === 4 &&
            !postPrivacyCompletionSaved
        ) {

            postPrivacyCompletionSaved =
                true;

            saveInteraction({

                activity:
                    "Post Privacy Check",

                action:
                    "completed",

                result: {

                    detailsFound:
                        count,

                    totalDetails:
                        4

                }

            });

        }

    }


    revealButtons.forEach((button) => {

        button.addEventListener(
            "click",
            () => {

                const detail =
                    button.dataset.reveal;


                const wasActive =
                    discoveredDetails.has(
                        detail
                    );


                if (wasActive) {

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


                updateRevealResult();

            }
        );

    });


    /* =====================================================
       PRIVACY DECISIONS
    ====================================================== */

    const decisionQuestion =
        document.getElementById(
            "decision-question"
        );

    const decisionOptions =
        document.getElementById(
            "decision-options"
        );

    const decisionFeedback =
        document.getElementById(
            "decision-feedback"
        );

    const nextDecision =
        document.getElementById(
            "next-decision"
        );

    const decisionNumber =
        document.getElementById(
            "decision-number"
        );

    const decisionProgressBar =
        document.getElementById(
            "decision-progress-bar"
        );


    const decisions = [

        {
            question:
                "Someone you do not know sends you a follow request.",

            options: [

                {
                    text:
                        "Check the profile before deciding",

                    value:
                        "check"
                },

                {
                    text:
                        "Ignore the request",

                    value:
                        "ignore"
                },

                {
                    text:
                        "Accept immediately",

                    value:
                        "accept"
                }

            ],

            correct: [
                "check",
                "ignore"
            ],

            feedback: {

                check:
                    "Checking who is behind a request before accepting can help you avoid unwanted connections.",

                ignore:
                    "Ignoring a request is also a safe option when you do not know or trust the person.",

                accept:
                    "Accepting an unknown request immediately can expose more of your profile to someone you do not know."

            }

        },


        {
            question:
                "Someone tags you in a public post showing your school or workplace.",

            options: [

                {
                    text:
                        "Review the tag before it appears on your profile",

                    value:
                        "review"
                },

                {
                    text:
                        "Leave it without checking",

                    value:
                        "leave"
                },

                {
                    text:
                        "Share it again",

                    value:
                        "share"
                }

            ],

            correct: [
                "review"
            ],

            feedback: {

                review:
                    "Reviewing tags gives you more control over what becomes associated with your profile.",

                leave:
                    "Leaving a public tag unchecked may reveal information you did not intend to highlight.",

                share:
                    "Sharing the post yourself increases its visibility rather than reducing the exposure."

            }

        },


        {
            question:
                "An app asks for your location even though the feature does not need it.",

            options: [

                {
                    text:
                        "Review the permission before allowing it",

                    value:
                        "review"
                },

                {
                    text:
                        "Allow it automatically",

                    value:
                        "allow"
                },

                {
                    text:
                        "Give the app every permission",

                    value:
                        "all"
                }

            ],

            correct: [
                "review"
            ],

            feedback: {

                review:
                    "Checking permissions before allowing access helps you decide whether the app actually needs the information.",

                allow:
                    "Automatically allowing unnecessary location access can expose more information than the feature requires.",

                all:
                    "Apps generally should not receive permissions they do not need."

            }

        },


        {
            question:
                "A photo you want to post contains another person's private information.",

            options: [

                {
                    text:
                        "Check the photo and remove the private information first",

                    value:
                        "check"
                },

                {
                    text:
                        "Post it because it is only a small detail",

                    value:
                        "post"
                },

                {
                    text:
                        "Tag the person so they can see it",

                    value:
                        "tag"
                }

            ],

            correct: [
                "check"
            ],

            feedback: {

                check:
                    "Checking the photo before posting helps protect someone else's privacy too.",

                post:
                    "A small visible detail can still reveal private information.",

                tag:
                    "Tagging the person does not make sharing their private information automatically appropriate."

            }

        }

    ];


    let currentDecision = 0;


    function renderDecision() {

        const decision =
            decisions[currentDecision];


        if (decisionQuestion) {

            decisionQuestion.textContent =
                decision.question;

        }


        if (decisionNumber) {

            decisionNumber.textContent =
                `Decision ${
                    currentDecision + 1
                } of ${
                    decisions.length
                }`;

        }


        if (decisionProgressBar) {

            decisionProgressBar.style.width =
                `${
                    (
                        (currentDecision + 1) /
                        decisions.length
                    ) * 100
                }%`;

        }


        if (decisionOptions) {

            decisionOptions.innerHTML = "";


            decision.options.forEach(
                (option) => {

                    const button =
                        document.createElement(
                            "button"
                        );


                    button.type =
                        "button";


                    button.textContent =
                        option.text;


                    button.dataset.value =
                        option.value;


                    decisionOptions.appendChild(
                        button
                    );

                }
            );

        }


        if (decisionFeedback) {

            decisionFeedback.textContent =
                "";

            decisionFeedback.classList
                .remove("show");

        }


        if (nextDecision) {

            nextDecision.classList
                .remove("show");

        }


        const buttons =
            decisionOptions
                ? decisionOptions
                    .querySelectorAll("button")
                : [];


        buttons.forEach((button) => {

            button.addEventListener(
                "click",
                () => {

                    const selected =
                        button.dataset.value;


                    const correct =
                        decision.correct
                            .includes(selected);


                    buttons.forEach(
                        (optionButton) => {

                            optionButton.disabled =
                                true;


                            if (
                                decision.correct
                                    .includes(
                                        optionButton
                                            .dataset
                                            .value
                                    )
                            ) {

                                optionButton.classList
                                    .add("correct");

                            }

                        }
                    );


                    if (!correct) {

                        button.classList.add(
                            "incorrect"
                        );

                    }


                    if (decisionFeedback) {

                        decisionFeedback.textContent =
                            decision.feedback[
                                selected
                            ] || "";

                        decisionFeedback.classList
                            .add("show");

                    }


                    decisionCompleted.add(
                        currentDecision
                    );


                    saveInteraction({

                        activity:
                            "Privacy Decision",

                        action:
                            "answered",

                        result: {

                            scenario:
                                currentDecision + 1,

                            selected,

                            correct

                        }

                    });


                    if (nextDecision) {

                        nextDecision.classList
                            .add("show");

                    }


                    updateAllSnapshots();

                }
            );

        });

    }


    if (nextDecision) {

        nextDecision.addEventListener(
            "click",
            () => {

                if (
                    currentDecision <
                    decisions.length - 1
                ) {

                    currentDecision++;

                    renderDecision();

                } else {

                    nextDecision.classList
                        .remove("show");


                    if (decisionFeedback) {

                        decisionFeedback.textContent =
                            "You have completed all four privacy decision scenarios.";

                        decisionFeedback.classList
                            .add("show");

                    }

                }

            }
        );

    }


    renderDecision();


    /* =====================================================
       PRIVACY SETTINGS
    ====================================================== */

    const settingToggles =
        document.querySelectorAll(
            ".setting-toggle"
        );

    const exposureScore =
        document.getElementById(
            "exposure-score"
        );

    const exposureBar =
        document.getElementById(
            "exposure-bar"
        );

    const exposureMessage =
        document.getElementById(
            "exposure-message"
        );


    function updateExposure() {

        let totalRisk = 0;


        settingToggles.forEach(
            (toggle) => {

                if (
                    toggle.classList.contains(
                        "active"
                    )
                ) {

                    totalRisk += Number(
                        toggle.dataset.risk || 0
                    );

                }

            }
        );


        totalRisk =
            Math.max(
                0,
                Math.min(10, totalRisk)
            );


        if (exposureScore) {

            exposureScore.textContent =
                `${totalRisk} / 10`;

        }


        if (exposureBar) {

            exposureBar.style.width =
                `${(totalRisk / 10) * 100}%`;

        }


        if (exposureMessage) {

            if (totalRisk >= 7) {

                exposureMessage.textContent =
                    "Several selected settings increase your exposure.";

            } else if (totalRisk >= 4) {

                exposureMessage.textContent =
                    "Some selected settings could be reviewed.";

            } else {

                exposureMessage.textContent =
                    "Your selected settings reduce unnecessary exposure.";

            }

        }


        updateAllSnapshots();

        return totalRisk;

    }


    settingToggles.forEach(
        (toggle) => {

            toggle.addEventListener(
                "click",
                () => {

                    const nowActive =
                        toggle.classList.toggle(
                            "active"
                        );


                    toggle.setAttribute(
                        "aria-pressed",
                        String(nowActive)
                    );


                    const statusText =
                        toggle.querySelector(
                            "b"
                        );


                    if (statusText) {

                        statusText.textContent =
                            nowActive
                                ? toggle.dataset.on
                                : toggle.dataset.off;

                    }


                    const score =
                        updateExposure();


                    saveInteraction({

                        activity:
                            "Privacy Settings",

                        action:
                            "changed",

                        result: {

                            setting:
                                toggle.dataset.setting,

                            enabled:
                                nowActive,

                            exposureScore:
                                score

                        }

                    });

                }
            );

        }
    );


    /* =====================================================
       ACCOUNT SECURITY TIPS
    ====================================================== */

    const securityPoints =
        document.querySelectorAll(
            ".security-point"
        );


    securityPoints.forEach(
        (point, index) => {

            point.addEventListener(
                "click",
                () => {

                    const wasActive =
                        point.classList.contains(
                            "active"
                        );


                    securityPoints.forEach(
                        (otherPoint) => {

                            otherPoint.classList
                                .remove("active");

                        }
                    );


                    if (!wasActive) {

                        point.classList.add(
                            "active"
                        );


                        securityTipOpened.add(
                            index
                        );


                        saveInteraction({

                            activity:
                                "Account Security Tips",

                            action:
                                "opened",

                            result: {

                                tip:
                                    index + 1

                            }

                        });

                    }

                }
            );

        }
    );


    /* =====================================================
       SECURITY AUDIT
    ====================================================== */

    const auditQuestions = [

        {
            question:
                "Do you use a different password for important accounts?",

            yes:
                "Using unique passwords reduces the impact of a compromised account.",

            no:
                "Using different passwords for important accounts can reduce the risk of reused credentials.",

            unsure:
                "Consider checking whether your important accounts use unique passwords."
        },


        {
            question:
                "Do you use two-factor authentication on important accounts?",

            yes:
                "Two-factor authentication provides an additional verification step.",

            no:
                "Consider enabling two-factor authentication where it is available.",

            unsure:
                "Check the security settings of important accounts for two-factor authentication."
        },


        {
            question:
                "Do you review active sessions or logged-in devices?",

            yes:
                "Regular reviews can help you notice unfamiliar sessions.",

            no:
                "Checking active sessions can help identify devices you no longer recognise.",

            unsure:
                "Look for a security or active-sessions section in your account settings."
        },


        {
            question:
                "Would you refuse to share a login or verification code?",

            yes:
                "Login and verification codes should remain private.",

            no:
                "Verification codes should not be shared with other people.",

            unsure:
                "Treat login and verification codes as private account information."
        },


        {
            question:
                "Do you check links before entering your login details?",

            yes:
                "Checking links can help you avoid suspicious or misleading login pages.",

            no:
                "Check the website and link carefully before entering account details.",

            unsure:
                "Pause and verify the destination before entering login information."
        },


        {
            question:
                "Do you review app permissions before granting access?",

            yes:
                "Reviewing permissions helps limit unnecessary access to information.",

            no:
                "Consider checking what information each app actually needs.",

            unsure:
                "Look at your device's app permissions and review unnecessary access."
        }

    ];


    const auditCount =
        document.getElementById(
            "audit-count"
        );

    const auditProgressBar =
        document.getElementById(
            "audit-progress-bar"
        );

    const auditQuestionNumber =
        document.getElementById(
            "audit-question-number"
        );

    const auditQuestion =
        document.getElementById(
            "audit-question"
        );

    const auditFeedback =
        document.getElementById(
            "audit-feedback"
        );

    const auditNext =
        document.getElementById(
            "audit-next"
        );

    const auditResult =
        document.getElementById(
            "audit-result"
        );

    const auditResultTitle =
        document.getElementById(
            "audit-result-title"
        );

    const auditResultText =
        document.getElementById(
            "audit-result-text"
        );


    let currentAuditQuestion = 0;


    function renderAuditQuestion() {

        const question =
            auditQuestions[
                currentAuditQuestion
            ];


        if (auditQuestionNumber) {

            auditQuestionNumber.textContent =
                `QUESTION ${
                    String(
                        currentAuditQuestion + 1
                    ).padStart(2, "0")
                }`;

        }


        if (auditQuestion) {

            auditQuestion.textContent =
                question.question;

        }


        if (auditFeedback) {

            auditFeedback.textContent =
                "";

            auditFeedback.classList
                .remove("show");

        }


        if (auditNext) {

            auditNext.classList
                .remove("show");

        }


        document
            .querySelectorAll(
                ".audit-options button"
            )
            .forEach((button) => {

                button.disabled = false;

                button.classList.remove(
                    "selected"
                );

            });

    }


    function updateAuditProgress() {

        const completed =
            auditCompleted.size;


        if (auditCount) {

            auditCount.textContent =
                `${completed} / ${auditQuestions.length}`;

        }


        if (auditProgressBar) {

            auditProgressBar.style.width =
                `${
                    (
                        completed /
                        auditQuestions.length
                    ) * 100
                }%`;

        }

    }


    document
        .querySelectorAll(
            ".audit-options button"
        )
        .forEach((button) => {

            button.addEventListener(
                "click",
                () => {

                    const answer =
                        button.dataset.answer;


                    const question =
                        auditQuestions[
                            currentAuditQuestion
                        ];


                    document
                        .querySelectorAll(
                            ".audit-options button"
                        )
                        .forEach(
                            (option) => {

                                option.disabled =
                                    true;

                            }
                        );


                    button.classList.add(
                        "selected"
                    );


                    auditCompleted.set(
                        currentAuditQuestion,
                        answer
                    );


                    if (auditFeedback) {

                        auditFeedback.textContent =
                            question[answer];

                        auditFeedback.classList
                            .add("show");

                    }


                    updateAuditProgress();


                    /*
                       Individual audit answers are
                       intentionally NOT saved.

                       Only the final audit result
                       is saved when all questions
                       are completed.
                    */


                    if (
                        currentAuditQuestion <
                        auditQuestions.length - 1
                    ) {

                        if (auditNext) {

                            auditNext.classList
                                .add("show");

                        }

                    } else {

                        finishAudit();

                    }


                    updateAllSnapshots();

                }
            );

        });


    if (auditNext) {

        auditNext.addEventListener(
            "click",
            () => {

                if (
                    currentAuditQuestion <
                    auditQuestions.length - 1
                ) {

                    currentAuditQuestion++;

                    renderAuditQuestion();

                }

            }
        );

    }


    function finishAudit() {

        let yesCount = 0;


        auditCompleted.forEach(
            (answer) => {

                if (answer === "yes") {

                    yesCount++;

                }

            }
        );


        if (auditResult) {

            auditResult.classList.add(
                "show"
            );

        }


        if (auditResultTitle) {

            if (yesCount >= 5) {

                auditResultTitle.textContent =
                    "Strong security awareness";

            } else if (yesCount >= 3) {

                auditResultTitle.textContent =
                    "Good foundation";

            } else {

                auditResultTitle.textContent =
                    "A good place to improve";

            }

        }


        if (auditResultText) {

            auditResultText.textContent =
                `You answered yes to ${yesCount} of ${auditQuestions.length} security habits. Use the answers you marked no or not sure as areas to review.`;

        }


        if (auditNext) {

            auditNext.classList
                .remove("show");

        }


        if (!securityAuditCompletionSaved) {

            securityAuditCompletionSaved =
                true;


            saveInteraction({

                activity:
                    "Security Audit",

                action:
                    "completed",

                result: {

                    yesCount,

                    total:
                        auditQuestions.length

                }

            });

        }


        updateAllSnapshots();

    }


    renderAuditQuestion();

    updateAuditProgress();


    /* =====================================================
       FINAL CHALLENGE
    ====================================================== */

    const finalFeedback =
        document.getElementById(
            "final-feedback"
        );

    const finalButtons =
        document.querySelectorAll(
            "[data-final]"
        );


    finalButtons.forEach(
        (button) => {

            button.addEventListener(
                "click",
                () => {

                    const choice =
                        button.dataset.final;


                    finalButtons.forEach(
                        (item) => {

                            item.classList
                                .remove("selected");

                        }
                    );


                    button.classList.add(
                        "selected"
                    );


                    if (!finalFeedback) {
                        return;
                    }


                    if (choice === "send") {

                        finalFeedback.textContent =
                            "Do not send it. Verification or login codes should remain private.";

                    } else if (
                        choice === "refuse"
                    ) {

                        finalFeedback.textContent =
                            "Good decision. Login and verification codes should not be shared.";

                    } else {

                        finalFeedback.textContent =
                            "Good instinct. If someone asks for a code, pause and verify the request through a trusted method.";

                    }


                    finalFeedback.classList.add(
                        "show"
                    );


                    saveInteraction({

                        activity:
                            "Final Safety Challenge",

                        action:
                            "answered",

                        result: {

                            choice

                        }

                    });

                }
            );

        }
    );


    /* =====================================================
       SAFETY SNAPSHOT
       ONLY ONE FINAL SCORE SYSTEM
    ====================================================== */

    const snapshotPrivacy =
        document.getElementById(
            "snapshot-privacy"
        );

    const snapshotPost =
        document.getElementById(
            "snapshot-post"
        );

    const snapshotDecisions =
        document.getElementById(
            "snapshot-decisions"
        );

    const snapshotAudit =
        document.getElementById(
            "snapshot-audit"
        );

    const snapshotSettings =
        document.getElementById(
            "snapshot-settings"
        );


    function updateAllSnapshots() {

        if (snapshotPrivacy) {

            snapshotPrivacy.textContent =
                `${privacyCorrect} / ${privacyItems.length}`;

        }


        if (snapshotPost) {

            snapshotPost.textContent =
                `${discoveredDetails.size} / 4`;

        }


        if (snapshotDecisions) {

            snapshotDecisions.textContent =
                `${decisionCompleted.size} / ${decisions.length}`;

        }


        if (snapshotAudit) {

            snapshotAudit.textContent =
                `${auditCompleted.size} / ${auditQuestions.length}`;

        }


        if (snapshotSettings) {

            let totalRisk = 0;


            settingToggles.forEach(
                (toggle) => {

                    if (
                        toggle.classList.contains(
                            "active"
                        )
                    ) {

                        totalRisk += Number(
                            toggle.dataset.risk || 0
                        );

                    }

                }
            );


            totalRisk =
                Math.max(
                    0,
                    Math.min(10, totalRisk)
                );


            snapshotSettings.textContent =
                `${totalRisk} / 10`;

        }

    }


    /* =====================================================
       MODULE OPENED
       NOT SAVED
    ====================================================== */

    /*
       The module opening itself is intentionally
       not recorded. Only meaningful activities
       are sent to the database.
    */


    /* =====================================================
       INITIAL UI UPDATE
    ====================================================== */

    updatePasswordChecker();

    updatePrivacyScore();

    updateRevealResult();

    updateExposure();

    updateAllSnapshots();

});