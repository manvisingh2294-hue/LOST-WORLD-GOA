import React from 'react';
import { CheckCircle2, Flag, Play, Timer, X } from 'lucide-react';
import { MISSIONS_CATALOG, MissionDef, formatMoney } from '../game/economyData';
import { ActiveMissionSnapshot } from '../game/GameEngine';

interface MissionsModalProps {
  isOpen: boolean;
  activeMission: ActiveMissionSnapshot | null;
  completedMissions: string[];
  hasVipPass: boolean;
  onClose: () => void;
  onStartMission: (m: MissionDef) => void;
  onAbortMission: () => void;
}

export const MissionsModal: React.FC<MissionsModalProps> = ({
  isOpen,
  activeMission,
  completedMissions,
  hasVipPass,
  onClose,
  onStartMission,
  onAbortMission,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/92 p-3 sm:p-6">
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-slate-700 bg-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
          <div>
            <div className="text-[11px] font-semibold tracking-wider text-emerald-400 uppercase">
              Earn Cash &amp; Bank Payouts {hasVipPass ? '· +15% VIP Bonus Active' : ''}
            </div>
            <h2 className="font-display text-lg font-bold text-white sm:text-xl">
              Goa Missions &amp; Time Trials
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 overflow-y-auto p-5">
          {MISSIONS_CATALOG.map((m) => {
            const isActive = activeMission?.id === m.id;
            const isDone = completedMissions.includes(m.id);
            return (
              <div
                key={m.id}
                className={`flex flex-col justify-between gap-4 rounded-xl border p-4 sm:flex-row sm:items-center ${
                  isActive
                    ? 'border-emerald-400 bg-emerald-950/30'
                    : 'border-slate-800 bg-slate-950/75'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold text-amber-400">{m.region}</span>
                    <span className="text-slate-600">·</span>
                    <span className="flex items-center gap-1 text-slate-400">
                      <Timer className="h-3.5 w-3.5" /> {m.timeLimitSec}s
                    </span>
                    <span className="text-slate-600">·</span>
                    <span className="flex items-center gap-1 text-slate-400">
                      <Flag className="h-3.5 w-3.5" /> {m.checkpoints.length} Checkpoints
                    </span>
                    {isDone && (
                      <span className="flex items-center gap-1 rounded bg-emerald-950 px-2 py-0.5 text-[11px] font-bold text-emerald-300 border border-emerald-700">
                        <CheckCircle2 className="h-3 w-3" /> Completed
                      </span>
                    )}
                  </div>
                  <h3 className="font-display text-lg font-bold text-white">{m.title}</h3>
                  <p className="text-xs text-slate-300">{m.description}</p>
                </div>

                <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end">
                  <div className="font-mono-num text-xl font-bold text-emerald-400">
                    +{formatMoney(m.reward)}
                  </div>
                  {isActive ? (
                    <button
                      type="button"
                      onClick={onAbortMission}
                      className="rounded-lg border border-rose-500/60 bg-rose-950 px-4 py-2 text-xs font-bold text-rose-200 hover:bg-rose-900"
                    >
                      Abort Run
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        onStartMission(m);
                        onClose();
                      }}
                      className="flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 font-display text-xs font-bold text-slate-950 hover:bg-emerald-400"
                    >
                      <Play className="h-3.5 w-3.5" />
                      <span>{isDone ? 'Replay Mission' : 'Start Mission'}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
