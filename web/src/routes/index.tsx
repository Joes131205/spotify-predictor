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

	const form = useForm({
		defaultValues: {
			danceability: 0.72,
			energy: 0.74,
			loudness: -6.3,
			speechiness: 0.08,
			acousticness: 0.2,
			instrumentalness: 0.01,
			liveness: 0.15,
			valence: 0.71,
			tempo: 119,
		},
		onSubmit: async ({ value }) => {
			setError("");
			setLoading(true);

			try {
				const res = await fetch("http://127.0.0.1:8000/predict", {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify(value),
				});

				if (!res.ok) {
					throw new Error(`API error (${res.status})`);
				}

				const data = await res.json();
				setResult(data);
			} catch (error) {
				setError(error.message);
			} finally {
				setLoading(false);
			}
		},
	});
	return (
		<div className="p-8">
			<p>Spotify Vibe Checker</p>

			<form
				onSubmit={(e) => {
					e.preventDefault();
					e.stopPropagation();
					form.handleSubmit();
				}}
			></form>
		</div>
	);
}
