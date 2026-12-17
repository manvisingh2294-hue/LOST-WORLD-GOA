import React, { useState } from 'react';
import { Download, Monitor, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const ok = await install();
      if (ok) return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="flex items-center gap-2 rounded-lg border border-sky-400/60 bg-slate-900/95 px-4 py-3.5 text-sm font-semibold text-sky-300 shadow-lg transition-colors hover:border-sky-300 hover:bg-slate-800 whitespace-nowrap"
      >
        <Download className="h-4 w-4 text-sky-400" />
        <span>Install App (PC / Android)</span>
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4">
          <div className="w-full max-w-lg rounded-xl border border-slate-700 bg-slate-900 p-6 text-slate-200 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-display text-lg font-bold text-white">
                Install LOST WORLD: GOA
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-xs leading-relaxed">
              <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3.5">
                <div className="mb-1 flex items-center gap-2 font-semibold text-sky-300">
                  <Monitor className="h-4 w-4" />
                  <span>Windows / Mac PC (Instant Desktop App + Offline)</span>
                </div>
                <p className="text-slate-300">
                  Open the shared app URL in Chrome or Microsoft Edge, then click the{' '}
                  <strong>Install</strong> icon in the address bar (or Menu →{' '}
                  <em>Save and share → Install page as app</em>). It creates a standalone desktop
                  shortcut and runs fullscreen without browser tabs.
                </p>
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3.5">
                <div className="mb-1 flex items-center gap-2 font-semibold text-emerald-300">
                  <Smartphone className="h-4 w-4" />
                  <span>{isIOS ? 'iPhone / iPad (Safari)' : 'Android Phone (Chrome)'}</span>
                </div>
                {isIOS ? (
                  <p className="text-slate-300">
                    Tap the <strong>Share</strong> icon in Safari, then choose{' '}
                    <strong>Add to Home Screen</strong> to launch LOST WORLD: GOA fullscreen.
                  </p>
                ) : (
                  <p className="text-slate-300">
                    Open the shared app URL in Chrome on Android, tap the{' '}
                    <strong>⋮ Menu → Install app / Add to Home screen</strong>. Chrome packages and
                    installs it as a fullscreen Android app with offline support.
                  </p>
                )}
              </div>

              <div className="rounded-lg border border-amber-500/30 bg-slate-950/80 p-3.5">
                <div className="mb-1 font-semibold text-amber-300">
                  Native .EXE &amp; .APK Files (GitHub / Local PC Build)
                </div>
                <p className="text-slate-300">
                  AI Studio runs inside a cloud web sandbox and cannot directly compile Windows{' '}
                  <code>.exe</code> or Android <code>.apk</code> binaries. Ready-to-run configs are
                  included in <code>packaging/</code> and <code>.github/workflows/build-executables.yml</code>{' '}
                  so syncing to GitHub or running on a PC builds both <code>.exe</code> and{' '}
                  <code>.apk</code> automatically.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full rounded-lg bg-amber-500 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
};
