import React, { useMemo, useRef, useState } from 'react';
import {
  Bold,
  CheckSquare,
  FileText,
  Heading2,
  Heart,
  Italic,
  List,
  Pin,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useLifeOS } from '../../context/LifeOSContext';
import { Note } from '../../types/lifeos';
import { Button, ConfirmDialog, EmptyState } from '../ui/ThemeComponents';

export const NotesModule: React.FC = () => {
  const { notes, addNote, updateNote, deleteNote } = useLifeOS();

  const [selectedId, setSelectedId] = useState<string | null>(notes[0]?.id ?? null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [filterMode, setFilterMode] = useState<'all' | 'pinned' | 'favorites'>('all');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [newChecklistText, setNewChecklistText] = useState('');
  const [saveTick, setSaveTick] = useState('');
  const textAreaRef = useRef<HTMLTextAreaElement>(null);

  const categories = useMemo(() => {
    const s = new Set(['Personal', 'Work', 'Design', 'Study', 'Ideas']);
    notes.forEach((n) => n.category && s.add(n.category));
    return Array.from(s);
  }, [notes]);

  const filteredNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...notes]
      .filter((n) => {
        if (filterMode === 'pinned' && !n.pinned) return false;
        if (filterMode === 'favorites' && !n.favorite) return false;
        if (categoryFilter !== 'all' && n.category !== categoryFilter) return false;
        if (q) {
          return (
            n.title.toLowerCase().includes(q) ||
            n.content.toLowerCase().includes(q) ||
            n.category.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt.localeCompare(a.updatedAt));
  }, [notes, search, categoryFilter, filterMode]);

  const activeNote: Note | undefined =
    notes.find((n) => n.id === selectedId) ?? filteredNotes[0];

  const handleCreateNote = (isChecklist: boolean) => {
    const created = addNote({
      title: isChecklist ? 'Untitled Checklist' : 'Untitled Note',
      content: '',
      category: 'Personal',
      pinned: false,
      favorite: false,
      isChecklist,
      checklistItems: isChecklist ? [{ id: `cl-${Date.now()}`, text: 'First item', checked: false }] : [],
    });
    setSelectedId(created.id);
  };

  const triggerAutosaveLabel = () => {
    setSaveTick('Saved locally');
  };

  const insertFormatting = (prefix: string, suffix = '') => {
    if (!activeNote || !textAreaRef.current) return;
    const el = textAreaRef.current;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = activeNote.content.slice(start, end);
    const updated =
      activeNote.content.slice(0, start) + prefix + (selected || 'text') + suffix + activeNote.content.slice(end);
    updateNote(activeNote.id, { content: updated });
    triggerAutosaveLabel();
  };

  const addChecklistItem = () => {
    if (!activeNote || !newChecklistText.trim()) return;
    updateNote(activeNote.id, {
      checklistItems: [
        ...activeNote.checklistItems,
        { id: `cl-${Date.now()}`, text: newChecklistText.trim(), checked: false },
      ],
    });
    setNewChecklistText('');
    triggerAutosaveLabel();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Notes & Quick Capture</h2>
          <p className="text-sm mt-0.5" style={{ color: 'var(--lifeos-muted)' }}>
            Rich structured notes and interactive checklists with instant local autosave.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => handleCreateNote(true)}>
            <CheckSquare className="w-3.5 h-3.5" /> New Checklist
          </Button>
          <Button size="sm" onClick={() => handleCreateNote(false)}>
            <Plus className="w-3.5 h-3.5" /> New Note
          </Button>
        </div>
      </div>

      {notes.length === 0 ? (
        <EmptyState
          icon={<FileText className="w-5 h-5" />}
          title="No notes yet"
          description="Capture ideas, meeting minutes, or quick checklists—everything saves automatically."
          actionLabel="Create Note"
          onAction={() => handleCreateNote(false)}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Notes List */}
          <div className="lg:col-span-4 space-y-3">
            <div className="lifeos-card p-3 space-y-2.5">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--lifeos-muted)' }} />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search notes..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs"
                  style={{
                    backgroundColor: 'var(--lifeos-bg)',
                    border: '1px solid var(--lifeos-border)',
                    borderRadius: '6px',
                  }}
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(['all', 'pinned', 'favorites'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setFilterMode(m)}
                    className="px-2.5 py-1 text-xs capitalize rounded cursor-pointer"
                    style={{
                      backgroundColor: filterMode === m ? 'var(--lifeos-button)' : 'var(--lifeos-hover)',
                      color: filterMode === m ? 'var(--lifeos-button-text)' : 'var(--lifeos-text)',
                    }}
                  >
                    {m}
                  </button>
                ))}
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="px-2 py-1 text-xs rounded ml-auto"
                  style={{
                    backgroundColor: 'var(--lifeos-bg)',
                    border: '1px solid var(--lifeos-border)',
                  }}
                >
                  <option value="all">All Categories</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2 max-h-[540px] overflow-y-auto">
              {filteredNotes.map((n) => {
                const selected = activeNote?.id === n.id;
                return (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => setSelectedId(n.id)}
                    className="w-full lifeos-card p-3.5 text-left space-y-1 cursor-pointer transition-colors"
                    style={{
                      borderColor: selected ? 'var(--lifeos-accent)' : 'var(--lifeos-border)',
                      backgroundColor: selected ? 'var(--lifeos-highlight)' : 'var(--lifeos-card)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold truncate">{n.title || 'Untitled'}</span>
                      <div className="flex items-center gap-1 shrink-0">
                        {n.pinned && <Pin className="w-3 h-3" style={{ color: 'var(--lifeos-accent)' }} />}
                        {n.favorite && <Heart className="w-3 h-3" style={{ color: 'var(--lifeos-error)' }} fill="currentColor" />}
                      </div>
                    </div>
                    <p className="text-xs line-clamp-2" style={{ color: 'var(--lifeos-muted)' }}>
                      {n.isChecklist
                        ? `${n.checklistItems.filter((c) => c.checked).length}/${n.checklistItems.length} items checked`
                        : n.content || 'Empty note'}
                    </p>
                    <div className="text-[11px] pt-1" style={{ color: 'var(--lifeos-muted)' }}>
                      {n.category} · Updated {n.updatedAt}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Editor */}
          <div className="lg:col-span-8">
            {activeNote ? (
              <div className="lifeos-card space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3" style={{ borderBottom: '1px solid var(--lifeos-border)' }}>
                  <div className="flex items-center gap-2">
                    <select
                      value={activeNote.category}
                      onChange={(e) => {
                        updateNote(activeNote.id, { category: e.target.value });
                        triggerAutosaveLabel();
                      }}
                      className="px-2.5 py-1 text-xs rounded"
                      style={{
                        backgroundColor: 'var(--lifeos-hover)',
                        border: '1px solid var(--lifeos-border)',
                      }}
                    >
                      {categories.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <span className="text-xs" style={{ color: 'var(--lifeos-muted)' }}>
                      {saveTick || `Updated ${activeNote.updatedAt}`}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateNote(activeNote.id, { pinned: !activeNote.pinned })}
                      aria-label={activeNote.pinned ? 'Unpin note' : 'Pin note'}
                      className="p-2 rounded cursor-pointer"
                      style={{
                        backgroundColor: activeNote.pinned ? 'var(--lifeos-highlight)' : 'var(--lifeos-hover)',
                        color: activeNote.pinned ? 'var(--lifeos-accent)' : 'var(--lifeos-muted)',
                      }}
                    >
                      <Pin className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => updateNote(activeNote.id, { favorite: !activeNote.favorite })}
                      aria-label={activeNote.favorite ? 'Remove favorite' : 'Favorite note'}
                      className="p-2 rounded cursor-pointer"
                      style={{
                        backgroundColor: activeNote.favorite ? 'var(--lifeos-highlight)' : 'var(--lifeos-hover)',
                        color: activeNote.favorite ? 'var(--lifeos-error)' : 'var(--lifeos-muted)',
                      }}
                    >
                      <Heart className="w-4 h-4" fill={activeNote.favorite ? 'currentColor' : 'none'} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteId(activeNote.id)}
                      aria-label="Delete note"
                      className="p-2 rounded cursor-pointer"
                      style={{ color: 'var(--lifeos-error)', backgroundColor: 'var(--lifeos-hover)' }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <input
                  type="text"
                  value={activeNote.title}
                  onChange={(e) => {
                    updateNote(activeNote.id, { title: e.target.value });
                    triggerAutosaveLabel();
                  }}
                  placeholder="Note title..."
                  className="w-full text-xl font-bold bg-transparent border-0 focus:outline-none"
                  style={{ color: 'var(--lifeos-heading)' }}
                />

                {!activeNote.isChecklist ? (
                  <>
                    {/* Formatting Toolbar */}
                    <div
                      className="flex flex-wrap items-center gap-1 p-1.5 rounded-md"
                      style={{ backgroundColor: 'var(--lifeos-hover)', border: '1px solid var(--lifeos-border)' }}
                    >
                      <button
                        type="button"
                        onClick={() => insertFormatting('**', '**')}
                        title="Bold"
                        className="p-1.5 rounded cursor-pointer"
                      >
                        <Bold className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => insertFormatting('*', '*')}
                        title="Italic"
                        className="p-1.5 rounded cursor-pointer"
                      >
                        <Italic className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => insertFormatting('\n## ', '')}
                        title="Heading"
                        className="p-1.5 rounded cursor-pointer"
                      >
                        <Heading2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => insertFormatting('\n• ', '')}
                        title="Bullet point"
                        className="p-1.5 rounded cursor-pointer"
                      >
                        <List className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => updateNote(activeNote.id, { isChecklist: true })}
                        className="ml-auto px-2.5 py-1 text-xs rounded cursor-pointer"
                        style={{ color: 'var(--lifeos-accent)' }}
                      >
                        Convert to Checklist
                      </button>
                    </div>

                    <textarea
                      ref={textAreaRef}
                      rows={14}
                      value={activeNote.content}
                      onChange={(e) => {
                        updateNote(activeNote.id, { content: e.target.value });
                        triggerAutosaveLabel();
                      }}
                      placeholder="Start writing..."
                      className="w-full p-3 text-sm leading-relaxed"
                      style={{
                        backgroundColor: 'var(--lifeos-bg)',
                        border: '1px solid var(--lifeos-border)',
                        borderRadius: '6px',
                      }}
                    />
                  </>
                ) : (
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newChecklistText}
                        onChange={(e) => setNewChecklistText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addChecklistItem();
                          }
                        }}
                        placeholder="Add checklist item and press Enter..."
                        className="flex-1 px-3 py-2 text-sm"
                        style={{
                          backgroundColor: 'var(--lifeos-bg)',
                          border: '1px solid var(--lifeos-border)',
                          borderRadius: '6px',
                        }}
                      />
                      <Button size="sm" onClick={addChecklistItem}>
                        Add
                      </Button>
                    </div>
                    <div className="space-y-2">
                      {activeNote.checklistItems.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-2 p-2.5 rounded-md"
                          style={{ backgroundColor: 'var(--lifeos-hover)', border: '1px solid var(--lifeos-border)' }}
                        >
                          <label className="flex items-center gap-2.5 flex-1 cursor-pointer text-sm">
                            <input
                              type="checkbox"
                              checked={item.checked}
                              onChange={() => {
                                updateNote(activeNote.id, {
                                  checklistItems: activeNote.checklistItems.map((c) =>
                                    c.id === item.id ? { ...c, checked: !c.checked } : c
                                  ),
                                });
                                triggerAutosaveLabel();
                              }}
                              className="w-4 h-4 accent-[var(--lifeos-accent)]"
                            />
                            <span className={item.checked ? 'line-through opacity-60' : ''}>{item.text}</span>
                          </label>
                          <button
                            type="button"
                            onClick={() =>
                              updateNote(activeNote.id, {
                                checklistItems: activeNote.checklistItems.filter((c) => c.id !== item.id),
                              })
                            }
                            aria-label="Remove item"
                            className="p-1 cursor-pointer"
                            style={{ color: 'var(--lifeos-muted)' }}
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="lifeos-card text-center py-12 text-xs" style={{ color: 'var(--lifeos-muted)' }}>
                Select a note from the list or create a new one.
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) {
            deleteNote(deleteId);
            if (selectedId === deleteId) setSelectedId(null);
          }
        }}
        title="Delete Note"
        message="Delete this note permanently?"
        confirmLabel="Delete"
      />
    </div>
  );
};
