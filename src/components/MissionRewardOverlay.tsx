import React from 'react';
import { Award, X } from 'lucide-react';
import { formatMoney } from '../game/economyData';
import { MissionCompletionResult } from '../game/useGameEconomy';

interface MissionRewardOverlayProps {
  result: MissionCompletionResult | null;
  failedMessage: string | null;
  onDismiss: () => void;
}

export const MissionRewardOverlay: React.FC<MissionRewardOverlayProps> = ({
  result,
  failedMessage,
  onDismiss,
}) => {
  if (!result && !failedMessage) return null;

  if (failedMessage) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
        <div className="w-full max-w-md rounded-xl border border-rose-500/70 bg-slate-900 p-6 text-center shadow-2xl">
          <div className="font-display text-2xl font-bold tracking-wide text-rose-400">
            MISSION FAILED
          </div>
          <p className="mt-2 text-sm text-slate-300">{failedMessage}</p>
          <button
            type="button"
            onClick={onDismiss}
            className="mt-5 rounded-lg bg-slate-800 px-5 py-2 text-xs font-bold text-white hover:bg-slate-700"
          >
            Continue Exploring
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
      <div className="relative w-full max-w-md rounded-xl border border-amber-400/80 bg-slate-900 p-6 shadow-2xl">
        <button
          type="button"
          onClick={onDismiss}
          className="absolute top-3 right-3 rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/20 text-amber-400">
            <Award className="h-6 w-6" />
          </div>
          <div className="mt-2 text-xs font-semibold tracking-widest text-amber-400 uppercase">
            Mission Passed
          </div>
          <h3 className="font-display text-2xl font-bold text-white">{result!.mission.title}</h3>
        </div>

        <div className="mt-5 space-y-2 rounded-lg border border-slate-800 bg-slate-950 p-4 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-400">Base Payout</span>
            <span className="font-mono-num font-bold text-white">
              +{formatMoney(result!.baseReward)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Speed Time Bonus</span>
            <span className="font-mono-num font-bold text-sky-400">
              +{formatMoney(result!.timeBonus)}
            </span>
          </div>
          {result!.vipBonus > 0 && (
            <div className="flex justify-between">
              <span className="text-slate-400">VIP Collector (+15%)</span>
              <span className="font-mono-num font-bold text-amber-400">
                +{formatMoney(result!.vipBonus)}
              </span>
            </div>
          )}
          <div className="my-2 h-px bg-slate-800" />
          <div className="flex justify-between text-sm">
            <span className="font-bold text-white">Deposited to Bank</span>
            <span className="font-mono-num font-bold text-emerald-400">
              +{formatMoney(result!.totalEarned)}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          className="mt-5 w-full rounded-lg bg-amber-500 py-2.5 font-display text-sm font-bold text-slate-950 hover:bg-amber-400"
        >
          Collect &amp; Continue
        </button>
      </div>
    </div>
  );
};
