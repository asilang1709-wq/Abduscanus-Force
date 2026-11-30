import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  FileText,
  Plus,
  Save,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { UserNote } from '../types/workout';
import {
  MAX_NOTE_CONTENT_LENGTH,
  MAX_NOTE_TITLE_LENGTH,
  validateNoteInput,
} from '../utils/validation';
import { EmptyState } from './EmptyState';

interface NotesViewProps {
  notes: UserNote[];
  isGuest?: boolean;
  onCreateNote: (title: string, content: string) => Promise<void>;
  onUpdateNote: (noteId: string, title: string, content: string) => Promise<void>;
  onDeleteNote: (noteId: string) => Promise<void>;
  onOpenAuth?: (mode: 'register' | 'login') => void;
}

function formatNoteDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('es-ES', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

export function NotesView({
  notes,
  isGuest = false,
  onCreateNote,
  onUpdateNote,
  onDeleteNote,
  onOpenAuth,
}: NotesViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{
    title?: string;
    content?: string;
  }>({});
  const [syncError, setSyncError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredNotes = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return notes;
    return notes.filter(
      (note) =>
        note.title.toLowerCase().includes(q) ||
        note.content.toLowerCase().includes(q)
    );
  }, [notes, searchTerm]);

  const openNewComposer = () => {
    if (isGuest) return;
    setEditingNoteId(null);
    setTitle('');
    setContent('');
    setFieldErrors({});
    setSyncError(null);
    setStatusMessage(null);
    setIsComposerOpen(true);
  };

  const openEditComposer = (note: UserNote) => {
    if (isGuest) return;
    setEditingNoteId(note.id);
    setTitle(note.title);
    setContent(note.content);
    setFieldErrors({});
    setSyncError(null);
    setStatusMessage(null);
    setIsComposerOpen(true);
  };

  const closeComposer = () => {
    setIsComposerOpen(false);
    setEditingNoteId(null);
    setTitle('');
    setContent('');
    setFieldErrors({});
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving || isGuest) return;

    setSyncError(null);
    setStatusMessage(null);

    const validation = validateNoteInput(title, content);
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setIsSaving(true);

    try {
      if (editingNoteId) {
        await onUpdateNote(editingNoteId, title.trim(), content.trim());
        setStatusMessage('Nota actualizada en la nube.');
      } else {
        await onCreateNote(title.trim(), content.trim());
        setStatusMessage('Nota guardada en la nube.');
      }
      closeComposer();
    } catch {
      setSyncError(
        'No se pudo guardar la nota en la nube. Comprueba tu conexión e inténtalo de nuevo.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async (noteId: string) => {
    if (isGuest) return;
    setSyncError(null);
    setStatusMessage(null);
    try {
      await onDeleteNote(noteId);
      if (editingNoteId === noteId) {
        closeComposer();
      }
      setConfirmDeleteId(null);
      setStatusMessage('Nota eliminada.');
    } catch {
      setSyncError(
        'No se pudo eliminar la nota en este momento. Inténtalo de nuevo.'
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Bloc de notas
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {isGuest
              ? 'Necesitas una cuenta para crear y guardar notas personales.'
              : 'Apunta sensaciones, objetivos diarios, progresión o recordatorios de técnica sincronizados en tu cuenta.'}
          </p>
        </div>

        <button
          type="button"
          disabled={isGuest}
          onClick={openNewComposer}
          title={isGuest ? 'Crea una cuenta para guardar notas' : undefined}
          className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#287BFF] hover:bg-[#1e6ae6] disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#55B6FF]"
        >
          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Nueva nota</span>
        </button>
      </div>

      {syncError && (
        <div
          role="alert"
          className="rounded-xl bg-red-500/10 border border-red-500/35 px-4 py-3 flex items-start gap-2.5 text-sm text-red-600 dark:text-red-400"
        >
          <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{syncError}</span>
        </div>
      )}

      {statusMessage && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl bg-emerald-500/10 border border-emerald-500/35 px-4 py-3 flex items-center gap-2.5 text-sm text-emerald-700 dark:text-emerald-300"
        >
          <CheckCircle2 className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Create / Edit note composer */}
      {isComposerOpen && (
        <form
          onSubmit={(e) => void handleSave(e)}
          noValidate
          className="rounded-xl bg-white dark:bg-[#111827] border border-[#287BFF]/40 p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-white/8">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              {editingNoteId ? 'Editar nota' : 'Nueva nota'}
            </h2>
            <button
              type="button"
              onClick={closeComposer}
              aria-label="Cerrar editor de nota"
              className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label
                htmlFor="note-title-input"
                className="text-sm font-semibold text-slate-900 dark:text-white"
              >
                Título
              </label>
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {title.length} / {MAX_NOTE_TITLE_LENGTH}
              </span>
            </div>
            <input
              id="note-title-input"
              type="text"
              maxLength={MAX_NOTE_TITLE_LENGTH}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (fieldErrors.title) {
                  setFieldErrors({ ...fieldErrors, title: undefined });
                }
              }}
              placeholder="Ej. Progreso en flexiones o sensaciones de la semana"
              className={`w-full rounded-xl border px-3.5 py-2.5 min-h-[44px] text-sm bg-slate-50 dark:bg-[#080B12] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 transition-colors ${
                fieldErrors.title
                  ? 'border-red-500 focus:ring-red-500/35'
                  : 'border-slate-200 dark:border-white/12 focus:border-[#287BFF] focus:ring-[#287BFF]/30'
              }`}
            />
            {fieldErrors.title && (
              <p className="mt-1.5 text-xs text-red-500">{fieldErrors.title}</p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label
                htmlFor="note-content-input"
                className="text-sm font-semibold text-slate-900 dark:text-white"
              >
                Contenido
              </label>
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {content.length} / {MAX_NOTE_CONTENT_LENGTH}
              </span>
            </div>
            <textarea
              id="note-content-input"
              rows={5}
              maxLength={MAX_NOTE_CONTENT_LENGTH}
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                if (fieldErrors.content) {
                  setFieldErrors({ ...fieldErrors, content: undefined });
                }
              }}
              placeholder="Escribe tus anotaciones de entrenamiento, descansos o próximos objetivos..."
              className={`w-full rounded-xl border px-3.5 py-3 text-sm bg-slate-50 dark:bg-[#080B12] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 transition-colors ${
                fieldErrors.content
                  ? 'border-red-500 focus:ring-red-500/35'
                  : 'border-slate-200 dark:border-white/12 focus:border-[#287BFF] focus:ring-[#287BFF]/30'
              }`}
            />
            {fieldErrors.content && (
              <p className="mt-1.5 text-xs text-red-500">{fieldErrors.content}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#287BFF] hover:bg-[#1e6ae6] disabled:opacity-50 text-white text-xs sm:text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#55B6FF]"
            >
              <Save className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {isSaving
                  ? 'Guardando...'
                  : editingNoteId
                    ? 'Guardar cambios'
                    : 'Guardar nota'}
              </span>
            </button>
            <button
              type="button"
              onClick={closeComposer}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-200 dark:border-white/12 bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-medium transition-colors"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {/* Search bar when notes exist */}
      {notes.length > 0 && (
        <div className="relative max-w-md">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar en tus notas..."
            aria-label="Buscar en tus notas"
            className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111827] pl-10 pr-4 py-2.5 min-h-[44px] text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#287BFF] focus:ring-2 focus:ring-[#287BFF]/30"
          />
        </div>
      )}

      {/* Notes list */}
      {isGuest ? (
        <EmptyState
          icon={<FileText className="h-6 w-6" aria-hidden="true" />}
          title="No puedes guardar notas sin cuenta"
          description="Has accedido sin crear una cuenta. Para escribir, editar y conservar tus notas necesitas crear una cuenta."
          actionLabel="Crear cuenta para guardar"
          onAction={() => onOpenAuth?.('register')}
        />
      ) : notes.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-6 w-6" aria-hidden="true" />}
          title="Todavía no tienes notas guardadas"
          description="Crea tu primera nota para llevar un diario personal de técnica, sensaciones y recordatorios sincronizado en tu cuenta."
          actionLabel="Crear primera nota"
          onAction={openNewComposer}
        />
      ) : filteredNotes.length === 0 ? (
        <div className="rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/8 p-8 text-center">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            No se encontraron notas que coincidan con «{searchTerm}».
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredNotes.map((note) => (
            <article
              key={note.id}
              className="rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/8 p-5 flex flex-col justify-between gap-4 hover:border-[#287BFF]/40 transition-colors"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white leading-snug break-words">
                    {note.title}
                  </h3>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap break-words">
                  {note.content}
                </p>
              </div>

              <div className="space-y-3 pt-3 border-t border-slate-200 dark:border-white/8">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  <span>Creada: {formatNoteDate(note.createdAt)}</span>
                  <span aria-hidden="true">·</span>
                  <span>Editada: {formatNoteDate(note.updatedAt)}</span>
                </div>

                {confirmDeleteId === note.id ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-red-500/8 border border-red-500/30 p-2.5">
                    <span className="text-xs font-medium text-red-600 dark:text-red-400">
                      ¿Eliminar esta nota?
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleConfirmDelete(note.id)}
                        className="px-3 py-1.5 min-h-[36px] rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors"
                      >
                        Eliminar
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-3 py-1.5 min-h-[36px] rounded-lg border border-slate-300 dark:border-white/15 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => openEditComposer(note)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl text-xs font-semibold text-[#287BFF] dark:text-[#55B6FF] hover:bg-[#287BFF]/10 transition-colors"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Editar</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(note.id)}
                      aria-label={`Eliminar nota ${note.title}`}
                      className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Eliminar</span>
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
