/* =========================================================
   ONLINE SCAMS - JAVASCRIPT
========================================================= */


/* =========================
   SPOT THE SCAM
========================= */

const flagButtons =
    document.querySelectorAll(".flag-options button");

const flagCount =
    document.querySelector("#flag-count");

const flagMessage =
    document.querySelector("#flag-message");


let selectedFlags = new Set();


const correctFlags = [
    "reward",
    "urgency",
    "link",
    "information"
];


flagButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        const flag =
            button.dataset.flag;


        if (selectedFlags.has(flag)) {

            selectedFlags.delete(flag);

            button.classList.remove("selected");

        } else {

            selectedFlags.add(flag);

            button.classList.add("selected");

        }


        flagCount.textContent =
            selectedFlags.size;


        if (selectedFlags.size === 0) {

            flagMessage.textContent =
                "Start investigating the message.";

        }

        else if (selectedFlags.size < 4) {

            flagMessage.textContent =
                "Good start. Look carefully for more warning signs.";

        }

        else {

            flagMessage.textContent =
                "You found all four major warning signs in this message.";

        }


        saveInteraction({

            module: "scams",

            activity: "spot-the-scam",

            flag: flag,

            selected:
                selectedFlags.has(flag),

            totalFlags:
                selectedFlags.size,

            timestamp:
                new Date().toISOString()

        });

    });

});


/* =========================
   DECISION SCENARIO
========================= */

const decisionButtons =
    document.querySelectorAll(".decision-options button");

const decisionFeedback =
    document.querySelector("#decision-feedback");


decisionButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        const decision =
            button.dataset.decision;


        if (decision === "click") {

            decisionFeedback.textContent =
                "Avoid clicking an unexpected link. Urgent messages should be checked independently.";

        }

        else if (decision === "app") {

            decisionFeedback.textContent =
                "Good choice. Opening the official app or website yourself avoids relying on the message link.";

        }

        else {

            decisionFeedback.textContent =
                "Replying to the suspicious message does not independently verify the request. Use an official contact method instead.";

        }


        decisionFeedback.classList.add("show");


        saveInteraction({

            module: "scams",

            activity: "message-decision",

            choice: decision,

            timestamp:
                new Date().toISOString()

        });

    });

});


/* =========================
   JOB SCAM
========================= */

const jobButton =
    document.querySelector("#job-investigate");

const jobResult =
    document.querySelector("#job-result");


if (jobButton) {

    jobButton.addEventListener("click", function () {

        jobResult.textContent =
            "Several warning signs appear together: unusually attractive pay, immediate selection, a registration fee, limited contact methods and no official company website. Before accepting an opportunity, verify the organisation independently.";

        jobResult.classList.add("show");


        saveInteraction({

            module: "scams",

            activity: "job-scam-investigation",

            result: "warning-signs-found",

            timestamp:
                new Date().toISOString()

        });

    });

}


/* =========================
   CHECKLIST
========================= */

const scamChecks =
    document.querySelectorAll(".scam-check input");

const scamCheckScore =
    document.querySelector("#scam-check-score");

const scamCheckMessage =
    document.querySelector("#scam-check-message");


function updateScamChecklist() {

    const checked =
        document.querySelectorAll(
            ".scam-check input:checked"
        ).length;


    const total =
        scamChecks.length;


    const percentage =
        Math.round(
            (checked / total) * 100
        );


    scamCheckScore.textContent =
        percentage + "%";


    if (percentage === 0) {

        scamCheckMessage.textContent =
            "Start the check.";

    }

    else if (percentage < 60) {

        scamCheckMessage.textContent =
            "A few important checks are still missing.";

    }

    else if (percentage < 100) {

        scamCheckMessage.textContent =
            "Good start. Complete the remaining checks.";

    }

    else {

        scamCheckMessage.textContent =
            "All five checks completed.";

    }

}


scamChecks.forEach(function (checkbox) {

    checkbox.addEventListener("change", function () {

        updateScamChecklist();


        saveInteraction({

            module: "scams",

            activity: "scam-checklist",

            item:
                checkbox.dataset.check,

            checked:
                checkbox.checked,

            timestamp:
                new Date().toISOString()

        });

    });

});


/* =========================
   SCENARIOS
========================= */

const scenarioButtons =
    document.querySelectorAll(".scenario-button");


scenarioButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        const answer =
            button.parentElement.querySelector(
                ".scenario-answer"
            );


        answer.classList.toggle("show");


        saveInteraction({

            module: "scams",

            activity: "scenario",

            scenario:
                button.dataset.scenario,

            opened:
                answer.classList.contains("show"),

            timestamp:
                new Date().toISOString()

        });

    });

});


/* =========================
   FINAL CHALLENGE
========================= */

const finalButtons =
    document.querySelectorAll(".final-scam-options button");

const finalFeedback =
    document.querySelector("#final-scam-feedback");


finalButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        const choice =
            button.dataset.final;


        if (choice === "click") {

            finalFeedback.textContent =
                "Avoid clicking the link. The message is creating urgency and asking you to act immediately.";

        }

        else if (choice === "verify") {

            finalFeedback.textContent =
                "Good approach. Instead of using the message link, independently open the official service and check your account.";

        }

        else {

            finalFeedback.textContent =
                "Ignoring suspicious messages can be safer than clicking, but if the account or service matters, independently verify whether there is actually a problem.";

        }


        finalFeedback.classList.add("show");


        saveInteraction({

            module: "scams",

            activity: "final-challenge",

            choice:
                choice,

            timestamp:
                new Date().toISOString()

        });

    });

});


/* =========================
   DATABASE HOOK
========================= */

function saveInteraction(data) {

    console.log(
        "SafeSphere interaction:",
        data
    );

    /*
        Future API:

        fetch("/api/interactions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        });

    */

}