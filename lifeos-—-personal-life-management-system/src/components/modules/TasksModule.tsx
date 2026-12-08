import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar as CalendarIcon,
  CheckCircle2,
  Circle,
  Edit3,
  GripVertical,
  LayoutGrid,
  List,
  Plus,
  Rows3,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { useLifeOS } from '../../context/LifeOSContext';
import { formatDateISO } from '../../data/demoData';
import { Priority, Subtask, Task, TaskStatus } from '../../types/lifeos';
import { Button, ConfirmDialog, EmptyState, Modal, PriorityLabel } from '../ui/ThemeComponents';

type TaskViewMode = 'list' | 'board' | 'calendar' | 'compact';
type SortMode = 'smart' | 'priority' | 'dueDate' | 'manual';

const PRIORITY_WEIGHT: Record<Priority, number> = {
  urgent: 4,
  high: 3,
  medium: 2,
  low: 1,
};

export const TasksModule: React.FC = () => {
  const { tasks, projects, addTask, updateTask, deleteTask, toggleTaskDone, reorderTasks } = useLifeOS();
  const todayISO = formatDateISO(new Date());

  const [view, setView] = useState<TaskViewMode>('list');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | TaskStatus | 'overdue'>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | Priority>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortMode>('smart');
  const [quickTitle, setQuickTitle] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [category, setCategory] = useState('Work');
  const [tagsText, setTagsText] = useState('');
  const [dueDate, setDueDate] = useState(todayISO);
  const [dueTime, setDueTime] = useState('');
  const [reminder, setReminder] = useState('');
  const [inMyDay, setInMyDay] = useState(false);
  const [projectId, setProjectId] = useState('');
  const [subtasks, setSubtasks] = useState<Subtask[]>([]);
  const [newSubtask, setNewSubtask] = useState('');
  const [formError, setFormError] = useState('');

  const categories = useMemo(() => {
    const set = new Set(['Work', 'Personal', 'Design', 'Study', 'Health', 'Finance']);
    tasks.forEach((t) => t.category && set.add(t.category));
    return Array.from(set);
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = tasks.filter((t) => {
      if (q) {
        const matches =
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          t.tags.some((tag) => tag.toLowerCase().includes(q));
        if (!matches) return false;
      }
      if (statusFilter === 'overdue') {
        if (!(t.status !== 'done' && t.dueDate && t.dueDate < todayISO)) return false;
      } else if (statusFilter !== 'all' && t.status !== statusFilter) {
        return false;
      }
      if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
      if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'manual') return a.order - b.order;
      if (sortBy === 'priority') return PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
      if (sortBy === 'dueDate') return (a.dueDate ?? '9999-99-99').localeCompare(b.dueDate ?? '9999-99-99');
      // Smart sort: undone first, overdue first, high priority, then due date
      if ((a.status === 'done') !== (b.status === 'done')) return a.status === 'done' ? 1 : -1;
      const aOver = Boolean(a.dueDate && a.dueDate < todayISO && a.status !== 'done');
      const bOver = Boolean(b.dueDate && b.dueDate < todayISO && b.status !== 'done');
      if (aOver !== bOver) return aOver ? -1 : 1;
      const pDiff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
      if (pDiff !== 0) return pDiff;
      return (a.dueDate ?? '9999-99-99').localeCompare(b.dueDate ?? '9999-99-99');
    });
  }, [tasks, search, statusFilter, priorityFilter, categoryFilter, sortBy, todayISO]);

  const doneCount = tasks.filter((t) => t.status === 'done').length;
  const overdueCount = tasks.filter((t) => t.status !== 'done' && t.dueDate && t.dueDate < todayISO).length;
  const progressPct = tasks.length === 0 ? 0 : Math.round((doneCount / tasks.length) * 100);

  const openCreateModal = () => {
    setEditingTask(null);
    setTitle('');
    setDescription('');
    setPriority('medium');
    setStatus('todo');
    setCategory('Work');
    setTagsText('');
    setDueDate(todayISO);
    setDueTime('');
    setReminder('');
    setInMyDay(true);
    setProjectId('');
    setSubtasks([]);
    setNewSubtask('');
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (t: Task) => {
    setEditingTask(t);
    setTitle(t.title);
    setDescription(t.description);
    setPriority(t.priority);
    setStatus(t.status);
    setCategory(t.category);
    setTagsText(t.tags.join(', '));
    setDueDate(t.dueDate ?? '');
    setDueTime(t.dueTime ?? '');
    setReminder(t.reminder ?? '');
    setInMyDay(t.inMyDay);
    setProjectId(t.projectId ?? '');
    setSubtasks(t.subtasks);
    setNewSubtask('');
    setFormError('');
    setModalOpen(true);
  };

  const handleSaveTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('Please enter a task title.');
      return;
    }
    const tags = tagsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      title: title.trim(),
      description: description.trim(),
      priority,
      status,
      category: category.trim() || 'Personal',
      tags,
      dueDate: dueDate || undefined,
      dueTime: dueTime || undefined,
      reminder: reminder || undefined,
      inMyDay,
      projectId: projectId || undefined,
      subtasks,
      completedAt: status === 'done' ? editingTask?.completedAt ?? todayISO : undefined,
    };

    if (editingTask) {
      updateTask(editingTask.id, payload);
    } else {
      addTask(payload);
    }
    setModalOpen(false);
  };

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    addTask({
      title: quickTitle.trim(),
      description: '',
      status: 'todo',
      priority: 'medium',
      category: 'Personal',
      tags: [],
      dueDate: todayISO,
      inMyDay: true,
      subtasks: [],
    });
    setQuickTitle('');
  };

  const addSubtaskToForm = () => {
    if (!newSubtask.trim()) return;
    setSubtasks((prev) => [
      ...prev,
      { id: `st-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`, title: newSubtask.trim(), completed: false },
    ]);
    setNewSubtask('');
  };

  const handleDropOnTask = (targetId: string) => {
    if (!draggedTaskId || draggedTaskId === targetId) return;
    const ids = filteredTasks.map((t) => t.id);
    const fromIdx = ids.indexOf(draggedTaskId);
    const toIdx = ids.indexOf(targetId);
    if (fromIdx < 0 || toIdx < 0) return;
    const copy = [...ids];
    const [moved] = copy.splice(fromIdx, 1);
    copy.splice(toIdx, 0, moved);
    setSortBy('manual');
    reorderTasks(copy);
    setDraggedTaskId(null);
  };

  const handleDropOnColumn = (targetStatus: TaskStatus) => {
    if (!draggedTaskId) return;
    updateTask(draggedTaskId, {
      status: targetStatus,
      completedAt: targetStatus === 'done' ? todayISO : undefined,
    });
    setDraggedTaskId(null);
  };

  // Calendar grouping for Calendar View
  const tasksByDate = useMemo(() => {
    const map = new Map<string, Task[]>();
    filteredTasks.forEach((t) => {
      const key = t.dueDate ?? 'Unscheduled';
      const arr = map.get(key) ?? [];
      arr.push(t);
      map.set(key, arr);
    });
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [filteredTasks]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Smart Task Manager</h2>
          <p className="text-sm mt-0.5 tabular-nums" style={{ color: 'var(--lifeos-muted)' }}>
            {doneCount} of {tasks.length} completed ({progressPct}%)
            {overdueCount > 0 && (
              <span style={{ color: 'var(--lifeos-error)' }}> · {overdueCount} overdue</span>
            )}
          </p>
        </div>
        <Button onClick={openCreateModal}>
          <Plus className="w-4 h-4" />
          New Task
        </Button>
      </div>

      {/* Progress & Quick Add Bar */}
      <div className="lifeos-card space-y-4">
        <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--lifeos-hover)' }}>
          <div
            className="h-full transition-all duration-300"
            style={{ width: `${progressPct}%`, backgroundColor: 'var(--lifeos-accent)' }}
          />
        </div>

        <form onSubmit={handleQuickAdd} className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={quickTitle}
            onChange={(e) => setQuickTitle(e.target.value)}
            placeholder="Quick-add a task for today and press Enter..."
            aria-label="Quick add task"
            className="flex-1 px-3.5 py-2 text-sm"
            style={{
              backgroundColor: 'var(--lifeos-bg)',
              border: '1px solid var(--lifeos-border)',
              borderRadius: 'calc(var(--lifeos-radius) - 2px)',
            }}
          />
          <Button type="submit" variant="secondary">
            <Plus className="w-4 h-4" />
            Quick Add
          </Button>
        </form>

        {/* Search, Filters & View Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2" style={{ borderTop: '1px solid var(--lifeos-border)' }}>
          <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[240px]">
            <div className="relative flex-1 min-w-[180px] max-w-xs">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--lifeos-muted)' }} />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tasks or tags..."
                aria-label="Search tasks"
                className="w-full pl-8 pr-3 py-1.5 text-xs"
                style={{
                  backgroundColor: 'var(--lifeos-bg)',
                  border: '1px solid var(--lifeos-border)',
                  borderRadius: '6px',
                }}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
              aria-label="Filter by status"
              className="px-2.5 py-1.5 text-xs"
              style={{
                backgroundColor: 'var(--lifeos-bg)',
                border: '1px solid var(--lifeos-border)',
                borderRadius: '6px',
              }}
            >
              <option value="all">All Statuses</option>
              <option value="todo">To Do</option>
              <option value="in-progress">In Progress</option>
              <option value="done">Completed</option>
              <option value="overdue">Overdue</option>
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as typeof priorityFilter)}
              aria-label="Filter by priority"
              className="px-2.5 py-1.5 text-xs"
              style={{
                backgroundColor: 'var(--lifeos-bg)',
                border: '1px solid var(--lifeos-border)',
                borderRadius: '6px',
              }}
            >
              <option value="all">All Priorities</option>
              <option value="urgent">Urgent</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
              className="px-2.5 py-1.5 text-xs"
              style={{
                backgroundColor: 'var(--lifeos-bg)',
                border: '1px solid var(--lifeos-border)',
                borderRadius: '6px',
              }}
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortMode)}
              aria-label="Sort tasks"
              className="px-2.5 py-1.5 text-xs"
              style={{
                backgroundColor: 'var(--lifeos-bg)',
                border: '1px solid var(--lifeos-border)',
                borderRadius: '6px',
              }}
            >
              <option value="smart">Smart Sort</option>
              <option value="priority">Highest Priority</option>
              <option value="dueDate">Due Date</option>
              <option value="manual">Manual Drag Order</option>
            </select>
          </div>

          {/* 4 View Modes */}
          <div
            className="inline-flex p-1 rounded-lg shrink-0"
            style={{ backgroundColor: 'var(--lifeos-hover)', border: '1px solid var(--lifeos-border)' }}
          >
            {(
              [
                { id: 'list', label: 'List', icon: List },
                { id: 'board', label: 'Board', icon: LayoutGrid },
                { id: 'calendar', label: 'Calendar', icon: CalendarIcon },
                { id: 'compact', label: 'Compact', icon: Rows3 },
              ] as { id: TaskViewMode; label: string; icon: React.FC<{ className?: string }> }[]
            ).map((v) => {
              const Icon = v.icon;
              const active = view === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setView(v.id)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--lifeos-card)' : 'transparent',
                    color: active ? 'var(--lifeos-text)' : 'var(--lifeos-muted)',
                  }}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{v.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Empty State */}
      {filteredTasks.length === 0 ? (
        <EmptyState
          icon={<Circle className="w-5 h-5" />}
          title="No matching tasks"
          description="Try clearing a filter or create a new task to organize your day."
          actionLabel="Create Task"
          onAction={openCreateModal}
        />
      ) : view === 'list' ? (
        /* LIST VIEW (with drag-and-drop reorder) */
        <div className="lifeos-card divide-y p-0 overflow-hidden" style={{ borderColor: 'var(--lifeos-border)' }}>
          {filteredTasks.map((task) => {
            const done = task.status === 'done';
            const overdue = !done && Boolean(task.dueDate && task.dueDate < todayISO);
            const completedSub = task.subtasks.filter((s) => s.completed).length;

            return (
              <div
                key={task.id}
                draggable
                onDragStart={() => setDraggedTaskId(task.id)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDropOnTask(task.id)}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors"
                style={{ borderColor: 'var(--lifeos-border)' }}
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <GripVertical
                    className="w-4 h-4 mt-1 shrink-0 cursor-grab hidden sm:block"
                    style={{ color: 'var(--lifeos-muted)' }}
                  />
                  <button
                    type="button"
                    onClick={() => toggleTaskDone(task.id)}
                    aria-label={done ? `Mark ${task.title} incomplete` : `Mark ${task.title} complete`}
                    className="mt-0.5 shrink-0 cursor-pointer"
                  >
                    {done ? (
                      <CheckCircle2 className="w-5 h-5" style={{ color: 'var(--lifeos-success)' }} />
                    ) : (
                      <Circle className="w-5 h-5" style={{ color: 'var(--lifeos-muted)' }} />
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`text-sm font-medium ${done ? 'line-through opacity-60' : ''}`}>
                        {task.title}
                      </span>
                      {overdue && (
                        <span
                          className="inline-flex items-center gap-1 text-xs font-semibold"
                          style={{ color: 'var(--lifeos-error)' }}
                        >
                          <AlertTriangle className="w-3.5 h-3.5" />
                          Overdue
                        </span>
                      )}
                    </div>
                    {task.description && (
                      <p className="text-xs mt-0.5 line-clamp-1" style={{ color: 'var(--lifeos-muted)' }}>
                        {task.description}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-2 text-xs mt-1.5" style={{ color: 'var(--lifeos-muted)' }}>
                      <span>{task.category}</span>
                      {task.dueDate && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            Due {task.dueDate === todayISO ? 'Today' : task.dueDate}
                            {task.dueTime ? ` at ${task.dueTime}` : ''}
                          </span>
                        </>
                      )}
                      {task.subtasks.length > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {completedSub}/{task.subtasks.length} subtasks
                          </span>
                        </>
                      )}
                      {task.tags.length > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{task.tags.map((tg) => `#${tg}`).join(' ')}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                  <PriorityLabel priority={task.priority} />
                  <button
                    type="button"
                    onClick={() => updateTask(task.id, { inMyDay: !task.inMyDay })}
                    aria-label={task.inMyDay ? 'Remove from My Day' : 'Add to My Day'}
                    title={task.inMyDay ? 'Pinned to My Day' : 'Pin to My Day'}
                    className="p-1.5 rounded cursor-pointer"
                    style={{ color: task.inMyDay ? 'var(--lifeos-warning)' : 'var(--lifeos-muted)' }}
                  >
                    <Star className="w-4 h-4" fill={task.inMyDay ? 'currentColor' : 'none'} />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(task)}
                    aria-label={`Edit ${task.title}`}
                    className="p-1.5 rounded cursor-pointer"
                    style={{ color: 'var(--lifeos-muted)' }}
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteId(task.id)}
                    aria-label={`Delete ${task.title}`}
                    className="p-1.5 rounded cursor-pointer"
                    style={{ color: 'var(--lifeos-error)' }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : view === 'board' ? (
        /* BOARD VIEW (Drag & drop across To Do, In Progress, Done) */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {(
            [
              { id: 'todo', label: 'To Do' },
              { id: 'in-progress', label: 'In Progress' },
              { id: 'done', label: 'Completed' },
            ] as { id: TaskStatus; label: string }[]
          ).map((col) => {
            const colTasks = filteredTasks.filter((t) => t.status === col.id);
            return (
              <div
                key={col.id}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDropOnColumn(col.id)}
                className="lifeos-card space-y-3 min-h-[320px]"
                style={{ backgroundColor: 'var(--lifeos-hover)' }}
              >
                <div className="flex items-center justify-between pb-2" style={{ borderBottom: '1px solid var(--lifeos-border)' }}>
                  <h3 className="text-sm font-semibold">{col.label}</h3>
                  <span className="text-xs font-mono-tabular" style={{ color: 'var(--lifeos-muted)' }}>
                    {colTasks.length}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {colTasks.map((task) => (
                    <div
                      key={task.id}
                      draggable
                      onDragStart={() => setDraggedTaskId(task.id)}
                      className="p-3 rounded-lg space-y-2 cursor-grab"
                      style={{
                        backgroundColor: 'var(--lifeos-card)',
                        border: '1px solid var(--lifeos-border)',
                      }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className={`text-sm font-medium ${task.status === 'done' ? 'line-through opacity-60' : ''}`}>
                          {task.title}
                        </span>
                        <button
                          type="button"
                          onClick={() => openEditModal(task)}
                          aria-label={`Edit ${task.title}`}
                          className="p-1 cursor-pointer shrink-0"
                          style={{ color: 'var(--lifeos-muted)' }}
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="flex items-center justify-between text-xs" style={{ color: 'var(--lifeos-muted)' }}>
                        <span>{task.category}</span>
                        <PriorityLabel priority={task.priority} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : view === 'calendar' ? (
        /* CALENDAR VIEW */
        <div className="space-y-4">
          {tasksByDate.map(([dateKey, items]) => (
            <div key={dateKey} className="lifeos-card space-y-2.5">
              <h3 className="text-sm font-semibold tabular-nums">
                {dateKey === todayISO ? `Today (${dateKey})` : dateKey}
              </h3>
              <div className="divide-y" style={{ borderColor: 'var(--lifeos-border)' }}>
                {items.map((task) => (
                  <div
                    key={task.id}
                    className="py-2 flex items-center justify-between gap-3"
                    style={{ borderColor: 'var(--lifeos-border)' }}
                  >
                    <button
                      type="button"
                      onClick={() => toggleTaskDone(task.id)}
                      className="flex items-center gap-2.5 text-left min-w-0 flex-1 cursor-pointer"
                    >
                      {task.status === 'done' ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--lifeos-success)' }} />
                      ) : (
                        <Circle className="w-4 h-4 shrink-0" style={{ color: 'var(--lifeos-muted)' }} />
                      )}
                      <span className={`text-sm truncate ${task.status === 'done' ? 'line-through opacity-60' : ''}`}>
                        {task.title}
                      </span>
                    </button>
                    <div className="flex items-center gap-3 shrink-0 text-xs">
                      {task.dueTime && <span className="font-mono-tabular">{task.dueTime}</span>}
                      <PriorityLabel priority={task.priority} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* COMPACT VIEW */
        <div className="lifeos-card p-0 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr style={{ borderBottom: '1px solid var(--lifeos-border)', color: 'var(--lifeos-muted)' }}>
                <th className="py-2.5 px-3 font-medium">Task</th>
                <th className="py-2.5 px-3 font-medium">Category</th>
                <th className="py-2.5 px-3 font-medium">Priority</th>
                <th className="py-2.5 px-3 font-medium">Due</th>
                <th className="py-2.5 px-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--lifeos-border)' }}>
              {filteredTasks.map((task) => (
                <tr key={task.id} style={{ borderColor: 'var(--lifeos-border)' }}>
                  <td className="py-2 px-3">
                    <button
                      type="button"
                      onClick={() => toggleTaskDone(task.id)}
                      className="flex items-center gap-2 text-left cursor-pointer"
                    >
                      {task.status === 'done' ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--lifeos-success)' }} />
                      ) : (
                        <Circle className="w-4 h-4 shrink-0" style={{ color: 'var(--lifeos-muted)' }} />
                      )}
                      <span className={task.status === 'done' ? 'line-through opacity-60' : 'font-medium'}>
                        {task.title}
                      </span>
                    </button>
                  </td>
                  <td className="py-2 px-3" style={{ color: 'var(--lifeos-muted)' }}>{task.category}</td>
                  <td className="py-2 px-3"><PriorityLabel priority={task.priority} /></td>
                  <td className="py-2 px-3 tabular-nums" style={{ color: 'var(--lifeos-muted)' }}>{task.dueDate ?? '—'}</td>
                  <td className="py-2 px-3 text-right">
                    <button
                      type="button"
                      onClick={() => openEditModal(task)}
                      className="px-2 py-1 rounded cursor-pointer"
                      style={{ color: 'var(--lifeos-accent)' }}
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Task Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTask ? 'Edit Task' : 'Create New Task'}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSaveTask} className="space-y-4 text-xs">
          {formError && (
            <p className="p-2.5 rounded text-xs font-medium" style={{ backgroundColor: 'var(--lifeos-hover)', color: 'var(--lifeos-error)' }}>
              {formError}
            </p>
          )}

          <label className="block space-y-1">
            <span className="font-medium">Task Title *</span>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What needs to be accomplished?"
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
              placeholder="Context, links, or notes..."
              className="w-full px-3 py-2 text-sm"
              style={{
                backgroundColor: 'var(--lifeos-bg)',
                border: '1px solid var(--lifeos-border)',
                borderRadius: '6px',
              }}
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block space-y-1">
              <span className="font-medium">Priority</span>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="w-full px-2.5 py-2 text-xs"
                style={{
                  backgroundColor: 'var(--lifeos-bg)',
                  border: '1px solid var(--lifeos-border)',
                  borderRadius: '6px',
                }}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </label>

            <label className="block space-y-1">
              <span className="font-medium">Status</span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="w-full px-2.5 py-2 text-xs"
                style={{
                  backgroundColor: 'var(--lifeos-bg)',
                  border: '1px solid var(--lifeos-border)',
                  borderRadius: '6px',
                }}
              >
                <option value="todo">To Do</option>
                <option value="in-progress">In Progress</option>
                <option value="done">Completed</option>
              </select>
            </label>

            <label className="block space-y-1">
              <span className="font-medium">Category</span>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                list="lifeos-categories"
                className="w-full px-2.5 py-2 text-xs"
                style={{
                  backgroundColor: 'var(--lifeos-bg)',
                  border: '1px solid var(--lifeos-border)',
                  borderRadius: '6px',
                }}
              />
              <datalist id="lifeos-categories">
                {categories.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block space-y-1">
              <span className="font-medium">Due Date</span>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-2.5 py-2 text-xs"
                style={{
                  backgroundColor: 'var(--lifeos-bg)',
                  border: '1px solid var(--lifeos-border)',
                  borderRadius: '6px',
                }}
              />
            </label>
            <label className="block space-y-1">
              <span className="font-medium">Due Time</span>
              <input
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className="w-full px-2.5 py-2 text-xs"
                style={{
                  backgroundColor: 'var(--lifeos-bg)',
                  border: '1px solid var(--lifeos-border)',
                  borderRadius: '6px',
                }}
              />
            </label>
            <label className="block space-y-1">
              <span className="font-medium">Reminder Time</span>
              <input
                type="time"
                value={reminder}
                onChange={(e) => setReminder(e.target.value)}
                className="w-full px-2.5 py-2 text-xs"
                style={{
                  backgroundColor: 'var(--lifeos-bg)',
                  border: '1px solid var(--lifeos-border)',
                  borderRadius: '6px',
                }}
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="font-medium">Tags (comma separated)</span>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="design, focus, sprint"
                className="w-full px-2.5 py-2 text-xs"
                style={{
                  backgroundColor: 'var(--lifeos-bg)',
                  border: '1px solid var(--lifeos-border)',
                  borderRadius: '6px',
                }}
              />
            </label>
            <label className="block space-y-1">
              <span className="font-medium">Project</span>
              <select
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="w-full px-2.5 py-2 text-xs"
                style={{
                  backgroundColor: 'var(--lifeos-bg)',
                  border: '1px solid var(--lifeos-border)',
                  borderRadius: '6px',
                }}
              >
                <option value="">No project</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Subtasks */}
          <div className="space-y-2 pt-2" style={{ borderTop: '1px solid var(--lifeos-border)' }}>
            <span className="font-medium block">Subtasks</span>
            <div className="flex gap-2">
              <input
                type="text"
                value={newSubtask}
                onChange={(e) => setNewSubtask(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSubtaskToForm();
                  }
                }}
                placeholder="Add a subtask..."
                className="flex-1 px-2.5 py-1.5 text-xs"
                style={{
                  backgroundColor: 'var(--lifeos-bg)',
                  border: '1px solid var(--lifeos-border)',
                  borderRadius: '6px',
                }}
              />
              <Button type="button" size="sm" variant="secondary" onClick={addSubtaskToForm}>
                Add
              </Button>
            </div>
            {subtasks.length > 0 && (
              <div className="space-y-1.5">
                {subtasks.map((st) => (
                  <div key={st.id} className="flex items-center justify-between gap-2 px-2 py-1 rounded" style={{ backgroundColor: 'var(--lifeos-hover)' }}>
                    <label className="flex items-center gap-2 flex-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={st.completed}
                        onChange={() =>
                          setSubtasks((prev) =>
                            prev.map((x) => (x.id === st.id ? { ...x, completed: !x.completed } : x))
                          )
                        }
                      />
                      <span className={st.completed ? 'line-through opacity-60' : ''}>{st.title}</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setSubtasks((prev) => prev.filter((x) => x.id !== st.id))}
                      aria-label="Remove subtask"
                      className="p-1 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={inMyDay}
              onChange={(e) => setInMyDay(e.target.checked)}
              className="w-4 h-4 accent-[var(--lifeos-accent)]"
            />
            <span>Pin to My Day planner</span>
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{editingTask ? 'Save Changes' : 'Create Task'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) deleteTask(deleteId);
        }}
        title="Delete Task"
        message="Delete this task permanently? You can also undo right after deleting."
        confirmLabel="Delete"
      />
    </div>
  );
};
