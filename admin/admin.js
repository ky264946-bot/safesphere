/* =====================================================
   SAFESPHERE ADMIN
   ADMIN DASHBOARD JAVASCRIPT
===================================================== */


const API_BASE =
    "https://safesphere-backend-c0tp.onrender.com";


/* =====================================================
   STATE
===================================================== */

let dashboardData = null;

let participantsData = [];
let quizResultsData = [];
let interactionsData = [];


/* =====================================================
   DOM HELPERS
===================================================== */

function $(id) {

    return document.getElementById(id);

}


function escapeHTML(value) {

    if (value === null || value === undefined) {

        return "";

    }


    return String(value)

        .replace(/&/g, "&amp;")

        .replace(/</g, "&lt;")

        .replace(/>/g, "&gt;")

        .replace(/"/g, "&quot;")

        .replace(/'/g, "&#039;");

}


/* =====================================================
   SESSION
===================================================== */

function getAdminToken() {

    return sessionStorage.getItem(
        "safeSphereAdminToken"
    );

}


function saveAdminToken(token) {

    sessionStorage.setItem(
        "safeSphereAdminToken",
        token
    );

}


function clearAdminToken() {

    sessionStorage.removeItem(
        "safeSphereAdminToken"
    );

}


/* =====================================================
   API REQUEST
===================================================== */

async function apiRequest(
    endpoint,
    options = {}
) {

    const token =
        getAdminToken();


    const headers = {

        ...(options.headers || {})

    };


    if (
        options.body &&
        !headers["Content-Type"]
    ) {

        headers["Content-Type"] =
            "application/json";

    }


    if (token) {

        headers.Authorization =
            `Bearer ${token}`;

    }


    const response =
        await fetch(
            `${API_BASE}${endpoint}`,
            {
                ...options,
                headers
            }
        );


    let data = null;


    try {

        data = await response.json();

    } catch (error) {

        data = null;

    }


    if (
        response.status === 401 &&
        endpoint !== "/api/admin/login"
    ) {

        clearAdminToken();

        showLogin();

        throw new Error(
            "Admin session expired."
        );

    }


    if (!response.ok) {

        throw new Error(

            data?.message ||
            `Request failed with status ${response.status}`

        );

    }


    return data;

}


/* =====================================================
   LOGIN
===================================================== */

async function handleLogin(event) {

    event.preventDefault();


    const username =
        $("adminUsername").value.trim();


    const password =
        $("adminPassword").value;


    const loginButton =
        $("loginButton");


    const loginError =
        $("loginError");


    loginError.textContent = "";


    if (!username || !password) {

        loginError.textContent =
            "Please enter both username and password.";

        return;

    }


    loginButton.disabled = true;

    loginButton.textContent =
        "Signing in...";


    try {

        const data =
            await apiRequest(
                "/api/admin/login",
                {
                    method: "POST",
                    body: JSON.stringify({
                        username,
                        password
                    })
                }
            );


        if (
            !data.success ||
            !data.token
        ) {

            throw new Error(
                "Invalid login response."
            );

        }


        saveAdminToken(data.token);


        $("adminPassword").value = "";


        showAdminApp();


        await loadDashboard();


    } catch (error) {

        console.error(
            "Admin login error:",
            error
        );


        loginError.textContent =
            error.message ||
            "Unable to sign in.";

    } finally {

        loginButton.disabled = false;

        loginButton.textContent =
            "Sign In";

    }

}


/* =====================================================
   SHOW LOGIN
===================================================== */

function showLogin() {

    $("loginScreen")
        .classList.remove("hidden");


    $("adminApp")
        .classList.add("hidden");

}


/* =====================================================
   SHOW ADMIN APP
===================================================== */

function showAdminApp() {

    $("loginScreen")
        .classList.add("hidden");


    $("adminApp")
        .classList.remove("hidden");

}


/* =====================================================
   LOGOUT
===================================================== */

async function logout() {

    try {

        if (getAdminToken()) {

            await apiRequest(
                "/api/admin/logout",
                {
                    method: "POST"
                }
            );

        }

    } catch (error) {

        console.warn(
            "Logout request failed:",
            error
        );

    }


    clearAdminToken();

    dashboardData = null;

    showLogin();

}


/* =====================================================
   CONNECTION STATUS
===================================================== */

async function checkConnection() {

    const status =
        $("connectionStatus");


    status.className =
        "status-badge checking";


    status.textContent =
        "Checking connection...";


    try {

        const response =
            await fetch(
                `${API_BASE}/`,
                {
                    method: "GET"
                }
            );


        if (!response.ok) {

            throw new Error(
                "Backend unavailable"
            );

        }


        status.className =
            "status-badge connected";


        status.textContent =
            "Backend connected";


    } catch (error) {

        console.error(
            "Backend connection error:",
            error
        );


        status.className =
            "status-badge error";


        status.textContent =
            "Backend unavailable";

    }

}


/* =====================================================
   LOAD DASHBOARD
===================================================== */

async function loadDashboard() {

    await checkConnection();


    try {

        const data =
            await apiRequest(
                "/api/admin/dashboard"
            );


        dashboardData =
            data.dashboard;


        renderDashboard();


        await Promise.all([
            loadParticipants(),
            loadQuizResults(),
            loadInteractions()
        ]);


    } catch (error) {

        console.error(
            "Dashboard loading error:",
            error
        );


        if (
            error.message ===
            "Admin session expired."
        ) {

            return;

        }


        showDashboardError(
            error.message
        );

    }

}


/* =====================================================
   DASHBOARD RENDER
===================================================== */

function renderDashboard() {

    if (!dashboardData) {

        return;

    }


    const totalParticipants =
        Number(
            dashboardData.totalParticipants
        ) || 0;


    const totalInteractions =
        Number(
            dashboardData.totalInteractions
        ) || 0;


    const totalQuizResults =
        Number(
            dashboardData.totalQuizResults
        ) || 0;


    $("totalParticipants").textContent =
        totalParticipants;


    $("totalInteractions").textContent =
        totalInteractions;


    $("totalQuizResults").textContent =
        totalQuizResults;


    $("analyticsParticipants").textContent =
        totalParticipants;


    $("analyticsInteractions").textContent =
        totalInteractions;


    $("analyticsQuiz").textContent =
        totalQuizResults;


    renderModuleActivity(
        dashboardData.modules || []
    );


    renderCategoryActivity(
        dashboardData.categories || []
    );


    renderRecentQuizResults(
        dashboardData.recentQuizResults || []
    );


    renderAnalyticsBars(
        "analyticsModules",
        dashboardData.modules || []
    );


    renderAnalyticsBars(
        "analyticsCategories",
        dashboardData.categories || []
    );

}


/* =====================================================
   MODULE ACTIVITY
===================================================== */

function renderModuleActivity(modules) {

    const container =
        $("moduleActivity");


    if (!modules.length) {

        container.innerHTML =
            `<div class="empty-state">
                No module activity recorded yet.
            </div>`;

        return;

    }


    container.innerHTML =
        modules.map(module => `

            <div class="module-row">

                <span class="module-name">
                    ${escapeHTML(module.module)}
                </span>

                <span class="module-count">
                    ${Number(module.total) || 0}
                </span>

            </div>

        `).join("");

}


/* =====================================================
   CATEGORY ACTIVITY
===================================================== */

function renderCategoryActivity(categories) {

    const container =
        $("categoryActivity");


    if (!categories.length) {

        container.innerHTML =
            `<div class="empty-state">
                No participant categories recorded yet.
            </div>`;

        return;

    }


    container.innerHTML =
        categories.map(category => `

            <div class="module-row">

                <span class="module-name">
                    ${escapeHTML(category.category)}
                </span>

                <span class="module-count">
                    ${Number(category.total) || 0}
                </span>

            </div>

        `).join("");

}


/* =====================================================
   RECENT QUIZ RESULTS
===================================================== */

function renderRecentQuizResults(results) {

    const tbody =
        $("recentQuizTable");


    if (!results.length) {

        tbody.innerHTML = `

            <tr>

                <td
                    colspan="5"
                    class="table-message"
                >
                    No quiz results recorded yet.
                </td>

            </tr>

        `;

        return;

    }


    tbody.innerHTML =
        results.map(result => `

            <tr>

                <td>
                    ${escapeHTML(result.name)}
                </td>

                <td>

                    <span class="score-badge">

                        ${Number(result.score) || 0}

                    </span>

                </td>

                <td>
                    ${Number(result.correct_answers) || 0}
                    /
                    ${Number(result.total_questions) || 0}
                </td>

                <td>
                    ${formatTime(result.time_taken)}
                </td>

                <td class="date-cell">
                    ${formatDate(result.created_at)}
                </td>

            </tr>

        `).join("");

}


/* =====================================================
   PARTICIPANTS
===================================================== */

async function loadParticipants() {

    hideParticipantDetails();

    try {

        const data =
            await apiRequest(
                "/api/admin/participants"
            );


        const participants =
            data.participants || [];


        participantsData = participants;


        $("participantCount").textContent =
            participants.length;


        renderParticipants(
            participants
        );


    } catch (error) {

        console.error(
            "Participants error:",
            error
        );


        $("participantsTable").innerHTML = `

            <tr>

                <td
                    colspan="6"
                    class="table-message"
                >
                    Unable to load participants.
                </td>

            </tr>

        `;

    }

}


function renderParticipants(participants) {

    const tbody =
        $("participantsTable");


    if (!participants.length) {

        tbody.innerHTML = `

            <tr>

                <td
                    colspan="6"
                    class="table-message"
                >
                    No participants registered yet.
                </td>

            </tr>

        `;

        return;

    }


    tbody.innerHTML =
        participants.map(participant => `

            <tr>

                <td>
                    ${Number(
                        participant.participant_id
                    ) || "—"}
                </td>

                <td>
                    <button
                        type="button"
                        class="participant-link"
                        data-participant-id="${Number(
                            participant.participant_id
                        ) || ""}"
                    >
                        ${escapeHTML(
                            participant.name
                        )}
                    </button>
                </td>

                <td>
                    ${escapeHTML(
                        participant.age_group
                    )}
                </td>

                <td>
                    ${escapeHTML(
                        participant.category
                    )}
                </td>

                <td>
                    ${escapeHTML(
                        participant.institution ||
                        "—"
                    )}
                </td>

                <td class="date-cell">
                    ${formatDate(
                        participant.created_at
                    )}
                </td>

            </tr>

        `).join("");

}


/* =====================================================
   PARTICIPANT DETAILS
===================================================== */

function showParticipantDetails(participantId) {

    const numericId = Number(participantId);

    if (
        !Number.isInteger(numericId) ||
        numericId <= 0
    ) {
        return;
    }


    const participant =
        participantsData.find(
            item =>
                Number(item.participant_id) ===
                numericId
        );


    if (!participant) {

        console.error(
            "Participant not found:",
            numericId
        );

        return;

    }


    const participantInteractions =
        interactionsData
            .filter(
                item =>
                    Number(item.participant_id) ===
                    numericId
            )
            .sort(
                (a, b) =>
                    new Date(b.created_at) -
                    new Date(a.created_at)
            );


    const participantQuizResults =
        quizResultsData
            .filter(
                item =>
                    Number(item.participant_id) ===
                    numericId
            )
            .sort(
                (a, b) =>
                    new Date(b.created_at) -
                    new Date(a.created_at)
            );


    $("participantDetailsTitle").textContent =
        participant.name || "Participant";


    $("participantDetailsMeta").textContent =
        `${participant.category || "Participant"} · ${
            participant.age_group ||
            "Age group not provided"
        }${
            participant.institution
                ? ` · ${participant.institution}`
                : ""
        }`;


    $("detailParticipantId").textContent =
        `#${numericId}`;


    $("detailInteractionCount").textContent =
        participantInteractions.length;


    $("detailQuizCount").textContent =
        participantQuizResults.length;


    $("detailInteractionBadge").textContent =
        participantInteractions.length;


    $("detailQuizBadge").textContent =
        participantQuizResults.length;


    const latestQuiz =
        participantQuizResults[0];


    $("detailLatestScore").textContent =
        latestQuiz
            ? `${Number(latestQuiz.score) || 0}/${
                Number(latestQuiz.total_questions) || 0
            }`
            : "—";


    renderParticipantInteractions(
        participantInteractions
    );


    renderParticipantQuizResults(
        participantQuizResults
    );


    $("participantDetails")
        .classList.remove("hidden");


    $("participantDetails")
        .scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

}


function hideParticipantDetails() {

    $("participantDetails")
        .classList.add("hidden");

}


function renderParticipantInteractions(
    interactions
) {

    const tbody =
        $("participantInteractionsTable");


    if (!interactions.length) {

        tbody.innerHTML = `

            <tr>

                <td
                    colspan="4"
                    class="table-message"
                >
                    No activity recorded
                    for this participant yet.
                </td>

            </tr>

        `;

        return;

    }


    tbody.innerHTML =
        interactions.map(interaction => `

            <tr>

                <td>
                    ${escapeHTML(
                        interaction.module ||
                        "—"
                    )}
                </td>

                <td>
                    ${escapeHTML(
                        interaction.activity ||
                        "—"
                    )}
                </td>

                <td>
                    ${escapeHTML(
                        interaction.action ||
                        "—"
                    )}
                </td>

                <td class="date-cell">
                    ${formatDate(
                        interaction.created_at
                    )}
                </td>

            </tr>

        `).join("");

}


function renderParticipantQuizResults(results) {

    const tbody =
        $("participantQuizTable");


    if (!results.length) {

        tbody.innerHTML = `

            <tr>

                <td
                    colspan="4"
                    class="table-message"
                >
                    No quiz result recorded
                    for this participant yet.
                </td>

            </tr>

        `;

        return;

    }


    tbody.innerHTML =
        results.map(result => `

            <tr>

                <td>
                    <span class="score-badge">
                        ${Number(result.score) || 0}/${
                            Number(result.total_questions) || 0
                        }
                    </span>
                </td>

                <td>
                    ${Number(result.correct_answers) || 0}
                </td>

                <td>
                    ${formatTime(result.time_taken)}
                </td>

                <td class="date-cell">
                    ${formatDate(
                        result.created_at
                    )}
                </td>

            </tr>

        `).join("");

}


/* =====================================================
   QUIZ RESULTS
===================================================== */

async function loadQuizResults() {

    try {

        const data =
            await apiRequest(
                "/api/admin/quiz-results"
            );


        const results =
            data.quizResults || [];


        quizResultsData = results;


        $("quizCount").textContent =
            results.length;


        renderQuizResults(
            results
        );


    } catch (error) {

        console.error(
            "Quiz results error:",
            error
        );


        $("quizResultsTable").innerHTML = `

            <tr>

                <td
                    colspan="7"
                    class="table-message"
                >
                    Unable to load quiz results.
                </td>

            </tr>

        `;

    }

}


function renderQuizResults(results) {

    const tbody =
        $("quizResultsTable");


    if (!results.length) {

        tbody.innerHTML = `

            <tr>

                <td
                    colspan="7"
                    class="table-message"
                >
                    No quiz results recorded yet.
                </td>

            </tr>

        `;

        return;

    }


    tbody.innerHTML =
        results.map(result => `

            <tr>

                <td>
                    ${Number(result.id) || "—"}
                </td>

                <td>

                    <strong>
                        ${escapeHTML(result.name)}
                    </strong>

                    <br>

                    <small>
                        Participant #${Number(
                            result.participant_id
                        ) || "—"}
                    </small>

                </td>

                <td>

                    <span class="score-badge">

                        ${Number(result.score) || 0}

                    </span>

                </td>

                <td>
                    ${Number(result.correct_answers) || 0}
                </td>

                <td>
                    ${Number(result.total_questions) || 0}
                </td>

                <td>
                    ${formatTime(result.time_taken)}
                </td>

                <td class="date-cell">
                    ${formatDate(result.created_at)}
                </td>

            </tr>

        `).join("");

}


/* =====================================================
   INTERACTIONS
===================================================== */

async function loadInteractions() {

    try {

        const data =
            await apiRequest(
                "/api/admin/interactions?limit=500"
            );


        const interactions =
            data.interactions || [];


        /*
         * IMPORTANT:
         * Keep every backend interaction in memory.
         * Nothing is deleted or modified here.
         */
        interactionsData = interactions;


        /*
         * This remains the REAL backend interaction count.
         */
        $("interactionCount").textContent =
            interactions.length;


        renderInteractions(
            interactions
        );


    } catch (error) {

        console.error(
            "Interactions error:",
            error
        );


        $("interactionsExplorer").innerHTML = `

            <div class="table-message">
                Unable to load interactions.
            </div>

        `;

    }

}


/* =====================================================
   INTERACTION EXPLORER
   DISPLAY HELPERS
===================================================== */

/*
 * These are technical/system completion records.
 *
 * IMPORTANT:
 * They are NOT deleted from the database.
 * They are simply excluded from the learning-activity
 * Explorer so that "Most Engaging Activity" represents
 * meaningful participant activities.
 */
function isExplorerSystemActivity(activityName) {

    const value =
        String(activityName || "")
            .trim()
            .toLowerCase();


    const systemActivities = new Set([

        "tool completion",

        "digital footprint module",

        "scam-module",

        "scam module",

        "resources"

    ]);


    return systemActivities.has(value);

}


/* =====================================================
   MODULE DISPLAY
===================================================== */

function getModuleDisplay(moduleName) {

    const value =
        String(moduleName || "")
            .trim()
            .toLowerCase();


    const modules = {

        "home": {
            name: "Home",
            icon: "🏠",
            theme: "home"
        },

        "homepage": {
            name: "Home",
            icon: "🏠",
            theme: "home"
        },

        "social-media-safety": {
            name: "Social Media Safety",
            icon: "🛡️",
            theme: "safety"
        },

        "social media safety": {
            name: "Social Media Safety",
            icon: "🛡️",
            theme: "safety"
        },

        "safety": {
            name: "Social Media Safety",
            icon: "🛡️",
            theme: "safety"
        },

        "digital-footprint": {
            name: "Digital Footprint",
            icon: "👣",
            theme: "footprint"
        },

        "digital footprint": {
            name: "Digital Footprint",
            icon: "👣",
            theme: "footprint"
        },

        "footprint": {
            name: "Digital Footprint",
            icon: "👣",
            theme: "footprint"
        },

        "scams": {
            name: "Scams",
            icon: "🚨",
            theme: "scams"
        },

        "scam": {
            name: "Scams",
            icon: "🚨",
            theme: "scams"
        },

        "quiz": {
            name: "Safety Quiz",
            icon: "🧠",
            theme: "quiz"
        },

        "safety quiz": {
            name: "Safety Quiz",
            icon: "🧠",
            theme: "quiz"
        },

        "resources": {
            name: "Resources",
            icon: "📚",
            theme: "resources"
        },

        "help & resources": {
            name: "Resources",
            icon: "📚",
            theme: "resources"
        },

        "help and resources": {
            name: "Resources",
            icon: "📚",
            theme: "resources"
        }

    };


    if (modules[value]) {

        return modules[value];

    }


    return {

        name:
            String(
                moduleName ||
                "Other Module"
            ),

        icon: "📌",

        theme: "other"

    };

}


/* =====================================================
   AVATAR THEME
===================================================== */

function getAvatarTheme(index) {

    return [

        "avatar-mint",
        "avatar-lavender",
        "avatar-blue",
        "avatar-peach",
        "avatar-yellow",
        "avatar-pink"

    ][index % 6];

}


/* =====================================================
   RENDER INTERACTIONS
===================================================== */

function renderInteractions(interactions) {

    const container =
        $("interactionsExplorer");


    if (!interactions.length) {

        container.innerHTML = `

            <div class="table-message">

                No interactions recorded yet.

            </div>

        `;

        return;

    }


    /*
     * Explorer-only data.
     *
     * We do NOT modify the original
     * interactions array.
     */
    const explorerInteractions =
        interactions.filter(
            interaction =>
                !isExplorerSystemActivity(
                    interaction.activity
                )
        );


    if (!explorerInteractions.length) {

        container.innerHTML = `

            <div class="table-message">

                No learning activities recorded yet.

            </div>

        `;

        return;

    }


    const moduleGroups =
        new Map();


    /*
     * Build:
     *
     * Module
     *    ↓
     * Participant
     *    ↓
     * Activity
     */
    explorerInteractions.forEach(
        interaction => {

            const moduleInfo =
                getModuleDisplay(
                    interaction.module
                );


            const moduleKey =
                moduleInfo.name;


            if (
                !moduleGroups.has(
                    moduleKey
                )
            ) {

                moduleGroups.set(
                    moduleKey,
                    {
                        ...moduleInfo,
                        users: new Map(),
                        activities: new Map(),
                        total: 0
                    }
                );

            }


            const moduleGroup =
                moduleGroups.get(
                    moduleKey
                );


            const participantId =
                Number(
                    interaction.participant_id
                );


            const userKey =

                Number.isInteger(
                    participantId
                ) &&
                participantId > 0

                    ? `id-${participantId}`

                    : `name-${String(
                        interaction.name ||
                        "Unknown"
                    )
                        .trim()
                        .toLowerCase()}`;


            if (
                !moduleGroup.users.has(
                    userKey
                )
            ) {

                moduleGroup.users.set(
                    userKey,
                    {
                        participantId,
                        name:
                            interaction.name ||
                            "Unknown participant",
                        activities:
                            new Map(),
                        interactions: []
                    }
                );

            }


            const user =
                moduleGroup.users.get(
                    userKey
                );


            const activityName =
                String(
                    interaction.activity ||
                    "Activity"
                ).trim();


            const activityKey =
                activityName.toLowerCase();


            if (
                !user.activities.has(
                    activityKey
                )
            ) {

                user.activities.set(
                    activityKey,
                    activityName
                );

            }


            user.interactions.push(
                interaction
            );


            if (
                !moduleGroup.activities.has(
                    activityKey
                )
            ) {

                moduleGroup.activities.set(
                    activityKey,
                    {
                        name:
                            activityName,
                        participants:
                            new Set(),
                        total: 0
                    }
                );

            }


            const activity =
                moduleGroup.activities.get(
                    activityKey
                );


            activity.participants.add(
                userKey
            );


            activity.total += 1;


            moduleGroup.total += 1;

        }
    );


    /*
     * Keep the modules in the same
     * logical order throughout Admin.
     */
    const preferredOrder = [

        "Home",

        "Social Media Safety",

        "Digital Footprint",

        "Scams",

        "Safety Quiz",

        "Resources"

    ];


    const groups =
        Array.from(
            moduleGroups.values()
        ).sort(
            (a, b) => {

                const ai =
                    preferredOrder.indexOf(
                        a.name
                    );


                const bi =
                    preferredOrder.indexOf(
                        b.name
                    );


                if (
                    ai !== -1 ||
                    bi !== -1
                ) {

                    return (

                        ai === -1
                            ? 99
                            : ai

                    ) - (

                        bi === -1
                            ? 99
                            : bi

                    );

                }


                return (
                    b.total -
                    a.total
                );

            }
        );


    container.innerHTML = `

        <div
            class="interaction-explorer-intro"
        >

            <div>

                <span
                    class="interaction-explorer-eyebrow"
                >
                    LEARNING ACTIVITY
                </span>

                <h4>
                    Explore participant engagement
                </h4>

                <p>
                    Open a module to see who interacted with it and which activity reached the most participants.
                </p>

            </div>

            <span
                class="interaction-explorer-total"
            >
                ${interactions.length} total
            </span>

        </div>


        <div
            class="module-interaction-list"
        >

            ${groups.map(
                (
                    module,
                    moduleIndex
                ) => {

                    const moduleId =
                        `interaction-module-${moduleIndex}`;


                    const users =
                        Array.from(
                            module.users.values()
                        ).sort(
                            (a, b) => {

                                if (
                                    a.name &&
                                    b.name
                                ) {

                                    return a.name.localeCompare(
                                        b.name
                                    );

                                }


                                return (
                                    b.interactions.length -
                                    a.interactions.length
                                );

                            }
                        );


                    /*
                     * Most engaging activity:
                     *
                     * 1. Most unique participants
                     * 2. Total interactions as tie-breaker
                     */
                    const activityList =
                        Array.from(
                            module.activities.values()
                        ).sort(
                            (a, b) => {

                                const participantDifference =
                                    b.participants.size -
                                    a.participants.size;


                                if (
                                    participantDifference !==
                                    0
                                ) {

                                    return participantDifference;

                                }


                                return (
                                    b.total -
                                    a.total
                                );

                            }
                        );


                    const mostEngaging =
                        activityList[0] ||
                        null;


                    return `

                        <article
                            class="module-interaction-card theme-${module.theme}"
                        >

                            <button
                                type="button"
                                class="module-interaction-header"
                                data-module-target="${moduleId}"
                                aria-expanded="false"
                                aria-controls="${moduleId}"
                            >

                                <span
                                    class="module-interaction-title-wrap"
                                >

                                    <span
                                        class="module-interaction-icon"
                                    >
                                        ${module.icon}
                                    </span>

                                    <span>

                                        <strong
                                            class="module-interaction-title"
                                        >
                                            ${escapeHTML(
                                                module.name
                                            )}
                                        </strong>

                                        <small>
                                            ${users.length}
                                            ${
                                                users.length === 1
                                                    ? "participant"
                                                    : "participants"
                                            }

                                            ·

                                            ${module.total}

                                            ${
                                                module.total === 1
                                                    ? "activity"
                                                    : "activities"
                                            }
                                        </small>

                                    </span>

                                </span>


                                <span
                                    class="module-interaction-summary"
                                >

                                    <span
                                        class="module-total-badge"
                                    >
                                        ${module.total}
                                    </span>

                                    <span
                                        class="module-chevron"
                                        aria-hidden="true"
                                    >
                                        ›
                                    </span>

                                </span>

                            </button>


                            <div
                                id="${moduleId}"
                                class="module-users-list hidden"
                            >

                                ${
                                    mostEngaging
                                        ? `

                                    <div
                                        class="most-engaging-card"
                                    >

                                        <div
                                            class="most-engaging-icon"
                                        >
                                            ✦
                                        </div>

                                        <div
                                            class="most-engaging-copy"
                                        >

                                            <span>
                                                MOST ENGAGING ACTIVITY
                                            </span>

                                            <strong>
                                                ${escapeHTML(
                                                    mostEngaging.name
                                                )}
                                            </strong>

                                            <small>
                                                ${
                                                    mostEngaging
                                                        .participants
                                                        .size
                                                }

                                                ${
                                                    mostEngaging
                                                        .participants
                                                        .size === 1
                                                        ? "participant"
                                                        : "participants"
                                                }
                                            </small>

                                        </div>

                                    </div>

                                `
                                        : ""
                                }


                                <div
                                    class="module-users-heading"
                                >

                                    <span>
                                        Participants
                                    </span>

                                    <small>
                                        ${users.length}
                                        total
                                    </small>

                                </div>


                                ${users.map(
                                    (
                                        user,
                                        userIndex
                                    ) => {

                                        const userId =
                                            `${moduleId}-user-${userIndex}`;


                                        const activityNames =
                                            Array.from(
                                                user.activities.values()
                                            ).sort(
                                                (
                                                    a,
                                                    b
                                                ) =>
                                                    a.localeCompare(
                                                        b
                                                    )
                                            );


                                        const avatar =
                                            String(
                                                user.name ||
                                                "U"
                                            )
                                                .trim()
                                                .charAt(0)
                                                .toUpperCase();


                                        return `

                                            <div
                                                class="module-user-card"
                                            >

                                                <button
                                                    type="button"
                                                    class="module-user-toggle"
                                                    data-user-target="${userId}"
                                                    aria-expanded="false"
                                                    aria-controls="${userId}"
                                                >

                                                    <span
                                                        class="module-user-left"
                                                    >

                                                        <span
                                                            class="module-user-avatar ${getAvatarTheme(
                                                                userIndex
                                                            )}"
                                                        >
                                                            ${escapeHTML(
                                                                avatar
                                                            )}
                                                        </span>


                                                        <span>

                                                            <strong
                                                                class="module-user-name"
                                                            >
                                                                ${escapeHTML(
                                                                    user.name
                                                                )}
                                                            </strong>

                                                            <small>
                                                                ${
                                                                    user.activities.size
                                                                }

                                                                ${
                                                                    user.activities.size ===
                                                                    1
                                                                        ? "activity"
                                                                        : "activities"
                                                                }
                                                            </small>

                                                        </span>

                                                    </span>


                                                    <span
                                                        class="module-user-right"
                                                    >

                                                        <span
                                                            class="module-user-count"
                                                        >
                                                            ${
                                                                user.activities.size
                                                            }
                                                        </span>

                                                        <span
                                                            class="module-user-chevron"
                                                            aria-hidden="true"
                                                        >
                                                            ›
                                                        </span>

                                                    </span>

                                                </button>


                                                <div
                                                    id="${userId}"
                                                    class="module-user-activities hidden"
                                                >

                                                    ${activityNames.map(
                                                        activityName => `

                                                        <div
                                                            class="module-activity-row"
                                                        >

                                                            <div
                                                                class="module-activity-icon"
                                                            >
                                                                ✓
                                                            </div>

                                                            <strong
                                                                class="module-activity-name"
                                                            >
                                                                ${escapeHTML(
                                                                    activityName
                                                                )}
                                                            </strong>

                                                        </div>

                                                    `
                                                    ).join("")}

                                                </div>

                                            </div>

                                        `;

                                    }
                                ).join("")}

                            </div>

                        </article>

                    `;

                }
            ).join("")}

        </div>

    `;


    /*
     * MODULE EXPAND / COLLAPSE
     */
    container
        .querySelectorAll(
            "[data-module-target]"
        )
        .forEach(
            button => {

                button.addEventListener(
                    "click",
                    () => {

                        const target =
                            $(
                                button.dataset
                                    .moduleTarget
                            );


                        const expanded =
                            button.getAttribute(
                                "aria-expanded"
                            ) === "true";


                        button.setAttribute(
                            "aria-expanded",
                            String(!expanded)
                        );


                        target.classList.toggle(
                            "hidden",
                            expanded
                        );


                        button
                            .closest(
                                ".module-interaction-card"
                            )
                            .classList.toggle(
                                "is-open",
                                !expanded
                            );

                    }
                );

            }
        );


    /*
     * PARTICIPANT EXPAND / COLLAPSE
     */
    container
        .querySelectorAll(
            "[data-user-target]"
        )
        .forEach(
            button => {

                button.addEventListener(
                    "click",
                    event => {

                        event.stopPropagation();


                        const target =
                            $(
                                button.dataset
                                    .userTarget
                            );


                        const expanded =
                            button.getAttribute(
                                "aria-expanded"
                            ) === "true";


                        button.setAttribute(
                            "aria-expanded",
                            String(!expanded)
                        );


                        target.classList.toggle(
                            "hidden",
                            expanded
                        );


                        button
                            .closest(
                                ".module-user-card"
                            )
                            .classList.toggle(
                                "is-open",
                                !expanded
                            );

                    }
                );

            }
        );

}


/* =====================================================
   ANALYTICS BARS
===================================================== */

function renderAnalyticsBars(
    containerId,
    items
) {

    const container =
        $(containerId);


    if (!items.length) {

        container.innerHTML =
            `<div class="empty-state">
                No data available yet.
            </div>`;

        return;

    }


    const maximum =
        Math.max(
            ...items.map(
                item =>
                    Number(item.total) || 0
            ),
            1
        );


    container.innerHTML =
        items.map(item => {

            const total =
                Number(item.total) || 0;


            const percentage =
                Math.max(
                    (total / maximum) * 100,
                    3
                );


            const label =
                item.module ||
                item.category ||
                "Unknown";


            return `

                <div class="analytics-bar">

                    <div
                        class="analytics-bar-top"
                    >

                        <span>
                            ${escapeHTML(label)}
                        </span>

                        <span>
                            ${total}
                        </span>

                    </div>


                    <div
                        class="bar-track"
                    >

                        <div
                            class="bar-fill"
                            style="width:${percentage}%"
                        ></div>

                    </div>

                </div>

            `;

        }).join("");

}


/* =====================================================
   DATE / TIME
===================================================== */

function formatDate(value) {

    if (!value) {

        return "—";

    }


    const date =
        new Date(value);


    if (
        Number.isNaN(
            date.getTime()
        )
    ) {

        return escapeHTML(value);

    }


    return date.toLocaleString(
        "en-IN",
        {
            dateStyle: "medium",
            timeStyle: "short"
        }
    );

}


function formatTime(seconds) {

    const value =
        Number(seconds);


    if (
        !Number.isFinite(value) ||
        value <= 0
    ) {

        return "—";

    }


    const minutes =
        Math.floor(
            value / 60
        );


    const remainingSeconds =
        Math.floor(
            value % 60
        );


    if (minutes <= 0) {

        return `${remainingSeconds}s`;

    }


    return `${minutes}m ${remainingSeconds}s`;

}


/* =====================================================
   DASHBOARD ERROR
===================================================== */

function showDashboardError(message) {

    console.error(
        "Dashboard error:",
        message
    );


    $("moduleActivity").innerHTML =
        `<div class="empty-state">
            ${escapeHTML(message)}
        </div>`;


    $("categoryActivity").innerHTML =
        `<div class="empty-state">
            Dashboard data could not be loaded.
        </div>`;

}


/* =====================================================
   SECTION NAVIGATION
===================================================== */

function showSection(sectionId) {

    const sections =
        document.querySelectorAll(
            ".admin-section"
        );


    sections.forEach(section => {

        section.classList.remove(
            "active-section"
        );

    });


    const target =
        $(sectionId);


    if (target) {

        target.classList.add(
            "active-section"
        );

    }


    const navItems =
        document.querySelectorAll(
            ".nav-item"
        );


    navItems.forEach(item => {

        item.classList.toggle(
            "active",
            item.dataset.section ===
            sectionId
        );

    });


    const titles = {

        dashboardSection:
            "Dashboard",

        participantsSection:
            "Participants",

        quizSection:
            "Quiz Results",

        interactionsSection:
            "Interactions",

        analyticsSection:
            "Analytics"

    };


    $("pageTitle").textContent =
        titles[sectionId] ||
        "Dashboard";


    window.scrollTo({

        top: 0,

        behavior: "smooth"

    });

}


/* =====================================================
   EVENT LISTENERS
===================================================== */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        $("loginForm")
            .addEventListener(
                "submit",
                handleLogin
            );


        $("togglePassword")
            .addEventListener(
                "click",
                () => {

                    const input =
                        $("adminPassword");


                    if (
                        input.type ===
                        "password"
                    ) {

                        input.type =
                            "text";

                        $("togglePassword")
                            .textContent =
                            "Hide";

                    } else {

                        input.type =
                            "password";

                        $("togglePassword")
                            .textContent =
                            "Show";

                    }

                }
            );


        $("logoutButton")
            .addEventListener(
                "click",
                logout
            );


        $("refreshButton")
            .addEventListener(
                "click",
                loadDashboard
            );


        $("participantsTable")
            .addEventListener(
                "click",
                event => {

                    const button =
                        event.target.closest(
                            ".participant-link"
                        );


                    if (!button) {

                        return;

                    }


                    showParticipantDetails(
                        button.dataset
                            .participantId
                    );

                }
            );


        $("closeParticipantDetails")
            .addEventListener(
                "click",
                hideParticipantDetails
            );


        document
            .querySelectorAll(
                "[data-section]"
            )
            .forEach(button => {

                button.addEventListener(
                    "click",
                    () => {

                        showSection(
                            button.dataset
                                .section
                        );

                    }
                );

            });


        const existingToken =
            getAdminToken();


        if (existingToken) {

            showAdminApp();

            loadDashboard();

        } else {

            showLogin();

        }

    }
);