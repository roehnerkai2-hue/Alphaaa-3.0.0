import React, { useEffect, useState } from 'react';
import { ArrowLeft, CalendarDays, Pause, Play, RotateCcw, Watch } from 'lucide-react';

interface WatchWorkspaceProps {
  onExitToPortal: () => void;
}

export const WatchWorkspace: React.FC<WatchWorkspaceProps> = ({ onExitToPortal }) => {
  const [now, setNow] = useState(() => new Date());
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    const clock = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(clock);
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="min-h-screen bg-[#07080c] text-slate-100 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-xs rounded-[2.5rem] border-4 border-slate-800 bg-[#0d1017] p-6 space-y-5 shadow-2xl text-center">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <button
            type="button"
            onClick={onExitToPortal}
            className="inline-flex items-center gap-1 text-slate-300 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Portal</span>
          </button>
          <span className="inline-flex items-center gap-1 text-cyan-300 font-medium">
            <Watch className="w-3.5 h-3.5" />
            <span>Watch</span>
          </span>
        </div>

        <div>
          <div className="text-3xl font-display font-bold font-mono-tabular text-white">
            {now.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}
          </div>
          <div className="text-xs text-slate-400 mt-1">
            {now.toLocaleDateString('de-DE', {
              weekday: 'short',
              day: '2-digit',
              month: '2-digit',
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-indigo-400/30 bg-indigo-500/10 p-3 text-left space-y-1">
          <div className="text-[11px] font-medium text-indigo-300 inline-flex items-center gap-1.5">
            <CalendarDays className="w-3.5 h-3.5" />
            <span>Nächstes Ereignis</span>
          </div>
          <div className="text-xs font-semibold text-white">
            Schulkalender synchronisiert
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3 space-y-3">
          <div className="text-xs text-slate-400">Lern-Timer</div>
          <div className="text-2xl font-mono-tabular font-bold text-cyan-300">
            {mins}:{secs}
          </div>
          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="h-9 px-3.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{running ? 'Pause' : 'Start'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setSecondsLeft(25 * 60);
              }}
              className="h-9 px-3 rounded-xl border border-slate-800 hover:bg-slate-800 text-slate-300 text-xs inline-flex items-center gap-1 cursor-pointer"
              aria-label="Zurücksetzen"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
