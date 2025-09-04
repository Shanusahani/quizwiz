import React from "react";
import { Trophy, Sun, Moon } from "lucide-react";

const Shell = ({ children, dark, onToggleDark }) => (
  <div className={"min-h-screen " + (dark ? "dark" : "")}>
    <div className="bg-gradient-to-b from-slate-50 to-white text-slate-800 dark:from-slate-950 dark:to-slate-900 dark:text-slate-100 min-h-screen">
      <header className="sticky top-0 z-10 backdrop-blur bg-white/70 dark:bg-slate-900/60 border-b border-slate-200/60 dark:border-slate-800">
        <div className="mx-auto max-w-3xl px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="w-6 h-6" />
            <span className="font-semibold tracking-tight">React Quiz Pro</span>
          </div>
          <div className="flex items-center gap-3">
            <a
              className="text-sm underline underline-offset-4 hover:no-underline"
              href="https://opentdb.com/"
              target="_blank"
              rel="noreferrer"
            >
              Open Trivia DB
            </a>
            <button
              aria-label="Toggle dark mode"
              onClick={onToggleDark}
              className="rounded-xl px-3 py-2 border bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700"
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-6">{children}</main>
      <footer className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
        Built with React, Hooks, Router & Tailwind
      </footer>
    </div>
  </div>
);

export default Shell;
