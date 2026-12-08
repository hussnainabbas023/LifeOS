import React, { useMemo, useState } from 'react';
import { Check, Edit3, Flame, Plus, Trash2 } from 'lucide-react';
import { useLifeOS } from '../../context/LifeOSContext';
import { addDaysISO, formatDateISO } from '../../data/demoData';
import { Habit } from '../../types/lifeos';
import { Button, ConfirmDialog, EmptyState, Modal } from '../ui/ThemeComponents';

function computeStreak(completedDates: string[], todayISO: string): number {
  const set = new Set(completedDates);
  let streak = 0;
  let cursor = new Date(todayISO + 'T12:00:00');
  if (!set.has(todayISO)) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (set.has(formatDateISO(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export const HabitsModule: React.FC = () => {
  const { habits, addHabit, updateHabit, deleteHabit, toggleHabitDate } = useLifeOS();
  const today = useMemo(() => new Date(), []);
  const todayISO = formatDateISO(today);

  const [viewRange, setViewRange] = useState<'week' | 'month'>('week');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Health');
  const [frequency, setFrequency] = useState<Habit['frequency']>('daily');
  const [targetDaysPerWeek, setTargetDaysPerWeek] = useState(7);

  const daysWindow = useMemo(() => {
    const count = viewRange === 'week' ? 7 : 28;
    return Array.from({ length: count }, (_, i) => {
      const offset = i - (count - 1);
      const iso = addDaysISO(today, offset);
      const dObj = new Date(iso + 'T12:00:00');
      return {
        iso,
        shortDay: dObj.toLocaleDateString([], { weekday: 'short' }),
        dayNum: dObj.getDate(),
      };
    });
  }, [today, viewRange]);

  const openCreate = () => {
    setEditingHabit(null);
    setName('');
    setDescription('');
    setCategory('Health');
    setFrequency('daily');
    setTargetDaysPerWeek(7);
    setModalOpen(true);
  };

  const openEdit = (h: Habit) => {
    setEditingHabit(h);
    setName(h.name);
    setDescription(h.description);
    setCategory(h.category);
    setFrequency(h.frequency);
    setTargetDaysPerWeek(h.targetDaysPerWeek);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const payload = {
      name: name.trim(),
      description: description.trim(),
      category: category.trim() || 'Personal',
      frequency,
      targetDaysPerWeek,
    };
    if (editingHabit) updateHabit(editingHabit.id, payload);
    else addHabit(payload);
    setModalOpen(false);
  };

  const overallConsistency = useMemo(() => {
    if (habits.length === 0) return 0;
    const totalPossible = habits.length * daysWindow.length;
    const totalChecked = habits.reduce(
      (sum, h) => sum + daysWindow.filter((d) => h.completedDates.includes(d.iso)).length,
      0
    );
    return Math.round((totalChecked / totalPossible) * 100);
  }, [habits, daysWindow]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Habit Tracker</h2>
          <p className="text-sm mt-0.5 tabular-nums" style={{ color: 'var(--lifeos-muted)' }}>
            {habits.filter((h) => h.completedDates.includes(todayISO)).length}/{habits.length} completed today ·{' '}
            {overallConsistency}% consistency ({viewRange === 'week' ? '7 days' : '28 days'})
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div
            className="inline-flex p-1 rounded-lg"
            style={{ backgroundColor: 'var(--lifeos-hover)', border: '1px solid var(--lifeos-border)' }}
          >
            <button
              type="button"
              onClick={() => setViewRange('week')}
              className="px-3 py-1 text-xs font-medium rounded cursor-pointer"
              style={{
                backgroundColor: viewRange === 'week' ? 'var(--lifeos-card)' : 'transparent',
                color: viewRange === 'week' ? 'var(--lifeos-text)' : 'var(--lifeos-muted)',
              }}
            >
              Weekly
            </button>
            <button
              type="button"
              onClick={() => setViewRange('month')}
              className="px-3 py-1 text-xs font-medium rounded cursor-pointer"
              style={{
                backgroundColor: viewRange === 'month' ? 'var(--lifeos-card)' : 'transparent',
                color: viewRange === 'month' ? 'var(--lifeos-text)' : 'var(--lifeos-muted)',
              }}
            >
              Monthly (28d)
            </button>
          </div>
          <Button onClick={openCreate}>
            <Plus className="w-4 h-4" /> New Habit
          </Button>
        </div>
      </div>

      {habits.length === 0 ? (
        <EmptyState
          icon={<Flame className="w-5 h-5" />}
          title="No habits tracked yet"
          description="Build sustainable daily routines by tracking check-ins, streaks, and weekly consistency."
          actionLabel="Create First Habit"
          onAction={openCreate}
        />
      ) : (
        <>
          {/* Habits Matrix / Cards */}
          <div className="space-y-4">
            {habits.map((habit) => {
              const streak = computeStreak(habit.completedDates, todayISO);
              const checkedWindow = daysWindow.filter((d) => habit.completedDates.includes(d.iso)).length;
              const pct = Math.round((checkedWindow / daysWindow.length) * 100);
              const doneToday = habit.completedDates.includes(todayISO);

              return (
                <div key={habit.id} className="lifeos-card space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-semibold">{habit.name}</h3>
                        <span className="text-xs" style={{ color: 'var(--lifeos-muted)' }}>
                          {habit.category} · {pct}% rate
                        </span>
                      </div>
                      {habit.description && (
                        <p className="text-xs mt-0.5" style={{ color: 'var(--lifeos-muted)' }}>
                          {habit.description}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="flex items-center gap-1.5 text-xs font-semibold tabular-nums" style={{ color: 'var(--lifeos-warning)' }}>
                        <Flame className="w-4 h-4" />
                        <span>{streak} day streak</span>
                      </div>
                      <Button
                        size="sm"
                        variant={doneToday ? 'secondary' : 'primary'}
                        onClick={() => toggleHabitDate(habit.id, todayISO)}
                      >
                        <Check className="w-3.5 h-3.5" />
                        {doneToday ? 'Checked Today' : 'Check In'}
                      </Button>
                      <button
                        type="button"
                        onClick={() => openEdit(habit)}
                        aria-label={`Edit ${habit.name}`}
                        className="p-1.5 rounded cursor-pointer"
                        style={{ color: 'var(--lifeos-muted)' }}
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteId(habit.id)}
                        aria-label={`Delete ${habit.name}`}
                        className="p-1.5 rounded cursor-pointer"
                        style={{ color: 'var(--lifeos-error)' }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Interactive Check-in Grid */}
                  <div
                    className={`grid gap-1.5 ${
                      viewRange === 'week' ? 'grid-cols-7' : 'grid-cols-7 sm:grid-cols-14'
                    }`}
                  >
                    {daysWindow.map((day) => {
                      const active = habit.completedDates.includes(day.iso);
                      const isToday = day.iso === todayISO;
                      return (
                        <button
                          key={day.iso}
                          type="button"
                          onClick={() => toggleHabitDate(habit.id, day.iso)}
                          aria-label={`${habit.name} on ${day.iso}: ${active ? 'completed' : 'not completed'}`}
                          className="p-1.5 rounded-md flex flex-col items-center justify-center gap-0.5 text-[11px] cursor-pointer transition-colors"
                          style={{
                            backgroundColor: active ? 'var(--lifeos-accent)' : 'var(--lifeos-hover)',
                            color: active ? '#ffffff' : 'var(--lifeos-text)',
                            border: `1px solid ${isToday ? 'var(--lifeos-heading)' : 'var(--lifeos-border)'}`,
                          }}
                        >
                          {viewRange === 'week' && (
                            <span className="text-[10px] opacity-80">{day.shortDay}</span>
                          )}
                          <span className="font-mono-tabular font-medium">{day.dayNum}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Habit Consistency Chart */}
          <div className="lifeos-card space-y-3">
            <h3 className="text-sm font-semibold">Completion Comparison</h3>
            <div className="space-y-2.5">
              {habits.map((h) => {
                const count = daysWindow.filter((d) => h.completedDates.includes(d.iso)).length;
                const pct = Math.round((count / daysWindow.length) * 100);
                return (
                  <div key={h.id} className="space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="font-medium">{h.name}</span>
                      <span className="font-mono-tabular" style={{ color: 'var(--lifeos-muted)' }}>
                        {count}/{daysWindow.length} days ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--lifeos-hover)' }}>
                      <div
                        className="h-full transition-all duration-300"
                        style={{ width: `${pct}%`, backgroundColor: 'var(--lifeos-success)' }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {/* Habit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingHabit ? 'Edit Habit' : 'Create New Habit'}
      >
        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <label className="block space-y-1">
            <span className="font-medium">Habit Name *</span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Morning Journaling (10 min)"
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
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Cue or daily goal details"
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
              <span className="font-medium">Category</span>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-2.5 py-2"
                style={{
                  backgroundColor: 'var(--lifeos-bg)',
                  border: '1px solid var(--lifeos-border)',
                  borderRadius: '6px',
                }}
              />
            </label>
            <label className="block space-y-1">
              <span className="font-medium">Frequency</span>
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value as Habit['frequency'])}
                className="w-full px-2 py-2"
                style={{
                  backgroundColor: 'var(--lifeos-bg)',
                  border: '1px solid var(--lifeos-border)',
                  borderRadius: '6px',
                }}
              >
                <option value="daily">Daily</option>
                <option value="weekdays">Weekdays</option>
                <option value="weekends">Weekends</option>
              </select>
            </label>
            <label className="block space-y-1">
              <span className="font-medium">Target / Week</span>
              <input
                type="number"
                min={1}
                max={7}
                value={targetDaysPerWeek}
                onChange={(e) => setTargetDaysPerWeek(Number(e.target.value))}
                className="w-full px-2.5 py-2 tabular-nums"
                style={{
                  backgroundColor: 'var(--lifeos-bg)',
                  border: '1px solid var(--lifeos-border)',
                  borderRadius: '6px',
                }}
              />
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{editingHabit ? 'Save Changes' : 'Create Habit'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) deleteHabit(deleteId);
        }}
        title="Delete Habit"
        message="Delete this habit and its check-in history?"
        confirmLabel="Delete"
      />
    </div>
  );
};
