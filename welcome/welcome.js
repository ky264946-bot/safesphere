/* =========================================================
   SAFESPHERE
   WELCOME / PARTICIPANT REGISTRATION
========================================================= */


/* =========================================================
   CONFIGURATION
========================================================= */

const API_URL =
    "https://safesphere-backend-c0tp.onrender.com";


/* =========================================================
   ELEMENTS
========================================================= */

const accessView =
    document.getElementById("accessView");

const formView =
    document.getElementById("formView");

const userAccessButton =
    document.getElementById("userAccessButton");

const backButton =
    document.getElementById("backButton");

const continueButton =
    document.getElementById("continueButton");

const existingParticipant =
    document.getElementById("existingParticipant");

const existingParticipantName =
    document.getElementById("existingParticipantName");

const participantForm =
    document.getElementById("participantForm");

const startButton =
    document.getElementById("startButton");

const statusMessage =
    document.getElementById("statusMessage");

const nameInput =
    document.getElementById("name");

const ageGroupInput =
    document.getElementById("ageGroup");

const categoryInput =
    document.getElementById("category");

const institutionInput =
    document.getElementById("institution");


/* =========================================================
   VIEW CONTROL
========================================================= */

function showFormView() {

    if (accessView) {
        accessView.hidden = true;
    }

    if (formView) {
        formView.hidden = false;
    }

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });


    setTimeout(() => {

        if (nameInput) {
            nameInput.focus();
        }

    }, 250);
}


function showAccessView() {

    if (formView) {
        formView.hidden = true;
    }

    if (accessView) {
        accessView.hidden = false;
    }

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


/* =========================================================
   PARTICIPANT DATA
========================================================= */

function getStoredParticipant() {

    try {

        const stored =
            localStorage.getItem(
                "participantData"
            );


        if (!stored) {
            return null;
        }


        return JSON.parse(stored);

    } catch (error) {

        console.error(
            "Unable to read participant data:",
            error
        );

        return null;
    }
}


/* =========================================================
   SHOW EXISTING PARTICIPANT
========================================================= */

function loadExistingParticipant() {

    const participant =
        getStoredParticipant();


    if (
        participant &&
        participant.name
    ) {

        if (existingParticipant) {
            existingParticipant.hidden = false;
        }


        if (existingParticipantName) {

            existingParticipantName.textContent =
                participant.name;

        }

    } else {

        if (existingParticipant) {
            existingParticipant.hidden = true;
        }

    }

}


/* =========================================================
   STATUS MESSAGE
========================================================= */

function showStatus(
    message,
    type = "normal"
) {

    if (!statusMessage) {
        return;
    }


    statusMessage.textContent =
        message;


    statusMessage.className =
        "status-message";


    if (type === "success") {

        statusMessage.classList.add(
            "success"
        );

    }


    if (type === "error") {

        statusMessage.classList.add(
            "error"
        );

    }

}


/* =========================================================
   REGISTRATION KEY
========================================================= */

/*
 * Used when the current participant is continuing.
 * If no key exists, create one.
 */

function getRegistrationKey() {

    let registrationKey =
        localStorage.getItem(
            "safeSphereRegistrationKey"
        );


    if (!registrationKey) {

        registrationKey =
            createRegistrationKey();


        localStorage.setItem(
            "safeSphereRegistrationKey",
            registrationKey
        );

    }


    return registrationKey;
}


/* =========================================================
   CREATE COMPLETELY NEW REGISTRATION KEY
========================================================= */

/*
 * This is the important part for a new person using
 * the same computer/browser.
 *
 * The old registration key must NOT be reused because
 * the backend uses that key to recognise an existing
 * participant.
 */

function createRegistrationKey() {

    return (
        "ss-" +
        Date.now() +
        "-" +
        Math.random()
            .toString(36)
            .substring(2, 11)
    );

}


/* =========================================================
   START NEW PARTICIPANT REGISTRATION
========================================================= */

function startNewParticipantRegistration() {

    /*
     * Generate a fresh registration key.
     *
     * Do NOT reuse the previous person's key.
     */

    const newRegistrationKey =
        createRegistrationKey();


    localStorage.setItem(
        "safeSphereRegistrationKey",
        newRegistrationKey
    );


    /*
     * We intentionally do NOT remove the old
     * participantData yet.
     *
     * The old participant remains available until
     * the new participant is successfully registered.
     *
     * Once registration succeeds, the new participant
     * data will completely replace the old data.
     */


    showStatus("");

}


/* =========================================================
   STORE PARTICIPANT DATA
========================================================= */

function storeParticipantData(
    participant
) {

    /*
     * Replace the previous participant completely.
     */

    localStorage.setItem(
        "participantData",
        JSON.stringify(participant)
    );


    if (
        participant.participantId !== undefined &&
        participant.participantId !== null
    ) {

        localStorage.setItem(
            "participantId",
            String(
                participant.participantId
            )
        );

    }


    if (participant.name) {

        localStorage.setItem(
            "participantName",
            participant.name
        );

    }


    localStorage.setItem(
        "safeSphereRegistrationComplete",
        "true"
    );

}


/* =========================================================
   CLEAR OLD PARTICIPANT SESSION
========================================================= */

function resetParticipantSession(
    participant
) {

    /*
     * Remove old session information.
     *
     * This is necessary because the modules use
     * safesphereSessionId for activity tracking.
     */

    localStorage.removeItem(
        "safesphereSessionId"
    );


    localStorage.removeItem(
        "safesphereParticipantId"
    );


    localStorage.removeItem(
        "safesphereParticipantName"
    );


    localStorage.removeItem(
        "safesphereAgeGroup"
    );


    localStorage.removeItem(
        "safesphereCategory"
    );


    localStorage.removeItem(
        "safesphereInstitution"
    );


    /*
     * Create a fresh session for the newly registered
     * participant.
     */

    if (
        participant &&
        participant.participantId !== undefined &&
        participant.participantId !== null
    ) {

        const newSessionId =
            "participant-" +
            participant.participantId;


        localStorage.setItem(
            "safesphereSessionId",
            newSessionId
        );


        localStorage.setItem(
            "participantId",
            String(
                participant.participantId
            )
        );


        if (participant.name) {

            localStorage.setItem(
                "participantName",
                participant.name
            );

        }

    }

}


/* =========================================================
   USER / PARTICIPANT ACCESS
========================================================= */

if (userAccessButton) {

    userAccessButton.addEventListener(
        "click",
        () => {

            /*
             * This button means that a NEW participant
             * wants to enter SafeSphere.
             *
             * Therefore create a fresh registration key.
             */

            startNewParticipantRegistration();


            /*
             * Open the participant details form.
             */

            showFormView();

        }
    );

}


/* =========================================================
   BACK BUTTON
========================================================= */

if (backButton) {

    backButton.addEventListener(
        "click",
        () => {

            showAccessView();

        }
    );

}


/* =========================================================
   RETURNING PARTICIPANT
========================================================= */

if (continueButton) {

    continueButton.addEventListener(
        "click",
        () => {

            const participant =
                getStoredParticipant();


            if (
                participant &&
                participant.participantId
            ) {

                /*
                 * This is intentionally the ONLY place
                 * where the existing participant can
                 * continue without registration.
                 */

                window.location.href =
                    "../index.html";

            } else {

                showFormView();

            }

        }
    );

}


/* =========================================================
   FORM SUBMISSION
========================================================= */

if (participantForm) {

    participantForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();


            /* ---------------------------------------------
               GET FORM VALUES
            --------------------------------------------- */

            const name =
                nameInput.value.trim();


            const ageGroup =
                ageGroupInput.value;


            const category =
                categoryInput.value;


            const institution =
                institutionInput.value.trim();


            /* ---------------------------------------------
               VALIDATION
            --------------------------------------------- */

            if (!name) {

                alert(
                    "Please enter your name."
                );

                nameInput.focus();

                return;
            }


            if (!ageGroup) {

                alert(
                    "Please select your age group."
                );

                ageGroupInput.focus();

                return;
            }


            if (!category) {

                alert(
                    "Please select your category."
                );

                categoryInput.focus();

                return;
            }


            /* ---------------------------------------------
               BUTTON STATE
            --------------------------------------------- */

            startButton.disabled = true;


            startButton.innerHTML =
                `
                    <span>Saving details...</span>
                    <span>...</span>
                `;


            showStatus(
                "Connecting to SafeSphere..."
            );


            try {


                /* -----------------------------------------
                   REGISTRATION KEY
                ----------------------------------------- */

                /*
                 * The Participant button has already created
                 * a NEW key.
                 *
                 * Do not accidentally generate/reuse the
                 * previous participant's key.
                 */

                const registrationKey =
                    localStorage.getItem(
                        "safeSphereRegistrationKey"
                    ) || createRegistrationKey();


                /*
                 * Make sure the key is stored.
                 */

                localStorage.setItem(
                    "safeSphereRegistrationKey",
                    registrationKey
                );


                /* -----------------------------------------
                   REQUEST
                ----------------------------------------- */

                const response =
                    await fetch(
                        `${API_URL}/api/participants`,
                        {
                            method: "POST",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body: JSON.stringify({

                                name:
                                    name,

                                ageGroup:
                                    ageGroup,

                                category:
                                    category,

                                institution:
                                    institution,

                                registrationKey:
                                    registrationKey

                            })
                        }
                    );


                /* -----------------------------------------
                   RESPONSE
                ----------------------------------------- */

                const data =
                    await response.json();


                if (
                    !response.ok ||
                    !data.success
                ) {

                    throw new Error(
                        data.message ||
                        "Unable to register participant."
                    );

                }


                /* -----------------------------------------
                   PARTICIPANT DATA
                ----------------------------------------- */

                const participant =
                    data.participant || {

                        participantId:
                            data.participantId,

                        name:
                            name,

                        ageGroup:
                            ageGroup,

                        category:
                            category,

                        institution:
                            institution

                    };


                /*
                 * Some backend responses may return the
                 * participantId separately.
                 */

                if (
                    data.participantId &&
                    !participant.participantId
                ) {

                    participant.participantId =
                        data.participantId;

                }


                /* -----------------------------------------
                   STORE NEW PARTICIPANT
                ----------------------------------------- */

                /*
                 * This replaces the previous person's
                 * participantData.
                 */

                storeParticipantData(
                    participant
                );


                /* -----------------------------------------
                   RESET SESSION
                ----------------------------------------- */

                /*
                 * Remove the old person's session and
                 * create a session for the new participant.
                 */

                resetParticipantSession(
                    participant
                );


                /* -----------------------------------------
                   SUCCESS
                ----------------------------------------- */

                showStatus(
                    "Details saved. Opening SafeSphere...",
                    "success"
                );


                setTimeout(
                    () => {

                        window.location.href =
                            "../index.html";

                    },
                    700
                );


            } catch (error) {

                console.error(
                    "Participant registration error:",
                    error
                );


                showStatus(
                    error.message ||
                    "Something went wrong. Please try again.",
                    "error"
                );


                /* -----------------------------------------
                   RESTORE BUTTON
                ----------------------------------------- */

                startButton.disabled =
                    false;


                startButton.innerHTML =
                    `
                        <span>
                            Start SafeSphere
                        </span>

                        <span>
                            →
                        </span>
                    `;

            }

        }
    );

}


/* =========================================================
   INITIAL LOAD
========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        loadExistingParticipant();

    }
);