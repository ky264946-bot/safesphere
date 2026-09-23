/* =================================
   SAFESPHERE RESOURCES
================================= */


const guides = {

    link: {

        icon: "🔗",

        title: "I received a suspicious link",

        intro:
            "Don't click just because the message looks official or urgent.",

        steps: [

            {
                title: "Pause",

                text:
                    "Do not click the link immediately. Urgency is often used to make people act without checking."
            },

            {
                title: "Check the sender",

                text:
                    "Look carefully at the account, email address or phone number that sent the message."
            },

            {
                title: "Inspect the destination",

                text:
                    "Check the domain and spelling. Be cautious with unusual URLs, shortened links or unexpected login pages."
            },

            {
                title: "Open the official service yourself",

                text:
                    "If the message claims there is a problem with your bank, account or delivery, open the official app or website independently."
            },

            {
                title: "Report or delete",

                text:
                    "If the message is suspicious, use the platform's reporting tools and remove it if appropriate."
            }

        ],

        warning:
            "Never enter a password, OTP, PIN or other sensitive information into a page opened from an unexpected message."

    },


    scam: {

        icon: "🚨",

        title: "I think it's a scam",

        intro:
            "Scams often rely on urgency, fear, excitement or promises that sound too good to be true.",

        steps: [

            {
                title: "Stop communicating",

                text:
                    "Don't send money or personal information while you are still unsure."
            },

            {
                title: "Identify the pressure",

                text:
                    "Look for urgent deadlines, threats, prizes, unexpected fees or requests for secrecy."
            },

            {
                title: "Verify independently",

                text:
                    "Contact the organisation through an official website, app, phone number or other trusted channel."
            },

            {
                title: "Keep evidence",

                text:
                    "Save relevant screenshots, messages, payment details or suspicious links when safe to do so."
            },

            {
                title: "Report it",

                text:
                    "Use the platform's reporting system and appropriate official reporting channels when necessary."
            }

        ],

        warning:
            "If you have already sent money or shared financial information, contact your bank or payment provider through its official contact channel as soon as possible."

    },


    hacked: {

        icon: "🔐",

        title: "My account may be hacked",

        intro:
            "Unexpected login alerts, changed passwords or messages you didn't send can be warning signs.",

        steps: [

            {
                title: "Secure the account",

                text:
                    "If you can still log in, change your password using the official service."
            },

            {
                title: "Use a unique password",

                text:
                    "Don't reuse the new password on another service."
            },

            {
                title: "Enable two-factor authentication",

                text:
                    "Turn on an additional authentication method where the service provides it."
            },

            {
                title: "Review active sessions",

                text:
                    "Look for devices or sessions you do not recognise and sign them out where possible."
            },

            {
                title: "Check recovery information",

                text:
                    "Review recovery email addresses, phone numbers and other security settings."
            }

        ],

        warning:
            "If you cannot access the account, use the platform's official account-recovery process. Avoid people who claim they can recover your account for a fee."

    },


    bullying: {

        icon: "💬",

        title: "Someone is bullying me",

        intro:
            "Repeated harassment or threats online should not be dismissed as something you simply have to tolerate.",

        steps: [

            {
                title: "Don't escalate the situation",

                text:
                    "Avoid responding with threats or abuse. If possible, stop engaging with the person."
            },

            {
                title: "Save evidence",

                text:
                    "Keep screenshots, usernames, dates and relevant messages."
            },

            {
                title: "Block the account",

                text:
                    "Use the platform's blocking controls to reduce further unwanted contact."
            },

            {
                title: "Report the behaviour",

                text:
                    "Use the platform's reporting tools for harassment, threats or abusive content."
            },

            {
                title: "Tell someone you trust",

                text:
                    "Speak to a trusted friend, family member, teacher or another appropriate support person."
            }

        ],

        warning:
            "If someone makes a credible threat of immediate physical harm, seek help from a trusted person and appropriate emergency or law-enforcement services."

    },


    privacy: {

        icon: "👁️",

        title: "I am worried about privacy",

        intro:
            "You can reduce exposure by reviewing what you share and who can access it.",

        steps: [

            {
                title: "Review your profile",

                text:
                    "Look at your profile as another person might see it and identify information you do not need to make public."
            },

            {
                title: "Check privacy settings",

                text:
                    "Review profile visibility, tagging, mentions, location sharing and story settings."
            },

            {
                title: "Remove unnecessary details",

                text:
                    "Consider whether public posts reveal your address, routine, location, contact information or other sensitive details."
            },

            {
                title: "Review old posts",

                text:
                    "Older posts may still contain information you no longer want publicly available."
            },

            {
                title: "Check connected apps",

                text:
                    "Review applications and services connected to your social accounts and remove access you no longer need."
            }

        ],

        warning:
            "Remember that screenshots, downloads and reposts can exist even after you delete an original post."

    },


    otp: {

        icon: "🔑",

        title: "Someone asked for my OTP",

        intro:
            "An OTP or verification code is designed to help prove that you are the person accessing an account or service.",

        steps: [

            {
                title: "Do not share it",

                text:
                    "Never give an unexpected caller, message sender or stranger your OTP."
            },

            {
                title: "Stop the conversation",

                text:
                    "If someone is pressuring you to reveal the code, do not continue following their instructions."
            },

            {
                title: "Check your account",

                text:
                    "Open the official app or website independently and check for unusual activity."
            },

            {
                title: "Change credentials if necessary",

                text:
                    "If you entered your password or other sensitive information, secure the account through its official process."
            },

            {
                title: "Contact the organisation officially",

                text:
                    "Use a verified number or official website rather than a contact detail supplied by the suspicious message."
            }

        ],

        warning:
            "An unexpected OTP can be a sign that someone is attempting to access an account or start a transaction using your details."

    }

};


/* ================================
   SHOW GUIDE
================================ */

function showGuide(type, button) {

    const data = guides[type];

    if (!data) {
        return;
    }


    document.querySelectorAll(".problem-card")
        .forEach(card => {

            card.classList.remove("selected");

        });


    button.classList.add("selected");


    document.getElementById("guideIcon").textContent =
        data.icon;


    document.getElementById("guideTitle").textContent =
        data.title;


    document.getElementById("guideIntro").textContent =
        data.intro;


    const steps =
        document.getElementById("guideSteps");

    steps.innerHTML = "";


    data.steps.forEach((step, index) => {

        const stepElement =
            document.createElement("div");

        stepElement.className =
            "guide-step";


        stepElement.innerHTML = `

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

        `;


        steps.appendChild(stepElement);

    });


    const warning =
        document.getElementById("guideWarning");


    warning.innerHTML =
        `<strong>Remember:</strong> ${data.warning}`;


    warning.classList.add("show");


    const guide =
        document.getElementById("guide");


    guide.classList.add("show");


    guide.scrollIntoView({

        behavior: "smooth",

        block: "center"

    });


    saveInteraction({

        module: "Resources",

        activity: "Safety Toolkit",

        action: "guide_opened",

        result: type

    });

}


/* ================================
   CHECKLIST
================================ */

function updateChecklist() {

    const boxes =
        document.querySelectorAll(
            ".check-items input"
        );


    let completed = 0;


    boxes.forEach(box => {

        if (box.checked) {

            completed++;

        }

    });


    const total = boxes.length;


    const percentage =
        (completed / total) * 100;


    document.getElementById("checkCount")
        .textContent =
        `${completed} / ${total} completed`;


    document.getElementById("miniProgress")
        .style.width =
        percentage + "%";


    const message =
        document.getElementById("checklistMessage");


    if (completed === 0) {

        message.textContent =
            "Complete the checklist to see your result.";

    }

    else if (completed < 4) {

        message.textContent =
            "Good start. There are still a few checks worth making before you act.";

    }

    else if (completed < total) {

        message.textContent =
            "You're checking the important things. Finish the checklist before making your decision.";

    }

    else {

        message.textContent =
            "✓ Great. You completed all seven checks. Slow down, verify independently and protect your information.";

        saveInteraction({

            module: "Resources",

            activity: "Safety Checklist",

            action: "checklist_completed",

            result: "7/7"

        });

    }

}


/* ================================
   SCROLL TO TOOLKIT
================================ */

function scrollToToolkit() {

    document.getElementById("toolkit")
        .scrollIntoView({

            behavior: "smooth"

        });

}


/* ================================
   DATABASE READY
================================ */

function saveInteraction(data) {

    const sessionID =
        sessionStorage.getItem("safeSphereSession") ||
        createSession();


    const interaction = {

        sessionID: sessionID,

        ...data,

        timestamp: new Date().toISOString()

    };


    console.log(
        "SafeSphere interaction:",
        interaction
    );

}


/* ================================
   ANONYMOUS SESSION
================================ */

function createSession() {

    const sessionID =
        "SS-" +
        Date.now().toString(36) +
        "-" +
        Math.random()
            .toString(36)
            .substring(2, 8);


    sessionStorage.setItem(
        "safeSphereSession",
        sessionID
    );


    return sessionID;
}