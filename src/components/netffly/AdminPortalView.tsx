import React, { useState } from 'react';
import { ArrowLeft, Download, FolderArchive, Loader2, RefreshCw } from 'lucide-react';
import type { LernOsTarget } from './ApkBuilderHub';
import { ApkDownloadSection, type ApkStatus } from './ApkDownloadSection';

export type AdminTab = 'overview' | 'aaa';

interface AdminPortalViewProps {
  initialTab: AdminTab;
  adminToken: string;
  onAdminTokenChange: React.Dispatch<React.SetStateAction<string>>;
  apkStatus: ApkStatus;
  lernOsStatuses: Record<LernOsTarget, ApkStatus>;
  loadingStatus: boolean;
  staticHost: boolean;
  onStatusChanged: () => Promise<void>;
  onBackHome: () => void;
  onOpenLernOsMode: (target: LernOsTarget) => void;
}

export const AdminPortalView: React.FC<AdminPortalViewProps> = ({
  apkStatus,
  lernOsStatuses,
  loadingStatus,
  staticHost,
  onStatusChanged,
  onBackHome,
  onOpenLernOsMode,
}) => {
  const [rebuilding, setRebuilding] = useState(false);
  const [rebuildMessage, setRebuildMessage] = useState<string | null>(null);

  const handleRebuildWebBuild = async () => {
    setRebuilding(true);
    setRebuildMessage(null);
    try {
      const res = await fetch('/api/web-build/rebuild', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Web-Build fehlgeschlagen.');
      }
      setRebuildMessage(
        `Web-Build aktualisiert (${data?.webBuild?.fileCount ?? 0} Dateien).`
      );
      await onStatusChanged();
    } catch (err) {
      setRebuildMessage(
        err instanceof Error ? err.message : 'Web-Build fehlgeschlagen.'
      );
    } finally {
      setRebuilding(false);
    }
  };

  return (
    <div className="min-h-screen hood-brick-surface text-slate-100">
      <header className="sticky top-0 z-30 h-16 bg-[#07080c]/90 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-6xl mx-auto h-full px-5 sm:px-8 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Zurück zum Portal</span>
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => void handleRebuildWebBuild()}
              disabled={rebuilding || staticHost}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {rebuilding ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <RefreshCw className="w-3.5 h-3.5" />
              )}
              <span>Web-Build neu bauen</span>
            </button>
            <a
              href="/api/web-build/download"
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-bold inline-flex items-center gap-2"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Web-Build (.zip)</span>
            </a>
          </div>
        </div>
      </header>

      {rebuildMessage && (
        <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-6">
          <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/30 px-4 py-3 text-xs text-cyan-200 flex items-center gap-2">
            <FolderArchive className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>{rebuildMessage}</span>
          </div>
        </div>
      )}

      <ApkDownloadSection
        apkStatus={apkStatus}
        lernOsStatuses={lernOsStatuses}
        loadingStatus={loadingStatus}
        onStatusChanged={onStatusChanged}
        onOpenLernOsMode={onOpenLernOsMode}
        staticHost={staticHost}
        isAdmin={true}
      />
    </div>
  );
};
