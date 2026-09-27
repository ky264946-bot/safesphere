/* =========================================================
   SAFESPHERE
   WELCOME / PARTICIPANT REGISTRATION
========================================================= */

const participantForm = document.getElementById("participantForm");

const nameInput = document.getElementById("name");
const ageGroupInput = document.getElementById("ageGroup");
const categoryInput = document.getElementById("category");
const institutionInput = document.getElementById("institution");

const nameError = document.getElementById("nameError");
const ageGroupError = document.getElementById("ageGroupError");
const categoryError = document.getElementById("categoryError");

const startButton = document.getElementById("startButton");
const buttonText = startButton.querySelector(".button-text");
const buttonArrow = startButton.querySelector(".button-arrow");
const formStatus = document.getElementById("formStatus");


const API_URL =
    "https://safesphere-backend-c0tp.onrender.com/api/participants";


let isSubmitting = false;


/* =========================================================
   HELPER — SHOW ERROR
========================================================= */

function showError(input, errorElement, message) {

    input.classList.add("invalid");

    errorElement.textContent = message;
}


/* =========================================================
   HELPER — CLEAR ERROR
========================================================= */

function clearError(input, errorElement) {

    input.classList.remove("invalid");

    errorElement.textContent = "";
}


/* =========================================================
   NAME VALIDATION
========================================================= */

function validateName() {

    const name = nameInput.value.trim();

    clearError(nameInput, nameError);

    if (!name) {

        showError(
            nameInput,
            nameError,
            "Please enter your name."
        );

        return false;
    }


    /*
     * At least two alphabetic characters.
     *
     * Allows:
     * Kavita
     * Kavita Yadav
     * Mary-Jane
     * O'Connor
     *
     * Rejects:
     * A
     * 123
     * A1
     * @@@
     */

    const validNamePattern =
        /^[A-Za-zÀ-ÖØ-öø-ÿ]+(?:[ '-][A-Za-zÀ-ÖØ-öø-ÿ]+)*$/;


    if (!validNamePattern.test(name)) {

        showError(
            nameInput,
            nameError,
            "Please enter a valid name using letters only."
        );

        return false;
    }


    const alphabeticCharacters =
        name.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ]/g, "");


    if (alphabeticCharacters.length < 2) {

        showError(
            nameInput,
            nameError,
            "Please enter at least two letters."
        );

        return false;
    }


    return true;
}


/* =========================================================
   AGE GROUP VALIDATION
========================================================= */

function validateAgeGroup() {

    clearError(ageGroupInput, ageGroupError);

    if (!ageGroupInput.value) {

        showError(
            ageGroupInput,
            ageGroupError,
            "Please select your age group."
        );

        return false;
    }

    return true;
}


/* =========================================================
   CATEGORY VALIDATION
========================================================= */

function validateCategory() {

    clearError(categoryInput, categoryError);

    if (!categoryInput.value) {

        showError(
            categoryInput,
            categoryError,
            "Please select your category."
        );

        return false;
    }

    return true;
}


/* =========================================================
   LIVE VALIDATION
========================================================= */

nameInput.addEventListener("blur", validateName);

ageGroupInput.addEventListener(
    "change",
    validateAgeGroup
);

categoryInput.addEventListener(
    "change",
    validateCategory
);


/* =========================================================
   CLEAR NAME ERROR WHILE TYPING
========================================================= */

nameInput.addEventListener("input", function () {

    if (nameInput.classList.contains("invalid")) {
        validateName();
    }

});


/* =========================================================
   FORM SUBMISSION
========================================================= */

participantForm.addEventListener(
    "submit",
    async function (event) {

        event.preventDefault();


        /*
         * Prevent accidental double-clicks or
         * repeated submissions while waiting
         * for the backend.
         */

        if (isSubmitting) {
            return;
        }


        const validName = validateName();

        const validAgeGroup = validateAgeGroup();

        const validCategory = validateCategory();


        if (
            !validName ||
            !validAgeGroup ||
            !validCategory
        ) {

            formStatus.textContent =
                "Please correct the highlighted fields.";

            formStatus.className =
                "form-status error";

            return;
        }


        const name =
            nameInput.value.trim();

        const ageGroup =
            ageGroupInput.value;

        const category =
            categoryInput.value;

        const institution =
            institutionInput.value.trim();


        const participant = {
            name,
            ageGroup,
            category,
            institution
        };


        console.log(
            "Participant Details:",
            participant
        );


        /* -------------------------------------------------
           START SUBMISSION
        ------------------------------------------------- */

        isSubmitting = true;

        startButton.disabled = true;

        buttonText.textContent =
            "Setting up your SafeSphere...";

        buttonArrow.textContent =
            "•••";

        formStatus.textContent =
            "Please wait while we register your participation.";

        formStatus.className =
            "form-status";


        try {

            const response = await fetch(
                API_URL,
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body:
                        JSON.stringify(participant)
                }
            );


            let data;

            try {

                data =
                    await response.json();

            } catch {

                throw new Error(
                    "The server returned an invalid response."
                );

            }


            if (
                !response.ok ||
                !data.success ||
                !data.participantId
            ) {

                throw new Error(
                    data.message ||
                    "Could not save participant details."
                );

            }


            console.log(
                "Participant ID:",
                data.participantId
            );


            /* -------------------------------------------------
               STORE COMPLETE PARTICIPANT IDENTITY
            ------------------------------------------------- */

            const participantData = {

                participantId:
                    data.participantId,

                name,

                ageGroup,

                category,

                institution
            };


            localStorage.setItem(
                "participantData",
                JSON.stringify(participantData)
            );


            /*
             * Keep existing compatibility keys.
             */

            localStorage.setItem(
                "participantId",
                String(data.participantId)
            );


            localStorage.setItem(
                "participantName",
                name
            );


            console.log(
                "Saved participantData:",
                participantData
            );


            /* -------------------------------------------------
               SUCCESS
            ------------------------------------------------- */

            formStatus.textContent =
                "Registration successful.";

            formStatus.className =
                "form-status success";


            buttonText.textContent =
                "Welcome to SafeSphere";

            buttonArrow.textContent =
                "✓";


            /*
             * Give the browser a moment to save the
             * localStorage value before navigating.
             */

            setTimeout(function () {

                window.location.href =
                    "../index.html";

            }, 500);


        } catch (error) {

            console.error(
                "Participant registration error:",
                error
            );


            formStatus.textContent =
                "We couldn't connect to SafeSphere. Please try again.";

            formStatus.className =
                "form-status error";


            startButton.disabled = false;

            buttonText.textContent =
                "Start SafeSphere";

            buttonArrow.textContent =
                "→";


            isSubmitting = false;


            alert(
                "We could not save your participant details.\n\n" +
                "Please check your internet connection and try again."
            );

        }

    }
);