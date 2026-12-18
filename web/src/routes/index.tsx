import { useForm } from "@tanstack/react-form";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

const FEATURE_FIELDS = [
    {
        name: "danceability",
        label: "Danceability",
        min: 0,
        max: 1,
        step: 0.01,
        hint: "0.0 = least danceable, 1.0 = most danceable (rhythm stability & beat strength).",
    },
    {
        name: "energy",
        label: "Energy",
        min: 0,
        max: 1,
        step: 0.01,
        hint: "0.0 = calm/low intensity (Bach prelude), 1.0 = fast, loud & noisy (death metal).",
    },
    {
        name: "loudness",
        label: "Loudness (dB)",
        min: -60,
        max: 5,
        step: 0.1,
        hint: "Overall track volume in decibels (typically -60 dB to 0 dB).",
    },
    {
        name: "speechiness",
        label: "Speechiness",
        min: 0,
        max: 1,
        step: 0.01,
        hint: "< 0.33 = music, 0.33–0.66 = rap/layered, > 0.66 = pure spoken word/podcast.",
    },
    {
        name: "acousticness",
        label: "Acousticness",
        min: 0,
        max: 1,
        step: 0.01,
        hint: "Confidence from 0.0 to 1.0 that the track uses acoustic instruments.",
    },
    {
        name: "instrumentalness",
        label: "Instrumentalness",
        min: 0,
        max: 1,
        step: 0.01,
        hint: "Closer to 1.0 means no vocals (rap/spoken word scores near 0.0).",
    },
    {
        name: "liveness",
        label: "Liveness",
        min: 0,
        max: 1,
        step: 0.01,
        hint: "Detects live audience presence (> 0.8 = strong likelihood of live recording).",
    },
    {
        name: "valence",
        label: "Valence",
        min: 0,
        max: 1,
        step: 0.01,
        hint: "0.0 = sad/dark/angry, 1.0 = happy, cheerful & euphoric.",
    },
    {
        name: "tempo",
        label: "Tempo (BPM)",
        min: 40,
        max: 220,
        step: 1,
        hint: "Estimated speed of the track in beats per minute (BPM).",
    },
];

export const Route = createFileRoute("/")({ component: Home });

function Home() {
    const [result, setResult] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [selectedSongId, setSelectedSongId] = useState("");
    const [songs, setSongs] = useState<unknown[] | null>(null);
    const [songsQuery, setSongsQuery] = useState("");

    const getSongs = async () => {
        if (!songsQuery) return;
        setResult(null);
        setSongs(null);
        setLoading(true);
        setError("");

        try {
            const res = await fetch(
                `https://api.reccobeats.com/v1/track/search?searchText=${songsQuery}`,
            );
            const json = await res.json();
            setSongs(json.content);
        } catch (error) {
            setError(error.msg);
        } finally {
            setLoading(false);
        }
    };
    const predict = async () => {
        if (!selectedSongId) return;
        setResult(null);
        setLoading(true);
        setError("");

        try {
            const featureRes = await fetch(
                `https://api.reccobeats.com/v1/audio-features?ids=${selectedSongId}`,
            );
            const featureData = await featureRes.json();

            const { id, href, isrc, key, mode, ...features } =
                featureData.content[0];

            console.log(features);

            const predictRes = await fetch("http://127.0.0.1:8000/predict", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(features),
            });

            const predictData = await predictRes.json();
            if (!predictRes.ok) {
                const detail = predictData.detail;
                throw new Error(
                    typeof detail === "string"
                        ? detail
                        : JSON.stringify(detail ?? predictData),
                );
            }

            setResult(predictData);
        } catch (error) {
            setError(
                error instanceof Error ? error.message : "Prediction failed",
            );
        } finally {
            setLoading(false);
        }
    };

    const selectedSong = songs?.find((item) => item.id === selectedSongId);

    return (
        <div className="p-8 flex flex-col gap-5 items-center w-full">
            <p className="font-bold text-xl">Spotify Song Vibe Checker</p>

            <div className="flex items-center gap-2 w-full">
                <input
                    type="text"
                    value={songsQuery}
                    onChange={(e) => setSongsQuery(e.target.value)}
                    className="w-[80%] p-3 border-1 border-blue-500"
                    placeholder="Song Title"
                />
                <button
                    type="button"
                    onClick={getSongs}
                    disabled={loading}
                    className="w-[20%] h-full bg-blue-500 py-3"
                >
                    Get songs
                </button>
            </div>

            {songs && songs.length > 0 && (
                <div className="flex flex-col gap-3 w-full">
                    <p>Select the song</p>
                    <div className="flex flex-col gap-10 max-h-65 overflow-y-auto p-2 border-1 border-blue-500">
                        {songs.map((song) => {
                            const durationMs = song.durationMs;

                            const parts = [];

                            const seconds = Math.floor(
                                (durationMs / 1000) % 60,
                            );

                            const minutes = Math.floor(
                                (durationMs / (1000 * 60)) % 60,
                            );

                            const hours = Math.floor(
                                (durationMs / (1000 * 60 * 60)) % 24,
                            );

                            const days = Math.floor(
                                durationMs / (1000 * 60 * 60 * 24),
                            );

                            if (days > 0) parts.push(`${days}d`);
                            if (hours > 0) parts.push(`${hours}h`);
                            if (minutes > 0) parts.push(`${minutes}m`);
                            if (seconds > 0 || parts.length === 0)
                                parts.push(`${seconds}s`);

                            return (
                                <div
                                    key={song.id}
                                    onClick={() =>
                                        setSelectedSongId(
                                            song.id === selectedSongId
                                                ? ""
                                                : song.id,
                                        )
                                    }
                                    className={`flex gap-5 items-center w-full justify-between ${selectedSongId === song.id ? "border-2 border-green-500" : ""} p-3 cursor-pointer`}
                                >
                                    <div className="flex flex-col gap-2">
                                        <p className="font-bold">
                                            {song.trackTitle}
                                        </p>
                                        <div className="flex gap-2">
                                            {song.artists.map((item) => (
                                                <p>{item.name}</p>
                                            ))}
                                        </div>
                                    </div>
                                    <div>
                                        <p>{parts.join(" ")}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                    {selectedSongId && (
                        <div>
                            <div className="flex gap-2">
                                <p>{selectedSong.trackTitle} </p>
                                <p>|</p>
                                <div className="flex items-center gap-2">
                                    {selectedSong.artists.map((item) => (
                                        <p>{item.name}</p>
                                    ))}
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={predict}
                                disabled={loading || !selectedSongId}
                            >
                                Predict
                            </button>
                        </div>
                    )}
                </div>
            )}
            {result && (
                <div
                    className="p-5 flex flex-col gap-5 w-full"
                    style={{
                        backgroundColor: result.color,
                    }}
                >
                    <p>Prediction</p>
                    <div>
                        <p className="font-bold">{result.category}</p>
                        <p>{result.description}</p>
                    </div>
                    <p>Note: The result may not be accurate.</p>
                </div>
            )}

            {error && (
                <div>
                    <p>{error}</p>
                </div>
            )}

            {loading && (
                <div>
                    <p>Loading...</p>
                </div>
            )}
        </div>
    );
}
