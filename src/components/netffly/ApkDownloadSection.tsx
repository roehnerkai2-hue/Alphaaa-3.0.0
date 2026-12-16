import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Download,
  FolderArchive,
  Globe,
  Loader2,
  RefreshCw,
  ScanLine,
  Smartphone,
  Tablet,
  Watch,
} from 'lucide-react';
import type { LernOsTarget } from './ApkBuilderHub';

export interface ApkStatus {
  available: boolean;
  downloadUrl: string | null;
  version?: string;
  builtAt?: string;
  sizeBytes?: number;
}

interface WebBuildStatus {
  available: boolean;
  downloadUrl: string;
  fileCount: number;
  totalBytes: number;
  builtAt: string | null;
}

interface ApkDownloadSectionProps {
  apkStatus: ApkStatus;
  lernOsStatuses: Record<LernOsTarget, ApkStatus>;
  loadingStatus: boolean;
  onStatusChanged: () => Promise<void>;
  onOpenLernOsMode: (target: LernOsTarget) => void;
  staticHost: boolean;
  isAdmin: boolean;
}

function formatSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return '—';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const ApkDownloadSection: React.FC<ApkDownloadSectionProps> = ({
  apkStatus,
  lernOsStatuses,
  loadingStatus,
  onStatusChanged,
  onOpenLernOsMode,
  staticHost,
}) => {
  const [webBuild, setWebBuild] = useState<WebBuildStatus | null>(null);
  const [downloadingWebBuild, setDownloadingWebBuild] = useState(false);
  const [webBuildError, setWebBuildError] = useState<string | null>(null);

  useEffect(() => {
    if (staticHost) return;
    fetch('/api/web-build/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && typeof data.downloadUrl === 'string') {
          setWebBuild(data as WebBuildStatus);
        }
      })
      .catch(() => undefined);
  }, [staticHost]);

  const handleDownloadWebBuild = async () => {
    setWebBuildError(null);
    setDownloadingWebBuild(true);
    try {
      const res = await fetch('/api/web-build/download');
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || 'Web-Build-ZIP konnte nicht erstellt werden.');
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'coolzz-hood-web-build-dist.zip';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      void fetch('/api/web-build/status')
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d) setWebBuild(d as WebBuildStatus);
        })
        .catch(() => undefined);
    } catch (err) {
      setWebBuildError(
        err instanceof Error ? err.message : 'Download des Web-Builds fehlgeschlagen.'
      );
    } finally {
      setDownloadingWebBuild(false);
    }
  };

  const cards: Array<{
    key: LernOsTarget | 'netffly';
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    status: ApkStatus;
    openMode?: LernOsTarget;
  }> = [
    {
      key: 'tablet',
      title: '$coolZz.HooD Tablet',
      subtitle: 'Split-Screen aus Fachbuch, Collegeblock, Kalender & KI',
      icon: <Tablet className="w-5 h-5 text-cyan-400" />,
      status: lernOsStatuses.tablet,
      openMode: 'tablet',
    },
    {
      key: 'handy',
      title: '$coolZz.HooD Handy',
      subtitle: 'Stundenplan, Hausaufgaben, Schulkalender & WhatsApp Stumm-Sync',
      icon: <Smartphone className="w-5 h-5 text-sky-400" />,
      status: lernOsStatuses.handy,
      openMode: 'handy',
    },
    {
      key: 'scanner',
      title: '$coolZz.HooD Scanner',
      subtitle: 'Arbeitsblätter & Hausaufgaben direkt scannen (.DOC & Bild)',
      icon: <ScanLine className="w-5 h-5 text-emerald-400" />,
      status: lernOsStatuses.scanner,
      openMode: 'scanner',
    },
    {
      key: 'watch',
      title: '$coolZz.HooD Watch',
      subtitle: 'Eigenständige Smartwatch-App mit Nächstes-Ereignis-Widget',
      icon: <Watch className="w-5 h-5 text-indigo-400" />,
      status: lernOsStatuses.watch,
      openMode: 'watch',
    },
    {
      key: 'netffly',
      title: '$coolZz.HooD Portal',
      subtitle: 'Komplettes Portal & alle 11 Apps gebündelt',
      icon: <Globe className="w-5 h-5 text-yellow-300" />,
      status: apkStatus,
    },
  ];

  return (
    <section
      id="installation"
      className="py-20 sm:py-24 border-t border-slate-800/80"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <div className="text-xs font-medium text-cyan-400 mb-3">
              Downloads &amp; Installation
            </div>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white">
              Android-APKs &amp; Web-Build für Netlify
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Lade die passenden Android-APKs für Tablet, Handy, Scanner und Watch oder den fertigen
              Web-Build (<code className="text-cyan-300">dist.zip</code>) für deinen Netlify-Upload herunter.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void onStatusChanged()}
            disabled={loadingStatus}
            className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-800 bg-[#0d1017] hover:border-slate-700 text-xs font-medium text-slate-300 inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingStatus ? 'animate-spin' : ''}`} />
            <span>Status prüfen</span>
          </button>
        </div>

        {/* Dedicated Web-Build Download Card alongside the APKs */}
        <div className="rounded-2xl border border-cyan-500/35 bg-gradient-to-br from-[#0d1017] via-[#0f172a] to-[#0d1017] p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-300">
              <FolderArchive className="w-4 h-4" />
              <span>Web-Build (Netlify-Upload · dist/)</span>
            </div>
            <h3 className="text-xl font-semibold text-white">
              Fertigen Web-Build als ZIP herunterladen
            </h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Erzeugt bzw. packt den aktuellen Produktions-Build (<code className="text-slate-200">dist/</code>)
              als <code className="text-cyan-300">coolzz-hood-web-build-dist.zip</code>. Du kannst das ZIP direkt
              entpacken oder per Drag &amp; Drop auf Netlify hochladen.
            </p>
            {webBuild && webBuild.available && (
              <div className="text-xs font-mono-tabular text-slate-400">
                {webBuild.fileCount} Dateien · {formatSize(webBuild.totalBytes)}
              </div>
            )}
            {webBuildError && (
              <p className="text-xs text-rose-400">{webBuildError}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => void handleDownloadWebBuild()}
              disabled={downloadingWebBuild || staticHost}
              className="min-h-[46px] px-5 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
            >
              {downloadingWebBuild ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Web-Build wird gepackt…</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>Web-Build (.zip) herunterladen</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* APK Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {cards.map((card) => (
            <div
              key={card.key}
              className="rounded-2xl border border-slate-800 bg-[#0d1017]/90 p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center">
                      {card.icon}
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-white">{card.title}</h3>
                      <div className="text-[11px] font-mono-tabular text-slate-400">
                        v{card.status.version || '2.0.0-alpha'}
                        {card.status.sizeBytes ? ` · ${formatSize(card.status.sizeBytes)}` : ''}
                      </div>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">{card.subtitle}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {card.status.available && card.status.downloadUrl ? (
                  <a
                    href={card.status.downloadUrl}
                    download
                    className="flex-1 min-h-[40px] px-4 rounded-xl bg-white hover:bg-slate-200 text-slate-950 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>APK laden</span>
                  </a>
                ) : (
                  <span className="flex-1 min-h-[40px] px-4 rounded-xl border border-slate-800 bg-slate-950/60 text-slate-500 text-xs inline-flex items-center justify-center">
                    APK nicht hinterlegt
                  </span>
                )}

                {card.openMode && (
                  <button
                    type="button"
                    onClick={() => onOpenLernOsMode(card.openMode!)}
                    className="min-h-[40px] px-3.5 rounded-xl border border-slate-800 hover:border-cyan-500/40 bg-[#07080c] text-slate-200 hover:text-cyan-300 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Im Browser</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
