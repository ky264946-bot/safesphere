/* =========================================================
   SAFESPHERE - COMMON JAVASCRIPT
   ========================================================= */


/* =========================
   NAVBAR SHADOW
========================= */

const navbar = document.querySelector(".navbar");

window.addEventListener("scroll", function () {

    if (!navbar) return;

    if (window.scrollY > 20) {

        navbar.style.boxShadow =
            "0 8px 25px rgba(32, 33, 36, 0.08)";

    } else {

        navbar.style.boxShadow = "none";

    }

});


/* =========================
   SCROLL REVEAL
========================= */

const revealElements = document.querySelectorAll(
    ".intro-section, .challenge-section, .module-card, " +
    ".safety-section, .habits-section, .final-section"
);

const revealObserver = new IntersectionObserver(

    function (entries) {

        entries.forEach(function (entry) {

            if (entry.isIntersecting) {

                entry.target.classList.add("visible");

                revealObserver.unobserve(entry.target);

            }

        });

    },

    {
        threshold: 0.12
    }

);


revealElements.forEach(function (element) {

    element.classList.add("reveal");

    revealObserver.observe(element);

});


/* =========================
   QUICK CHALLENGE
========================= */

const choiceButtons =
    document.querySelectorAll(".choice-btn");

const challengeResult =
    document.querySelector("#challenge-result");

const challengeTitle =
    document.querySelector("#challenge-title");

const challengeText =
    document.querySelector("#challenge-text");


choiceButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        choiceButtons.forEach(function (btn) {

            btn.classList.remove("selected");

        });

        button.classList.add("selected");

        const choice = button.dataset.choice;


        if (choice === "check") {

            challengeTitle.textContent =
                "Good choice.";

            challengeText.textContent =
                "Checking the link before opening it gives you a chance to spot a suspicious domain or unexpected redirect.";

        }

        else if (choice === "ask") {

            challengeTitle.textContent =
                "That's a safer step.";

            challengeText.textContent =
                "Confirming what your friend actually sent is better than opening an unexpected link immediately.";

        }

        else {

            challengeTitle.textContent =
                "Pause there.";

            challengeText.textContent =
                "Opening unexpected links immediately can expose you to phishing pages, fake login screens or malicious websites.";

        }


        challengeResult.classList.add("show");

    });

});


/* =========================
   SAFETY CHECK
========================= */

const questions = [

    {
        question:
            "Do you use a different password for important accounts?",

        message:
            "Using unique passwords reduces the damage if one account is compromised."
    },

    {
        question:
            "Do you use two-factor authentication on important accounts?",

        message:
            "Two-factor authentication adds another layer of protection."
    },

    {
        question:
            "Do you check a link before opening it?",

        message:
            "Checking unexpected links can help you spot suspicious websites."
    },

    {
        question:
            "Do you think before posting personal information?",

        message:
            "Taking a moment before posting can prevent accidental oversharing."
    },

    {
        question:
            "Do you verify information before sharing it?",

        message:
            "Checking information before sharing helps reduce the spread of false or misleading content."
    }

];


let currentQuestion = 0;
let safetyScore = 0;


const questionText =
    document.querySelector("#question-text");

const questionNumber =
    document.querySelector("#question-number");

const progressBar =
    document.querySelector("#progress-bar");

const answerButtons =
    document.querySelectorAll(".answer-buttons button");

const scoreDisplay =
    document.querySelector(".result-score");

const scoreMessage =
    document.querySelector("#score-message");


function showQuestion() {

    if (!questionText) return;

    questionText.textContent =
        questions[currentQuestion].question;

    questionNumber.textContent =
        currentQuestion + 1;

    progressBar.style.width =
        ((currentQuestion + 1) / questions.length) * 100 + "%";

}


answerButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        const answer =
            Number(button.dataset.answer);

        safetyScore += answer;

        if (currentQuestion < questions.length - 1) {

            currentQuestion++;

            showQuestion();

        } else {

            showSafetyResult();

        }

    });

});


function showSafetyResult() {

    const maxScore =
        questions.length * 2;

    const percentage =
        Math.round((safetyScore / maxScore) * 100);


    scoreDisplay.textContent =
        percentage;


    if (percentage >= 80) {

        scoreMessage.textContent =
            "Great start. Keep building those safe online habits.";

    }

    else if (percentage >= 50) {

        scoreMessage.textContent =
            "You're on the right track. A few habits could use some attention.";

    }

    else {

        scoreMessage.textContent =
            "This is a good starting point. Explore SafeSphere to strengthen your habits.";

    }

}


/* =========================
   HABIT INTERACTION
========================= */

const habitItems =
    document.querySelectorAll(".habit-item");


habitItems.forEach(function (item) {

    item.addEventListener("click", function () {

        habitItems.forEach(function (otherItem) {

            otherItem.classList.remove("active");

        });

        item.classList.add("active");

    });

});


/* =========================
   FUTURE DATABASE HOOK
========================= */

/*
   Later, these interactions can be sent to the backend.

   Example:

   saveInteraction({
       module: "home",
       activity: "quick-challenge",
       choice: "check",
       timestamp: new Date()
   });

   We are intentionally keeping this separate for now.
   When we build the backend/database, this function
   can send the data to the API.
*/

function saveInteraction(data) {

    console.log(
        "SafeSphere interaction:",
        data
    );

}