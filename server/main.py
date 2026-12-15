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


cluster_names = {
    0: "podcast",
    1: "electronic",
    2: "live_concert",
    3: "chill",
    4: "classical",
    5: "pop",
    6: "rock_metal",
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

    return {"ok": True, "vibe": cluster_names[cluster_id]}
