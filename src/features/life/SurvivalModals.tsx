import { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Heart,
  HeartPulse,
  RefreshCw,
  Skull,
  Wallet
} from 'lucide-react';
import type { LocalProfile } from '../../types/domain';
import {
  IBADAN_REAL_LIFE_SCENARIOS,
  type RealLifeScenario,
  type ScenarioChoice
} from '../../data/ibadanScenarios';
import {
  applyScenarioChoice,
  emergencyCommunityRevive,
  payToRevive,
  UCH_CLINIC_COST,
  UCH_REVIVE_COST,
  visitUchClinic
} from '../../db/repositories/progressRepository';
import { formatNaira } from '../../data/ibadanLife';

/** 1. REAL-LIFE IBADAN SCENARIO ENGINE */
export function RealLifeScenarioView({
  profile,
  initialScenarioId,
  onToast
}: {
  profile: LocalProfile;
  initialScenarioId?: string;
  onToast: (msg: string) => void;
}) {
  const lang = profile.preferred_language;
  const [scenarioIdx, setScenarioIdx] = useState(() => {
    if (initialScenarioId) {
      const found = IBADAN_REAL_LIFE_SCENARIOS.findIndex((s) => s.id === initialScenarioId);
      if (found >= 0) return found;
    }
    return Math.floor(Math.random() * IBADAN_REAL_LIFE_SCENARIOS.length);
  });
  const [pickedChoice, setPickedChoice] = useState<ScenarioChoice | null>(null);

  const scenario: RealLifeScenario = IBADAN_REAL_LIFE_SCENARIOS[scenarioIdx];

  const handleChoose = async (choice: ScenarioChoice) => {
    if (pickedChoice) return;
    setPickedChoice(choice);
    const res = await applyScenarioChoice(choice);
    if (res.died) {
      onToast('Critical emergency! You were rushed to UCH Ibadan!');
    } else if (choice.nairaDelta > 0 || choice.xpDelta > 0) {
      onToast(
        `Smart choice! ${choice.nairaDelta > 0 ? `+${formatNaira(choice.nairaDelta)} ` : ''}${
          choice.xpDelta > 0 ? `+${choice.xpDelta} XP` : ''
        }`
      );
    }
  };

  const nextScenario = () => {
    setPickedChoice(null);
    setScenarioIdx((i) => (i + 1) % IBADAN_REAL_LIFE_SCENARIOS.length);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-300">
            {scenario.tag}
          </span>
          <span className="text-xs font-semibold text-slate-400">{scenario.area}</span>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold">
          <span className="inline-flex items-center gap-1 text-rose-400">
            <Heart className="h-3.5 w-3.5" /> {profile.health ?? 100}%
          </span>
          <span className="text-amber-300">{formatNaira(profile.naira)}</span>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-800 bg-slate-900 p-5">
        <h3 className="text-lg font-extrabold text-white">
          {scenario.translations[lang].title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-200">
          {scenario.translations[lang].situation}
        </p>

        <div className="mt-5 space-y-2.5">
          {scenario.choices.map((ch) => {
            const isPicked = pickedChoice?.id === ch.id;
            return (
              <button
                key={ch.id}
                type="button"
                disabled={pickedChoice !== null}
                onClick={() => handleChoose(ch)}
                className={`w-full rounded-2xl border p-4 text-left text-sm transition ${
                  isPicked
                    ? ch.healthDelta < 0
                      ? 'border-rose-400 bg-rose-500/20 text-white'
                      : 'border-emerald-400 bg-emerald-500/20 text-white'
                    : 'border-slate-700 bg-slate-800/70 text-slate-100 hover:border-amber-400/60 hover:bg-slate-800 disabled:opacity-50'
                }`}
              >
                <div className="font-semibold">{ch.translations[lang].label}</div>
              </button>
            );
          })}
        </div>

        {pickedChoice && (
          <div
            className={`mt-5 space-y-3 rounded-2xl border p-4 ${
              pickedChoice.healthDelta < 0 || pickedChoice.nairaDelta < -5000
                ? 'border-rose-500/40 bg-rose-950/40'
                : 'border-emerald-500/40 bg-emerald-950/40'
            }`}
          >
            <p className="text-sm font-medium leading-relaxed text-white">
              {pickedChoice.translations[lang].outcome}
            </p>
            <div className="flex flex-wrap gap-2 text-xs font-bold">
              {pickedChoice.healthDelta !== 0 && (
                <span
                  className={`rounded-full px-2.5 py-0.5 ${
                    pickedChoice.healthDelta > 0
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-rose-500/25 text-rose-200'
                  }`}
                >
                  Health {pickedChoice.healthDelta > 0 ? `+${pickedChoice.healthDelta}` : pickedChoice.healthDelta}%
                </span>
              )}
              {pickedChoice.nairaDelta !== 0 && (
                <span
                  className={`rounded-full px-2.5 py-0.5 ${
                    pickedChoice.nairaDelta > 0
                      ? 'bg-amber-500/20 text-amber-300'
                      : 'bg-rose-500/25 text-rose-200'
                  }`}
                >
                  {pickedChoice.nairaDelta > 0
                    ? `+${formatNaira(pickedChoice.nairaDelta)}`
                    : `-${formatNaira(Math.abs(pickedChoice.nairaDelta))}`}
                </span>
              )}
              {pickedChoice.xpDelta > 0 && (
                <span className="rounded-full bg-sky-500/20 px-2.5 py-0.5 text-sky-300">
                  +{pickedChoice.xpDelta} Civic XP
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={nextScenario}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Next Ibadan Street Scenario</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/** 2. UCH IBADAN HOSPITAL CLINIC (Heal before dying) */
export function UchHospitalView({
  profile,
  onToast
}: {
  profile: LocalProfile;
  onToast: (msg: string) => void;
}) {
  const [error, setError] = useState<string | null>(null);

  const handleHeal = async () => {
    setError(null);
    const res = await visitUchClinic();
    if (!res.ok) {
      setError(res.reason ?? 'Could not complete checkup');
    } else {
      onToast('UCH Ibadan checkup complete! Health restored to 100%.');
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border border-rose-500/30 bg-rose-950/25 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-400">
              <HeartPulse className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">UCH Ibadan Hospital</h3>
              <p className="text-xs text-slate-300">
                University College Hospital • Queen Elizabeth Rd, Ibadan
              </p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-slate-400">Health</div>
            <div className="text-2xl font-extrabold text-rose-400">
              {profile.health ?? 100}%
            </div>
          </div>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-slate-300">
          Don’t wait until your Health hits 0%! A quick checkup restores Health to 100% and
          adds +20% Energy for {formatNaira(UCH_CLINIC_COST)}. Emergency revival after dying
          costs {formatNaira(UCH_REVIVE_COST)}.
        </p>

        {error && (
          <div className="mt-3 rounded-xl border border-rose-500/40 bg-rose-950/60 px-3 py-2 text-xs font-semibold text-rose-200">
            {error}
          </div>
        )}

        <button
          type="button"
          onClick={handleHeal}
          disabled={(profile.health ?? 100) >= 100}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-rose-500 px-4 py-3 text-xs font-extrabold text-white transition hover:bg-rose-400 disabled:bg-slate-700 disabled:text-slate-400"
        >
          <Activity className="h-4 w-4" />
          <span>
            {(profile.health ?? 100) >= 100
              ? 'Your Health is already 100%'
              : `Full UCH Checkup & Treatment (${formatNaira(UCH_CLINIC_COST)})`}
          </span>
        </button>
      </div>
    </div>
  );
}

/** 3. FULL-SCREEN DEATH & PAY-TO-REVIVE EMERGENCY OVERLAY */
export function DeathReviveOverlay({
  profile,
  onRevived
}: {
  profile: LocalProfile;
  onRevived: (msg: string) => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const canAfford = profile.naira >= UCH_REVIVE_COST;

  const handlePayRevive = async () => {
    setError(null);
    const res = await payToRevive();
    if (!res.ok) {
      setError(res.reason ?? 'Insufficient funds');
    } else {
      onRevived(
        `Revived at UCH Ibadan! Paid ${formatNaira(UCH_REVIVE_COST)} — back at 100% Health!`
      );
    }
  };

  const handleEmergencyFund = async () => {
    await emergencyCommunityRevive();
    onRevived('Revived via Ibadan Community Emergency Fund (50% Health). Stay safe!');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/95 p-4 backdrop-blur-lg">
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-rose-500/50 bg-slate-900 shadow-2xl">
        <div className="bg-gradient-to-r from-rose-700 to-red-600 px-6 py-5 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-black/25 text-white">
            <Skull className="h-8 w-8" />
          </div>
          <h2 className="mt-3 text-2xl font-black tracking-tight text-white">
            You Collapsed in Ibadan!
          </h2>
          <p className="mt-1 text-xs font-semibold text-rose-100">
            Rushed to UCH Ibadan Emergency Ward
          </p>
        </div>

        <div className="space-y-4 p-6">
          <div className="flex items-start gap-2.5 rounded-2xl border border-rose-500/30 bg-rose-950/40 p-3.5 text-xs text-rose-100">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <div>
              <div className="font-bold text-white">Cause of Emergency:</div>
              <p className="mt-0.5 leading-relaxed">
                {profile.death_reason ?? 'Health reached 0%.'}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3 text-xs">
            <span className="text-slate-400">Your Wallet</span>
            <span className="text-base font-extrabold text-amber-300">
              {formatNaira(profile.naira)}
            </span>
          </div>

          {error && (
            <div className="rounded-xl bg-rose-950 px-3 py-2 text-xs text-rose-200">
              {error}
            </div>
          )}

          <button
            type="button"
            disabled={!canAfford}
            onClick={handlePayRevive}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-4 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg transition hover:bg-emerald-400 disabled:bg-slate-700 disabled:text-slate-400"
          >
            <Wallet className="h-4 w-4" />
            <span>
              Pay {formatNaira(UCH_REVIVE_COST)} to Revive (100% Health, Keep All Assets)
            </span>
          </button>

          {!canAfford && (
            <button
              type="button"
              onClick={handleEmergencyFund}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-amber-400/50 bg-amber-500/15 px-4 py-3 text-xs font-bold text-amber-200 transition hover:bg-amber-500/25"
            >
              <HeartPulse className="h-4 w-4" />
              <span>
                Broke? Use Community Emergency Revival (50% Health, ₦0 Wallet)
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
