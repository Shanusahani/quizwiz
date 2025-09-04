export const decodeHTML = (str) => {
  if (!str) return "";
  const txt = document.createElement("textarea");
  txt.innerHTML = str;
  return txt.value;
};

export const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export const normalizeTrivia = (raw) => {
  return raw.map((q) => {
    const options = shuffle([q.correct_answer, ...q.incorrect_answers]).map(decodeHTML);
    return {
      id: crypto.randomUUID(),
      question: decodeHTML(q.question),
      options,
      correct: decodeHTML(q.correct_answer),
      difficulty: q.difficulty || "",
    };
  });
};

export const saveHighScore = (score, total) => {
  try {
    const entry = { score, total, date: new Date().toISOString() };
    const existing = JSON.parse(localStorage.getItem('quizHighScores') || '[]');
    existing.push(entry);
    existing.sort((a,b) => b.score - a.score || new Date(b.date) - new Date(a.date));
    localStorage.setItem('quizHighScores', JSON.stringify(existing.slice(0,5)));
    const prevBest = Number(localStorage.getItem('quizHighScore') || '0');
    if (score > prevBest) localStorage.setItem('quizHighScore', String(score));
  } catch { /* ignore */ }
};

export const getHighScores = () => {
  try { return JSON.parse(localStorage.getItem('quizHighScores') || '[]'); } catch { return []; }
};

export const shareText = async (text) => {
  try {
    if (navigator.share) {
      await navigator.share({ text });
      return 'Shared!';
    } else {
      await navigator.clipboard.writeText(text);
      return 'Copied to clipboard!';
    }
  } catch (e) {
    return 'Could not share.';
  }
};
