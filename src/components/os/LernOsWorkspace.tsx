import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  CheckSquare,
  Folder,
  Mail,
  MessageCircle,
  NotebookPen,
  Plus,
  Presentation,
  ScanLine,
  Sparkles,
  Trash2,
  Clock,
} from 'lucide-react';
import type { AppId, HomeworkItem } from '../../types/os';
import { LernOsLogo } from '../netffly/LernOsLogo';

interface LernOsWorkspaceProps {
  initialMode: 'scanner' | 'watch' | 'tablet' | 'smartphone' | 'auto';
  initialApp?: AppId;
  onExitToPortal: () => void;
}

const APPS: Array<{ id: AppId; label: string; icon: React.ReactNode }> = [
  { id: 'fachbuch', label: 'Fachbuch', icon: <BookOpen className="w-4 h-4" /> },
  { id: 'collegeblock', label: 'Collegeblock', icon: <NotebookPen className="w-4 h-4" /> },
  { id: 'scanner', label: 'Scanner', icon: <ScanLine className="w-4 h-4" /> },
  { id: 'ordner', label: 'Mein Ordner', icon: <Folder className="w-4 h-4" /> },
  { id: 'stundenplan', label: 'Stundenplan', icon: <Clock className="w-4 h-4" /> },
  { id: 'hausaufgaben', label: 'Hausaufgaben', icon: <CheckSquare className="w-4 h-4" /> },
  { id: 'schulkalender', label: 'Schulkalender', icon: <CalendarDays className="w-4 h-4" /> },
  { id: 'gmail', label: 'Gmail', icon: <Mail className="w-4 h-4" /> },
  { id: 'gruppenarbeit', label: 'Gruppenarbeit', icon: <Presentation className="w-4 h-4" /> },
  { id: 'whatsapp', label: 'WhatsApp', icon: <MessageCircle className="w-4 h-4" /> },
  { id: 'ki', label: 'KI-Tutor', icon: <Sparkles className="w-4 h-4" /> },
];

const HOMEWORK_STORAGE_KEY = 'coolzz_hood_homeworks_v1';
const NOTES_STORAGE_KEY = 'coolzz_hood_notes_v1';

function loadHomeworks(): HomeworkItem[] {
  try {
    const raw = localStorage.getItem(HOMEWORK_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as HomeworkItem[]) : [];
  } catch {
    return [];
  }
}

export const LernOsWorkspace: React.FC<LernOsWorkspaceProps> = ({
  initialMode,
  initialApp,
  onExitToPortal,
}) => {
  const defaultApp: AppId =
    initialApp || (initialMode === 'scanner' ? 'scanner' : 'fachbuch');
  const [activeApp, setActiveApp] = useState<AppId>(defaultApp);
  const [homeworks, setHomeworks] = useState<HomeworkItem[]>(() => loadHomeworks());
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskSubject, setNewTaskSubject] = useState('Pflege');
  const [newTaskDate, setNewTaskDate] = useState(() =>
    new Date(Date.now() + 86400000).toISOString().slice(0, 10)
  );
  const [notesText, setNotesText] = useState<string>(() => {
    try {
      return localStorage.getItem(NOTES_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });

  const activeMeta = useMemo(
    () => APPS.find((a) => a.id === activeApp) || APPS[0],
    [activeApp]
  );

  const saveHomeworksList = (next: HomeworkItem[]) => {
    setHomeworks(next);
    try {
      localStorage.setItem(HOMEWORK_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  };

  const handleAddHomework = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newTaskTitle.trim();
    if (!title) return;
    const item: HomeworkItem = {
      id: `hw_${Date.now()}`,
      title,
      subject: newTaskSubject.trim() || 'Allgemein',
      dueDate: newTaskDate,
      priority: 'normal',
      completed: false,
      entryType: 'hausaufgabe',
      updatedAt: Date.now(),
    };
    saveHomeworksList([item, ...homeworks]);
    setNewTaskTitle('');
  };

  const toggleHomework = (id: string) => {
    saveHomeworksList(
      homeworks.map((h) =>
        h.id === id ? { ...h, completed: !h.completed, updatedAt: Date.now() } : h
      )
    );
  };

  const removeHomework = (id: string) => {
    saveHomeworksList(homeworks.filter((h) => h.id !== id));
  };

  const handleNotesChange = (val: string) => {
    setNotesText(val);
    try {
      localStorage.setItem(NOTES_STORAGE_KEY, val);
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen hood-brick-surface text-slate-100 flex flex-col">
      <header className="h-14 border-b border-slate-800 bg-[#07080c]/95 px-4 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExitToPortal}
            className="min-h-[36px] px-3 rounded-lg border border-slate-800 hover:border-slate-700 text-xs text-slate-300 hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Portal</span>
          </button>
          <div className="inline-flex items-center gap-2">
            <LernOsLogo size={26} />
            <span className="font-display font-bold text-sm text-white">
              $coolZz.HooD
            </span>
            <span className="text-[11px] px-2 py-0.5 rounded-md bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 uppercase">
              {initialMode}
            </span>
          </div>
        </div>

        <div className="text-xs text-slate-400 hidden sm:block">
          Aktives Modul: <span className="text-white font-medium">{activeMeta.label}</span>
        </div>
      </header>

      <div className="flex-1 flex flex-col md:flex-row min-h-0">
        <aside className="md:w-56 border-b md:border-b-0 md:border-r border-slate-800 bg-[#0d1017]/80 p-3 flex md:flex-col gap-1.5 overflow-x-auto os-scroll shrink-0">
          {APPS.map((app) => (
            <button
              key={app.id}
              type="button"
              onClick={() => setActiveApp(app.id)}
              className={`min-h-[38px] px-3 py-2 rounded-xl text-xs font-medium inline-flex items-center gap-2.5 whitespace-nowrap cursor-pointer transition-colors ${
                activeApp === app.id
                  ? 'bg-cyan-400 text-slate-950 font-bold'
                  : 'text-slate-300 hover:bg-slate-800/70'
              }`}
            >
              {app.icon}
              <span>{app.label}</span>
            </button>
          ))}
        </aside>

        <main className="flex-1 p-5 sm:p-8 overflow-y-auto os-scroll">
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 flex items-center justify-center">
                {activeMeta.icon}
              </div>
              <div>
                <h1 className="text-xl font-display font-bold text-white">
                  {activeMeta.label}
                </h1>
                <p className="text-xs text-slate-400">
                  Lokaler Arbeitsbereich · Daten werden im Browser gespeichert
                </p>
              </div>
            </div>

            {activeApp === 'collegeblock' || activeApp === 'fachbuch' || activeApp === 'ki' ? (
              <div className="rounded-2xl border border-slate-800 bg-[#0d1017] p-5 space-y-3">
                <label className="block text-xs font-medium text-slate-300">
                  Notizen &amp; Mitschriften ({activeMeta.label})
                </label>
                <textarea
                  value={notesText}
                  onChange={(e) => handleNotesChange(e.target.value)}
                  rows={12}
                  placeholder="Schreibe hier deine Notizen, Zusammenfassungen oder Lernpunkte…"
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 p-4 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>
            ) : (
              <div className="space-y-4">
                <form
                  onSubmit={handleAddHomework}
                  className="rounded-2xl border border-slate-800 bg-[#0d1017] p-4 grid grid-cols-1 sm:grid-cols-12 gap-3"
                >
                  <input
                    type="text"
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    placeholder={`Neuer Eintrag für ${activeMeta.label}…`}
                    className="sm:col-span-6 h-10 px-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
                  />
                  <input
                    type="text"
                    value={newTaskSubject}
                    onChange={(e) => setNewTaskSubject(e.target.value)}
                    placeholder="Fach"
                    className="sm:col-span-2 h-10 px-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
                  />
                  <input
                    type="date"
                    value={newTaskDate}
                    onChange={(e) => setNewTaskDate(e.target.value)}
                    className="sm:col-span-2 h-10 px-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-cyan-500"
                  />
                  <button
                    type="submit"
                    className="sm:col-span-2 h-10 px-4 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Hinzufügen</span>
                  </button>
                </form>

                <div className="space-y-2">
                  {homeworks.length === 0 ? (
                    <div className="rounded-2xl border border-slate-800/80 bg-[#0d1017]/60 p-6 text-center text-xs text-slate-400">
                      Noch keine Einträge vorhanden. Lege oben direkt eine Aufgabe oder einen Termin an.
                    </div>
                  ) : (
                    homeworks.map((hw) => (
                      <div
                        key={hw.id}
                        className="rounded-xl border border-slate-800 bg-[#0d1017] px-4 py-3 flex items-center justify-between gap-3"
                      >
                        <button
                          type="button"
                          onClick={() => toggleHomework(hw.id)}
                          className="flex items-center gap-3 text-left flex-1 cursor-pointer"
                        >
                          <span
                            className={`w-5 h-5 rounded-md border flex items-center justify-center text-xs ${
                              hw.completed
                                ? 'bg-emerald-500 border-emerald-400 text-slate-950 font-bold'
                                : 'border-slate-700'
                            }`}
                          >
                            {hw.completed ? '✓' : ''}
                          </span>
                          <div>
                            <div
                              className={`text-sm font-medium ${
                                hw.completed ? 'line-through text-slate-500' : 'text-white'
                              }`}
                            >
                              {hw.title}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              {hw.subject} · {hw.dueDate}
                            </div>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => removeHomework(hw.id)}
                          className="p-2 rounded-lg text-slate-500 hover:text-rose-400 cursor-pointer"
                          aria-label="Löschen"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};
