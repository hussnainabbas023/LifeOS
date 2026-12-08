import React, { useMemo, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import { useLifeOS } from '../../context/LifeOSContext';
import { addDaysISO, formatDateISO } from '../../data/demoData';
import { EmptyState } from '../ui/ThemeComponents';

export const AnalyticsModule: React.FC = () => {
  const { tasks, habits, goals, focusSessions, setActiveSection } = useLifeOS();
  const [timeframe, setTimeframe] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const today = useMemo(() => new Date(), []);
  const todayISO = formatDateISO(today);

  const hasEnoughData = tasks.length > 0 || habits.length > 0 || focusSessions.length > 0 || goals.length > 0;

  const daysWindow = useMemo(() => {
    const count = timeframe === 'daily' ? 1 : timeframe === 'weekly' ? 7 : 30;
    return Array.from({ length: count }, (_, i) => addDaysISO(today, i - (count - 1)));
  }, [today, timeframe]);

  const taskCompletionRate = useMemo(() => {
    if (tasks.length === 0) return 0;
    const done = tasks.filter((t) => t.status === 'done').length;
    return Math.round((done / tasks.length) * 100);
  }, [tasks]);

  const habitConsistency = useMemo(() => {
    if (habits.length === 0) return 0;
    const possible = habits.length * daysWindow.length;
    const completed = habits.reduce(
      (sum, h) => sum + daysWindow.filter((d) => h.completedDates.includes(d)).length,
      0
    );
    return Math.round((completed / possible) * 100);
  }, [habits, daysWindow]);

  const focusMinutesInRange = useMemo(() => {
    const windowSet = new Set(daysWindow);
    return focusSessions
      .filter((s) => s.mode === 'focus' && windowSet.has(s.completedAt.slice(0, 10)))
      .reduce((sum, s) => sum + s.durationMinutes, 0);
  }, [focusSessions, daysWindow]);

  const goalCompletionRate = useMemo(() => {
    if (goals.length === 0) return 0;
    const avg = goals.reduce((sum, g) => sum + g.progress, 0) / goals.length;
    return Math.round(avg);
  }, [goals]);

  const trendSeries = useMemo(() => {
    const slice = timeframe === 'daily' ? [todayISO] : timeframe === 'weekly' ? daysWindow : daysWindow.slice(-14);
    const points = slice.map((iso) => {
      const doneTasks = tasks.filter((t) => t.completedAt === iso).length;
      const doneHabits = habits.filter((h) => h.completedDates.includes(iso)).length;
      const focusBlocks = focusSessions.filter((s) => s.completedAt.startsWith(iso)).length;
      return {
        iso,
        label: iso.slice(5),
        total: doneTasks + doneHabits + focusBlocks,
        tasks: doneTasks,
        habits: doneHabits,
        focus: focusBlocks,
      };
    });
    const max = Math.max(1, ...points.map((p) => p.total));
    return { points, max };
  }, [timeframe, daysWindow, todayISO, tasks, habits, focusSessions]);

  const categoryDistribution = useMemo(() => {
    const map = new Map<string, number>();
    tasks.forEach((t) => {
      map.set(t.category || 'Uncategorized', (map.get(t.category || 'Uncategorized') ?? 0) + 1);
    });
    const entries = Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
    const total = Math.max(1, tasks.length);
    return entries.map(([cat, count]) => ({
      category: cat,
      count,
      pct: Math.round((count / total) * 100),
    }));
  }, [tasks]);

  if (!hasEnoughData) {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold tracking-tight">Analytics & Insights</h2>
        <EmptyState
          icon={<BarChart3 className="w-5 h-5" />}
          title="No activity data recorded yet"
          description="Analytics are calculated strictly from your real tasks, habits, goals, and focus sessions. Add a task or log a habit to unlock insights."
          actionLabel="Go to My Tasks"
          onAction={() => setActiveSection('tasks')}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Analytics & Insights</h2>
          <p className="text-sm mt-0.5" style={{ color: 'var(--lifeos-muted)' }}>
            Real-time metrics computed directly from your tasks, habits, goals, and focus sessions.
          </p>
        </div>

        <div
          className="inline-flex p-1 rounded-lg self-start"
          style={{ backgroundColor: 'var(--lifeos-hover)', border: '1px solid var(--lifeos-border)' }}
        >
          {(['daily', 'weekly', 'monthly'] as const).map((tf) => (
            <button
              key={tf}
              type="button"
              onClick={() => setTimeframe(tf)}
              className="px-3 py-1.5 text-xs font-medium capitalize rounded cursor-pointer"
              style={{
                backgroundColor: timeframe === tf ? 'var(--lifeos-card)' : 'transparent',
                color: timeframe === tf ? 'var(--lifeos-text)' : 'var(--lifeos-muted)',
              }}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      {/* 4 Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="lifeos-card">
          <div className="text-xs" style={{ color: 'var(--lifeos-muted)' }}>Task Completion Rate</div>
          <div className="text-2xl font-bold tabular-nums mt-1">{taskCompletionRate}%</div>
          <div className="text-xs mt-1 tabular-nums" style={{ color: 'var(--lifeos-muted)' }}>
            {tasks.filter((t) => t.status === 'done').length} of {tasks.length} tasks done
          </div>
        </div>
        <div className="lifeos-card">
          <div className="text-xs" style={{ color: 'var(--lifeos-muted)' }}>Habit Consistency</div>
          <div className="text-2xl font-bold tabular-nums mt-1">{habitConsistency}%</div>
          <div className="text-xs mt-1 tabular-nums" style={{ color: 'var(--lifeos-muted)' }}>
            Across {habits.length} tracked habits
          </div>
        </div>
        <div className="lifeos-card">
          <div className="text-xs" style={{ color: 'var(--lifeos-muted)' }}>Focus Time Logged</div>
          <div className="text-2xl font-bold tabular-nums mt-1">{focusMinutesInRange} min</div>
          <div className="text-xs mt-1 tabular-nums" style={{ color: 'var(--lifeos-muted)' }}>
            {(focusMinutesInRange / 60).toFixed(1)} hours in selected range
          </div>
        </div>
        <div className="lifeos-card">
          <div className="text-xs" style={{ color: 'var(--lifeos-muted)' }}>Average Goal Progress</div>
          <div className="text-2xl font-bold tabular-nums mt-1">{goalCompletionRate}%</div>
          <div className="text-xs mt-1 tabular-nums" style={{ color: 'var(--lifeos-muted)' }}>
            {goals.filter((g) => g.status === 'completed').length} of {goals.length} goals achieved
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Productivity Trend SVG Chart */}
        <div className="lg:col-span-7 lifeos-card space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold">Productivity Trend</h3>
              <p className="text-xs" style={{ color: 'var(--lifeos-muted)' }}>
                Combined completed tasks, habit check-ins, and focus sessions per day
              </p>
            </div>
          </div>

          <div className="h-52 flex items-end justify-between gap-2 pt-4">
            {trendSeries.points.map((pt) => {
              const hPct = Math.max(6, Math.round((pt.total / trendSeries.max) * 100));
              return (
                <div key={pt.iso} className="flex-1 flex flex-col items-center justify-end h-full gap-1.5 min-w-0">
                  <span className="text-[11px] font-mono-tabular" style={{ color: 'var(--lifeos-muted)' }}>
                    {pt.total}
                  </span>
                  <div
                    className="w-full max-w-[34px] rounded-t transition-all duration-300"
                    style={{
                      height: `${hPct}%`,
                      backgroundColor: pt.iso === todayISO ? 'var(--lifeos-accent)' : 'var(--lifeos-secondary)',
                      opacity: pt.iso === todayISO ? 1 : 0.65,
                    }}
                    title={`${pt.iso}: ${pt.tasks} tasks, ${pt.habits} habits, ${pt.focus} focus sessions`}
                  />
                  <span className="text-[10px] font-mono-tabular truncate max-w-full" style={{ color: 'var(--lifeos-muted)' }}>
                    {pt.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Category Time/Task Distribution */}
        <div className="lg:col-span-5 lifeos-card space-y-4">
          <div>
            <h3 className="text-sm font-semibold">Task Distribution by Category</h3>
            <p className="text-xs" style={{ color: 'var(--lifeos-muted)' }}>
              Proportion of your workload across life domains
            </p>
          </div>

          {categoryDistribution.length === 0 ? (
            <p className="text-xs py-8 text-center" style={{ color: 'var(--lifeos-muted)' }}>
              Add tasks with categories to view distribution.
            </p>
          ) : (
            <div className="space-y-3">
              {categoryDistribution.map((row) => (
                <div key={row.category} className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="font-medium">{row.category}</span>
                    <span className="font-mono-tabular" style={{ color: 'var(--lifeos-muted)' }}>
                      {row.count} ({row.pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--lifeos-hover)' }}>
                    <div
                      className="h-full"
                      style={{ width: `${row.pct}%`, backgroundColor: 'var(--lifeos-accent)' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
