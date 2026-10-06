/* =========================================================
   SAFESPHERE
   WELCOME / PARTICIPANT ACCESS
========================================================= */

const API_URL = "https://safesphere-backend-c0tp.onrender.com";

const PARTICIPANTS_STORAGE_KEY = "safeSphereParticipants";


/* =========================================================
   DOM ELEMENTS
========================================================= */

const accessView =
    document.getElementById("accessView");

const profilesView =
    document.getElementById("profilesView");

const formView =
    document.getElementById("formView");

const userAccessButton =
    document.getElementById("userAccessButton");

const existingParticipantButton =
    document.getElementById("existingParticipantButton");

const profilesBackButton =
    document.getElementById("profilesBackButton");

const participantProfiles =
    document.getElementById("participantProfiles");

const noParticipantsMessage =
    document.getElementById("noParticipantsMessage");

const newParticipantButton =
    document.getElementById("newParticipantButton");

const backButton =
    document.getElementById("backButton");

const continueButton =
    document.getElementById("continueButton");

const participantForm =
    document.getElementById("participantForm");

const statusMessage =
    document.getElementById("statusMessage");

const startButton =
    document.getElementById("startButton");

const nameInput =
    document.getElementById("name");

const ageGroupInput =
    document.getElementById("ageGroup");

const categoryInput =
    document.getElementById("category");

const institutionInput =
    document.getElementById("institution");


/* =========================================================
   STORAGE HELPERS
========================================================= */

function getStoredParticipant() {

    try {

        const stored =
            localStorage.getItem("participantData");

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
   MULTIPLE PARTICIPANT PROFILES
========================================================= */

function getStoredParticipants() {

    try {

        const stored =
            localStorage.getItem(
                PARTICIPANTS_STORAGE_KEY
            );

        if (!stored) {
            return [];
        }

        const participants =
            JSON.parse(stored);

        if (!Array.isArray(participants)) {
            return [];
        }

        return participants;

    } catch (error) {

        console.error(
            "Unable to read participant profiles:",
            error
        );

        return [];
    }
}


function saveStoredParticipants(participants) {

    try {

        localStorage.setItem(
            PARTICIPANTS_STORAGE_KEY,
            JSON.stringify(participants)
        );

    } catch (error) {

        console.error(
            "Unable to save participant profiles:",
            error
        );
    }
}


/* =========================================================
   REGISTRATION KEY
========================================================= */

function getRegistrationKey() {

    let registrationKey =
        localStorage.getItem(
            "safeSphereRegistrationKey"
        );

    if (!registrationKey) {

        registrationKey =
            "ss-" +
            Date.now() +
            "-" +
            Math.random()
                .toString(36)
                .substring(2, 11);

        localStorage.setItem(
            "safeSphereRegistrationKey",
            registrationKey
        );
    }

    return registrationKey;
}


/* =========================================================
   SAVE PARTICIPANT TO LOCAL PROFILE LIST
========================================================= */

function saveParticipantToProfiles(
    participant
) {

    if (
        !participant ||
        !participant.participantId
    ) {
        return;
    }

    const participants =
        getStoredParticipants();

    const participantId =
        String(
            participant.participantId
        );

    const existingIndex =
        participants.findIndex(
            (item) =>
                String(
                    item.participantId || ""
                ) === participantId
        );

    const profile = {

        participantId:
            participant.participantId,

        name:
            participant.name || "",

        ageGroup:
            participant.ageGroup || "",

        category:
            participant.category || "",

        institution:
            participant.institution || "",

        registrationKey:
            participant.registrationKey ||
            participant.registration_key ||
            localStorage.getItem(
                "safeSphereRegistrationKey"
            ) ||
            "",

        createdAt:
            participant.createdAt ||
            participant.created_at ||
            new Date().toISOString()
    };


    if (existingIndex >= 0) {

        participants[existingIndex] = {
            ...participants[existingIndex],
            ...profile
        };

    } else {

        participants.push(profile);
    }


    saveStoredParticipants(
        participants
    );
}


/* =========================================================
   STORE ACTIVE PARTICIPANT
========================================================= */

function storeParticipantData(
    participant
) {

    if (!participant) {
        return;
    }


    localStorage.setItem(
        "participantData",
        JSON.stringify(participant)
    );


    if (participant.participantId) {

        localStorage.setItem(
            "participantId",
            participant.participantId
        );
    }


    if (participant.name) {

        localStorage.setItem(
            "participantName",
            participant.name
        );
    }


    if (
        participant.registrationKey ||
        participant.registration_key
    ) {

        localStorage.setItem(
            "safeSphereRegistrationKey",
            participant.registrationKey ||
            participant.registration_key
        );
    }


    localStorage.setItem(
        "safeSphereRegistrationComplete",
        "true"
    );
}


/* =========================================================
   SET ACTIVE PARTICIPANT FROM PROFILE
========================================================= */

function setActiveParticipant(
    participant
) {

    if (!participant) {
        return;
    }


    storeParticipantData(
        participant
    );


    /*
       Preserve the selected participant
       inside the local profile list as well.
    */

    saveParticipantToProfiles(
        participant
    );
}


/* =========================================================
   START COMPLETELY NEW PARTICIPANT
========================================================= */

function startNewParticipant() {

    /*
       Only active participant/session information
       is cleared.

       The saved profile list remains untouched.
    */

    localStorage.removeItem(
        "participantData"
    );

    localStorage.removeItem(
        "participantId"
    );

    localStorage.removeItem(
        "participantName"
    );

    localStorage.removeItem(
        "safeSphereRegistrationComplete"
    );

    localStorage.removeItem(
        "safeSphereRegistrationKey"
    );

    localStorage.removeItem(
        "safesphereSessionId"
    );


    if (participantForm) {

        participantForm.reset();
    }


    if (statusMessage) {

        statusMessage.textContent = "";

        statusMessage.className =
            "status-message";
    }


    showFormView();
}


/* =========================================================
   VIEW MANAGEMENT
========================================================= */

function hideAllViews() {

    if (accessView) {

        accessView.hidden = true;
    }

    if (profilesView) {

        profilesView.hidden = true;
    }

    if (formView) {

        formView.hidden = true;
    }
}


/* ---------------------------------------------------------
   ACCESS VIEW
--------------------------------------------------------- */

function showAccessView() {

    hideAllViews();

    if (accessView) {

        accessView.hidden = false;
    }
}


/* ---------------------------------------------------------
   PROFILE VIEW
--------------------------------------------------------- */

function showProfilesView() {

    hideAllViews();

    if (profilesView) {

        profilesView.hidden = false;
    }

    renderParticipantProfiles();
}


/* ---------------------------------------------------------
   FORM VIEW
--------------------------------------------------------- */

function showFormView() {

    hideAllViews();

    if (formView) {

        formView.hidden = false;
    }

    if (nameInput) {

        nameInput.focus();
    }
}


/* =========================================================
   PROFILE AVATAR
========================================================= */

function getInitials(name) {

    if (!name) {
        return "?";
    }

    const words =
        String(name)
            .trim()
            .split(/\s+/)
            .filter(Boolean);

    if (words.length === 1) {

        return words[0]
            .substring(0, 2)
            .toUpperCase();
    }

    return (
        words[0].charAt(0) +
        words[words.length - 1].charAt(0)
    ).toUpperCase();
}


/* =========================================================
   ESCAPE HTML
========================================================= */

function escapeHTML(value) {

    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}


/* =========================================================
   RENDER PARTICIPANT PROFILES
========================================================= */

function renderParticipantProfiles() {

    if (!participantProfiles) {
        return;
    }


    const participants =
        getStoredParticipants();


    participantProfiles.innerHTML = "";


    if (
        !participants.length
    ) {

        if (noParticipantsMessage) {

            noParticipantsMessage.hidden =
                false;
        }

        return;
    }


    if (noParticipantsMessage) {

        noParticipantsMessage.hidden =
            true;
    }


    participants.forEach(
        (participant, index) => {

            const profile =
                document.createElement(
                    "div"
                );

            profile.className =
                "participant-profile";


            const avatar =
                document.createElement(
                    "div"
                );

            avatar.className =
                "profile-avatar";

            avatar.textContent =
                getInitials(
                    participant.name
                );


            const info =
                document.createElement(
                    "div"
                );

            info.className =
                "profile-info";


            const name =
                document.createElement(
                    "span"
                );

            name.className =
                "profile-name";

            name.textContent =
                participant.name ||
                "Participant";


            const id =
                document.createElement(
                    "span"
                );

            id.className =
                "profile-id";

            id.textContent =
                participant.participantId
                    ? "ID: " +
                      participant.participantId
                    : "Participant profile";


            info.appendChild(name);

            info.appendChild(id);


            const selectButton =
                document.createElement(
                    "button"
                );

            selectButton.type =
                "button";

            selectButton.className =
                "select-profile-button";

            selectButton.textContent =
                "Continue";


            selectButton.addEventListener(
                "click",
                () => {

                    selectParticipant(
                        participant
                    );
                }
            );


            profile.appendChild(
                avatar
            );

            profile.appendChild(
                info
            );

            profile.appendChild(
                selectButton
            );


            participantProfiles.appendChild(
                profile
            );
        }
    );
}


/* =========================================================
   SELECT EXISTING PARTICIPANT
========================================================= */

function selectParticipant(
    participant
) {

    if (
        !participant ||
        !participant.participantId
    ) {

        return;
    }


    setActiveParticipant(
        participant
    );


    window.location.href =
        "../index.html";
}


/* =========================================================
   LOAD CURRENT PARTICIPANT
========================================================= */

function loadExistingParticipant() {

    const participant =
        getStoredParticipant();


    if (
        participant &&
        participant.participantId
    ) {

        /*
           Make sure the current participant
           is also present in the profile list.
        */

        saveParticipantToProfiles(
            participant
        );
    }
}


/* =========================================================
   FORM STATUS
========================================================= */

function setStatus(
    message,
    type = ""
) {

    if (!statusMessage) {
        return;
    }


    statusMessage.textContent =
        message;


    statusMessage.className =
        "status-message";


    if (type) {

        statusMessage.classList.add(
            type
        );
    }
}


/* =========================================================
   START BUTTON STATE
========================================================= */

function setLoading(
    loading
) {

    if (!startButton) {
        return;
    }


    startButton.disabled =
        loading;


    if (loading) {

        startButton.textContent =
            "Starting...";

    } else {

        startButton.textContent =
            "Start SafeSphere";
    }
}


/* =========================================================
   USER ACCESS
   NEW PARTICIPANT
========================================================= */

if (userAccessButton) {

    userAccessButton.addEventListener(
        "click",
        () => {

            startNewParticipant();
        }
    );
}


/* =========================================================
   EXISTING PARTICIPANT
========================================================= */

if (existingParticipantButton) {

    existingParticipantButton.addEventListener(
        "click",
        () => {

            showProfilesView();
        }
    );
}


/* =========================================================
   BACK FROM PROFILES
========================================================= */

if (profilesBackButton) {

    profilesBackButton.addEventListener(
        "click",
        () => {

            showAccessView();
        }
    );
}


/* =========================================================
   NEW PARTICIPANT FROM PROFILE PAGE
========================================================= */

if (newParticipantButton) {

    newParticipantButton.addEventListener(
        "click",
        () => {

            startNewParticipant();
        }
    );
}


/* =========================================================
   BACK FROM REGISTRATION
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
   CONTINUE BUTTON
   KEPT FOR EXISTING HTML COMPATIBILITY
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

                setActiveParticipant(
                    participant
                );

                window.location.href =
                    "../index.html";

            } else {

                showFormView();
            }
        }
    );
}


/* =========================================================
   PARTICIPANT REGISTRATION
========================================================= */

if (participantForm) {

    participantForm.addEventListener(
        "submit",
        async (event) => {

            event.preventDefault();


            const name =
                nameInput
                    ? nameInput.value.trim()
                    : "";

            const ageGroup =
                ageGroupInput
                    ? ageGroupInput.value
                    : "";

            const category =
                categoryInput
                    ? categoryInput.value
                    : "";

            const institution =
                institutionInput
                    ? institutionInput.value.trim()
                    : "";


            if (!name) {

                setStatus(
                    "Please enter your name.",
                    "error"
                );

                if (nameInput) {
                    nameInput.focus();
                }

                return;
            }


            if (!ageGroup) {

                setStatus(
                    "Please select your age group.",
                    "error"
                );

                return;
            }


            if (!category) {

                setStatus(
                    "Please select your category.",
                    "error"
                );

                return;
            }


            if (!institution) {

                setStatus(
                    "Please enter your institution.",
                    "error"
                );

                if (institutionInput) {
                    institutionInput.focus();
                }

                return;
            }


            setLoading(true);

            setStatus(
                "Creating your participant profile..."
            );


            /*
               A fresh registration gets a fresh
               registration key.
            */

            const registrationKey =
                getRegistrationKey();


            try {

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


                const data =
                    await response.json()
                        .catch(
                            () => ({})
                        );


                if (!response.ok) {

                    throw new Error(
                        data.message ||
                        data.error ||
                        "Unable to create participant."
                    );
                }


                /*
                   Support the participant object
                   returned by the existing backend.
                */

                const participant =
                    data.participant ||
                    data.data ||
                    data;


                if (
                    !participant ||
                    !participant.participantId
                ) {

                    throw new Error(
                        "Participant was created but no participant ID was returned."
                    );
                }


                /*
                   Keep registration information
                   with the local profile.
                */

                if (
                    !participant.registrationKey &&
                    !participant.registration_key
                ) {

                    participant.registrationKey =
                        registrationKey;
                }


                /*
                   Save profile BEFORE setting it
                   as the active participant.
                */

                saveParticipantToProfiles(
                    participant
                );


                storeParticipantData(
                    participant
                );


                setStatus(
                    "Profile created successfully. Opening SafeSphere..."
                );


                setTimeout(
                    () => {

                        window.location.href =
                            "../index.html";

                    },
                    250
                );

            } catch (error) {

                console.error(
                    "Participant registration failed:",
                    error
                );


                setStatus(
                    error.message ||
                    "Something went wrong. Please try again.",
                    "error"
                );

            } finally {

                setLoading(false);
            }
        }
    );
}


/* =========================================================
   PAGE INITIALIZATION
========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        /*
           Do NOT automatically enter Home.

           Welcome is the starting page.
           The user explicitly chooses:
           - New Participant
           - Existing Participant
           - Admin
        */

        loadExistingParticipant();

        showAccessView();
    }
);