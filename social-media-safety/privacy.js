/* =========================================================
   SOCIAL MEDIA SAFETY - JAVASCRIPT
   ========================================================= */


/* =========================
   PRIVACY GAME
========================= */

const privacyItems =
    document.querySelectorAll(".privacy-item");

const privacyTitle =
    document.querySelector("#privacy-feedback-title");

const privacyText =
    document.querySelector("#privacy-feedback-text");


privacyItems.forEach(function (item) {

    item.addEventListener("click", function () {

        privacyItems.forEach(function (other) {

            other.classList.remove(
                "selected-private",
                "selected-safe"
            );

        });


        const isPrivate =
            item.dataset.private === "true";


        if (isPrivate) {

            item.classList.add("selected-private");

            privacyTitle.textContent =
                "Good one to keep private.";

            privacyText.textContent =
                "This information can reveal personal details that you may not want strangers or unnecessary audiences to access.";

        } else {

            item.classList.add("selected-safe");

            privacyTitle.textContent =
                "Lower privacy risk.";

            privacyText.textContent =
                "This is generally less sensitive, although context and how much you share can still matter.";

        }


        saveInteraction({

            module: "social-media-safety",

            activity: "privacy-game",

            item: item.innerText.trim(),

            private: isPrivate,

            timestamp: new Date().toISOString()

        });

    });

});


/* =========================
   POST REVEAL
========================= */

const revealButtons =
    document.querySelectorAll(".reveal-options button");

const revealCount =
    document.querySelector("#reveal-count");

const revealMessage =
    document.querySelector("#reveal-message");


let discoveredDetails = new Set();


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


revealButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        const detail =
            button.dataset.reveal;


        if (discoveredDetails.has(detail)) {

            discoveredDetails.delete(detail);

            button.classList.remove("active");

        } else {

            discoveredDetails.add(detail);

            button.classList.add("active");

        }


        revealCount.textContent =
            discoveredDetails.size;


        if (discoveredDetails.size === 0) {

            revealMessage.textContent =
                "Start looking at the post.";

        }

        else if (discoveredDetails.size < 3) {

            revealMessage.textContent =
                revealMessages[detail];

        }

        else {

            revealMessage.textContent =
                "The more details a single post contains, the more information someone can piece together.";

        }


        saveInteraction({

            module: "social-media-safety",

            activity: "post-reveal",

            detail: detail,

            selected: discoveredDetails.has(detail),

            totalDiscovered: discoveredDetails.size,

            timestamp: new Date().toISOString()

        });

    });

});


/* =========================
   PRIVACY SETTINGS
========================= */

const settingToggles =
    document.querySelectorAll(".setting-toggle");

const exposureScore =
    document.querySelector("#exposure-score");

const exposureBar =
    document.querySelector("#exposure-bar");

const exposureMessage =
    document.querySelector("#exposure-message");


function updateExposure() {

    let totalRisk = 0;


    settingToggles.forEach(function (toggle) {

        if (toggle.classList.contains("active")) {

            totalRisk +=
                Number(toggle.dataset.risk);

        }

    });


    exposureScore.textContent =
        totalRisk + " / 10";


    exposureBar.style.width =
        (totalRisk / 10) * 100 + "%";


    if (totalRisk >= 7) {

        exposureMessage.textContent =
            "Several settings are increasing your exposure. Consider tightening them.";

    }

    else if (totalRisk >= 4) {

        exposureMessage.textContent =
            "Some settings could be reviewed to reduce unnecessary exposure.";

    }

    else {

        exposureMessage.textContent =
            "Your selected settings reduce unnecessary exposure.";

    }

}


settingToggles.forEach(function (toggle) {

    toggle.addEventListener("click", function () {

        toggle.classList.toggle("active");


        const isActive =
            toggle.classList.contains("active");


        if (toggle.dataset.risk === "2") {

            toggle.lastChild.textContent =
                isActive ? " Public" : " Private";

        }

        else {

            toggle.lastChild.textContent =
                isActive ? " On" : " Off";

        }


        updateExposure();


        saveInteraction({

            module: "social-media-safety",

            activity: "privacy-settings",

            setting: toggle.parentElement
                .querySelector("strong").textContent,

            enabled: isActive,

            timestamp: new Date().toISOString()

        });

    });

});


updateExposure();


/* =========================
   SECURITY POINTS
========================= */

const securityPoints =
    document.querySelectorAll(".security-point");


securityPoints.forEach(function (point) {

    point.addEventListener("click", function () {

        securityPoints.forEach(function (other) {

            other.classList.remove("active");

        });

        point.classList.add("active");

    });

});


/* =========================
   FINAL CHALLENGE
========================= */

const finalButtons =
    document.querySelectorAll(".final-options button");

const finalFeedback =
    document.querySelector("#final-feedback");


finalButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        const answer =
            button.dataset.final;


        if (answer === "send") {

            finalFeedback.textContent =
                "Don't send it. Verification or login codes should not be shared with someone asking for them.";

        }

        else if (answer === "refuse") {

            finalFeedback.textContent =
                "Good decision. A verification code is intended to confirm access and should remain private.";

        }

        else {

            finalFeedback.textContent =
                "Good instinct. If a request seems unusual, verify the situation independently instead of sharing the code.";

        }


        finalFeedback.classList.add("show");


        saveInteraction({

            module: "social-media-safety",

            activity: "final-challenge",

            choice: answer,

            timestamp: new Date().toISOString()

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
        Later:

        fetch("/api/interactions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        });

        This will connect the module
        to our backend/database.
    */

}