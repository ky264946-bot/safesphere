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
        name: name,
        ageGroup: ageGroup,
        category: category,
        institution: institution
    };

    console.log("Participant Details:", participant);

fetch("http://localhost:5000/api/participants",   {
    method: "POST",
    headers: {
        "Content-Type": "application/json"
    },
    body: JSON.stringify(participant)
})
.then(response => response.json())
.then(data => {

    if (!data.success) {
        throw new Error(data.message || "Could not save participant.");
    }

    console.log("Participant ID:", data.participantId);

    // Store participant number for use throughout SafeSphere
    localStorage.setItem(
        "participantId",
        data.participantId
    );

    localStorage.setItem(
        "participantName",
        name
    );

    alert(
        "Welcome to SafeSphere, " +
        name +
        "!\n\nYour Participant Number is: " +
        data.participantId
    );

    // Temporary navigation
    window.location.href = "../index.html";
})
.catch(error => {

    console.error("Participant registration error:", error);

    alert(
        "We could not save your participant details.\n\n" +
        "Please try again."
    );
});
});