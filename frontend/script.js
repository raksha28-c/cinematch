const API_BASE = "http://127.0.0.1:8000";
const FALLBACK_POSTER = "/posters/fallback.svg";

const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  if (email.trim() !== "" && password.trim() !== "") {
    document.getElementById("loginPage").style.display = "none";
    document.getElementById("mainWebsite").style.display = "block";
    loadInitialCatalog();
    window.scrollTo(0, 0);
  }
});

function logout() {
  document.getElementById("mainWebsite").style.display = "none";
  document.getElementById("loginPage").style.display = "grid";
  document.getElementById("loginForm").reset();
  window.scrollTo(0, 0);
}

function scrollToSection(sectionId) {
  const el = document.getElementById(sectionId);
  if (el) {
    el.scrollIntoView({ behavior: "smooth" });
  }
}

function extractYouTubeId(rawUrl) {
  const url = (rawUrl || "").trim();
  if (!url) return "";
  const match = url.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/
  );
  return match ? match[1] : "";
}

function getDirectYouTubeUrl(rawUrl) {
  const url = (rawUrl || "").trim();
  const videoId = extractYouTubeId(url);
  if (videoId) {
    return `https://www.youtube.com/watch?v=${videoId}`;
  }
  return url;
}

function toEmbedUrl(rawUrl) {
  const url = (rawUrl || "").trim();
  if (!url) return "";
  const videoId = extractYouTubeId(url);
  if (videoId) {
    return `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
  }
  return url;
}

function isDirectVideoFile(url) {
  return /\.(mp4|webm|ogg)(\?.*)?$/i.test(url || "");
}

function createMovieCard(movie) {
  const posterSrc = movie.poster_url || FALLBACK_POSTER;
  const directYtUrl = getDirectYouTubeUrl(movie.video_url);
  const matchLine =
    movie.match_score !== undefined
      ? `<p class="match-text">${movie.match_score}% Match</p>`
      : "";

  const ytButton = directYtUrl
    ? `<a
         class="yt-link-btn"
         href="${directYtUrl}"
         target="_blank"
         rel="noopener noreferrer"
         onclick="event.stopPropagation();"
       >
         YouTube ↗
       </a>`
    : "";

  return `
    <article class="movie-card" onclick="showMovieDetails(${movie.id})">
      <div class="movie-poster-image">
        <img
          src="${posterSrc}"
          alt="${movie.title} poster"
          onerror="this.onerror=null;this.src='${FALLBACK_POSTER}';"
        />
      </div>
      <div class="movie-info">
        <h3>${movie.title}</h3>
        <p>${movie.genre} • ${movie.language}</p>
        <p class="rating">★ ${movie.rating} / 10</p>
        ${matchLine}
        <div class="card-actions">
          <button
            type="button"
            class="details-btn"
            onclick="event.stopPropagation(); showMovieDetails(${movie.id})"
          >
            ▶ Watch Here
          </button>
          ${ytButton}
        </div>
      </div>
    </article>
  `;
}

async function loadInitialCatalog() {
  try {
    const res = await fetch(`${API_BASE}/api/movies`);
    const movies = await res.json();

    const datalist = document.getElementById("movieSuggestions");
    datalist.innerHTML = movies
      .map((m) => `<option value="${m.title}">${m.genre} • ${m.language}</option>`)
      .join("");

    document.getElementById("searchResults").innerHTML = movies.length
      ? movies.map(createMovieCard).join("")
      : `<p class="empty-message">No movies found in catalog.</p>`;
  } catch (err) {
    document.getElementById("searchResults").innerHTML =
      `<p class="empty-message">Could not connect to backend server.</p>`;
  }
}

document.getElementById("preferenceForm").addEventListener("submit", async function (event) {
  event.preventDefault();
  const formData = new FormData(this);
  const preferences = {
    genres: formData.getAll("genre"),
    language: formData.get("language"),
    mood: formData.get("mood"),
    duration: formData.get("duration"),
  };

  const resultsBox = document.getElementById("recommendationResults");
  resultsBox.innerHTML = `<p class="empty-message">Finding matching movies...</p>`;
  scrollToSection("recommendations");

  try {
    const res = await fetch(`${API_BASE}/api/quiz`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(preferences),
    });
    const data = await res.json();
    resultsBox.innerHTML = data.recommendations.length
      ? data.recommendations.map(createMovieCard).join("")
      : `<p class="empty-message">No matching movies found.</p>`;
  } catch (err) {
    resultsBox.innerHTML = `<p class="empty-message">Could not load recommendations.</p>`;
  }
});

document.getElementById("movieSearch").addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    event.preventDefault();
    searchMovie();
  }
});

async function searchMovie() {
  const movieName = document.getElementById("movieSearch").value.trim();
  const resultsBox = document.getElementById("searchResults");
  resultsBox.innerHTML = `<p class="empty-message">Searching movies...</p>`;

  try {
    const url = movieName
      ? `${API_BASE}/api/movies?q=${encodeURIComponent(movieName)}`
      : `${API_BASE}/api/movies`;
    const res = await fetch(url);
    const movies = await res.json();

    resultsBox.innerHTML = movies.length
      ? movies.map(createMovieCard).join("")
      : `<p class="empty-message">No movies found for "${movieName}".</p>`;
  } catch (err) {
    resultsBox.innerHTML = `<p class="empty-message">Search failed. Please check the server.</p>`;
  }
}

async function showMovieDetails(movieId) {
  const detailsBox = document.getElementById("detailsContent");
  const similarBox = document.getElementById("similarMovies");

  detailsBox.innerHTML = `<p class="empty-message">Loading trailer & details...</p>`;
  similarBox.innerHTML = `<p class="empty-message">Finding similar movies...</p>`;
  scrollToSection("movieDetails");

  try {
    const res = await fetch(`${API_BASE}/api/movies/${movieId}`);
    if (!res.ok) {
      detailsBox.innerHTML = `<p class="empty-message">Movie not found.</p>`;
      return;
    }

    const data = await res.json();
    const m = data.movie;
    const posterSrc = m.poster_url || FALLBACK_POSTER;
    const embedSrc = toEmbedUrl(m.video_url);
    const directYtUrl = getDirectYouTubeUrl(m.video_url);

    let videoSection = "";
    if (embedSrc) {
      videoSection = isDirectVideoFile(embedSrc)
        ? `<div class="video-player-box">
             <video src="${embedSrc}" controls autoplay playsinline></video>
           </div>`
        : `<div class="video-player-box">
             <iframe
               src="${embedSrc}"
               title="${m.title} Trailer"
               allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
               allowfullscreen
             ></iframe>
           </div>`;
    } else {
      videoSection = `<p class="empty-message" style="margin-bottom:20px;">No trailer URL set for this movie yet.</p>`;
    }

    const directBar = directYtUrl
      ? `<div class="watch-actions-bar">
           <a
             class="yt-link-btn"
             href="${directYtUrl}"
             target="_blank"
             rel="noopener noreferrer"
           >
             Open Directly on YouTube ↗
           </a>
         </div>`
      : "";

    detailsBox.innerHTML = `
      ${videoSection}
      ${directBar}
      <div class="detail-flex">
        <img
          class="detail-poster-img"
          src="${posterSrc}"
          alt="${m.title} poster"
          onerror="this.onerror=null;this.src='${FALLBACK_POSTER}';"
        />
        <div class="detail-meta-text">
          <p class="detail-sub">${m.genre} • ${m.language}</p>
          <h3>${m.title}</h3>
          <p class="detail-rating-line">★ ${m.rating} / 10 &nbsp;|&nbsp; Mood: ${m.mood} &nbsp;|&nbsp; Runtime: ${m.duration}</p>
          <p class="detail-overview">${m.overview}</p>
        </div>
      </div>
    `;

    similarBox.innerHTML = data.similar.length
      ? data.similar.map(createMovieCard).join("")
      : `<p class="empty-message">No similar movies found.</p>`;
  } catch (err) {
    detailsBox.innerHTML = `<p class="empty-message">Could not load movie details.</p>`;
  }
}

function showSimilarMovies(movieId) {
  showMovieDetails(movieId);
}