import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Calendar as CalendarIcon,
  CheckCircle2,
  Circle,
  Clock,
  Eye,
  EyeOff,
  Flame,
  GripVertical,
  LayoutGrid,
  Maximize2,
  Minimize2,
  Palette,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Timer,
  X,
} from 'lucide-react';
import { useLifeOS } from '../../context/LifeOSContext';
import { addDaysISO, formatDateISO } from '../../data/demoData';
import { DashboardWidgetConfig, WidgetId } from '../../types/lifeos';
import { Button, PriorityLabel } from '../ui/ThemeComponents';

export const OverviewDashboard: React.FC = () => {
  const {
    tasks,
    events,
    goals,
    habits,
    notes,
    focusSessions,
    widgets,
    updateWidgets,
    preferences,
    setPreferences,
    setActiveSection,
    setWorkspaceTab,
    setOnboardingOpen,
    toggleTaskDone,
    addTask,
    quickScratchpad,
    setQuickScratchpad,
    focusTimer,
    setFocusTimer,
    startFocusTimer,
    effectiveAppearance,
  } = useLifeOS();

  const [now, setNow] = useState(() => new Date());
  const [customizeMode, setCustomizeMode] = useState(false);
  const [quickTaskTitle, setQuickTaskTitle] = useState('');
  const [dragWidgetId, setDragWidgetId] = useState<WidgetId | null>(null);
  const [miniCalDate, setMiniCalDate] = useState(() => new Date());

  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(t);
  }, []);

  const todayISO = formatDateISO(now);
  const hour = now.getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const formattedClock = now.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: !preferences.clock24h,
  });

  const formattedDate = now.toLocaleDateString([], {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  // Real metrics derived from user state
  const todaysTasks = useMemo(
    () => tasks.filter((t) => t.dueDate === todayISO || t.inMyDay),
    [tasks, todayISO]
  );
  const todaysCompletedTasks = useMemo(
    () => todaysTasks.filter((t) => t.status === 'done').length,
    [todaysTasks]
  );
  const overdueTasks = useMemo(
    () => tasks.filter((t) => t.status !== 'done' && t.dueDate && t.dueDate < todayISO),
    [tasks, todayISO]
  );
  const habitsCompletedToday = useMemo(
    () => habits.filter((h) => h.completedDates.includes(todayISO)).length,
    [habits, todayISO]
  );
  const focusMinutesToday = useMemo(
    () =>
      focusSessions
        .filter((s) => s.mode === 'focus' && s.completedAt.startsWith(todayISO))
        .reduce((acc, s) => acc + s.durationMinutes, 0),
    [focusSessions, todayISO]
  );

  const upcomingEvents = useMemo(
    () =>
      events
        .filter((e) => e.date >= todayISO)
        .sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime))
        .slice(0, 5),
    [events, todayISO]
  );

  const dailyProgressPct = useMemo(() => {
    const totalItems = todaysTasks.length + habits.length;
    if (totalItems === 0) return 0;
    return Math.round(((todaysCompletedTasks + habitsCompletedToday) / totalItems) * 100);
  }, [todaysTasks.length, habits.length, todaysCompletedTasks, habitsCompletedToday]);

  // Real contextual reminders (no fake AI claims)
  const smartReminders = useMemo(() => {
    const items: { id: string; text: string; actionLabel: string; section: 'tasks' | 'habits' | 'calendar' | 'goals'; urgent?: boolean }[] = [];
    if (overdueTasks.length > 0) {
      items.push({
        id: 'rem-overdue',
        text: `${overdueTasks.length} overdue ${overdueTasks.length === 1 ? 'task needs' : 'tasks need'} attention.`,
        actionLabel: 'Review tasks',
        section: 'tasks',
        urgent: true,
      });
    }
    const urgentToday = todaysTasks.filter((t) => t.status !== 'done' && (t.priority === 'urgent' || t.priority === 'high'));
    if (urgentToday.length > 0) {
      items.push({
        id: 'rem-priority',
        text: `${urgentToday.length} high-priority ${urgentToday.length === 1 ? 'task is' : 'tasks are'} scheduled for today.`,
        actionLabel: 'Open My Day',
        section: 'tasks',
      });
    }
    const remainingHabits = habits.length - habitsCompletedToday;
    if (remainingHabits > 0) {
      items.push({
        id: 'rem-habits',
        text: `${remainingHabits} daily ${remainingHabits === 1 ? 'habit' : 'habits'} waiting for check-in today.`,
        actionLabel: 'Check in',
        section: 'habits',
      });
    }
    const activeGoals = goals.filter((g) => g.status === 'in-progress');
    if (activeGoals.length > 0) {
      items.push({
        id: 'rem-goals',
        text: `${activeGoals.length} active ${activeGoals.length === 1 ? 'goal' : 'goals'} in progress this cycle.`,
        actionLabel: 'View goals',
        section: 'goals',
      });
    }
    return items;
  }, [overdueTasks.length, todaysTasks, habits.length, habitsCompletedToday, goals]);

  // 7-day productivity summary computed from actual tasks + habits
  const weeklySummary = useMemo(() => {
    const days: { label: string; iso: string; completedCount: number }[] = [];
    for (let offset = -6; offset <= 0; offset++) {
      const iso = addDaysISO(now, offset);
      const dObj = new Date(iso + 'T12:00:00');
      const label = dObj.toLocaleDateString([], { weekday: 'short' });
      const taskDone = tasks.filter((t) => t.completedAt === iso).length;
      const habitDone = habits.filter((h) => h.completedDates.includes(iso)).length;
      days.push({ label, iso, completedCount: taskDone + habitDone });
    }
    const maxVal = Math.max(1, ...days.map((d) => d.completedCount));
    return { days, maxVal };
  }, [now, tasks, habits]);

  const sortedWidgets = useMemo(
    () => [...widgets].sort((a, b) => a.order - b.order),
    [widgets]
  );

  const visibleWidgets = useMemo(
    () => sortedWidgets.filter((w) => w.visible),
    [sortedWidgets]
  );

  const moveWidget = (id: WidgetId, dir: -1 | 1) => {
    updateWidgets((prev) => {
      const ordered = [...prev].sort((a, b) => a.order - b.order);
      const idx = ordered.findIndex((w) => w.id === id);
      const targetIdx = idx + dir;
      if (idx < 0 || targetIdx < 0 || targetIdx >= ordered.length) return prev;
      const copy = [...ordered];
      const [item] = copy.splice(idx, 1);
      copy.splice(targetIdx, 0, item);
      return copy.map((w, i) => ({ ...w, order: i }));
    });
  };

  const handleWidgetDrop = (targetId: WidgetId) => {
    if (!dragWidgetId || dragWidgetId === targetId) return;
    updateWidgets((prev) => {
      const ordered = [...prev].sort((a, b) => a.order - b.order);
      const fromIdx = ordered.findIndex((w) => w.id === dragWidgetId);
      const toIdx = ordered.findIndex((w) => w.id === targetId);
      if (fromIdx < 0 || toIdx < 0) return prev;
      const [moved] = ordered.splice(fromIdx, 1);
      ordered.splice(toIdx, 0, moved);
      return ordered.map((w, i) => ({ ...w, order: i }));
    });
    setDragWidgetId(null);
  };

  const toggleWidgetVisibility = (id: WidgetId) => {
    updateWidgets((prev) => prev.map((w) => (w.id === id ? { ...w, visible: !w.visible } : w)));
  };

  const cycleWidgetSize = (id: WidgetId) => {
    const order: DashboardWidgetConfig['size'][] = ['compact', 'wide', 'full'];
    updateWidgets((prev) =>
      prev.map((w) => {
        if (w.id !== id) return w;
        const next = order[(order.indexOf(w.size) + 1) % order.length];
        return { ...w, size: next };
      })
    );
  };

  const resetWidgetLayout = () => {
    const defaults: WidgetId[] = [
      'daily-overview',
      'todays-tasks',
      'daily-progress',
      'upcoming-events',
      'important-reminders',
      'focus-shortcut',
      'quick-notes',
      'calendar-preview',
      'weekly-summary',
    ];
    updateWidgets((prev) =>
      prev.map((w) => ({
        ...w,
        visible: true,
        size:
          w.id === 'daily-overview'
            ? 'full'
            : w.id === 'todays-tasks' || w.id === 'quick-notes' || w.id === 'weekly-summary'
              ? 'wide'
              : 'compact',
        order: defaults.indexOf(w.id) >= 0 ? defaults.indexOf(w.id) : w.order,
      }))
    );
  };

  const handleQuickAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    const title = quickTaskTitle.trim();
    if (!title) return;
    addTask({
      title,
      description: '',
      status: 'todo',
      priority: 'medium',
      category: 'Personal',
      tags: [],
      dueDate: todayISO,
      inMyDay: true,
      subtasks: [],
    });
    setQuickTaskTitle('');
  };

  // Mini Calendar Matrix
  const miniCalDays = useMemo(() => {
    const year = miniCalDate.getFullYear();
    const month = miniCalDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: (number | null)[] = Array(firstDay).fill(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    return { year, month, cells };
  }, [miniCalDate]);

  const gridClass =
    effectiveAppearance.layout.gridColumns === '2'
      ? 'grid grid-cols-1 md:grid-cols-2'
      : 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3';

  const getSpanClass = (size: DashboardWidgetConfig['size']) => {
    if (effectiveAppearance.layout.gridColumns === '2') {
      return size === 'full' ? 'md:col-span-2' : 'col-span-1';
    }
    if (size === 'full') return 'md:col-span-2 xl:col-span-3';
    if (size === 'wide') return 'md:col-span-2 xl:col-span-2';
    return 'col-span-1';
  };

  const renderWidgetBody = (w: DashboardWidgetConfig) => {
    switch (w.id) {
      case 'daily-overview':
        return (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-3 rounded-lg" style={{ backgroundColor: 'var(--lifeos-hover)' }}>
              <div className="text-xs" style={{ color: 'var(--lifeos-muted)' }}>
                Tasks Today
              </div>
              <div className="text-2xl font-bold tabular-nums mt-1">
                {todaysCompletedTasks}/{todaysTasks.length}
              </div>
              <div className="text-xs mt-1" style={{ color: 'var(--lifeos-muted)' }}>
                {overdueTasks.length > 0 ? `${overdueTasks.length} overdue` : 'On schedule'}
              </div>
            </div>
            <div className="p-3 rounded-lg" style={{ backgroundColor: 'var(--lifeos-hover)' }}>
              <div className="text-xs" style={{ color: 'var(--lifeos-muted)' }}>
                Habits Checked
              </div>
              <div className="text-2xl font-bold tabular-nums mt-1">
                {habitsCompletedToday}/{habits.length}
              </div>
              <div className="text-xs mt-1" style={{ color: 'var(--lifeos-muted)' }}>
                Daily routine
              </div>
            </div>
            <div className="p-3 rounded-lg" style={{ backgroundColor: 'var(--lifeos-hover)' }}>
              <div className="text-xs" style={{ color: 'var(--lifeos-muted)' }}>
                Focus Time
              </div>
              <div className="text-2xl font-bold tabular-nums mt-1">{focusMinutesToday} min</div>
              <div className="text-xs mt-1" style={{ color: 'var(--lifeos-muted)' }}>
                Logged today
              </div>
            </div>
            <div className="p-3 rounded-lg" style={{ backgroundColor: 'var(--lifeos-hover)' }}>
              <div className="text-xs" style={{ color: 'var(--lifeos-muted)' }}>
                Upcoming Events
              </div>
              <div className="text-2xl font-bold tabular-nums mt-1">
                {events.filter((e) => e.date === todayISO).length}
              </div>
              <div className="text-xs mt-1" style={{ color: 'var(--lifeos-muted)' }}>
                Scheduled today
              </div>
            </div>
          </div>
        );

      case 'todays-tasks':
        return (
          <div className="space-y-3">
            <form onSubmit={handleQuickAddTask} className="flex gap-2">
              <input
                type="text"
                value={quickTaskTitle}
                onChange={(e) => setQuickTaskTitle(e.target.value)}
                placeholder="Quick add task for today..."
                aria-label="Quick add task for today"
                className="flex-1 px-3 py-2 text-sm min-w-0"
                style={{
                  backgroundColor: 'var(--lifeos-bg)',
                  color: 'var(--lifeos-text)',
                  border: '1px solid var(--lifeos-border)',
                  borderRadius: 'calc(var(--lifeos-radius) - 2px)',
                }}
              />
              <Button type="submit" size="sm">
                <Plus className="w-3.5 h-3.5" />
                Add
              </Button>
            </form>

            {todaysTasks.length === 0 ? (
              <p className="text-xs py-6 text-center" style={{ color: 'var(--lifeos-muted)' }}>
                No tasks scheduled for today yet. Add one above to get started.
              </p>
            ) : (
              <div className="divide-y" style={{ borderColor: 'var(--lifeos-border)' }}>
                {todaysTasks.slice(0, 6).map((task) => {
                  const done = task.status === 'done';
                  return (
                    <div
                      key={task.id}
                      className="py-2.5 flex items-center justify-between gap-3"
                      style={{ borderColor: 'var(--lifeos-border)' }}
                    >
                      <button
                        type="button"
                        onClick={() => toggleTaskDone(task.id)}
                        className="flex items-center gap-2.5 text-left min-w-0 flex-1 cursor-pointer"
                      >
                        {done ? (
                          <CheckCircle2
                            className="w-4 h-4 shrink-0"
                            style={{ color: 'var(--lifeos-success)' }}
                          />
                        ) : (
                          <Circle className="w-4 h-4 shrink-0" style={{ color: 'var(--lifeos-muted)' }} />
                        )}
                        <span
                          className={`text-sm truncate ${done ? 'line-through opacity-60' : ''}`}
                        >
                          {task.title}
                        </span>
                      </button>
                      <div className="flex items-center gap-3 shrink-0 text-xs">
                        <span className="hidden sm:inline" style={{ color: 'var(--lifeos-muted)' }}>
                          {task.category}
                        </span>
                        <PriorityLabel priority={task.priority} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            <div className="pt-1 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveSection('tasks')}
                className="inline-flex items-center gap-1 text-xs font-medium cursor-pointer"
                style={{ color: 'var(--lifeos-accent)' }}
              >
                Open Smart Task Manager <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        );

      case 'daily-progress': {
        const radius = 42;
        const circ = 2 * Math.PI * radius;
        const offset = circ - (dailyProgressPct / 100) * circ;
        return (
          <div className="flex flex-col items-center justify-center py-2 text-center">
            <div className="relative w-28 h-28 flex items-center justify-center">
              <svg className="w-28 h-28 -rotate-90" viewBox="0 0 100 100" aria-label={`Daily progress ${dailyProgressPct}%`}>
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="none"
                  stroke="var(--lifeos-border)"
                  strokeWidth="8"
                />
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="none"
                  stroke="var(--lifeos-accent)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circ}
                  strokeDashoffset={offset}
                  style={{ transition: 'stroke-dashoffset 300ms ease' }}
                />
              </svg>
              <span className="absolute text-xl font-bold tabular-nums">{dailyProgressPct}%</span>
            </div>
            <p className="text-xs mt-3" style={{ color: 'var(--lifeos-muted)' }}>
              {todaysCompletedTasks} of {todaysTasks.length} tasks · {habitsCompletedToday} of {habits.length} habits
            </p>
            <button
              type="button"
              onClick={() => setActiveSection('my-day')}
              className="mt-3 text-xs font-medium cursor-pointer"
              style={{ color: 'var(--lifeos-accent)' }}
            >
              Open My Day Planner
            </button>
          </div>
        );
      }

      case 'upcoming-events':
        return (
          <div className="space-y-2.5">
            {upcomingEvents.length === 0 ? (
              <p className="text-xs py-6 text-center" style={{ color: 'var(--lifeos-muted)' }}>
                No upcoming events scheduled.
              </p>
            ) : (
              upcomingEvents.map((evt) => (
                <div
                  key={evt.id}
                  className="flex items-start justify-between gap-3 py-2 border-b last:border-b-0"
                  style={{ borderColor: 'var(--lifeos-border)' }}
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{evt.title}</div>
                    <div className="text-xs mt-0.5 tabular-nums" style={{ color: 'var(--lifeos-muted)' }}>
                      {evt.date === todayISO ? 'Today' : evt.date} · {evt.startTime}–{evt.endTime} · {evt.category}
                    </div>
                  </div>
                </div>
              ))
            )}
            <div className="pt-1 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveSection('calendar')}
                className="inline-flex items-center gap-1 text-xs font-medium cursor-pointer"
                style={{ color: 'var(--lifeos-accent)' }}
              >
                Full Calendar <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        );

      case 'important-reminders':
        return (
          <div className="space-y-2.5">
            {smartReminders.length === 0 ? (
              <p className="text-xs py-6 text-center" style={{ color: 'var(--lifeos-muted)' }}>
                Everything is on track. No urgent reminders.
              </p>
            ) : (
              smartReminders.map((rem) => (
                <div
                  key={rem.id}
                  className="p-2.5 rounded-lg flex items-center justify-between gap-3 text-xs"
                  style={{
                    backgroundColor: 'var(--lifeos-hover)',
                    border: '1px solid var(--lifeos-border)',
                  }}
                >
                  <div className="flex items-start gap-2 min-w-0">
                    <AlertCircle
                      className="w-4 h-4 shrink-0 mt-0.5"
                      style={{ color: rem.urgent ? 'var(--lifeos-error)' : 'var(--lifeos-accent)' }}
                    />
                    <span className="leading-snug">{rem.text}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveSection(rem.section)}
                    className="font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                    style={{ color: 'var(--lifeos-accent)' }}
                  >
                    {rem.actionLabel}
                  </button>
                </div>
              ))
            )}
          </div>
        );

      case 'focus-shortcut': {
        const mins = String(Math.floor(focusTimer.secondsLeft / 60)).padStart(2, '0');
        const secs = String(focusTimer.secondsLeft % 60).padStart(2, '0');
        return (
          <div className="flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs" style={{ color: 'var(--lifeos-muted)' }}>
                  {focusTimer.mode === 'focus'
                    ? 'Focus Session'
                    : focusTimer.mode === 'short-break'
                      ? 'Short Break'
                      : 'Long Break'}
                </div>
                <div className="text-3xl font-bold font-mono-tabular mt-1">
                  {mins}:{secs}
                </div>
              </div>
              <Button
                size="sm"
                onClick={() =>
                  setFocusTimer((prev) => ({ ...prev, running: !prev.running }))
                }
              >
                {focusTimer.running ? (
                  <>
                    <Pause className="w-3.5 h-3.5" /> Pause
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" /> Start
                  </>
                )}
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {[15, 25, 50].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => startFocusTimer('focus', m)}
                  className="px-2.5 py-1 text-xs font-medium rounded cursor-pointer"
                  style={{
                    backgroundColor: 'var(--lifeos-hover)',
                    border: '1px solid var(--lifeos-border)',
                  }}
                >
                  {m}m Focus
                </button>
              ))}
              <button
                type="button"
                onClick={() => setActiveSection('focus')}
                className="ml-auto text-xs font-medium cursor-pointer"
                style={{ color: 'var(--lifeos-accent)' }}
              >
                Open Focus Mode
              </button>
            </div>
          </div>
        );
      }

      case 'quick-notes':
        return (
          <div className="space-y-3">
            <textarea
              value={quickScratchpad}
              onChange={(e) => setQuickScratchpad(e.target.value)}
              rows={4}
              aria-label="Quick scratchpad notes"
              placeholder="Write a quick note — autosaved locally..."
              className="w-full p-3 text-sm resize-y"
              style={{
                backgroundColor: 'var(--lifeos-bg)',
                color: 'var(--lifeos-text)',
                border: '1px solid var(--lifeos-border)',
                borderRadius: 'calc(var(--lifeos-radius) - 2px)',
              }}
            />
            <div className="flex items-center justify-between text-xs" style={{ color: 'var(--lifeos-muted)' }}>
              <span>Autosaved locally · {notes.filter((n) => n.pinned).length} pinned notes</span>
              <button
                type="button"
                onClick={() => setActiveSection('notes')}
                className="font-medium cursor-pointer"
                style={{ color: 'var(--lifeos-accent)' }}
              >
                Open Notes Studio
              </button>
            </div>
          </div>
        );

      case 'calendar-preview': {
        const monthName = miniCalDate.toLocaleDateString([], { month: 'long', year: 'numeric' });
        return (
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold">{monthName}</span>
              <button
                type="button"
                onClick={() => setActiveSection('calendar')}
                className="text-xs font-medium cursor-pointer"
                style={{ color: 'var(--lifeos-accent)' }}
              >
                Open
              </button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-[11px] mb-1" style={{ color: 'var(--lifeos-muted)' }}>
              {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
                <span key={d}>{d}</span>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-xs tabular-nums">
              {miniCalDays.cells.map((day, idx) => {
                if (!day) return <span key={`empty-${idx}`} />;
                const iso = `${miniCalDays.year}-${String(miniCalDays.month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                const isToday = iso === todayISO;
                const hasEvent = events.some((e) => e.date === iso);
                return (
                  <button
                    key={iso}
                    type="button"
                    onClick={() => setActiveSection('calendar')}
                    className="h-7 rounded flex flex-col items-center justify-center cursor-pointer transition-colors"
                    style={{
                      backgroundColor: isToday ? 'var(--lifeos-button)' : 'transparent',
                      color: isToday ? 'var(--lifeos-button-text)' : 'var(--lifeos-text)',
                      fontWeight: isToday ? 700 : hasEvent ? 600 : 400,
                      textDecoration: hasEvent && !isToday ? 'underline' : undefined,
                    }}
                    title={hasEvent ? 'Has scheduled events' : undefined}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>
        );
      }

      case 'weekly-summary':
        return (
          <div>
            <div className="flex items-end justify-between gap-2 h-32 pt-2">
              {weeklySummary.days.map((d) => {
                const heightPct = Math.max(8, Math.round((d.completedCount / weeklySummary.maxVal) * 100));
                const isToday = d.iso === todayISO;
                return (
                  <div key={d.iso} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                    <span className="text-[11px] tabular-nums" style={{ color: 'var(--lifeos-muted)' }}>
                      {d.completedCount}
                    </span>
                    <div
                      className="w-full max-w-[36px] rounded-t transition-all duration-300"
                      style={{
                        height: `${heightPct}%`,
                        backgroundColor: isToday ? 'var(--lifeos-accent)' : 'var(--lifeos-secondary)',
                        opacity: isToday ? 1 : 0.45,
                      }}
                      title={`${d.label}: ${d.completedCount} completed items`}
                    />
                    <span
                      className={`text-[11px] ${isToday ? 'font-semibold' : ''}`}
                      style={{ color: isToday ? 'var(--lifeos-text)' : 'var(--lifeos-muted)' }}
                    >
                      {d.label}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="mt-3 pt-2 flex items-center justify-between text-xs" style={{ borderTop: '1px solid var(--lifeos-border)', color: 'var(--lifeos-muted)' }}>
              <span>Tasks & habits completed over the last 7 days</span>
              <button
                type="button"
                onClick={() => setActiveSection('analytics')}
                className="font-medium cursor-pointer"
                style={{ color: 'var(--lifeos-accent)' }}
              >
                View Analytics
              </button>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* First-time Non-blocking Welcome Strip */}
      {!preferences.onboardingCompleted && !preferences.onboardingDismissed && (
        <div
          className="lifeos-card flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          style={{ backgroundColor: 'var(--lifeos-highlight)' }}
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Sparkles className="w-4 h-4" style={{ color: 'var(--lifeos-accent)' }} />
              <span>Welcome to LifeOS — Your life is unique. Your workspace should be unique too.</span>
            </div>
            <p className="text-xs" style={{ color: 'var(--lifeos-muted)' }}>
              Tailor your theme, fonts, layout density, accessibility preferences, and widgets in under a minute — or jump straight into your day.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button size="sm" onClick={() => setOnboardingOpen(true)}>
              <Palette className="w-3.5 h-3.5" />
              Personalize Workspace
            </Button>
            <button
              type="button"
              onClick={() =>
                setPreferences((prev) => ({ ...prev, onboardingDismissed: true }))
              }
              aria-label="Dismiss welcome banner"
              className="p-2 rounded-md cursor-pointer"
              style={{ color: 'var(--lifeos-muted)' }}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Hero Greeting + Live Digital Clock + Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium mb-1" style={{ color: 'var(--lifeos-muted)' }}>
            {formattedDate}
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            {greeting}, {preferences.userName || 'Friend'}
          </h2>
          <p className="text-sm mt-1" style={{ color: 'var(--lifeos-muted)' }}>
            {todaysTasks.filter((t) => t.status !== 'done').length} tasks remaining today ·{' '}
            {upcomingEvents.filter((e) => e.date === todayISO).length} events scheduled
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Live Digital Clock */}
          <div
            className="px-3.5 py-2 flex items-center gap-2.5"
            style={{
              backgroundColor: 'var(--lifeos-card)',
              border: '1px solid var(--lifeos-border)',
              borderRadius: 'calc(var(--lifeos-radius) - 2px)',
            }}
          >
            <Clock className="w-4 h-4" style={{ color: 'var(--lifeos-accent)' }} />
            <span className="text-sm font-semibold font-mono-tabular">{formattedClock}</span>
            <button
              type="button"
              onClick={() =>
                setPreferences((prev) => ({ ...prev, clock24h: !prev.clock24h }))
              }
              className="text-[11px] px-1.5 py-0.5 rounded cursor-pointer"
              style={{ backgroundColor: 'var(--lifeos-hover)', color: 'var(--lifeos-muted)' }}
              title="Toggle 12/24 hour format"
            >
              {preferences.clock24h ? '24h' : '12h'}
            </button>
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => setCustomizeMode((v) => !v)}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            {customizeMode ? 'Done Customizing' : 'Customize Widgets'}
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setActiveSection('workspace');
              setWorkspaceTab('themes');
            }}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Personalize
          </Button>
        </div>
      </div>

      {/* Customize Widgets Drawer */}
      {customizeMode && (
        <div className="lifeos-card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold">Customize Dashboard Widgets</h3>
              <p className="text-xs" style={{ color: 'var(--lifeos-muted)' }}>
                Show, hide, resize, or drag widgets to rearrange your personal overview.
              </p>
            </div>
            <Button variant="secondary" size="sm" onClick={resetWidgetLayout}>
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Default Layout
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {sortedWidgets.map((w, idx) => (
              <div
                key={w.id}
                className="flex items-center justify-between gap-2 p-2.5 rounded-md text-xs"
                style={{
                  backgroundColor: 'var(--lifeos-hover)',
                  border: '1px solid var(--lifeos-border)',
                }}
              >
                <span className="font-medium truncate">{w.title}</span>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => moveWidget(w.id, -1)}
                    disabled={idx === 0}
                    aria-label={`Move ${w.title} up`}
                    className="p-1 rounded disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveWidget(w.id, 1)}
                    disabled={idx === sortedWidgets.length - 1}
                    aria-label={`Move ${w.title} down`}
                    className="p-1 rounded disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => cycleWidgetSize(w.id)}
                    aria-label={`Resize ${w.title}`}
                    title="Cycle widget width"
                    className="px-1.5 py-0.5 rounded font-medium cursor-pointer"
                    style={{ backgroundColor: 'var(--lifeos-card)', border: '1px solid var(--lifeos-border)' }}
                  >
                    {w.size}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWidgetVisibility(w.id)}
                    aria-label={w.visible ? `Hide ${w.title}` : `Show ${w.title}`}
                    className="p-1 rounded cursor-pointer"
                    style={{ color: w.visible ? 'var(--lifeos-accent)' : 'var(--lifeos-muted)' }}
                  >
                    {w.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Widget Grid */}
      <div
        className={gridClass}
        style={{ gap: `${effectiveAppearance.layout.sectionGapPx}px` }}
      >
        {visibleWidgets.map((w) => (
          <section
            key={w.id}
            draggable={customizeMode}
            onDragStart={() => setDragWidgetId(w.id)}
            onDragOver={(e) => {
              if (customizeMode) e.preventDefault();
            }}
            onDrop={() => handleWidgetDrop(w.id)}
            className={`lifeos-card flex flex-col ${getSpanClass(w.size)}`}
            aria-label={w.title}
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2 min-w-0">
                {customizeMode && (
                  <GripVertical className="w-4 h-4 cursor-grab shrink-0" style={{ color: 'var(--lifeos-muted)' }} />
                )}
                <h3 className="text-sm font-semibold truncate">{w.title}</h3>
              </div>
              {customizeMode && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => cycleWidgetSize(w.id)}
                    aria-label={`Resize ${w.title}`}
                    className="p-1 rounded cursor-pointer"
                    style={{ color: 'var(--lifeos-muted)' }}
                  >
                    {w.size === 'full' ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWidgetVisibility(w.id)}
                    aria-label={`Hide ${w.title}`}
                    className="p-1 rounded cursor-pointer"
                    style={{ color: 'var(--lifeos-muted)' }}
                  >
                    <EyeOff className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
            {renderWidgetBody(w)}
          </section>
        ))}
      </div>

      {/* Unused icon suppress */}
      <span className="hidden">
        <CalendarIcon />
        <Flame />
        <Timer />
      </span>
    </div>
  );
};
