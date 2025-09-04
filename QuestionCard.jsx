import React from "react";
import { motion } from "framer-motion";

const QuestionCard = ({ q, index, total, selected, onSelect, locked, onLock, timeLeft }) => {
  const isSelected = (opt) => selected === opt;

  const timeColor = timeLeft > 10 ? "text-emerald-600" : timeLeft > 5 ? "text-amber-600" : "text-rose-600";

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-400">
        <div>Question {index + 1} of {total}</div>
        <div className={"font-medium " + timeColor}>Time: {timeLeft}s</div>
      </div>

      <motion.div
        key={q.id}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        className="p-5 rounded-2xl border bg-white dark:bg-slate-800 shadow-sm"
      >
        <h2 className="text-lg font-semibold leading-snug">{q.question}</h2>
        <div className="mt-4 grid gap-3">
          {q.options.map((opt, i) => {
            let btn =
              "text-left rounded-xl border px-4 py-3 transition focus:outline-none focus:ring-2 ";
            if (locked) {
              if (opt === q.correct) {
                btn += "border-emerald-600 bg-emerald-600/10";
              } else if (isSelected(opt)) {
                btn += "border-rose-600 bg-rose-600/10";
              } else {
                btn += "bg-white dark:bg-slate-800";
              }
            } else {
              btn += isSelected(opt)
                ? "border-slate-900 bg-slate-900 text-white dark:border-white"
                : "bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700";
            }
            return (
              <button
                key={i}
                onClick={() => !locked && onSelect(opt)}
                className={btn}
              >
                <span className="inline-block mr-2">{String.fromCharCode(65 + i)}.</span> {opt}
              </button>
            );
          })}
        </div>
      </motion.div>

      <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden" aria-hidden>
        <div
          className="h-full bg-slate-900 dark:bg-white"
          style={{ width: `${((index + 1) / total) * 100}%` }}
        />
      </div>

      <div className="flex items-center justify-between">
        <span className="text-sm text-slate-600 dark:text-slate-400">
          Difficulty: <span className="font-medium capitalize">{q.difficulty || "mixed"}</span>
        </span>
        <div>
          <button
            onClick={onLock}
            disabled={!selected || locked}
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2 border bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700 disabled:opacity-50"
          >
            {locked ? "Locked" : "Lock Answer"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default QuestionCard;
