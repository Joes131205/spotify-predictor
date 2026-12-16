from fastapi import FastAPI
import joblib
from pathlib import Path

import pandas as pd
from pydantic import BaseModel

app = FastAPI()

model_path = Path(__file__).resolve().parents[1] / "models" / "spotify_clustering.pkl"
model = joblib.load(model_path)


@app.get("/")
def healthCheck():
    return {"ok": True}


vibes = {
    0: {
        "category": "Pop",
        "description": "Upbeat, catchy, feel-good songs you can dance to.",
    },
    1: {
        "category": "Electronic",
        "description": "Fast electronic beats and synths with barely any singing.",
    },
    2: {
        "category": "Classical",
        "description": "Quiet, peaceful instrumentals with no lyrics—good for studying.",
    },
    3: {
        "category": "Rock & Metal",
        "description": "Loud, fast, high-energy tracks that go hard.",
    },
    4: {
        "category": "Podcast",
        "description": "Mostly talking—podcasts, interviews, or stand-up comedy.",
    },
    5: {
        "category": "Live Concert",
        "description": "Live concert recordings with loud crowds cheering in the background.",
    },
    6: {
        "category": "Chill",
        "description": "Slow, acoustic, laid-back songs for relaxing.",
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
    }
