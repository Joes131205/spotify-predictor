from fastapi import FastAPI
import joblib
import os
from pathlib import Path

import pandas as pd
from pydantic import BaseModel

from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

model_path = Path(__file__).resolve().parents[1] / "models" / "spotify_clustering.pkl"
model = joblib.load(model_path)

origins = [
    "http://localhost:3001",
    "http://127.0.0.1:3001",
    "http://localhost:3000",
    "https://spotify-predictor-j13.vercel.app/"
]
frontend_origin = os.getenv("FRONTEND_ORIGIN")
if frontend_origin:
    origins.append(frontend_origin.rstrip("/"))

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def healthCheck():
    return {"ok": True}


vibes = {
    0: {
        "category": "Pop",
        "description": "Upbeat, catchy, feel-good songs you can dance to.",
        "color": "#FF4D8D",  # Vibrant Pink
    },
    1: {
        "category": "Electronic",
        "description": "Fast electronic beats and synths with barely any singing.",
        "color": "#00D2FF",  # Electric Cyan
    },
    2: {
        "category": "Classical",
        "description": "Quiet, peaceful instrumentals with no lyrics—good for studying.",
        "color": "#F5A623",  # Warm Gold
    },
    3: {
        "category": "Rock & Metal",
        "description": "Loud, fast, high-energy tracks that go hard.",
        "color": "#E63946",  # Crimson Red
    },
    4: {
        "category": "Podcast",
        "description": "Mostly talking—podcasts, interviews, or stand-up comedy.",
        "color": "#9B5DE5",  # Purple
    },
    5: {
        "category": "Live Concert",
        "description": "Live concert recordings with loud crowds cheering in the background.",
        "color": "#FF7A00",  # Stage Orange
    },
    6: {
        "category": "Chill",
        "description": "Slow, acoustic, laid-back songs for relaxing.",
        "color": "#2EC4B6",  # Calm Teal
    },
}


class SongFeatures(BaseModel):
    danceability: float
    energy: float
    loudness: float
    speechiness: float
    acousticness: float
    instrumentalness: float
    liveness: float
    valence: float
    tempo: float


@app.post("/predict")
def predict(song: SongFeatures):

    df_input = pd.DataFrame([song.model_dump()])

    cluster_id = int(model.predict(df_input)[0])

    vibe = vibes[cluster_id]

    return {
        "cluster_id": cluster_id,
        "category": vibe["category"],
        "description": vibe["description"],
        "color": vibe["color"],
    }
