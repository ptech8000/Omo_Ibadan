import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  ExternalLink,
  RotateCcw,
  XCircle
} from 'lucide-react';
import type {
  LanguageCode,
  ProgressRecord,
  QuestionCategory,
  QuestionRecord,
  SourceRecord
} from '../../types/domain';
import { CATEGORY_META, t } from '../../i18n/strings';
import { recordQuizCompletion } from '../../db/repositories/progressRepository';
import { formatNaira } from '../../data/ibadanLife';

interface VoterAcademyViewProps {
  lang: LanguageCode;
  questions: QuestionRecord[];
  sources: SourceRecord[];
  progress: ProgressRecord[];
  initialCategory?: QuestionCategory | null;
}

const CATEGORIES: QuestionCategory[] = [
  'democracy',
  'electoral_process',
  'misinformation',
  'governance'
];

export function VoterAcademyView({
  lang,
  questions,
  sources,
  progress,
  initialCategory = null
}: VoterAcademyViewProps) {
  const [activeCategory, setActiveCategory] = useState<QuestionCategory | null>(
    initialCategory
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [result, setResult] = useState<{
    xpEarned: number;
    nairaEarned: number;
    percent: number;
    eventBonusTitle: string | null;
  } | null>(null);

  const sourceMap = useMemo(
    () => new Map(sources.map((s) => [s.id, s])),
    [sources]
  );

  const activeQuestions = useMemo(
    () =>
      activeCategory ? questions.filter((q) => q.category === activeCategory) : [],
    [activeCategory, questions]
  );

  const startCategory = (category: QuestionCategory) => {
    setActiveCategory(category);
    setCurrentIndex(0);
    setSelectedOption(null);
    setCorrectCount(0);
    setResult(null);
  };

  const handleSelectOption = (optionIdx: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(optionIdx);
    const currentQ = activeQuestions[currentIndex];
    if (currentQ && optionIdx === currentQ.correct_option) {
      setCorrectCount((c) => c + 1);
    }
  };

  const handleNext = async () => {
    if (!activeCategory) return;
    if (currentIndex + 1 < activeQuestions.length) {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null);
      return;
    }

    const summary = await recordQuizCompletion({
      category: activeCategory,
      correctCount,
      totalCount: activeQuestions.length
    });
    setResult(summary);
  };

  // Category Selection View
  if (!activeCategory) {
    return (
      <div className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-white">Voter Academy</h2>
          <p className="text-xs text-slate-400">
            {lang === 'en'
              ? 'Choose a topic to practice offline. Every answer includes a source-backed explanation.'
              : 'Choose topic to practice offline. Every answer get official explanation.'}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {CATEGORIES.map((cat) => {
            const meta = CATEGORY_META[cat];
            const count = questions.filter((q) => q.category === cat).length;
            const prog = progress.find(
              (p) => p.entity_type === 'quiz_category' && p.entity_id === cat
            );

            return (
              <div
                key={cat}
                className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/90 p-5"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-block h-2.5 w-10 rounded-full bg-gradient-to-r ${meta.accent}`}
                    />
                    {prog?.status === 'completed' && (
                      <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                        Best: {prog.best_score}%
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-bold text-white">{meta[lang].title}</h3>
                  <p className="text-xs leading-relaxed text-slate-400">{meta[lang].desc}</p>
                </div>

                <div className="mt-5 flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-400">
                    {count} {t(lang, 'questionsCount')}
                  </span>
                  <button
                    type="button"
                    onClick={() => startCategory(cat)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
                  >
                    <span>{t(lang, 'startQuiz')}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Result Summary View
  if (result) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-emerald-500/30 bg-slate-900 p-6 text-center sm:p-8">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
          <Award className="h-9 w-9" />
        </div>
        <h2 className="mt-4 text-2xl font-bold text-white">{t(lang, 'quizComplete')}</h2>
        <p className="mt-1 text-sm text-slate-400">
          {CATEGORY_META[activeCategory][lang].title}
        </p>

        <div className="mt-6 grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3.5">
            <div className="text-xs text-slate-400">Score</div>
            <div className="mt-1 text-2xl font-extrabold text-white">{result.percent}%</div>
            <div className="text-[11px] text-slate-400">
              {correctCount}/{activeQuestions.length}
            </div>
          </div>
          <div className="rounded-2xl border border-emerald-500/25 bg-emerald-950/30 p-3.5">
            <div className="text-xs text-emerald-300">{t(lang, 'xpEarned')}</div>
            <div className="mt-1 text-2xl font-extrabold text-emerald-400">
              +{result.xpEarned}
            </div>
            <div className="text-[11px] text-emerald-300/80">Civic XP</div>
          </div>
          <div className="rounded-2xl border border-amber-500/25 bg-amber-950/30 p-3.5">
            <div className="text-xs text-amber-300">Reward</div>
            <div className="mt-1 text-2xl font-extrabold text-amber-300">
              +{formatNaira(result.nairaEarned)}
            </div>
            <div className="text-[11px] text-amber-200/80">Wallet</div>
          </div>
        </div>
        {result.eventBonusTitle && (
          <div className="mt-3 rounded-xl border border-pink-500/30 bg-pink-950/30 px-3 py-2 text-xs font-bold text-pink-200">
            Live Event Bonus Claimed: {result.eventBonusTitle}!
          </div>
        )}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => startCategory(activeCategory)}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            <RotateCcw className="h-4 w-4" />
            <span>{t(lang, 'playAgain')}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveCategory(null)}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-bold text-slate-950 transition hover:bg-emerald-400"
          >
            <span>{t(lang, 'backToCategories')}</span>
          </button>
        </div>
      </div>
    );
  }

  // Active Question View
  const currentQ = activeQuestions[currentIndex];
  if (!currentQ) return null;

  const localized = currentQ.translations[lang];
  const source = sourceMap.get(currentQ.source_id);
  const answered = selectedOption !== null;
  const isCorrect = selectedOption === currentQ.correct_option;

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setActiveCategory(null)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t(lang, 'backToCategories')}</span>
        </button>
        <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-semibold text-slate-200">
          {currentIndex + 1} / {activeQuestions.length}
        </span>
      </div>

      {/* Progress bar */}
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
        <div
          className="h-full rounded-full bg-emerald-500 transition-all"
          style={{
            width: `${Math.round(((currentIndex + (answered ? 1 : 0)) / activeQuestions.length) * 100)}%`
          }}
        />
      </div>

      <div className="rounded-3xl border border-slate-800 bg-slate-900 p-5 sm:p-6">
        <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
          {CATEGORY_META[activeCategory][lang].title}
        </span>
        <h3 className="mt-2 text-lg font-bold leading-snug text-white sm:text-xl">
          {localized.prompt}
        </h3>

        <div className="mt-5 space-y-2.5">
          {localized.options.map((opt, idx) => {
            const isPicked = selectedOption === idx;
            const isRightOption = idx === currentQ.correct_option;

            let style =
              'border-slate-700 bg-slate-800/60 text-slate-100 hover:border-emerald-500/50 hover:bg-slate-800';
            if (answered) {
              if (isRightOption) {
                style = 'border-emerald-400 bg-emerald-500/20 text-white';
              } else if (isPicked) {
                style = 'border-rose-400 bg-rose-500/20 text-rose-100';
              } else {
                style = 'border-slate-800 bg-slate-900/40 text-slate-500';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={answered}
                onClick={() => handleSelectOption(idx)}
                className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-4 text-left text-sm transition ${style}`}
              >
                <span>{opt}</span>
                {answered && isRightOption && (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                )}
                {answered && isPicked && !isRightOption && (
                  <XCircle className="h-5 w-5 shrink-0 text-rose-400" />
                )}
              </button>
            );
          })}
        </div>

        {answered && (
          <div
            className={`mt-5 space-y-3 rounded-2xl border p-4 ${
              isCorrect
                ? 'border-emerald-500/30 bg-emerald-950/40'
                : 'border-amber-500/30 bg-amber-950/30'
            }`}
          >
            <div className="text-sm font-bold text-white">
              {isCorrect ? t(lang, 'correct') : t(lang, 'incorrect')}
            </div>
            <p className="text-sm leading-relaxed text-slate-200">{localized.explanation}</p>
            {source && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1 text-xs text-slate-400">
                <span>{t(lang, 'sourceLabel')}</span>
                <a
                  href={source.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-emerald-300 underline-offset-2 hover:underline"
                >
                  <span>{source.title}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            )}

            <button
              type="button"
              onClick={handleNext}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-bold text-slate-950 transition hover:bg-emerald-400"
            >
              <span>
                {currentIndex + 1 < activeQuestions.length
                  ? t(lang, 'nextQuestion')
                  : t(lang, 'finishQuiz')}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
