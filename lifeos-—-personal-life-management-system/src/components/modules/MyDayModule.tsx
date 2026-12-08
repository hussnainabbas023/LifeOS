import React, { useMemo, useState } from 'react';
import { CheckCircle2, Circle, Clock, Plus, Star, Sun } from 'lucide-react';
import { useLifeOS } from '../../context/LifeOSContext';
import { formatDateISO } from '../../data/demoData';
import { Button, PriorityLabel } from '../ui/ThemeComponents';

export const MyDayModule: React.FC = () => {
  const {
    tasks,
    events,
    goals,
    habits,
    toggleTaskDone,
    updateTask,
    addTask,
    toggleHabitDate,
    quickScratchpad,
    setQuickScratchpad,
    setActiveSection,
  } = useLifeOS();

  const todayISO = formatDateISO(new Date());
  const [newTaskTitle, setNewTaskTitle] = useState('');

  const myDayTasks = useMemo(
    () => tasks.filter((t) => t.inMyDay || t.dueDate === todayISO),
    [tasks, todayISO]
  );
  const activeToday = myDayTasks.filter((t) => t.status !== 'done');
  const completedToday = myDayTasks.filter((t) => t.status === 'done');
  const todaysEvents = useMemo(
    () => events.filter((e) => e.date === todayISO).sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [events, todayISO]
  );
  const dailyGoals = useMemo(() => goals.filter((g) => g.timeframe === 'daily'), [goals]);
  const completedHabits = habits.filter((h) => h.completedDates.includes(todayISO)).length;

  const totalProgress =
    myDayTasks.length + habits.length === 0
      ? 0
      : Math.round(((completedToday.length + completedHabits) / (myDayTasks.length + habits.length)) * 100);

  const handleAddMyDayTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    addTask({
      title: newTaskTitle.trim(),
      description: '',
      status: 'todo',
      priority: 'high',
      category: 'Personal',
      tags: [],
      dueDate: todayISO,
      inMyDay: true,
      subtasks: [],
    });
    setNewTaskTitle('');
  };

  return (
    <div className="space-y-6">
      {/* Daily Banner */}
      <div className="lifeos-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Sun className="w-6 h-6 shrink-0 mt-0.5" style={{ color: 'var(--lifeos-accent)' }} />
          <div>
            <h2 className="text-2xl font-bold tracking-tight">My Day</h2>
            <p className="text-xs mt-0.5 tabular-nums" style={{ color: 'var(--lifeos-muted)' }}>
              {new Date().toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })} ·{' '}
              {activeToday.length} active priorities · {todaysEvents.length} scheduled events
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-xs" style={{ color: 'var(--lifeos-muted)' }}>
              Daily Completion
            </div>
            <div className="text-lg font-bold tabular-nums">{totalProgress}%</div>
          </div>
          <div className="w-28 h-2.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--lifeos-hover)' }}>
            <div
              className="h-full transition-all duration-300"
              style={{ width: `${totalProgress}%`, backgroundColor: 'var(--lifeos-accent)' }}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Today's Priorities & Checklist + Completed */}
        <div className="lg:col-span-7 space-y-6">
          <div className="lifeos-card space-y-4">
            <h3 className="text-sm font-semibold">Today's Priorities & Checklist</h3>
            <form onSubmit={handleAddMyDayTask} className="flex gap-2">
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Add a priority task for today..."
                className="flex-1 px-3 py-2 text-sm"
                style={{
                  backgroundColor: 'var(--lifeos-bg)',
                  border: '1px solid var(--lifeos-border)',
                  borderRadius: '6px',
                }}
              />
              <Button type="submit" size="sm">
                <Plus className="w-3.5 h-3.5" /> Add
              </Button>
            </form>

            {activeToday.length === 0 ? (
              <p className="text-xs py-6 text-center" style={{ color: 'var(--lifeos-muted)' }}>
                All My Day priorities are complete! Add another above or star tasks from My Tasks.
              </p>
            ) : (
              <div className="divide-y" style={{ borderColor: 'var(--lifeos-border)' }}>
                {activeToday.map((t) => (
                  <div
                    key={t.id}
                    className="py-3 flex items-center justify-between gap-3"
                    style={{ borderColor: 'var(--lifeos-border)' }}
                  >
                    <button
                      type="button"
                      onClick={() => toggleTaskDone(t.id)}
                      className="flex items-center gap-3 text-left min-w-0 flex-1 cursor-pointer"
                    >
                      <Circle className="w-4 h-4 shrink-0" style={{ color: 'var(--lifeos-muted)' }} />
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">{t.title}</div>
                        <div className="text-xs" style={{ color: 'var(--lifeos-muted)' }}>
                          {t.category}
                          {t.dueTime ? ` · ${t.dueTime}` : ''}
                        </div>
                      </div>
                    </button>
                    <div className="flex items-center gap-2 shrink-0">
                      <PriorityLabel priority={t.priority} />
                      <button
                        type="button"
                        onClick={() => updateTask(t.id, { inMyDay: !t.inMyDay })}
                        aria-label="Toggle My Day pin"
                        className="p-1 cursor-pointer"
                        style={{ color: t.inMyDay ? 'var(--lifeos-warning)' : 'var(--lifeos-muted)' }}
                      >
                        <Star className="w-4 h-4" fill={t.inMyDay ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Daily Habits Check-in */}
          <div className="lifeos-card space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Today's Habits</h3>
              <button
                type="button"
                onClick={() => setActiveSection('habits')}
                className="text-xs font-medium cursor-pointer"
                style={{ color: 'var(--lifeos-accent)' }}
              >
                All Habits
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {habits.map((h) => {
                const checked = h.completedDates.includes(todayISO);
                return (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => toggleHabitDate(h.id, todayISO)}
                    className="p-3 rounded-md text-left flex items-center gap-2.5 cursor-pointer"
                    style={{
                      backgroundColor: checked ? 'var(--lifeos-highlight)' : 'var(--lifeos-hover)',
                      border: `1px solid ${checked ? 'var(--lifeos-accent)' : 'var(--lifeos-border)'}`,
                    }}
                  >
                    {checked ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--lifeos-success)' }} />
                    ) : (
                      <Circle className="w-4 h-4 shrink-0" style={{ color: 'var(--lifeos-muted)' }} />
                    )}
                    <span className="text-xs font-medium truncate">{h.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Completed Activities */}
          {completedToday.length > 0 && (
            <div className="lifeos-card space-y-3">
              <h3 className="text-sm font-semibold">Completed Today ({completedToday.length})</h3>
              <div className="space-y-2">
                {completedToday.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => toggleTaskDone(t.id)}
                    className="w-full flex items-center gap-2.5 text-left text-xs cursor-pointer opacity-70"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--lifeos-success)' }} />
                    <span className="line-through truncate">{t.title}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Daily Schedule, Daily Goals, Daily Notes */}
        <div className="lg:col-span-5 space-y-6">
          <div className="lifeos-card space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Daily Schedule</h3>
              <button
                type="button"
                onClick={() => setActiveSection('calendar')}
                className="text-xs font-medium cursor-pointer"
                style={{ color: 'var(--lifeos-accent)' }}
              >
                Edit Schedule
              </button>
            </div>
            {todaysEvents.length === 0 ? (
              <p className="text-xs py-4" style={{ color: 'var(--lifeos-muted)' }}>
                No timed events scheduled for today.
              </p>
            ) : (
              <div className="space-y-2.5">
                {todaysEvents.map((evt) => (
                  <div
                    key={evt.id}
                    className="p-3 rounded-md flex items-start gap-3"
                    style={{ backgroundColor: 'var(--lifeos-hover)', border: '1px solid var(--lifeos-border)' }}
                  >
                    <Clock className="w-4 h-4 shrink-0 mt-0.5" style={{ color: evt.color }} />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold font-mono-tabular">
                        {evt.startTime} – {evt.endTime}
                      </div>
                      <div className="text-sm font-medium mt-0.5">{evt.title}</div>
                      {evt.description && (
                        <p className="text-xs mt-0.5" style={{ color: 'var(--lifeos-muted)' }}>
                          {evt.description}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lifeos-card space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Daily Goals</h3>
              <button
                type="button"
                onClick={() => setActiveSection('goals')}
                className="text-xs font-medium cursor-pointer"
                style={{ color: 'var(--lifeos-accent)' }}
              >
                Manage Goals
              </button>
            </div>
            {dailyGoals.length === 0 ? (
              <p className="text-xs" style={{ color: 'var(--lifeos-muted)' }}>
                No daily goals set. Create one in Goals to track today's milestones.
              </p>
            ) : (
              dailyGoals.map((g) => (
                <div key={g.id} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium">
                    <span>{g.title}</span>
                    <span className="tabular-nums">{g.progress}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--lifeos-hover)' }}>
                    <div
                      className="h-full"
                      style={{ width: `${g.progress}%`, backgroundColor: 'var(--lifeos-accent)' }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="lifeos-card space-y-2.5">
            <h3 className="text-sm font-semibold">Daily Reflection & Scratchpad</h3>
            <textarea
              rows={5}
              value={quickScratchpad}
              onChange={(e) => setQuickScratchpad(e.target.value)}
              placeholder="Jot down personal reminders, focus intentions, or notes for today..."
              className="w-full p-3 text-sm"
              style={{
                backgroundColor: 'var(--lifeos-bg)',
                border: '1px solid var(--lifeos-border)',
                borderRadius: '6px',
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
