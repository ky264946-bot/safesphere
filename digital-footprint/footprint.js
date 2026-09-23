/* =================================
   SAFESPHERE DIGITAL FOOTPRINT
================================ */


/* ================================
   FOOTPRINT DATA
================================ */

const footprintData = {

    post: {

        icon: "📸",

        title: "The photo may reveal more than the photo itself.",

        text:
            "A photo can reveal people, places, objects, college details, documents, uniforms or other background information. Even if you only intended to share the main subject, the surroundings can provide additional clues."

    },


    comment: {

        icon: "💬",

        title: "Public comments become part of your online history.",

        text:
            "Comments can show your opinions, interests, personality and the communities you interact with. Public conversations can also remain visible to people beyond your intended audience."

    },


    tag: {

        icon: "🏷️",

        title: "Someone else's post can become part of your footprint.",

        text:
            "Being tagged can connect your profile to another photo, location, event or group of people. Review tags and use privacy controls when available."

    },


    location: {

        icon: "📍",

        title: "Location can reveal where you spend time.",

        text:
            "Location information can reveal places you visit, your routines or where you are at a particular moment. Consider whether sharing it publicly is necessary."

    },


    bio: {

        icon: "👤",

        title: "Small profile details can create a bigger picture.",

        text:
            "Your college, interests, birthday, workplace or other profile details may seem harmless individually. Together, they can reveal quite a lot about you."

    },


    event: {

        icon: "🎓",

        title: "Events can reveal your routine and connections.",

        text:
            "A college event post may reveal where you study, who you spend time with, when an event happened and sometimes where you are located."

    }

};


/* ================================
   VARIABLES
================================ */

let discovered = [];


/* ================================
   START FOOTPRINT
================================ */

function startFootprint() {

    const builder =
        document.getElementById("builder");


    if (builder) {

        builder.scrollIntoView({

            behavior: "smooth"

        });

    }

}


/* ================================
   REVEAL FOOTPRINT
================================ */

function revealFootprint(type, button) {

    const data =
        footprintData[type];


    if (!data) {

        return;

    }


    /* Remove previous selected activity */

    document.querySelectorAll(".activity-card")
        .forEach(card => {

            card.classList.remove("selected");

        });


    /* Select current activity */

    button.classList.add("selected");


    /* Update reveal box */

    document.getElementById("revealIcon")
        .textContent = data.icon;


    document.getElementById("revealTitle")
        .textContent = data.title;


    document.getElementById("revealText")
        .textContent = data.text;


    /* Count activity only once */

    if (!discovered.includes(type)) {

        discovered.push(type);

        updateDiscovery();

    }

}


/* ================================
   DISCOVERY PROGRESS
================================ */

function updateDiscovery() {

    const count =
        discovered.length;


    const total = 6;


    const percentage =
        (count / total) * 100;


    const countElement =
        document.getElementById("discoveryCount");


    const progressElement =
        document.getElementById("discoveryProgress");


    const resultElement =
        document.getElementById("discoveryResult");


    if (countElement) {

        countElement.textContent = count;

    }


    if (progressElement) {

        progressElement.style.width =
            percentage + "%";

    }


    if (!resultElement) {

        return;

    }


    if (count === 0) {

        resultElement.textContent =
            "Keep exploring Maya's online activity.";

    }


    else if (count < 3) {

        resultElement.textContent =
            "You're starting to uncover Maya's digital trail.";

    }


    else if (count < 6) {

        resultElement.textContent =
            "You're seeing how different pieces of information connect.";

    }


    else {

        resultElement.textContent =
            "You found all six traces. Small actions can reveal a surprisingly detailed picture.";

    }

}


/* ================================
   QUICK CHALLENGE
================================ */

function answerChallenge(answer) {

    const feedback =
        document.getElementById("challengeFeedback");


    const buttons =
        document.querySelectorAll(
            ".challenge-options button"
        );


    if (!feedback || !buttons.length) {

        return;

    }


    /* Remove previous selection */

    buttons.forEach(button => {

        button.classList.remove("selected");

    });


    /* Select clicked option */

    const selectedButton =
        buttons[answer - 1];


    if (selectedButton) {

        selectedButton.classList.add("selected");

    }


    /* ============================
       OPTION 1
    ============================ */

    if (answer === 1) {

        feedback.innerHTML =
            "✓ This post reveals very little personal information. It does not share your address, location, or whether you are alone.";


        feedback.style.background =
            "#DDF3E8";


        feedback.style.color =
            "#317454";

    }


    /* ============================
       OPTION 2
    ============================ */

    else if (answer === 2) {

        feedback.innerHTML =
            "⚠ Think twice. This combines an address with information that you are alone for several days, revealing sensitive information and your situation.";


        feedback.style.background =
            "#FFE1DC";


        feedback.style.color =
            "#A8493E";

    }


    /* ============================
       OPTION 3
    ============================ */

    else if (answer === 3) {

        feedback.innerHTML =
            "✓ This is fairly general. It does not reveal a precise address, current location, or whether you are alone.";


        feedback.style.background =
            "#DDF3E8";


        feedback.style.color =
            "#317454";

    }


    /* Show feedback */

    feedback.classList.add("show");

}


/* =================================
   END OF DIGITAL FOOTPRINT JS
================================= */