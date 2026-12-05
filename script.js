// ================= LOGIN =================

const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const email = document.getElementById("email").value;

    const password = document.getElementById("password").value;

    if (email.trim() !== "" && password.trim() !== "") {

        document.getElementById("loginPage").style.display = "none";

        document.getElementById("mainWebsite").style.display = "block";

        window.scrollTo(0, 0);

    }

});


// ================= LOGOUT =================

function logout() {

    document.getElementById("mainWebsite").style.display = "none";

    document.getElementById("loginPage").style.display = "grid";

    document.getElementById("loginForm").reset();

    window.scrollTo(0, 0);

}


// ================= NAVIGATION =================

function scrollToSection(sectionId) {

    document.getElementById(sectionId).scrollIntoView({

        behavior: "smooth"

    });

}


// ================= QUIZ SUBMISSION =================

document.getElementById("preferenceForm").addEventListener("submit", function(event) {

    event.preventDefault();

    const formData = new FormData(this);

    const preferences = {

        genres: formData.getAll("genre"),

        language: formData.get("language"),

        mood: formData.get("mood"),

        duration: formData.get("duration"),

        priority: formData.get("priority")

    };

    console.log("User Preferences:", preferences);

    alert("Your preferences have been submitted!");

    scrollToSection("recommendations");

});


// ================= MOVIE SEARCH =================

function searchMovie() {

    const movieName = document.getElementById("movieSearch").value.trim();

    if (movieName === "") {

        alert("Please enter a movie name.");

        return;

    }

    console.log("Search Movie:", movieName);

    // Backend integration will be added here.

}


// ================= MOVIE DETAILS =================

function showMovieDetails(movieId) {

    console.log("Selected Movie:", movieId);

    scrollToSection("movieDetails");

    // Movie details will be displayed using backend data.

}


// ================= SIMILAR MOVIES =================

function showSimilarMovies(movieId) {

    console.log("Find similar movies:", movieId);

    scrollToSection("movieDetails");

    // Similar movie results will be displayed here.

}