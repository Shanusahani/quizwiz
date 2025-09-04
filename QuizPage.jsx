import React, { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Shell from "../components/Shell";
import QuestionCard from "../components/QuestionCard";
import { ArrowLeft, ArrowRight } from "lucide-react";

export default function QuizPage() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const questions = state?.questions || [];
  const darkInit = state?.dark || false;
  const total = questions.length;

  const [dark, setDark] = useState(darkInit);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    try { localStorage.setItem("quizDark", dark ? "1" : "0"); } catch {}
  }, [dark]);

  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [locked, setLocked] = useState(false);
  const [answers, setAnswers] = useState([]); // {id, question, options, selected, correct, isCorrect}
  const [timeLeft, setTimeLeft] = useState(30);
  const timerRef = useRef(null);

  useEffect(() => {
    if (!total) return;
    setTimeLeft(30);
    timerRef.current && clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current);
          if (!locked) handleLock(); // auto-lock
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx]);

  if (!total) {
    return (
      <Shell dark={dark} onToggleDark={() => setDark(d => !d)}>
        <div className="p-6 rounded-2xl border bg-white dark:bg-slate-800 text-center space-y-3">
          <p>Could not load questions.</p>
          <button className="rounded-xl px-4 py-2 border" onClick={() => navigate("/")}>Go Home</button>
        </div>
      </Shell>
    );
  }

  const q = questions[idx];

  const handleLock = () => {
    if (!selected && !locked) return;
    const isCorrect = selected === q.correct;
    const entry = {
      id: q.id,
      question: q.question,
      options: q.options,
      selected: selected || null,
      correct: q.correct,
      isCorrect,
      difficulty: q.difficulty,
    };
    setAnswers((prev) => {
      const copy = [...prev];
      const existingIdx = copy.findIndex((a) => a.id === q.id);
      if (existingIdx >= 0) copy[existingIdx] = entry; else copy.push(entry);
      return copy;
    });
    setLocked(true);
  };

  const goNext = () => {
    if (!locked) return;
    const next = idx + 1;
    if (next < total) {
      setIdx(next);
      setSelected(null);
      setLocked(false);
    } else {
      navigate("/results", { state: { answers: answers, last: {
        id: q.id,
        question: q.question,
        options: q.options,
        selected: selected || null,
        correct: q.correct,
        isCorrect: (selected || null) === q.correct,
        difficulty: q.difficulty,
      }, total, dark } });
    }
  };

  const scoreSoFar = useMemo(() => answers.reduce((acc, a) => acc + (a.isCorrect ? 1 : 0), 0) + (locked ? (selected === q.correct ? 1 : 0) : 0), [answers, locked, q.correct, selected]);

  return (
    <Shell dark={dark} onToggleDark={() => setDark(d => !d)}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <button
            className="inline-flex items-center gap-2 rounded-xl px-3 py-2 border bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          <div className="text-sm text-slate-600 dark:text-slate-300">Score: <span className="font-semibold">{scoreSoFar}</span></div>
        </div>

        <QuestionCard
          key={q.id}
          q={q}
          index={idx}
          total={total}
          selected={selected}
          onSelect={setSelected}
          locked={locked}
          onLock={handleLock}
          timeLeft={timeLeft}
        />

        <div className="flex justify-end gap-2">
          <button
            onClick={goNext}
            disabled={!locked}
            className="inline-flex items-center gap-2 rounded-2xl px-5 py-3 bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-50 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
          >
            {idx + 1 === total ? "Finish" : "Next"}
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </Shell>
  );
}
