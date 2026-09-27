// =====================================================
// SAFESPHERE
// PARTICIPANT REGISTRATION
// =====================================================

const API_URL =
    "https://safesphere-backend-c0tp.onrender.com";


// =====================================================
// DOM ELEMENTS
// =====================================================

const form =
    document.getElementById("participantForm");

const startButton =
    document.getElementById("startButton");

const statusMessage =
    document.getElementById("statusMessage");


// =====================================================
// GENERATE REGISTRATION KEY
// =====================================================

function generateRegistrationKey() {

    const storageKey =
        "safeSphereRegistrationKey";

    try {

        const existingKey =
            localStorage.getItem(storageKey);

        if (existingKey) {

            return existingKey;

        }


        let newKey;


        if (
            window.crypto &&
            typeof window.crypto.randomUUID === "function"
        ) {

            newKey =
                window.crypto.randomUUID();

        } else {

            newKey =
                "ss-" +
                Date.now().toString(36) +
                "-" +
                Math.random()
                    .toString(36)
                    .substring(2, 12);

        }


        localStorage.setItem(
            storageKey,
            newKey
        );


        return newKey;

    } catch (error) {

        return (
            "ss-" +
            Date.now().toString(36) +
            "-" +
            Math.random()
                .toString(36)
                .substring(2, 12)
        );

    }

}


// =====================================================
// GET REGISTRATION KEY
// =====================================================

function getRegistrationKey() {

    const storageKey =
        "safeSphereRegistrationKey";


    try {

        let key =
            localStorage.getItem(storageKey);


        if (!key) {

            key =
                generateRegistrationKey();

        }


        return key;

    } catch (error) {

        return generateRegistrationKey();

    }

}


// =====================================================
// SHOW STATUS
// =====================================================

function showStatus(
    message,
    type = "info"
) {

    if (!statusMessage) {

        return;

    }


    statusMessage.textContent =
        message;

    statusMessage.className =
        `status-message ${type}`;

}


// =====================================================
// VALIDATE NAME
// =====================================================

function validateName(name) {

    const cleanName =
        name.trim();


    if (!cleanName) {

        return "Please enter your name.";

    }


    if (cleanName.length < 2) {

        return "Please enter a valid name.";

    }


    // Prevent obvious single-character/test input
    if (
        cleanName.length === 1 ||
        /^[^a-zA-Z]+$/.test(cleanName)
    ) {

        return "Please enter a valid name.";

    }


    return "";

}


// =====================================================
// VALIDATE FORM
// =====================================================

function validateForm() {

    const nameInput =
        document.getElementById("name");

    const ageGroupInput =
        document.getElementById("ageGroup");

    const categoryInput =
        document.getElementById("category");

    const institutionInput =
        document.getElementById("institution");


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


    // -------------------------------------------------
    // NAME
    // -------------------------------------------------

    const nameError =
        validateName(name);


    if (nameError) {

        alert(nameError);

        if (nameInput) {

            nameInput.focus();

        }

        return null;

    }


    // -------------------------------------------------
    // AGE GROUP
    // -------------------------------------------------

    if (!ageGroup) {

        alert(
            "Please select your age group."
        );

        if (ageGroupInput) {

            ageGroupInput.focus();

        }

        return null;

    }


    // -------------------------------------------------
    // CATEGORY
    // -------------------------------------------------

    if (!category) {

        alert(
            "Please select your category."
        );

        if (categoryInput) {

            categoryInput.focus();

        }

        return null;

    }


    return {

        name,

        ageGroup,

        category,

        institution

    };

}


// =====================================================
// STORE PARTICIPANT DATA
// =====================================================

function storeParticipantData(
    data,
    fallbackData
) {

    const participantId =
        data.participantId;


    if (
        participantId === undefined ||
        participantId === null ||
        participantId === ""
    ) {

        throw new Error(
            "Participant ID was not returned."
        );

    }


    const participant =
        data.participant || {};


    const participantData = {

        participantId:
            participantId,

        name:
            participant.name ||
            fallbackData.name,

        ageGroup:
            participant.ageGroup ||
            fallbackData.ageGroup,

        category:
            participant.category ||
            fallbackData.category,

        institution:
            participant.institution ??
            fallbackData.institution

    };


    localStorage.setItem(
        "participantData",
        JSON.stringify(participantData)
    );


    localStorage.setItem(
        "participantId",
        String(participantId)
    );


    localStorage.setItem(
        "participantName",
        participantData.name
    );


    return participantData;

}


// =====================================================
// SUBMIT PARTICIPANT
// =====================================================

if (form) {

    form.addEventListener(
        "submit",
        async (event) => {

            event.preventDefault();


            // -------------------------------------------------
            // VALIDATE
            // -------------------------------------------------

            const formData =
                validateForm();


            if (!formData) {

                return;

            }


            // -------------------------------------------------
            // PREVENT DOUBLE CLICK
            // -------------------------------------------------

            if (
                startButton &&
                startButton.disabled
            ) {

                return;

            }


            const registrationKey =
                getRegistrationKey();


            // -------------------------------------------------
            // DISABLE BUTTON
            // -------------------------------------------------

            if (startButton) {

                startButton.disabled =
                    true;

                startButton.textContent =
                    "Connecting...";

            }


            showStatus(
                "Saving your participant details...",
                "loading"
            );


            try {

                // -------------------------------------------------
                // SEND PARTICIPANT DATA
                // -------------------------------------------------

                const response =
                    await fetch(
                        `${API_URL}/api/participants`,
                        {
                            method: "POST",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body:
                                JSON.stringify({

                                    name:
                                        formData.name,

                                    ageGroup:
                                        formData.ageGroup,

                                    category:
                                        formData.category,

                                    institution:
                                        formData.institution,

                                    registrationKey:
                                        registrationKey

                                })

                        }
                    );


                let data;


                try {

                    data =
                        await response.json();

                } catch (jsonError) {

                    throw new Error(
                        "The server returned an invalid response."
                    );

                }


                // -------------------------------------------------
                // SERVER ERROR
                // -------------------------------------------------

                if (
                    !response.ok ||
                    !data.success
                ) {

                    throw new Error(
                        data.message ||
                        "Could not register participant."
                    );

                }


                // -------------------------------------------------
                // STORE PARTICIPANT
                // -------------------------------------------------

                const participantData =
                    storeParticipantData(
                        data,
                        formData
                    );


                // -------------------------------------------------
                // SAVE REGISTRATION STATE
                // -------------------------------------------------

                localStorage.setItem(
                    "safeSphereRegistrationComplete",
                    "true"
                );


                // -------------------------------------------------
                // SHOW SUCCESS
                // -------------------------------------------------

                if (startButton) {

                    startButton.textContent =
                        data.existing
                            ? "Welcome Back ✓"
                            : "Welcome to SafeSphere ✓";

                }


                showStatus(
                    data.existing
                        ? "Welcome back! Your existing participant profile was restored."
                        : "Registration successful! Welcome to SafeSphere.",
                    "success"
                );


                // -------------------------------------------------
                // NAVIGATE
                // -------------------------------------------------

                setTimeout(
                    () => {

                        window.location.href =
                            "../index.html";

                    },
                    700
                );

            } catch (error) {

                console.error(
                    "❌ Participant registration error:",
                    error
                );


                showStatus(
                    error.message ||
                    "Something went wrong. Please try again.",
                    "error"
                );


                if (startButton) {

                    startButton.disabled =
                        false;

                    startButton.textContent =
                        "Start SafeSphere";

                }

            }

        }
    );

}