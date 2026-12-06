from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from recommender import _serialize_movie, get_similar_movies, load_movies, recommend_from_quiz

CSV_PATH = "data/movies.csv"

app = FastAPI(title="CineMatch Backend")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)
df = load_movies(CSV_PATH)


class QuizPreferences(BaseModel):
    genres: list[str] = []
    language: str = ""
    mood: str = ""
    duration: str = ""
    priority: str = ""


@app.get("/api/movies")
def list_movies(q: str = Query(default=""), genre: str = Query(default="")):
    f = df.copy()
    if q.strip():
        t = q.strip().lower()
        f = f[
            f["title"].str.lower().str.contains(t, na=False)
            | f["genre"].str.lower().str.contains(t, na=False)
            | f["language"].str.lower().str.contains(t, na=False)
            | f["tags"].str.lower().str.contains(t, na=False)
        ]
    if genre.strip() and genre.strip().lower() != "all":
        g = genre.strip().lower()
        f = f[f["genre"].str.lower().str.contains(g, na=False)]
    return [_serialize_movie(r) for _, r in f.iterrows()]


@app.get("/api/movies/{movie_id}")
def movie_details(movie_id: int):
    row = df[df["id"] == movie_id]
    if row.empty:
        raise HTTPException(status_code=404, detail="Movie not found")
    r = row.iloc[0]
    return {
        "movie": _serialize_movie(r),
        "similar": get_similar_movies(r["title"], df, top_n=4),
    }


@app.post("/api/quiz")
def submit_quiz(prefs: QuizPreferences):
    return {"recommendations": recommend_from_quiz(prefs.model_dump(), df)}


app.mount("/", StaticFiles(directory="frontend", html=True), name="frontend")