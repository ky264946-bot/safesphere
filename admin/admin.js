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


        interactionsData = interactions;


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


        $("interactionsTable").innerHTML = `

            <tr>

                <td
                    colspan="6"
                    class="table-message"
                >
                    Unable to load interactions.
                </td>

            </tr>

        `;

    }

}


function renderInteractions(interactions) {

    const tbody =
        $("interactionsTable");


    if (!interactions.length) {

        tbody.innerHTML = `

            <tr>

                <td
                    colspan="6"
                    class="table-message"
                >
                    No interactions recorded yet.
                </td>

            </tr>

        `;

        return;

    }


    tbody.innerHTML =
        interactions.map(interaction => `

            <tr>

                <td>
                    ${Number(interaction.id) || "—"}
                </td>

                <td>

                    <strong>
                        ${escapeHTML(
                            interaction.name ||
                            "Unknown"
                        )}
                    </strong>

                    <br>

                    <small>
                        Participant #${Number(
                            interaction.participant_id
                        ) || "—"}
                    </small>

                </td>

                <td>
                    ${escapeHTML(
                        interaction.module
                    )}
                </td>

                <td>
                    ${escapeHTML(
                        interaction.activity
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

                    <div class="analytics-bar-top">

                        <span>
                            ${escapeHTML(label)}
                        </span>

                        <span>
                            ${total}
                        </span>

                    </div>


                    <div class="bar-track">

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


    if (Number.isNaN(date.getTime())) {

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
        Math.floor(value / 60);


    const remainingSeconds =
        Math.floor(value % 60);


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
            item.dataset.section === sectionId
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
                        button.dataset.participantId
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
                            button.dataset.section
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