import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import type { ReactFormState } from "react-dom/client";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
    const [result, setResult] = useState<any>(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [selectedSongId, setSelectedSongId] = useState("");
    const [songs, setSongs] = useState<any[] | null>(null);
    const [songsQuery, setSongsQuery] = useState("");

    const getSongs = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!songsQuery.trim()) return;

        setResult(null);
        setSongs(null);
        setSelectedSongId("");
        setLoading(true);
        setError("");

        try {
            const res = await fetch(
                `https://api.reccobeats.com/v1/track/search?searchText=${encodeURIComponent(songsQuery)}`,
            );
            const json = await res.json();
            setSongs(json.content);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Failed to fetch songs",
            );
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

            const predictRes = await fetch(
                `${import.meta.env.VITE_SERVER_URL}/predict`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(features),
                },
            );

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
        } catch (err) {
            setError(err instanceof Error ? err.message : "Prediction failed");
        } finally {
            setLoading(false);
        }
    };

    const selectedSong = songs?.find((item) => item.id === selectedSongId);

    return (
        <div className="min-h-screen w-full bg-gray-900 text-white px-4 py-12 flex flex-col gap-10 custom-scrollbar">
            <div className="w-full flex flex-col gap-3 items-center">
                <p className="font-bold text-4xl">Spotify Song Vibe Checker</p>
                <p className="text-sm text-neutral-400">
                    Search a track to analyze its audio features and uncover its
                    mood.
                </p>
            </div>
            <form
                onSubmit={getSongs}
                className="flex items-center gap-2 bg-[#2d2d2d] p-2 rounded-full border border-neutral-800 focus-within:border-[#1DB954] transition-colors shadow-lg"
            >
                <input
                    type="text"
                    value={songsQuery}
                    onChange={(e) => setSongsQuery(e.target.value)}
                    className="flex-1 bg-transparent px-4 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none"
                    placeholder="Search by song title or artist..."
                />
                <button
                    type="submit"
                    disabled={loading || !songsQuery.trim()}
                    className="px-6 py-2.5 rounded-full bg-[#1DB954] hover:bg-[#1ed760] disabled:opacity-50 disabled:cursor-not-allowed text-black font-semibold text-sm transition-colors cursor-pointer"
                >
                    {loading ? "Searching..." : "Search"}
                </button>
            </form>
            {error && (
                <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                    {error}
                </div>
            )}
            {songs && songs.length > 0 && (
                <div className="flex flex-col gap-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400 px-1">
                        Select a track ({songs.length})
                    </p>
                    <div className="flex flex-col gap-2 max-h-80 overflow-y-auto pr-1">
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
                                <button
                                    key={song.id}
                                    type="button"
                                    onClick={() => {
                                        setSelectedSongId(
                                            selectedSongId === song.id
                                                ? ""
                                                : song.id,
                                        );
                                        setResult(null);
                                    }}
                                    className={`w-full text-left flex items-center justify-between gap-4 p-3.5 rounded-xl border transition-all cursor-pointer ${
                                        selectedSongId === song.id
                                            ? "bg-[#1DB954]/15 border-[#1DB954] shadow-[0_0_15px_rgba(29,185,84,0.15)]"
                                            : "bg-[#181818] border-neutral-800/80 hover:bg-[#242424] hover:border-neutral-700"
                                    }`}
                                >
                                    <div className="flex flex-col min-w-0">
                                        <p
                                            className={`font-semibold truncate ${selectedSongId === song.id ? "text-[#1DB954]" : "text-white"}`}
                                        >
                                            {song.trackTitle}
                                        </p>
                                        <p className="text-xs text-neutral-400 truncate">
                                            {song.artists
                                                .map((a: any) => a.name)
                                                .join(", ")}
                                        </p>
                                    </div>
                                    <span className="text-xs font-mono text-neutral-400 shrink-0">
                                        {parts.join(" ")}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                    {selectedSong && (
                        <div className="flex items-center justify-between gap-4 mt-2 p-4 rounded-2xl bg-[#181818] border border-neutral-700/80 shadow-xl">
                            <div className="min-w-0">
                                <p className="text-[11px] uppercase tracking-wider text-neutral-400">
                                    Selected Track
                                </p>
                                <p className="font-semibold text-sm truncate">
                                    {selectedSong.trackTitle}{" "}
                                    <span className="text-neutral-500 font-normal">
                                        •{" "}
                                        {selectedSong.artists
                                            .map((a: any) => a.name)
                                            .join(", ")}
                                    </span>
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={predict}
                                disabled={loading}
                                className="px-6 py-2.5 rounded-full bg-white hover:bg-neutral-200 disabled:opacity-50 text-black font-bold text-sm transition-colors shrink-0 cursor-pointer disabled:cursor-not-allowed"
                            >
                                {loading ? "Analyzing..." : "Check Vibe"}
                            </button>
                        </div>
                    )}
                </div>
            )}
            {result && (
                <div
                    className="rounded-2xl p-6 flex flex-col gap-3 border shadow-2xl relative overflow-hidden"
                    style={{
                        borderColor: result.color,
                        background: `${result.color}33`,
                    }}
                >
                    <div className="flex flex-col gap-3">
                        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                            {result.category}
                        </h2>
                        <p className="mt-2 text-sm text-neutral-200 leading-relaxed">
                            {result.description}
                        </p>
                    </div>

                    <p className="text-[11px] text-neutral-400 pt-2 border-t border-white/10">
                        Note: Predictions are based on audio features and may
                        not always be accurate.
                    </p>
                </div>
            )}

            {songs && songs.length === 0 && !loading && (
                <p className="text-center text-sm text-neutral-500 py-8">
                    No songs found for &ldquo;{songsQuery}&rdquo;.
                </p>
            )}

            {loading && (
                <p className="rounded-xl border border-green-500/40 bg-green-500/10 px-4 py-3 text-sm text-green-300">
                    Loading...
                </p>
            )}
        </div>
    );
}
