import React, { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Shell from "../components/Shell";
import { RotateCcw, Share2, Eye } from "lucide-react";
import { saveHighScore, shareText } from "../utils/helpers";

export default function ResultsPage() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const darkInit = state?.dark || false;
  const answers = useMemo(() => {
    const base = state?.answers || [];
    const last = state?.last;
    if (last && !base.find((a) => a.id === last.id)) return [...base, last];
    return base;
  }, [state]);
  const total = state?.total || answers.length || 0;
  const score = answers.reduce((acc, a) => acc + (a.isCorrect ? 1 : 0), 0);
  const [dark, setDark] = useState(darkInit);
  const [reviewIdx, setReviewIdx] = useState(null);
  const [shareMsg, setShareMsg] = useState("");

  React.useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    try { localStorage.setItem("quizDark", dark ? "1" : "0"); } catch {}
  }, [dark]);

  React.useEffect(() => {
    saveHighScore(score, total);
  }, [score, total]);

  const restart = () => navigate("/", { replace: true });

  const onShare = async () => {
    const text = `I scored ${score}/${total} in React Quiz Pro!`;
    const result = await shareText(text);
    setShareMsg(result);
    setTimeout(() => setShareMsg(""), 2000);
  };

  return (
    <Shell dark={dark} onToggleDark={() => setDark((d) => !d)}>
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold">Results</h1>
          <p className="text-slate-600 dark:text-slate-300">You scored <span className="font-semibold">{score}/{total}</span></p>
          {shareMsg && <div className="text-sm text-emerald-600">{shareMsg}</div>}
        </div>

        <div className="flex justify-center gap-2">
          <button
            onClick={restart}
            className="inline-flex items-center gap-2 rounded-2xl px-5 py-3 border bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700"
          >
            <RotateCcw className="w-5 h-5" /> Restart Quiz
          </button>
          <button
            onClick={onShare}
            className="inline-flex items-center gap-2 rounded-2xl px-5 py-3 bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
          >
            <Share2 className="w-5 h-5" /> Share Score
          </button>
        </div>

        {reviewIdx === null ? (
          <div className="grid gap-3">
            {answers.map((a, i) => (
              <div key={a.id} className="rounded-2xl border bg-white dark:bg-slate-800 p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-sm text-slate-500 dark:text-slate-400 mb-1">Question {i + 1}</div>
                    <div className="font-medium">{a.question}</div>
                  </div>
                  <div className={"px-2 py-1 rounded-md text-xs font-medium " + (a.isCorrect ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-200" : "bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-200")}>{a.isCorrect ? "Correct" : "Incorrect"}</div>
                </div>
                <div className="mt-3 grid gap-2 text-sm">
                  <div>
                    <span className="font-medium">Your answer:</span> {a.selected ?? <em className="text-slate-500">None</em>}
                  </div>
                  <div>
                    <span className="font-medium">Correct answer:</span> {a.correct}
                  </div>
                </div>
                <div className="mt-3">
                  <button
                    onClick={() => setReviewIdx(i)}
                    className="inline-flex items-center gap-2 rounded-xl px-3 py-2 border bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700 text-sm"
                  >
                    <Eye className="w-4 h-4" /> Review this question
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border bg-white dark:bg-slate-800 p-4 space-y-4">
            <div className="text-sm text-slate-600 dark:text-slate-400">Reviewing question {reviewIdx + 1} of {answers.length}</div>
            <div className="font-medium">{answers[reviewIdx].question}</div>
            <ul className="grid gap-2 text-sm">
              {answers[reviewIdx].options.map((opt, j) => {
                const a = answers[reviewIdx];
                let cls = "rounded-xl border px-3 py-2 ";
                if (opt === a.correct) cls += "border-emerald-600 bg-emerald-600/10";
                else if (opt === a.selected) cls += "border-rose-600 bg-rose-600/10";
                else cls += "bg-white dark:bg-slate-900";
                return <li key={j} className={cls}>{opt}</li>;
              })}
            </ul>
            <div className="flex justify-between">
              <button
                className="rounded-xl px-3 py-2 border bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700 text-sm"
                onClick={() => setReviewIdx((i) => (i > 0 ? i - 1 : i))}
              >
                Previous
              </button>
              <button
                className="rounded-xl px-3 py-2 border bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700 text-sm"
                onClick={() => setReviewIdx((i) => (i < answers.length - 1 ? i + 1 : null))}
              >
                {reviewIdx < answers.length - 1 ? "Next" : "Back to list"}
              </button>
            </div>
          </div>
        )}
      </div>
    </Shell>
  );
}
