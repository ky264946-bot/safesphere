// =====================================================
// SAFESPHERE QUIZ QUESTIONS
// =====================================================

const sections = [

    // =================================================
    // SOCIAL MEDIA SAFETY
    // =================================================

    {
        name: "Social Media Safety",

        questions: [

            {
                topic: "PRIVACY",

                question:
                    "You are posting a photo from college. Your location is visible in the background. What should you do?",

                options: [
                    "Post it immediately",
                    "Check whether the location reveals private information",
                    "Add your home address",
                    "Tag everyone you know"
                ],

                answer: 1,

                explanation:
                    "Photos can reveal locations and other information. Check what is visible before posting."
            },

            {
                topic: "SHARING",

                question:
                    "A new online friend asks for your home address. What should you do?",

                options: [
                    "Send it to them",
                    "Send your live location",
                    "Avoid sharing your address",
                    "Ask them for their address first"
                ],

                answer: 2,

                explanation:
                    "Your home address is personal information and should not be shared with unknown people online."
            },

            {
                topic: "PROFILE PRIVACY",

                question:
                    "You want to reduce who can see your social-media posts. Which setting should you check?",

                options: [
                    "Profile privacy settings",
                    "Phone brightness",
                    "Notification sound",
                    "Wallpaper settings"
                ],

                answer: 0,

                explanation:
                    "Privacy settings control who can access or interact with your online content."
            },

            {
                topic: "TAGGING",

                question:
                    "A friend tags you in a photo that reveals information you did not want to share publicly. What is a safer action?",

                options: [
                    "Ignore it every time",
                    "Ask the friend to remove it or adjust the tag",
                    "Share the photo again",
                    "Add your location"
                ],

                answer: 1,

                explanation:
                    "You can communicate with the person who posted the content and use available tagging or privacy controls."
            },

            {
                topic: "POSTING",

                question:
                    "Before posting something publicly, what is a useful question to ask yourself?",

                options: [
                    "Will everyone like it?",
                    "Could this reveal information I want to keep private?",
                    "Can I post it quickly?",
                    "Will it get many likes?"
                ],

                answer: 1,

                explanation:
                    "Thinking about what information a post reveals can help you avoid accidental oversharing."
            }

        ]
    },


    // =================================================
    // DIGITAL FOOTPRINT
    // =================================================

    {
        name: "Digital Footprint",

        questions: [

            {
                topic: "DIGITAL FOOTPRINT",

                question:
                    "Which activity can become part of your digital footprint?",

                options: [
                    "Posting a public comment",
                    "Thinking about a post",
                    "Reading a book offline",
                    "Walking outside"
                ],

                answer: 0,

                explanation:
                    "Public online activity such as comments can contribute to your digital footprint."
            },

            {
                topic: "ONLINE HISTORY",

                question:
                    "Why should you think before posting something publicly?",

                options: [
                    "Online content may remain accessible or be copied",
                    "Posts always disappear immediately",
                    "Nobody can take screenshots",
                    "Only your friends can see everything"
                ],

                answer: 0,

                explanation:
                    "Online content can be copied, shared or remain accessible even after you remove the original post."
            },

            {
                topic: "COMMENTS",

                question:
                    "You are angry and want to post an insulting public comment. What is safer?",

                options: [
                    "Post immediately",
                    "Tag more people",
                    "Pause before posting",
                    "Share the comment everywhere"
                ],

                answer: 2,

                explanation:
                    "Pausing gives you time to consider whether the comment could create problems later."
            },

            {
                topic: "PHOTOS",

                question:
                    "A photo can contribute to your digital footprint because it may reveal:",

                options: [
                    "Only the camera brand",
                    "Location, people or other personal information",
                    "Nothing about you",
                    "Only the photo size"
                ],

                answer: 1,

                explanation:
                    "Photos can reveal personal details such as locations, people, events or other visible information."
            },

            {
                topic: "FUTURE IMPACT",

                question:
                    "Which habit can help maintain a safer digital footprint?",

                options: [
                    "Post without checking",
                    "Share everything publicly",
                    "Think about future consequences before posting",
                    "Accept every online request"
                ],

                answer: 2,

                explanation:
                    "Considering future consequences helps you make more responsible decisions about what you put online."
            }

        ]
    },


    // =================================================
    // SCAMS
    // =================================================

    {
        name: "Scams",

        questions: [

            {
                topic: "PHISHING",

                question:
                    "You receive a message saying you won a prize and must click a link within 10 minutes. What should you do?",

                options: [
                    "Click immediately",
                    "Forward it to friends",
                    "Check the sender and verify the offer independently",
                    "Give the sender your OTP"
                ],

                answer: 2,

                explanation:
                    "Urgency is commonly used to pressure people into acting without checking."
            },

            {
                topic: "BANK SCAMS",

                question:
                    "A message claims to be from your bank and asks for your OTP. What should you do?",

                options: [
                    "Send the OTP",
                    "Share your PIN too",
                    "Do not share the OTP and contact the bank through an official channel",
                    "Reply asking for another OTP"
                ],

                answer: 2,

                explanation:
                    "An OTP should not be shared with someone contacting you unexpectedly. Use an official bank channel to verify the situation."
            },

            {
                topic: "DELIVERY SCAMS",

                question:
                    "You receive a delivery message with a link asking for a small payment. What should you do first?",

                options: [
                    "Click the link immediately",
                    "Verify the delivery through the official delivery service",
                    "Enter your card details",
                    "Forward the message to everyone"
                ],

                answer: 1,

                explanation:
                    "Verify delivery information through an official website or app rather than trusting an unexpected link."
            },

            {
                topic: "FAKE JOBS",

                question:
                    "Someone offers you a job online but asks you to pay money before receiving the offer letter. What should you do?",

                options: [
                    "Pay immediately",
                    "Send your bank password",
                    "Verify the organisation and offer independently",
                    "Share the offer with everyone"
                ],

                answer: 2,

                explanation:
                    "Unexpected payment demands should be treated carefully. Verify the organisation and offer through independent official sources."
            },

            {
                topic: "IMPERSONATION",

                question:
                    "A friend's account suddenly messages you asking for money. What should you do first?",

                options: [
                    "Send the money immediately",
                    "Verify the request through another trusted method",
                    "Ask for their password",
                    "Forward the request"
                ],

                answer: 1,

                explanation:
                    "An account can be compromised or impersonated. Verify unusual requests through another trusted communication method."
            }

        ]
    },


    // =================================================
    // ACCOUNT SECURITY
    // =================================================

    {
        name: "Account Security",

        questions: [

            {
                topic: "PASSWORDS",

                question:
                    "You use the same password for Instagram, email and your college account. What is safer?",

                options: [
                    "Use the same password everywhere",
                    "Make the password shorter",
                    "Use different strong passwords",
                    "Share the password with a friend"
                ],

                answer: 2,

                explanation:
                    "Different passwords reduce the risk of one compromised account affecting your other accounts."
            },

            {
                topic: "TWO-FACTOR AUTHENTICATION",

                question:
                    "What does two-factor authentication add to an account?",

                options: [
                    "A second layer of verification",
                    "A public profile",
                    "More followers",
                    "A longer username"
                ],

                answer: 0,

                explanation:
                    "Two-factor authentication adds another verification step beyond the password."
            },

            {
                topic: "PASSWORD SHARING",

                question:
                    "A friend asks for your account password because they say they need to help you. What should you do?",

                options: [
                    "Share it",
                    "Send it temporarily",
                    "Keep your password private",
                    "Post it in the group chat"
                ],

                answer: 2,

                explanation:
                    "Passwords are sensitive account credentials and should be kept private."
            },

            {
                topic: "ACCOUNT ACCESS",

                question:
                    "You notice an unfamiliar login to your account. What should you do?",

                options: [
                    "Ignore it",
                    "Review account security and change your password if needed",
                    "Share the login details",
                    "Post the login publicly"
                ],

                answer: 1,

                explanation:
                    "An unfamiliar login should be investigated using the account's security controls."
            },

            {
                topic: "VERIFICATION",

                question:
                    "Which habit is most useful when you are unsure about something online?",

                options: [
                    "Act quickly",
                    "Trust the first message",
                    "Pause and verify",
                    "Share it immediately"
                ],

                answer: 2,

                explanation:
                    "Pausing and verifying gives you time to identify misleading information, scams or security risks."
            }

        ]
    }

];


// =====================================================
// VARIABLES
// =====================================================

let currentSection = 0;
let currentQuestion = 0;

let score = 0;
let correctAnswers = 0;

let sectionScores = [0, 0, 0, 0];

let startTime = null;

let userData = {
    name: "",
    age: null
};


// =====================================================
// ELEMENTS
// =====================================================

const userForm =
    document.getElementById("userForm");

const detailsSection =
    document.getElementById("detailsSection");

const quizSection =
    document.getElementById("quizSection");

const sectionResultSection =
    document.getElementById("sectionResultSection");

const resultSection =
    document.getElementById("resultSection");

const userName =
    document.getElementById("userName");

const userAge =
    document.getElementById("userAge");

const formMessage =
    document.getElementById("formMessage");

const sectionLabel =
    document.getElementById("sectionLabel");

const sectionName =
    document.getElementById("sectionName");

const questionCounter =
    document.getElementById("questionCounter");

const questionTopic =
    document.getElementById("questionTopic");

const questionText =
    document.getElementById("questionText");

const optionsContainer =
    document.getElementById("optionsContainer");

const explanation =
    document.getElementById("explanation");

const nextBtn =
    document.getElementById("nextBtn");

const progressBar =
    document.getElementById("progressBar");

const liveScore =
    document.getElementById("liveScore");


// =====================================================
// START QUIZ
// =====================================================

userForm.addEventListener(
    "submit",
    function(event) {

        event.preventDefault();

        const name =
            userName.value.trim();

        const age =
            Number(userAge.value);


        if (name.length < 2) {

            formMessage.textContent =
                "Please enter your name.";

            return;
        }


        if (!age || age < 13 || age > 100) {

            formMessage.textContent =
                "Please enter a valid age between 13 and 100.";

            return;
        }


        userData.name = name;
        userData.age = age;

        formMessage.textContent = "";

        currentSection = 0;
        currentQuestion = 0;

        score = 0;
        correctAnswers = 0;

        sectionScores = [0, 0, 0, 0];

        startTime = Date.now();

        liveScore.textContent = "0";

        detailsSection.classList.add("hidden");

        quizSection.classList.remove("hidden");

        sectionResultSection.classList.add("hidden");

        resultSection.classList.add("hidden");

        updateSectionProgress();

        loadQuestion();

        quizSection.scrollIntoView({
            behavior: "smooth"
        });

    }
);


// =====================================================
// LOAD QUESTION
// =====================================================

function loadQuestion() {

    const section =
        sections[currentSection];

    const question =
        section.questions[currentQuestion];


    sectionLabel.textContent =
        `SECTION 0${currentSection + 1}`;


    sectionName.textContent =
        section.name;


    questionCounter.textContent =
        `Question ${currentQuestion + 1} of 5`;


    questionTopic.textContent =
        question.topic;


    questionText.textContent =
        question.question;


    optionsContainer.innerHTML = "";


    explanation.classList.add("hidden");

    nextBtn.classList.add("hidden");


    const progress =
        ((currentQuestion + 1) / 5) * 100;


    progressBar.style.width =
        `${progress}%`;


    question.options.forEach(
        function(option, index) {

            const button =
                document.createElement("button");

            button.type = "button";

            button.className = "option-btn";

            button.textContent = option;


            button.addEventListener(
                "click",
                function() {

                    checkAnswer(
                        index,
                        button
                    );

                }
            );


            optionsContainer.appendChild(button);

        }
    );

}


// =====================================================
// CHECK ANSWER
// =====================================================

function checkAnswer(
    selectedIndex,
    selectedButton
) {

    const section =
        sections[currentSection];

    const question =
        section.questions[currentQuestion];


    const buttons =
        document.querySelectorAll(".option-btn");


    // Prevent selecting another answer

    buttons.forEach(
        function(button) {

            button.disabled = true;

        }
    );


    const isCorrect =
        selectedIndex === question.answer;


    // =================================================
    // CORRECT ANSWER
    // =================================================

    if (isCorrect) {

        selectedButton.classList.add("correct");

        score += 5;

        correctAnswers++;

        sectionScores[currentSection]++;

        liveScore.textContent = score;

    }


    // =================================================
    // WRONG ANSWER
    // =================================================

    else {

        selectedButton.classList.add("wrong");

        buttons[
            question.answer
        ].classList.add("correct");

    }


    // =================================================
    // INTERACTIVE COMMENT
    // =================================================

    explanation.innerHTML =
        `<strong>${
            isCorrect
                ? "Good choice!"
                : "Think about this:"
        }</strong><br><br>${
            question.explanation
        }`;


    explanation.classList.remove("hidden");


    // Show next button

    nextBtn.classList.remove("hidden");

}


// =====================================================
// NEXT QUESTION
// =====================================================

nextBtn.addEventListener(
    "click",
    function() {

        currentQuestion++;


        if (currentQuestion >= 5) {

            showSectionResult();

        }

        else {

            loadQuestion();

            window.scrollTo({
                top: quizSection.offsetTop - 80,
                behavior: "smooth"
            });

        }

    }
);


// =====================================================
// SECTION RESULT
// =====================================================

function showSectionResult() {

    const section =
        sections[currentSection];

    const sectionScore =
        sectionScores[currentSection];


    quizSection.classList.add("hidden");

    sectionResultSection.classList.remove("hidden");


    document.getElementById(
        "sectionResultTitle"
    ).textContent =
        `${section.name} Complete`;


    document.getElementById(
        "sectionScore"
    ).textContent =
        sectionScore;


    const heading =
        document.getElementById(
            "sectionResultHeading"
        );


    const message =
        document.getElementById(
            "sectionResultMessage"
        );


    if (sectionScore === 5) {

        heading.textContent =
            "Excellent work!";

        message.textContent =
            `You answered all 5 questions correctly in ${section.name}. You showed strong awareness in this area.`;

    }

    else if (sectionScore >= 3) {

        heading.textContent =
            "Good understanding!";

        message.textContent =
            `You got ${sectionScore} out of 5 correct. You already know some important habits, but there are a few areas you can strengthen.`;

    }

    else {

        heading.textContent =
            "There is more to learn!";

        message.textContent =
            `You got ${sectionScore} out of 5 correct. Don't worry — this section shows you exactly what you can explore further on SafeSphere.`;

    }


    const nextSectionBtn =
        document.getElementById(
            "nextSectionBtn"
        );


    if (
        currentSection ===
        sections.length - 1
    ) {

        nextSectionBtn.textContent =
            "See My Final Score →";

    }

    else {

        nextSectionBtn.textContent =
            "Continue to Next Section →";

    }


    updateSectionProgress();


    sectionResultSection.scrollIntoView({
        behavior: "smooth"
    });

}


// =====================================================
// NEXT SECTION
// =====================================================

document.getElementById(
    "nextSectionBtn"
).addEventListener(
    "click",
    function() {

        if (
            currentSection >=
            sections.length - 1
        ) {

            finishQuiz();

            return;

        }


        currentSection++;

        currentQuestion = 0;


        sectionResultSection.classList.add(
            "hidden"
        );

        quizSection.classList.remove(
            "hidden"
        );


        updateSectionProgress();

        loadQuestion();


        quizSection.scrollIntoView({
            behavior: "smooth"
        });

    }
);


// =====================================================
// SECTION PROGRESS
// =====================================================

function updateSectionProgress() {

    for (
        let i = 1;
        i <= 4;
        i++
    ) {

        const step =
            document.getElementById(
                `step${i}`
            );


        if (!step) {
            continue;
        }


        step.classList.remove(
            "active",
            "completed"
        );


        if (
            i - 1 <
            currentSection
        ) {

            step.classList.add(
                "completed"
            );

        }

        else if (
            i - 1 ===
            currentSection
        ) {

            step.classList.add(
                "active"
            );

        }

    }

}


// =====================================================
// FINISH QUIZ
// =====================================================

function finishQuiz() {

    const timeTaken =
        Math.round(
            (Date.now() - startTime) / 1000
        );


    quizSection.classList.add("hidden");

    sectionResultSection.classList.add("hidden");

    resultSection.classList.remove("hidden");


    document.getElementById(
        "resultName"
    ).textContent =
        userData.name;


    document.getElementById(
        "resultAge"
    ).textContent =
        userData.age;


    document.getElementById(
        "finalScore"
    ).textContent =
        score;


    document.getElementById(
        "correctAnswers"
    ).textContent =
        correctAnswers;


    document.getElementById(
        "totalQuestions"
    ).textContent =
        20;


    document.getElementById(
        "safetyScore"
    ).textContent =
        `${sectionScores[0]}/5`;


    document.getElementById(
        "footprintScore"
    ).textContent =
        `${sectionScores[1]}/5`;


    document.getElementById(
        "scamScore"
    ).textContent =
        `${sectionScores[2]}/5`;


    document.getElementById(
        "securityScore"
    ).textContent =
        `${sectionScores[3]}/5`;


    const message =
        document.getElementById(
            "scoreMessage"
        );


    const recommendation =
        document.getElementById(
            "recommendedModule"
        );


    if (score >= 90) {

        message.textContent =
            "Excellent! Your answers show strong awareness of privacy, scams, digital footprints and account security.";

        recommendation.textContent =
            "You can now challenge yourself further by exploring the real-life activities across SafeSphere.";

    }

    else if (score >= 75) {

        message.textContent =
            "Great job! You have a good understanding of online safety, with a few areas that can still be improved.";

        recommendation.textContent =
            "Explore the sections where you scored lower and try their interactive activities.";

    }

    else if (score >= 50) {

        message.textContent =
            "Good start! The quiz has highlighted some important online safety habits that you can strengthen.";

        recommendation.textContent =
            "Explore the Safety, Digital Footprint and Scams sections to build stronger awareness.";

    }

    else {

        message.textContent =
            "This quiz has shown you a few areas worth learning more about. That is exactly what SafeSphere is here for.";

        recommendation.textContent =
            "Start exploring SafeSphere step by step and learn how to recognise safer online choices.";

    }


    // =================================================
    // SAVE ONLY FINAL QUIZ RESULT
    // =================================================

    saveQuizResult(timeTaken);


    resultSection.scrollIntoView({
        behavior: "smooth"
    });

}


// =====================================================
// SAVE FINAL QUIZ RESULT TO MYSQL
// =====================================================

async function saveQuizResult(timeTaken) {

    const result = {

        name:
            userData.name,

        age:
            userData.age,

        score:
            score,

        totalQuestions:
            20,

        correctAnswers:
            correctAnswers,

        timeTaken:
            timeTaken

    };


    try {

        const response =
            await fetch(
                "http://localhost:5000/api/quiz-results",
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body:
                        JSON.stringify(result)
                }
            );


        const data =
            await response.json();


        if (data.success) {

            console.log(
                "✅ Quiz result saved:",
                data
            );

        }

        else {

            console.error(
                "❌ Quiz result was not saved:",
                data
            );

        }

    }

    catch (error) {

        console.error(
            "❌ Cannot connect to SafeSphere backend:",
            error
        );

    }

}


// =====================================================
// RETRY QUIZ
// =====================================================

document.getElementById(
    "retryBtn"
).addEventListener(
    "click",
    function() {

        currentSection = 0;

        currentQuestion = 0;

        score = 0;

        correctAnswers = 0;

        sectionScores =
            [0, 0, 0, 0];


        liveScore.textContent =
            "0";


        resultSection.classList.add(
            "hidden"
        );


        sectionResultSection.classList.add(
            "hidden"
        );


        quizSection.classList.add(
            "hidden"
        );


        detailsSection.classList.remove(
            "hidden"
        );


        userName.value =
            userData.name;


        userAge.value =
            userData.age;


        formMessage.textContent = "";


        detailsSection.scrollIntoView({
            behavior: "smooth"
        });

    }
);