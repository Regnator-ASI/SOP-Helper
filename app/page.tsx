"use client";

import { useState, useEffect } from "react";

const COUNTRIES = ["United States", "Singapore", "United Kingdom", "Canada", "Australia"];

export default function Home() {
  const [essay, setEssay] = useState("");
  const [country, setCountry] = useState(COUNTRIES[0]);
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState<any[]>([]);
  const [sessionId, setSessionId] = useState("");

  useEffect(() => {
    let id = localStorage.getItem("sop_session_id");
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("sop_session_id", id);
    }
    setSessionId(id);
    fetch(`/api/history?session_id=${id}`)
      .then((r) => r.json())
      .then((d) => setHistory(d.history || []));
  }, []);

  async function handleSubmit() {
    setLoading(true);
    setError("");
    setFeedback("");
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ essay, country, sessionId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong.");
      } else {
        setFeedback(data.feedback);
      }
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

        {history.length > 0 && (
          <div className="mt-12">
            <h2 className="text-xl font-semibold text-slate-700 mb-3">Your past feedback</h2>
            {history.map((h) => (
              <div key={h.id} className="bg-white border border-slate-200 rounded-md p-4 mb-3 text-sm text-slate-700">
                <p className="font-medium text-slate-500 mb-1">{h.country} — {new Date(h.created_at).toLocaleString()}</p>
                <p className="whitespace-pre-wrap">{h.feedback}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}