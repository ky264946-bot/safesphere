(function () {
    try {
        const rawData = localStorage.getItem("participantData");

        if (!rawData) {
            window.location.replace("../welcome/welcome.html");
            return;
        }

        const participant = JSON.parse(rawData);

        if (!participant.participantId || !participant.name) {
            localStorage.removeItem("participantData");
            window.location.replace("../welcome/welcome.html");
        }

    } catch (error) {
        localStorage.removeItem("participantData");
        window.location.replace("../welcome/welcome.html");
    }
})();