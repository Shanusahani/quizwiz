import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Shell from "../components/Shell";
import { ArrowRight, Loader2 } from "lucide-react";
import { normalizeTrivia, shuffle, getHighScores } from "../utils/helpers";
import { fallbackQuestions } from "../utils/fallbackQuestions";

export default function StartPage() {
  const navigate = useNavigate();
  const [amount, setAmount] = useState(10);
  const [difficulty, setDifficulty] = useState("mixed");
  const [category, setCategory] = useState("any");
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [dark, setDark] = useState(() => {
    try { return localStorage.getItem("quizDark") === "1"; } catch { return false; }
  });

  useEffect(() => {
    try {
      document.documentElement.classList.toggle("dark", dark);
      localStorage.setItem("quizDark", dark ? "1" : "0");
    } catch {}
  }, [dark]);

  useEffect(() => {
    // Load categories from OpenTrivia
    (async () => {
      try {
        const res = await fetch("https://opentdb.com/api_category.php");
        const data = await res.json();
        setCategories(data.trivia_categories || []);
      } catch {
        setCategories([]);
      }
    })();
  }, []);

  const startQuiz = async () => {
    setLoading(true);
    setError(null);

    const params = new URLSearchParams();
    params.set("amount", String(amount));
    params.set("type", "multiple");
    if (["easy", "medium", "hard"].includes(difficulty)) params.set("difficulty", difficulty);
    if (category !== "any") params.set("category", category);

    try {
      const res = await fetch(`https://opentdb.com/api.php?${params.toString()}`);
      if (!res.ok) throw new Error("Network error");
      const data = await res.json();
      const results = data?.results || [];

      let questions = [];
      if (results.length >= 5) {
        questions = normalizeTrivia(results);
      } else {
        const subset = shuffle(fallbackQuestions).slice(0, Math.max(5, Math.min(10, amount)));
        questions = normalizeTrivia(subset.map((q) => ({
          question: q.question,
          correct_answer: q.correct_answer,
          incorrect_answers: q.incorrect_answers,
          difficulty: q.difficulty,
        })));
      }

      navigate("/quiz", { state: { questions, dark } });
    } catch (e) {
      setError("Could not load questions. Using local fallback.");
      const subset = shuffle(fallbackQuestions).slice(0, Math.max(5, Math.min(10, amount)));
      const questions = normalizeTrivia(subset.map((q) => ({
        question: q.question,
        correct_answer: q.correct_answer,
        incorrect_answers: q.incorrect_answers,
        difficulty: q.difficulty,
      })));
      navigate("/quiz", { state: { questions, dark } });
    } finally {
      setLoading(false);
    }
  };

  const highScores = getHighScores();

  return (
    <Shell dark={dark} onToggleDark={() => setDark((d) => !d)}>
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Welcome to React Quiz Pro</h1>
          <p className="text-slate-600 dark:text-slate-400">Pick your settings and let&apos;s test your knowledge.</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="p-4 rounded-2xl border shadow-sm bg-white dark:bg-slate-800">
            <label className="block text-sm mb-1">Number of Questions</label>
            <select
              className="w-full rounded-xl border px-3 py-2 bg-white dark:bg-slate-900"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
            >
              {[5, 6, 7, 8, 9, 10].map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>

          <div className="p-4 rounded-2xl border shadow-sm bg-white dark:bg-slate-800">
            <label className="block text-sm mb-1">Difficulty</label>
            <select
              className="w-full rounded-xl border px-3 py-2 bg-white dark:bg-slate-900"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
            >
              {[
                { v: "mixed", l: "Mixed" },
                { v: "easy", l: "Easy" },
                { v: "medium", l: "Medium" },
                { v: "hard", l: "Hard" },
              ].map(({ v, l }) => (
                <option key={v} value={v}>{l}</option>
              ))}
            </select>
          </div>

          <div className="p-4 rounded-2xl border shadow-sm bg-white dark:bg-slate-800">
            <label className="block text-sm mb-1">Category</label>
            <select
              className="w-full rounded-xl border px-3 py-2 bg-white dark:bg-slate-900"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="any">Any</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl border bg-amber-50 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200 text-sm">{error}</div>
        )}

        <div className="flex justify-center gap-3">
          <button
            onClick={startQuiz}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-2xl px-5 py-3 bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-60 disabled:cursor-not-allowed dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
            aria-label="Start quiz"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <ArrowRight className="w-5 h-5" />}
            {loading ? "Loading…" : "Start Quiz"}
          </button>
        </div>

        <div className="p-4 rounded-2xl border bg-white dark:bg-slate-800">
          <div className="text-sm font-medium mb-2">Leaderboard (Top 5)</div>
          {highScores.length ? (
            <ul className="text-sm space-y-1">
              {highScores.map((h, i) => (
                <li key={i} className="flex justify-between">
                  <span>#{i+1} — {new Date(h.date).toLocaleString()}</span>
                  <span className="font-semibold">{h.score}/{h.total}</span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-sm text-slate-600 dark:text-slate-400">No high scores yet. Be the first!</div>
          )}
        </div>
      </div>
    </Shell>
  );
}
