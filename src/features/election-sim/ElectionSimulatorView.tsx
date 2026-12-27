import { useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  RotateCcw,
  Vote,
  XCircle
} from 'lucide-react';
import type { LanguageCode, MissionRecord } from '../../types/domain';
import { t } from '../../i18n/strings';
import { recordMissionCompletion } from '../../db/repositories/progressRepository';
import { DisclaimerBanner } from '../../components/disclaimer/DisclaimerBanner';
import { TOWN_NPCS } from '../../data/characters';
import { CharacterPortrait } from '../../components/characters/CharacterPortrait';
import { formatNaira } from '../../data/ibadanLife';

interface ElectionSimulatorViewProps {
  lang: LanguageCode;
  mission: MissionRecord | undefined;
}

export function ElectionSimulatorView({ lang, mission }: ElectionSimulatorViewProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [correctSteps, setCorrectSteps] = useState(0);
  const [summary, setSummary] = useState<{
    xpEarned: number;
    nairaEarned: number;
    percent: number;
    eventBonusTitle: string | null;
  } | null>(null);

  if (!mission) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-sm text-slate-400">
        Loading mission...
      </div>
    );
  }

  const steps = mission.steps;
  const currentStep = steps[stepIdx];
  const copy = mission.translations[lang];

  const restart = () => {
    setStepIdx(0);
    setSelectedChoice(null);
    setCorrectSteps(0);
    setSummary(null);
  };

  const handleChoose = (idx: number) => {
    if (selectedChoice !== null || !currentStep) return;
    setSelectedChoice(idx);
    const choice = currentStep.payload[lang].choices[idx];
    if (choice?.is_correct) {
      setCorrectSteps((c) => c + 1);
    }
  };

  const handleContinue = async () => {
    if (stepIdx + 1 < steps.length) {
      setStepIdx((i) => i + 1);
      setSelectedChoice(null);
      return;
    }

    const res = await recordMissionCompletion({
      missionId: mission.id,
      correctSteps,
      totalSteps: steps.length,
      xpReward: mission.xp_reward
    });
    setSummary(res);
  };

  if (summary) {
    return (
      <div className="mx-auto max-w-xl space-y-4">
        <div className="rounded-3xl border border-amber-500/30 bg-slate-900 p-6 text-center sm:p-8">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-400">
            <Award className="h-9 w-9" />
          </div>
          <h2 className="mt-4 text-2xl font-bold text-white">{t(lang, 'missionComplete')}</h2>
          <p className="mt-1 text-sm text-slate-400">{copy.title}</p>

          <div className="mt-6 grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3.5">
              <div className="text-xs text-slate-400">Accuracy</div>
              <div className="mt-1 text-2xl font-extrabold text-white">{summary.percent}%</div>
              <div className="text-[11px] text-slate-400">
                {correctSteps}/{steps.length} steps
              </div>
            </div>
            <div className="rounded-2xl border border-emerald-500/25 bg-emerald-950/30 p-3.5">
              <div className="text-xs text-emerald-300">{t(lang, 'xpEarned')}</div>
              <div className="mt-1 text-2xl font-extrabold text-emerald-400">
                +{summary.xpEarned}
              </div>
              <div className="text-[11px] text-emerald-300/80">Civic XP</div>
            </div>
            <div className="rounded-2xl border border-amber-500/25 bg-amber-950/30 p-3.5">
              <div className="text-xs text-amber-300">Reward</div>
              <div className="mt-1 text-2xl font-extrabold text-amber-300">
                +{formatNaira(summary.nairaEarned)}
              </div>
              <div className="text-[11px] text-amber-200/80">Wallet</div>
            </div>
          </div>
          {summary.eventBonusTitle && (
            <div className="mt-3 rounded-xl border border-pink-500/30 bg-pink-950/30 px-3 py-2 text-xs font-bold text-pink-200">
              Live Event Bonus Claimed: {summary.eventBonusTitle}!
            </div>
          )}

          <button
            type="button"
            onClick={restart}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-amber-300"
          >
            <RotateCcw className="h-4 w-4" />
            <span>{t(lang, 'playAgain')}</span>
          </button>
        </div>

        <DisclaimerBanner lang={lang} compact />
      </div>
    );
  }

  const stepPayload = currentStep.payload[lang];
  const picked = selectedChoice !== null ? stepPayload.choices[selectedChoice] : null;

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-400">
            <Vote className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">{copy.title}</h2>
            <p className="text-xs text-slate-400">{copy.summary}</p>
          </div>
        </div>
        <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-semibold text-amber-300">
          {t(lang, 'step')} {stepIdx + 1} {t(lang, 'of')} {steps.length}
        </span>
      </div>

      {/* Stepper dots */}
      <div className="grid grid-cols-6 gap-1.5">
        {steps.map((s, idx) => (
          <div
            key={s.id}
            className={`h-2 rounded-full transition ${
              idx < stepIdx
                ? 'bg-emerald-400'
                : idx === stepIdx
                  ? 'bg-amber-400'
                  : 'bg-slate-800'
            }`}
          />
        ))}
      </div>

      <div className="rounded-3xl border border-slate-800 bg-slate-900 p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <CharacterPortrait
            appearance={
              (stepIdx === 0 ? TOWN_NPCS[0] : TOWN_NPCS[2]).appearance
            }
            size="md"
          />
          <div className="inline-flex items-center gap-2 rounded-full bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300">
            <span>{stepPayload.speaker}</span>
          </div>
        </div>

        <p className="mt-3 text-base font-semibold leading-relaxed text-white sm:text-lg">
          {stepPayload.prompt}
        </p>

        {stepPayload.tip && (
          <p className="mt-2 text-xs italic text-slate-400">{stepPayload.tip}</p>
        )}

        <div className="mt-5 space-y-3">
          {stepPayload.choices.map((choice, idx) => {
            const isSelected = selectedChoice === idx;
            let style =
              'border-slate-700 bg-slate-800/60 text-slate-100 hover:border-amber-400/60 hover:bg-slate-800';
            if (picked) {
              if (choice.is_correct) {
                style = 'border-emerald-400 bg-emerald-500/20 text-white';
              } else if (isSelected) {
                style = 'border-rose-400 bg-rose-500/20 text-rose-100';
              } else {
                style = 'border-slate-800 bg-slate-900/40 text-slate-500';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={picked !== null}
                onClick={() => handleChoose(idx)}
                className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-4 text-left text-sm transition ${style}`}
              >
                <span>{choice.text}</span>
                {picked && choice.is_correct && (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                )}
                {picked && isSelected && !choice.is_correct && (
                  <XCircle className="h-5 w-5 shrink-0 text-rose-400" />
                )}
              </button>
            );
          })}
        </div>

        {picked && (
          <div
            className={`mt-5 space-y-3 rounded-2xl border p-4 ${
              picked.is_correct
                ? 'border-emerald-500/30 bg-emerald-950/40'
                : 'border-amber-500/30 bg-amber-950/30'
            }`}
          >
            <p className="text-sm leading-relaxed text-slate-100">{picked.feedback}</p>
            <button
              type="button"
              onClick={handleContinue}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-bold text-slate-950 transition hover:bg-emerald-400"
            >
              <span>{t(lang, 'continue')}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      <DisclaimerBanner lang={lang} compact />
    </div>
  );
}
