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
		setLoading(true);
		setError("");

		try {
			const featureRes = await fetch(
				`https://api.reccobeats.com/v1/audio-features?ids=${selectedSongId}`,
			);
			const featureData = await featureRes.json();

			const { id, href, isrc, key, mode, ...features } = featureData.content[0];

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
			setError(error instanceof Error ? error.message : "Prediction failed");
		} finally {
			setLoading(false);
		}
	};

	console.log(result);

	return (
		<div className="p-8">
			<p>Spotify Song Vibe Checker</p>

			<input
				type="text"
				value={songsQuery}
				onChange={(e) => setSongsQuery(e.target.value)}
			/>
			<button type="button" onClick={getSongs}>
				Get songs
			</button>

			{songs && songs.length > 0 && (
				<div className="flex flex-col gap-3">
					<p>Songs:</p>
					<div className="flex flex-col gap-10 max-h-[500px] overflow-y-auto pr-2">
						{songs.map((song) => (
							<div
								key={song.id}
								onClick={() =>
									setSelectedSongId(song.id === selectedSongId ? "" : song.id)
								}
								className={`flex gap-5 items-center w-full justify-between ${selectedSongId === song.id ? "border-2 border-green-500" : ""} p-3`}
							>
								<div className="flex flex-col gap-2">
									<p>{song.trackTitle}</p>
									<div className="flex gap-2">
										{song.artists.map((item) => (
											<p>{item.name}</p>
										))}
									</div>
								</div>
								<div>
									<p>{song.durationMs}</p>
								</div>
							</div>
						))}
					</div>
					{selectedSongId && (
						<button type="button" onClick={predict}>
							Predict
						</button>
					)}
				</div>
			)}
			{result && (
				<div>
					<p>Prediction</p>
					<div>
						<p>{result.category}</p>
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
