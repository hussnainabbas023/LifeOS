import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Edit3, Plus, Trash2 } from 'lucide-react';
import { useLifeOS } from '../../context/LifeOSContext';
import { addDaysISO, formatDateISO } from '../../data/demoData';
import { CalendarEvent } from '../../types/lifeos';
import { Button, ConfirmDialog, Modal } from '../ui/ThemeComponents';

type CalendarViewMode = 'month' | 'week' | 'day';

const CATEGORY_COLORS: Record<CalendarEvent['category'], string> = {
  Work: '#2563eb',
  Personal: '#d97706',
  Health: '#059669',
  Study: '#0284c7',
  Meeting: '#7c3aed',
};

export const CalendarModule: React.FC = () => {
  const { events, tasks, addEvent, updateEvent, deleteEvent } = useLifeOS();
  const todayISO = formatDateISO(new Date());

  const [view, setView] = useState<CalendarViewMode>('month');
  const [cursorDate, setCursorDate] = useState(() => new Date());
  const [selectedDateISO, setSelectedDateISO] = useState(todayISO);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingEvt, setEditingEvt] = useState<CalendarEvent | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(todayISO);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [category, setCategory] = useState<CalendarEvent['category']>('Work');
  const [color, setColor] = useState(CATEGORY_COLORS.Work);

  const openCreateModal = (targetDate = selectedDateISO) => {
    setEditingEvt(null);
    setTitle('');
    setDescription('');
    setDate(targetDate);
    setStartTime('10:00');
    setEndTime('11:00');
    setCategory('Work');
    setColor(CATEGORY_COLORS.Work);
    setModalOpen(true);
  };

  const openEditModal = (evt: CalendarEvent) => {
    setEditingEvt(evt);
    setTitle(evt.title);
    setDescription(evt.description);
    setDate(evt.date);
    setStartTime(evt.startTime);
    setEndTime(evt.endTime);
    setCategory(evt.category);
    setColor(evt.color);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const payload = {
      title: title.trim(),
      description: description.trim(),
      date,
      startTime,
      endTime,
      category,
      color,
    };
    if (editingEvt) {
      updateEvent(editingEvt.id, payload);
    } else {
      addEvent(payload);
    }
    setModalOpen(false);
  };

  const stepPeriod = (dir: -1 | 1) => {
    const next = new Date(cursorDate);
    if (view === 'month') next.setMonth(next.getMonth() + dir);
    else if (view === 'week') next.setDate(next.getDate() + dir * 7);
    else {
      next.setDate(next.getDate() + dir);
      setSelectedDateISO(formatDateISO(next));
    }
    setCursorDate(next);
  };

  const monthCells = useMemo(() => {
    const y = cursorDate.getFullYear();
    const m = cursorDate.getMonth();
    const first = new Date(y, m, 1).getDay();
    const total = new Date(y, m + 1, 0).getDate();
    const cells: { iso: string | null; day: number | null }[] = [];
    for (let i = 0; i < first; i++) cells.push({ iso: null, day: null });
    for (let d = 1; d <= total; d++) {
      cells.push({
        iso: `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
        day: d,
      });
    }
    return cells;
  }, [cursorDate]);

  const weekDates = useMemo(() => {
    const base = new Date(cursorDate);
    const day = base.getDay();
    const sunday = new Date(base);
    sunday.setDate(base.getDate() - day);
    return Array.from({ length: 7 }, (_, i) => addDaysISO(sunday, i));
  }, [cursorDate]);

  const selectedDayEvents = useMemo(
    () =>
      events
        .filter((e) => e.date === selectedDateISO)
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [events, selectedDateISO]
  );

  const selectedDayTasks = useMemo(
    () => tasks.filter((t) => t.dueDate === selectedDateISO),
    [tasks, selectedDateISO]
  );

  const headerLabel =
    view === 'month'
      ? cursorDate.toLocaleDateString([], { month: 'long', year: 'numeric' })
      : view === 'week'
        ? `Week of ${weekDates[0]}`
        : new Date(selectedDateISO + 'T12:00:00').toLocaleDateString([], {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
          });

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold tracking-tight">{headerLabel}</h2>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => stepPeriod(-1)}
              aria-label="Previous period"
              className="p-1.5 rounded border cursor-pointer"
              style={{ borderColor: 'var(--lifeos-border)', backgroundColor: 'var(--lifeos-card)' }}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setCursorDate(new Date());
                setSelectedDateISO(todayISO);
              }}
              className="px-2.5 py-1 text-xs font-medium rounded border cursor-pointer"
              style={{ borderColor: 'var(--lifeos-border)', backgroundColor: 'var(--lifeos-card)' }}
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => stepPeriod(1)}
              aria-label="Next period"
              className="p-1.5 rounded border cursor-pointer"
              style={{ borderColor: 'var(--lifeos-border)', backgroundColor: 'var(--lifeos-card)' }}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div
            className="inline-flex p-1 rounded-lg"
            style={{ backgroundColor: 'var(--lifeos-hover)', border: '1px solid var(--lifeos-border)' }}
          >
            {(['month', 'week', 'day'] as CalendarViewMode[]).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setView(v)}
                className="px-3 py-1 text-xs font-medium capitalize rounded cursor-pointer"
                style={{
                  backgroundColor: view === v ? 'var(--lifeos-card)' : 'transparent',
                  color: view === v ? 'var(--lifeos-text)' : 'var(--lifeos-muted)',
                }}
              >
                {v}
              </button>
            ))}
          </div>
          <Button size="sm" onClick={() => openCreateModal()}>
            <Plus className="w-3.5 h-3.5" />
            New Event
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Main Calendar Canvas */}
        <div className="xl:col-span-8">
          {view === 'month' && (
            <div className="lifeos-card p-3 sm:p-4">
              <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium pb-2" style={{ color: 'var(--lifeos-muted)' }}>
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                  <div key={d}>{d}</div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {monthCells.map((cell, idx) => {
                  if (!cell.iso || !cell.day) {
                    return <div key={`blank-${idx}`} className="min-h-[82px]" />;
                  }
                  const dayEvents = events.filter((e) => e.date === cell.iso);
                  const isToday = cell.iso === todayISO;
                  const isSelected = cell.iso === selectedDateISO;
                  return (
                    <button
                      key={cell.iso}
                      type="button"
                      onClick={() => setSelectedDateISO(cell.iso!)}
                      className="min-h-[82px] p-1.5 rounded-md text-left flex flex-col gap-1 cursor-pointer transition-colors"
                      style={{
                        backgroundColor: isSelected ? 'var(--lifeos-highlight)' : 'var(--lifeos-bg)',
                        border: `1px solid ${isSelected ? 'var(--lifeos-accent)' : 'var(--lifeos-border)'}`,
                      }}
                    >
                      <span
                        className="w-6 h-6 text-xs font-semibold flex items-center justify-center rounded-full tabular-nums"
                        style={{
                          backgroundColor: isToday ? 'var(--lifeos-button)' : 'transparent',
                          color: isToday ? 'var(--lifeos-button-text)' : 'var(--lifeos-text)',
                        }}
                      >
                        {cell.day}
                      </span>
                      <div className="space-y-0.5 w-full overflow-hidden">
                        {dayEvents.slice(0, 2).map((evt) => (
                          <div
                            key={evt.id}
                            className="text-[10px] px-1.5 py-0.5 rounded truncate font-medium text-white"
                            style={{ backgroundColor: evt.color }}
                          >
                            {evt.startTime} {evt.title}
                          </div>
                        ))}
                        {dayEvents.length > 2 && (
                          <div className="text-[10px] px-1" style={{ color: 'var(--lifeos-muted)' }}>
                            +{dayEvents.length - 2} more
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {view === 'week' && (
            <div className="grid grid-cols-1 sm:grid-cols-7 gap-2">
              {weekDates.map((iso) => {
                const dObj = new Date(iso + 'T12:00:00');
                const dayEvents = events
                  .filter((e) => e.date === iso)
                  .sort((a, b) => a.startTime.localeCompare(b.startTime));
                const isSelected = iso === selectedDateISO;
                return (
                  <div
                    key={iso}
                    onClick={() => setSelectedDateISO(iso)}
                    className="lifeos-card p-3 space-y-2 cursor-pointer"
                    style={{
                      borderColor: isSelected ? 'var(--lifeos-accent)' : 'var(--lifeos-border)',
                    }}
                  >
                    <div className="text-xs font-semibold pb-1.5" style={{ borderBottom: '1px solid var(--lifeos-border)' }}>
                      {dObj.toLocaleDateString([], { weekday: 'short', day: 'numeric' })}
                    </div>
                    {dayEvents.length === 0 ? (
                      <p className="text-[11px]" style={{ color: 'var(--lifeos-muted)' }}>
                        No events
                      </p>
                    ) : (
                      dayEvents.map((evt) => (
                        <div
                          key={evt.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditModal(evt);
                          }}
                          className="p-1.5 rounded text-[11px] text-white"
                          style={{ backgroundColor: evt.color }}
                        >
                          <div className="font-mono-tabular">{evt.startTime}</div>
                          <div className="font-medium truncate">{evt.title}</div>
                        </div>
                      ))
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {view === 'day' && (
            <div className="lifeos-card space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">Daily Schedule ({selectedDateISO})</h3>
                <Button size="sm" onClick={() => openCreateModal(selectedDateISO)}>
                  <Plus className="w-3.5 h-3.5" /> Add Event
                </Button>
              </div>
              {selectedDayEvents.length === 0 ? (
                <p className="text-xs py-8 text-center" style={{ color: 'var(--lifeos-muted)' }}>
                  No events scheduled for {selectedDateISO}.
                </p>
              ) : (
                <div className="space-y-2">
                  {selectedDayEvents.map((evt) => (
                    <div
                      key={evt.id}
                      className="p-3 rounded-md flex items-center justify-between gap-3"
                      style={{ backgroundColor: 'var(--lifeos-hover)', border: '1px solid var(--lifeos-border)' }}
                    >
                      <div className="flex items-start gap-3">
                        <span className="w-3 h-3 rounded-full mt-1 shrink-0" style={{ backgroundColor: evt.color }} />
                        <div>
                          <div className="text-sm font-semibold">{evt.title}</div>
                          <div className="text-xs font-mono-tabular" style={{ color: 'var(--lifeos-muted)' }}>
                            {evt.startTime} – {evt.endTime} · {evt.category}
                          </div>
                          {evt.description && (
                            <p className="text-xs mt-1" style={{ color: 'var(--lifeos-muted)' }}>
                              {evt.description}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditModal(evt)}
                          aria-label="Edit event"
                          className="p-1.5 cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteId(evt.id)}
                          aria-label="Delete event"
                          className="p-1.5 cursor-pointer"
                          style={{ color: 'var(--lifeos-error)' }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Selected Day Inspector */}
        <div className="xl:col-span-4 space-y-4">
          <div className="lifeos-card space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold tabular-nums">
                {selectedDateISO === todayISO ? 'Today' : selectedDateISO}
              </h3>
              <Button size="sm" variant="secondary" onClick={() => openCreateModal(selectedDateISO)}>
                <Plus className="w-3.5 h-3.5" /> Add
              </Button>
            </div>

            {selectedDayEvents.length === 0 ? (
              <p className="text-xs py-3" style={{ color: 'var(--lifeos-muted)' }}>
                No events on this day.
              </p>
            ) : (
              <div className="space-y-2">
                {selectedDayEvents.map((evt) => (
                  <div
                    key={evt.id}
                    className="p-2.5 rounded-md flex items-start justify-between gap-2 text-xs"
                    style={{ backgroundColor: 'var(--lifeos-hover)', border: '1px solid var(--lifeos-border)' }}
                  >
                    <div className="min-w-0">
                      <div className="font-semibold flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: evt.color }} />
                        <span className="truncate">{evt.title}</span>
                      </div>
                      <div className="mt-0.5 font-mono-tabular" style={{ color: 'var(--lifeos-muted)' }}>
                        {evt.startTime} – {evt.endTime} · {evt.category}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button type="button" onClick={() => openEditModal(evt)} className="p-1 cursor-pointer">
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteId(evt.id)}
                        className="p-1 cursor-pointer"
                        style={{ color: 'var(--lifeos-error)' }}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {selectedDayTasks.length > 0 && (
              <div className="pt-3 space-y-2" style={{ borderTop: '1px solid var(--lifeos-border)' }}>
                <div className="text-xs font-semibold" style={{ color: 'var(--lifeos-muted)' }}>
                  Tasks Due This Day
                </div>
                {selectedDayTasks.map((t) => (
                  <div key={t.id} className="text-xs flex items-center justify-between gap-2">
                    <span className={t.status === 'done' ? 'line-through opacity-60 truncate' : 'truncate'}>
                      {t.title}
                    </span>
                    <span className="shrink-0" style={{ color: 'var(--lifeos-muted)' }}>
                      {t.priority}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Event Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingEvt ? 'Edit Event' : 'Schedule New Event'}
      >
        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <label className="block space-y-1">
            <span className="font-medium">Event Title *</span>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Meeting, Focus Block, Appointment..."
              className="w-full px-3 py-2 text-sm"
              style={{
                backgroundColor: 'var(--lifeos-bg)',
                border: '1px solid var(--lifeos-border)',
                borderRadius: '6px',
              }}
            />
          </label>
          <label className="block space-y-1">
            <span className="font-medium">Description</span>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 text-sm"
              style={{
                backgroundColor: 'var(--lifeos-bg)',
                border: '1px solid var(--lifeos-border)',
                borderRadius: '6px',
              }}
            />
          </label>
          <div className="grid grid-cols-3 gap-3">
            <label className="block space-y-1">
              <span className="font-medium">Date</span>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-2 py-2 text-xs"
                style={{
                  backgroundColor: 'var(--lifeos-bg)',
                  border: '1px solid var(--lifeos-border)',
                  borderRadius: '6px',
                }}
              />
            </label>
            <label className="block space-y-1">
              <span className="font-medium">Start</span>
              <input
                type="time"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-2 py-2 text-xs"
                style={{
                  backgroundColor: 'var(--lifeos-bg)',
                  border: '1px solid var(--lifeos-border)',
                  borderRadius: '6px',
                }}
              />
            </label>
            <label className="block space-y-1">
              <span className="font-medium">End</span>
              <input
                type="time"
                required
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full px-2 py-2 text-xs"
                style={{
                  backgroundColor: 'var(--lifeos-bg)',
                  border: '1px solid var(--lifeos-border)',
                  borderRadius: '6px',
                }}
              />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="font-medium">Category</span>
              <select
                value={category}
                onChange={(e) => {
                  const cat = e.target.value as CalendarEvent['category'];
                  setCategory(cat);
                  setColor(CATEGORY_COLORS[cat]);
                }}
                className="w-full px-2.5 py-2 text-xs"
                style={{
                  backgroundColor: 'var(--lifeos-bg)',
                  border: '1px solid var(--lifeos-border)',
                  borderRadius: '6px',
                }}
              >
                {Object.keys(CATEGORY_COLORS).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1">
              <span className="font-medium">Event Color</span>
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-full h-9 rounded cursor-pointer border"
                style={{ borderColor: 'var(--lifeos-border)' }}
              />
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{editingEvt ? 'Save Event' : 'Schedule Event'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) deleteEvent(deleteId);
        }}
        title="Delete Event"
        message="Remove this event from your calendar?"
        confirmLabel="Remove"
      />
    </div>
  );
};
