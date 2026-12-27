import { useEffect, useMemo, useState } from 'react';
import { Award, Flame, RotateCcw, Timer, Trophy, Zap } from 'lucide-react';
import type { LanguageCode, QuestionRecord } from '../../types/domain';
import { recordArenaBlitzCompletion } from '../../db/repositories/progressRepository';
import { formatNaira } from '../../data/ibadanLife';

interface CivicArenaViewProps {
  lang: LanguageCode;
  questions: QuestionRecord[];
  onToast: (msg: string) => void;
}

const QUESTION_SECONDS = 12;
const BLITZ_COUNT = 8;

export function CivicArenaView({ lang, questions, onToast }: CivicArenaViewProps) {
  const [started, setStarted] = useState(false);
  const [idx, setIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(QUESTION_SECONDS);
  const [streak, setStreak] = useState(0);
  const [arenaScore, setArenaScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [finished, setFinished] = useState<{ nairaEarned: number; xpEarned: number } | null>(null);

  const blitzQuestions = useMemo(() => {
    const copy = [...questions];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, Math.min(BLITZ_COUNT, copy.length));
  }, [questions, started]);

  const currentQ = blitzQuestions[idx];

  const advance = async (nextCorrect: number, nextScore: number) => {
    if (idx + 1 < blitzQuestions.length) {
      setIdx((i) => i + 1);
      setPicked(null);
      setTimeLeft(QUESTION_SECONDS);
      return;
    }
    const res = await recordArenaBlitzCompletion({
      arenaScore: nextScore,
      correctCount: nextCorrect,
      totalCount: blitzQuestions.length
    });
    setFinished(res);
    onToast(
      `Adamasingba Arena complete! Earned +${formatNaira(res.nairaEarned)} & +${res.xpEarned} XP!`
    );
  };

  useEffect(() => {
    if (!started || finished || picked !== null) return;
    if (timeLeft <= 0) {
      setStreak(0);
      advance(correctCount, arenaScore);
      return;
    }
    const t = window.setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [started, finished, picked, timeLeft]);

  const handleAnswer = (optIdx: number) => {
    if (picked !== null || !currentQ) return;
    setPicked(optIdx);
    const isRight = optIdx === currentQ.correct_option;
    let gained = 0;
    let nextStreak = 0;
    let nextCorrect = correctCount;

    if (isRight) {
      nextCorrect += 1;
      nextStreak = streak + 1;
      const elapsed = QUESTION_SECONDS - timeLeft;
      const speedBonus = elapsed <= 5 ? 20 : elapsed <= 10 ? 10 : 0;
      const streakBonus = nextStreak >= 3 ? 50 : 0;
      gained = 100 + speedBonus + streakBonus;
    }

    const nextScore = arenaScore + gained;
    setCorrectCount(nextCorrect);
    setStreak(nextStreak);
    setArenaScore(nextScore);

    window.setTimeout(() => {
      advance(nextCorrect, nextScore);
    }, 850);
  };

  const resetArena = () => {
    setStarted(true);
    setIdx(0);
    setTimeLeft(QUESTION_SECONDS);
    setStreak(0);
    setArenaScore(0);
    setCorrectCount(0);
    setPicked(null);
    setFinished(null);
  };

  if (!started) {
    return (
      <div className="space-y-5 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-400">
          <Trophy className="h-9 w-9" />
        </div>
        <div className="space-y-1.5">
          <h3 className="text-2xl font-black text-white">Adamasingba Civic Blitz Arena</h3>
          <p className="mx-auto max-w-md text-sm text-slate-300">
            {lang === 'en'
              ? 'Answer 8 rapid-fire civic questions (12s each). Score +20 speed bonuses and +50 3-streak bonuses for big Naira & Arena Points!'
              : 'Answer 8 fast-fast civic questions (12 seconds each). Win speed bonus and 3-streak bonus collect big Naira!'}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5 text-xs">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-3">
            <div className="font-extrabold text-emerald-400">+100 pts</div>
            <div className="text-slate-400">Correct Answer</div>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-3">
            <div className="font-extrabold text-amber-300">+20 pts</div>
            <div className="text-slate-400">Within 5s</div>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-3">
            <div className="font-extrabold text-pink-400">+50 pts</div>
            <div className="text-slate-400">3+ Streak</div>
          </div>
        </div>

        <button
          type="button"
          onClick={resetArena}
          className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-rose-500 px-6 py-3.5 text-sm font-extrabold text-white shadow-lg transition hover:bg-rose-400"
        >
          <Zap className="h-4 w-4" />
          <span>Start Timed Civic Blitz!</span>
        </button>
      </div>
    );
  }

  if (finished) {
    return (
      <div className="space-y-5 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-300">
          <Award className="h-9 w-9" />
        </div>
        <h3 className="text-2xl font-black text-white">Arena Blitz Complete!</h3>
        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-3.5">
            <div className="text-xs text-slate-400">Arena Score</div>
            <div className="mt-1 text-2xl font-extrabold text-rose-400">{arenaScore}</div>
            <div className="text-[11px] text-slate-400">
              {correctCount}/{blitzQuestions.length} right
            </div>
          </div>
          <div className="rounded-2xl border border-amber-500/30 bg-amber-950/30 p-3.5">
            <div className="text-xs text-amber-300">Prize Money</div>
            <div className="mt-1 text-2xl font-extrabold text-amber-300">
              +{formatNaira(finished.nairaEarned)}
            </div>
            <div className="text-[11px] text-amber-200/80">Wallet</div>
          </div>
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/30 p-3.5">
            <div className="text-xs text-emerald-300">Civic XP</div>
            <div className="mt-1 text-2xl font-extrabold text-emerald-400">
              +{finished.xpEarned}
            </div>
            <div className="text-[11px] text-emerald-300/80">XP Earned</div>
          </div>
        </div>

        <button
          type="button"
          onClick={resetArena}
          className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-5 py-3 text-sm font-extrabold text-slate-950 hover:bg-emerald-400"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Play Another Blitz Round</span>
        </button>
      </div>
    );
  }

  if (!currentQ) return null;
  const copy = currentQ.translations[lang];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs font-bold">
        <span className="rounded-full bg-slate-800 px-3 py-1 text-slate-200">
          Q {idx + 1} / {blitzQuestions.length}
        </span>
        <div className="flex items-center gap-3">
          {streak >= 2 && (
            <span className="inline-flex items-center gap-1 text-pink-400">
              <Flame className="h-4 w-4" /> {streak}x Streak
            </span>
          )}
          <span className="text-amber-300">{arenaScore} pts</span>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 ${
              timeLeft <= 4
                ? 'bg-rose-500 text-white animate-pulse'
                : 'bg-slate-800 text-emerald-300'
            }`}
          >
            <Timer className="h-3.5 w-3.5" /> {timeLeft}s
          </span>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-800 bg-slate-900 p-5">
        <h4 className="text-base font-bold leading-snug text-white sm:text-lg">
          {copy.prompt}
        </h4>
        <div className="mt-4 space-y-2.5">
          {copy.options.map((opt, i) => {
            let cls =
              'border-slate-700 bg-slate-800/70 text-slate-100 hover:border-rose-400/60 hover:bg-slate-800';
            if (picked !== null) {
              if (i === currentQ.correct_option) {
                cls = 'border-emerald-400 bg-emerald-500/25 text-white';
              } else if (i === picked) {
                cls = 'border-rose-400 bg-rose-500/25 text-rose-100';
              } else {
                cls = 'border-slate-800 bg-slate-900/40 text-slate-500';
              }
            }
            return (
              <button
                key={i}
                type="button"
                disabled={picked !== null}
                onClick={() => handleAnswer(i)}
                className={`w-full rounded-2xl border p-3.5 text-left text-sm font-medium transition ${cls}`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
