import React, { useMemo, useState } from 'react';
import { CheckCircle2, Circle, Edit3, Plus, Target, Trash2, X } from 'lucide-react';
import { useLifeOS } from '../../context/LifeOSContext';
import { addDaysISO, formatDateISO } from '../../data/demoData';
import { Goal, GoalDomain, GoalStatus, GoalTimeframe, Milestone } from '../../types/lifeos';
import { Button, ConfirmDialog, EmptyState, Modal } from '../ui/ThemeComponents';

export const GoalsModule: React.FC = () => {
  const { goals, addGoal, updateGoal, deleteGoal } = useLifeOS();
  const [timeframeFilter, setTimeframeFilter] = useState<'all' | GoalTimeframe>('all');
  const [domainFilter, setDomainFilter] = useState<'all' | GoalDomain>('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [timeframe, setTimeframe] = useState<GoalTimeframe>('monthly');
  const [domain, setDomain] = useState<GoalDomain>('personal');
  const [status, setStatus] = useState<GoalStatus>('in-progress');
  const [deadline, setDeadline] = useState(() => addDaysISO(new Date(), 30));
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [newMilestone, setNewMilestone] = useState('');

  const filtered = useMemo(() => {
    return goals.filter((g) => {
      if (timeframeFilter !== 'all' && g.timeframe !== timeframeFilter) return false;
      if (domainFilter !== 'all' && g.domain !== domainFilter) return false;
      return true;
    });
  }, [goals, timeframeFilter, domainFilter]);

  const openCreate = () => {
    setEditingGoal(null);
    setTitle('');
    setDescription('');
    setTimeframe('monthly');
    setDomain('personal');
    setStatus('in-progress');
    setDeadline(addDaysISO(new Date(), 30));
    setMilestones([]);
    setNewMilestone('');
    setModalOpen(true);
  };

  const openEdit = (g: Goal) => {
    setEditingGoal(g);
    setTitle(g.title);
    setDescription(g.description);
    setTimeframe(g.timeframe);
    setDomain(g.domain);
    setStatus(g.status);
    setDeadline(g.deadline);
    setMilestones(g.milestones);
    setNewMilestone('');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const progress =
      status === 'completed'
        ? 100
        : milestones.length > 0
          ? Math.round((milestones.filter((m) => m.completed).length / milestones.length) * 100)
          : editingGoal?.progress ?? 0;

    const payload = {
      title: title.trim(),
      description: description.trim(),
      timeframe,
      domain,
      status: progress === 100 ? 'completed' : status,
      deadline,
      progress,
      milestones,
    };

    if (editingGoal) updateGoal(editingGoal.id, payload);
    else addGoal(payload);
    setModalOpen(false);
  };

  const toggleMilestoneInline = (goal: Goal, msId: string) => {
    const nextMs = goal.milestones.map((m) => (m.id === msId ? { ...m, completed: !m.completed } : m));
    const progress =
      nextMs.length > 0 ? Math.round((nextMs.filter((m) => m.completed).length / nextMs.length) * 100) : goal.progress;
    updateGoal(goal.id, {
      milestones: nextMs,
      progress,
      status: progress === 100 ? 'completed' : 'in-progress',
    });
  };

  const addMilestoneToForm = () => {
    if (!newMilestone.trim()) return;
    setMilestones((prev) => [
      ...prev,
      { id: `ms-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`, title: newMilestone.trim(), completed: false },
    ]);
    setNewMilestone('');
  };

  const todayISO = formatDateISO(new Date());
  const completedCount = goals.filter((g) => g.status === 'completed').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Goals & Milestones</h2>
          <p className="text-sm mt-0.5 tabular-nums" style={{ color: 'var(--lifeos-muted)' }}>
            {completedCount} completed · {goals.filter((g) => g.status === 'in-progress').length} active goals
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4" /> New Goal
        </Button>
      </div>

      {/* Filters */}
      <div className="lifeos-card flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(['all', 'daily', 'weekly', 'monthly', 'yearly'] as const).map((tf) => (
            <button
              key={tf}
              type="button"
              onClick={() => setTimeframeFilter(tf)}
              className="px-3 py-1.5 text-xs font-medium capitalize rounded cursor-pointer"
              style={{
                backgroundColor: timeframeFilter === tf ? 'var(--lifeos-button)' : 'var(--lifeos-hover)',
                color: timeframeFilter === tf ? 'var(--lifeos-button-text)' : 'var(--lifeos-text)',
                border: '1px solid var(--lifeos-border)',
              }}
            >
              {tf === 'all' ? 'All Timeframes' : tf}
            </button>
          ))}
        </div>
        <div className="flex gap-1.5">
          {(['all', 'personal', 'professional'] as const).map((dom) => (
            <button
              key={dom}
              type="button"
              onClick={() => setDomainFilter(dom)}
              className="px-3 py-1.5 text-xs font-medium capitalize rounded cursor-pointer"
              style={{
                backgroundColor: domainFilter === dom ? 'var(--lifeos-highlight)' : 'transparent',
                color: domainFilter === dom ? 'var(--lifeos-accent)' : 'var(--lifeos-muted)',
                border: '1px solid var(--lifeos-border)',
              }}
            >
              {dom === 'all' ? 'Personal & Professional' : dom}
            </button>
          ))}
        </div>
      </div>

      {/* Goals Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<Target className="w-5 h-5" />}
          title="No goals matching filters"
          description="Set a daily, weekly, monthly, or yearly goal with trackable milestones."
          actionLabel="Create Goal"
          onAction={openCreate}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filtered.map((goal) => {
            const overdue = goal.status !== 'completed' && goal.deadline < todayISO;
            return (
              <div key={goal.id} className="lifeos-card flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs capitalize" style={{ color: 'var(--lifeos-muted)' }}>
                        {goal.timeframe} · {goal.domain} ·{' '}
                        <span
                          style={{
                            color:
                              goal.status === 'completed'
                                ? 'var(--lifeos-success)'
                                : overdue
                                  ? 'var(--lifeos-error)'
                                  : 'var(--lifeos-accent)',
                          }}
                        >
                          {goal.status === 'completed' ? 'Completed' : overdue ? 'Past Deadline' : goal.status.replace('-', ' ')}
                        </span>
                      </div>
                      <h3 className="text-base font-semibold mt-1">{goal.title}</h3>
                      {goal.description && (
                        <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--lifeos-muted)' }}>
                          {goal.description}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEdit(goal)}
                        aria-label={`Edit ${goal.title}`}
                        className="p-1.5 rounded cursor-pointer"
                        style={{ color: 'var(--lifeos-muted)' }}
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteId(goal.id)}
                        aria-label={`Delete ${goal.title}`}
                        className="p-1.5 rounded cursor-pointer"
                        style={{ color: 'var(--lifeos-error)' }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs tabular-nums">
                      <span style={{ color: 'var(--lifeos-muted)' }}>Due {goal.deadline}</span>
                      <span className="font-semibold">{goal.progress}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--lifeos-hover)' }}>
                      <div
                        className="h-full transition-all duration-300"
                        style={{
                          width: `${goal.progress}%`,
                          backgroundColor: goal.status === 'completed' ? 'var(--lifeos-success)' : 'var(--lifeos-accent)',
                        }}
                      />
                    </div>
                  </div>

                  {/* Milestones */}
                  {goal.milestones.length > 0 && (
                    <div className="space-y-1.5 pt-2" style={{ borderTop: '1px solid var(--lifeos-border)' }}>
                      {goal.milestones.map((ms) => (
                        <button
                          key={ms.id}
                          type="button"
                          onClick={() => toggleMilestoneInline(goal, ms.id)}
                          className="w-full flex items-center gap-2 text-left text-xs py-1 cursor-pointer"
                        >
                          {ms.completed ? (
                            <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--lifeos-success)' }} />
                          ) : (
                            <Circle className="w-4 h-4 shrink-0" style={{ color: 'var(--lifeos-muted)' }} />
                          )}
                          <span className={ms.completed ? 'line-through opacity-60' : ''}>{ms.title}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {goal.milestones.length === 0 && (
                  <div className="flex items-center gap-3 pt-2" style={{ borderTop: '1px solid var(--lifeos-border)' }}>
                    <span className="text-xs" style={{ color: 'var(--lifeos-muted)' }}>Progress:</span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={goal.progress}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        updateGoal(goal.id, {
                          progress: val,
                          status: val === 100 ? 'completed' : 'in-progress',
                        });
                      }}
                      className="flex-1 accent-[var(--lifeos-accent)]"
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Goal Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingGoal ? 'Edit Goal' : 'Create New Goal'}
      >
        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <label className="block space-y-1">
            <span className="font-medium">Goal Title *</span>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Launch Portfolio Website"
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
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <label className="block space-y-1">
              <span className="font-medium">Timeframe</span>
              <select
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value as GoalTimeframe)}
                className="w-full px-2 py-2"
                style={{
                  backgroundColor: 'var(--lifeos-bg)',
                  border: '1px solid var(--lifeos-border)',
                  borderRadius: '6px',
                }}
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
              </select>
            </label>
            <label className="block space-y-1">
              <span className="font-medium">Domain</span>
              <select
                value={domain}
                onChange={(e) => setDomain(e.target.value as GoalDomain)}
                className="w-full px-2 py-2"
                style={{
                  backgroundColor: 'var(--lifeos-bg)',
                  border: '1px solid var(--lifeos-border)',
                  borderRadius: '6px',
                }}
              >
                <option value="personal">Personal</option>
                <option value="professional">Professional</option>
              </select>
            </label>
            <label className="block space-y-1">
              <span className="font-medium">Status</span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as GoalStatus)}
                className="w-full px-2 py-2"
                style={{
                  backgroundColor: 'var(--lifeos-bg)',
                  border: '1px solid var(--lifeos-border)',
                  borderRadius: '6px',
                }}
              >
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="paused">Paused</option>
              </select>
            </label>
            <label className="block space-y-1">
              <span className="font-medium">Deadline</span>
              <input
                type="date"
                required
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-2 py-2"
                style={{
                  backgroundColor: 'var(--lifeos-bg)',
                  border: '1px solid var(--lifeos-border)',
                  borderRadius: '6px',
                }}
              />
            </label>
          </div>

          <div className="space-y-2 pt-2" style={{ borderTop: '1px solid var(--lifeos-border)' }}>
            <span className="font-medium block">Milestones</span>
            <div className="flex gap-2">
              <input
                type="text"
                value={newMilestone}
                onChange={(e) => setNewMilestone(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addMilestoneToForm();
                  }
                }}
                placeholder="Add milestone..."
                className="flex-1 px-2.5 py-1.5"
                style={{
                  backgroundColor: 'var(--lifeos-bg)',
                  border: '1px solid var(--lifeos-border)',
                  borderRadius: '6px',
                }}
              />
              <Button type="button" size="sm" variant="secondary" onClick={addMilestoneToForm}>
                Add
              </Button>
            </div>
            {milestones.map((ms) => (
              <div key={ms.id} className="flex items-center justify-between gap-2 px-2 py-1 rounded" style={{ backgroundColor: 'var(--lifeos-hover)' }}>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ms.completed}
                    onChange={() =>
                      setMilestones((prev) =>
                        prev.map((m) => (m.id === ms.id ? { ...m, completed: !m.completed } : m))
                      )
                    }
                  />
                  <span>{ms.title}</span>
                </label>
                <button
                  type="button"
                  onClick={() => setMilestones((prev) => prev.filter((m) => m.id !== ms.id))}
                  className="p-1 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{editingGoal ? 'Save Goal' : 'Create Goal'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) deleteGoal(deleteId);
        }}
        title="Delete Goal"
        message="Delete this goal and its milestones?"
        confirmLabel="Delete"
      />
    </div>
  );
};
