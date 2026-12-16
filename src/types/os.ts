export type AppId =
  | 'fachbuch'
  | 'collegeblock'
  | 'scanner'
  | 'ordner'
  | 'stundenplan'
  | 'hausaufgaben'
  | 'schulkalender'
  | 'ki'
  | 'gmail'
  | 'gruppenarbeit'
  | 'whatsapp';

export type CalendarEntryType = 'hausaufgabe' | 'referat' | 'klausur';
export type HomeworkPriority = 'low' | 'normal' | 'high';
export type ScheduleDay = 'Mo' | 'Di' | 'Mi' | 'Do' | 'Fr';

export interface ScheduleEntry {
  id: string;
  day: ScheduleDay;
  startTime: string;
  endTime: string;
  subject: string;
  ce?: string;
  teacher?: string;
  room?: string;
  color: string;
}

export interface HomeworkItem {
  id: string;
  title: string;
  subject: string;
  ce?: string;
  dueDate: string;
  dueTime?: string;
  priority: HomeworkPriority;
  completed: boolean;
  notes?: string;
  color?: string;
  entryType?: CalendarEntryType;
  solutionText?: string;
  docPreviewUrl?: string;
  sourceDocId?: string;
  sourcePresentationId?: string;
  updatedAt: number;
}

export interface BookRecord {
  id: string;
  title: string;
  fileName: string;
  pageCount: number;
  lastPage: number;
  sizeBytes: number;
  addedAt: number;
}

export type PaperType = 'lined' | 'grid' | 'blank';
export type PaperTone = 'white' | 'cream';
export type ToolType = 'pen' | 'highlighter' | 'eraser' | 'line' | 'pan';

export interface StrokePoint {
  x: number;
  y: number;
  pressure?: number;
}

export interface Stroke {
  id: string;
  tool: ToolType;
  color: string;
  width: number;
  points: StrokePoint[];
}

export interface Notebook {
  id: string;
  title: string;
  subject?: string;
  paperType: PaperType;
  paperTone: PaperTone;
  updatedAt: number;
}

export interface NotebookPage {
  id: string;
  notebookId: string;
  pageNumber: number;
  strokes: Stroke[];
  updatedAt: number;
}

export interface MappeNote {
  id: string;
  title: string;
  content: string;
  createdAt: number;
  updatedAt: number;
  attachmentType?: 'note' | 'collegeblock' | 'pdf' | 'doc' | 'scan';
  imageDataUrl?: string;
  pageNumber?: number;
}

export interface OrdnerMappe {
  id: string;
  ce: string;
  subject: string;
  teacher: string;
  color: string;
  notes: MappeNote[];
  updatedAt: number;
}

export interface ScannedDocRecord {
  id: string;
  title: string;
  subject?: string;
  imageDataUrl: string;
  solutionText?: string;
  createdAt: number;
  updatedAt: number;
}

export interface SpickerCard {
  id: string;
  title: string;
  subject: string;
  points: string[];
  updatedAt: number;
}

export interface GroupSlide {
  id: string;
  title: string;
  bullets: string[];
  speechNotes: string;
  speakerName: string;
  speakerColor: string;
}

export interface GroupPresentation {
  id: string;
  topic: string;
  subject?: string;
  slides: GroupSlide[];
  dueDate?: string;
  createdAt: number;
}

export interface GmailComposePrefill {
  to?: string;
  subject?: string;
  body?: string;
}

export interface WhatsAppMessage {
  id: string;
  sender: string;
  text: string;
  timestamp: number;
  fromMe: boolean;
}

export interface WhatsAppChatThread {
  id: string;
  title: string;
  phone?: string;
  isGroup?: boolean;
  selected: boolean;
  messages: WhatsAppMessage[];
  updatedAt: number;
}
