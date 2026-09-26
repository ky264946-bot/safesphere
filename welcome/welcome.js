const participantForm = document.getElementById("participantForm");

participantForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const ageGroup = document.getElementById("ageGroup").value;
    const category = document.getElementById("category").value;
    const institution = document.getElementById("institution").value.trim();

    if (!name || !ageGroup || !category) {
        alert("Please complete all required fields.");
        return;
    }

    const participant = {
        name,
        ageGroup,
        category,
        institution
    };

    console.log("Participant Details:", participant);

    fetch("https://safesphere-backend-c0tp.onrender.com/api/participants", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(participant)
    })
    .then(async (response) => {
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Could not save participant.");
        }

        return data;
    })
    .then((data) => {
        console.log("Participant ID:", data.participantId);

        localStorage.setItem("participantId", data.participantId);
        localStorage.setItem("participantName", name);

        alert(
            `Welcome to SafeSphere, ${name}!\n\nYour Participant Number is: ${data.participantId}`
        );

        window.location.href = "../index.html";
    })
    .catch((error) => {
        console.error("Participant registration error:", error);

        alert(
            "We could not save your participant details.\n\nPlease try again."
        );
    });
});