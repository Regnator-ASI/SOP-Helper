"use client";

import { useState } from "react";

const COUNTRIES = ["United States", "Singapore", "United Kingdom", "Canada", "Australia"];

export default function Home() {
  const [essay, setEssay] = useState("");
  const [country, setCountry] = useState(COUNTRIES[0]);
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit() {
    setLoading(true);
    setError("");
    setFeedback("");
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ essay, country }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Something went wrong.");
      else setFeedback(data.feedback);
    } catch {
      setError("Could not reach the server. Check your internet connection.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold text-slate-800 mb-2">SOP & Essay Feedback</h1>
        <p className="text-slate-500 mb-8">
          Paste your draft below. Get instant, structured feedback tailored to your target country.
        </p>

        <label className="block text-sm font-medium text-slate-700 mb-1">Target country</label>
        <select
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          className="w-full mb-4 p-2 border border-slate-300 rounded-md bg-white"
        >
          {COUNTRIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <label className="block text-sm font-medium text-slate-700 mb-1">Your draft</label>
        <textarea
          value={essay}
          onChange={(e) => setEssay(e.target.value)}
          rows={12}
          placeholder="Paste your personal statement here..."
          className="w-full p-3 border border-slate-300 rounded-md mb-4 bg-white text-slate-900"
        />

        <button
          onClick={handleSubmit}
          disabled={loading || essay.trim().length < 50}
          className="bg-slate-800 text-white px-6 py-2 rounded-md disabled:opacity-40"
        >
          {loading ? "Analysing..." : "Get Feedback"}
        </button>

        {error && <p className="mt-4 text-red-600">{error}</p>}

        {feedback && (
          <div className="mt-8 bg-white border border-slate-200 rounded-md p-6 whitespace-pre-wrap">
            {feedback}
          </div>
        )}
      </div>
    </main>
  );
}