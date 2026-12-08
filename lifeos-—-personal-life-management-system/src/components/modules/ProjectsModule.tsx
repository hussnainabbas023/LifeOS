import React, { useMemo, useState } from 'react';
import { CheckCircle2, Circle, Edit3, FolderKanban, Plus, Trash2 } from 'lucide-react';
import { useLifeOS } from '../../context/LifeOSContext';
import { addDaysISO, formatDateISO } from '../../data/demoData';
import { Project, ProjectStatus } from '../../types/lifeos';
import { Button, ConfirmDialog, EmptyState, Modal } from '../ui/ThemeComponents';

export const ProjectsModule: React.FC = () => {
  const { projects, tasks, addProject, updateProject, deleteProject, addTask, toggleTaskDone } = useLifeOS();
  const todayISO = formatDateISO(new Date());

  const [statusFilter, setStatusFilter] = useState<'all' | ProjectStatus>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProj, setEditingProj] = useState<Project | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [inlineTaskMap, setInlineTaskMap] = useState<Record<string, string>>({});

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<ProjectStatus>('active');
  const [startDate, setStartDate] = useState(todayISO);
  const [deadline, setDeadline] = useState(addDaysISO(new Date(), 30));
  const [color, setColor] = useState('#2563eb');

  const filtered = useMemo(() => {
    if (statusFilter === 'all') return projects;
    return projects.filter((p) => p.status === statusFilter);
  }, [projects, statusFilter]);

  const openCreate = () => {
    setEditingProj(null);
    setName('');
    setDescription('');
    setStatus('active');
    setStartDate(todayISO);
    setDeadline(addDaysISO(new Date(), 30));
    setColor('#2563eb');
    setModalOpen(true);
  };

  const openEdit = (p: Project) => {
    setEditingProj(p);
    setName(p.name);
    setDescription(p.description);
    setStatus(p.status);
    setStartDate(p.startDate);
    setDeadline(p.deadline);
    setColor(p.color);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const payload = {
      name: name.trim(),
      description: description.trim(),
      status,
      startDate,
      deadline,
      color,
    };
    if (editingProj) updateProject(editingProj.id, payload);
    else addProject(payload);
    setModalOpen(false);
  };

  const handleAddProjectTask = (projectId: string) => {
    const title = (inlineTaskMap[projectId] ?? '').trim();
    if (!title) return;
    addTask({
      title,
      description: '',
      status: 'todo',
      priority: 'medium',
      category: 'Work',
      tags: [],
      dueDate: todayISO,
      inMyDay: false,
      projectId,
      subtasks: [],
    });
    setInlineTaskMap((prev) => ({ ...prev, [projectId]: '' }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Projects Manager</h2>
          <p className="text-sm mt-0.5 tabular-nums" style={{ color: 'var(--lifeos-muted)' }}>
            {projects.length} projects · Organize multi-step initiatives, tasks, and delivery timelines
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4" /> New Project
        </Button>
      </div>

      {/* Status Filter */}
      <div className="flex flex-wrap gap-1.5">
        {(['all', 'planning', 'active', 'on-hold', 'completed'] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className="px-3 py-1.5 text-xs font-medium capitalize rounded cursor-pointer"
            style={{
              backgroundColor: statusFilter === st ? 'var(--lifeos-button)' : 'var(--lifeos-card)',
              color: statusFilter === st ? 'var(--lifeos-button-text)' : 'var(--lifeos-text)',
              border: '1px solid var(--lifeos-border)',
            }}
          >
            {st.replace('-', ' ')}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<FolderKanban className="w-5 h-5" />}
          title="No projects in this status"
          description="Create a project to group related tasks and track progress toward a deadline."
          actionLabel="Create Project"
          onAction={openCreate}
        />
      ) : (
        <div className="space-y-5">
          {filtered.map((proj) => {
            const projTasks = tasks.filter((t) => t.projectId === proj.id);
            const doneCount = projTasks.filter((t) => t.status === 'done').length;
            const progress = projTasks.length === 0 ? 0 : Math.round((doneCount / projTasks.length) * 100);

            return (
              <div key={proj.id} className="lifeos-card space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-sm shrink-0" style={{ backgroundColor: proj.color }} />
                      <h3 className="text-base font-semibold">{proj.name}</h3>
                    </div>
                    {proj.description && (
                      <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--lifeos-muted)' }}>
                        {proj.description}
                      </p>
                    )}
                    <div className="text-xs mt-1.5 capitalize tabular-nums" style={{ color: 'var(--lifeos-muted)' }}>
                      Status: {proj.status.replace('-', ' ')} · Timeline: {proj.startDate} → {proj.deadline}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      value={proj.status}
                      onChange={(e) => updateProject(proj.id, { status: e.target.value as ProjectStatus })}
                      aria-label={`Status for ${proj.name}`}
                      className="px-2.5 py-1 text-xs rounded"
                      style={{
                        backgroundColor: 'var(--lifeos-hover)',
                        border: '1px solid var(--lifeos-border)',
                      }}
                    >
                      <option value="planning">Planning</option>
                      <option value="active">Active</option>
                      <option value="on-hold">On Hold</option>
                      <option value="completed">Completed</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => openEdit(proj)}
                      aria-label={`Edit ${proj.name}`}
                      className="p-1.5 rounded cursor-pointer"
                      style={{ color: 'var(--lifeos-muted)' }}
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteId(proj.id)}
                      aria-label={`Delete ${proj.name}`}
                      className="p-1.5 rounded cursor-pointer"
                      style={{ color: 'var(--lifeos-error)' }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Progress */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs tabular-nums">
                    <span style={{ color: 'var(--lifeos-muted)' }}>
                      {doneCount} of {projTasks.length} tasks completed
                    </span>
                    <span className="font-semibold">{progress}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--lifeos-hover)' }}>
                    <div
                      className="h-full transition-all duration-300"
                      style={{ width: `${progress}%`, backgroundColor: proj.color }}
                    />
                  </div>
                </div>

                {/* Linked Project Tasks */}
                <div className="space-y-2 pt-2" style={{ borderTop: '1px solid var(--lifeos-border)' }}>
                  {projTasks.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => toggleTaskDone(t.id)}
                      className="w-full flex items-center justify-between gap-2 text-left text-xs py-1 cursor-pointer"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        {t.status === 'done' ? (
                          <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--lifeos-success)' }} />
                        ) : (
                          <Circle className="w-4 h-4 shrink-0" style={{ color: 'var(--lifeos-muted)' }} />
                        )}
                        <span className={t.status === 'done' ? 'line-through opacity-60 truncate' : 'truncate'}>
                          {t.title}
                        </span>
                      </span>
                      <span className="shrink-0 tabular-nums" style={{ color: 'var(--lifeos-muted)' }}>
                        {t.dueDate ?? '—'}
                      </span>
                    </button>
                  ))}

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleAddProjectTask(proj.id);
                    }}
                    className="flex gap-2 pt-1"
                  >
                    <input
                      type="text"
                      value={inlineTaskMap[proj.id] ?? ''}
                      onChange={(e) =>
                        setInlineTaskMap((prev) => ({ ...prev, [proj.id]: e.target.value }))
                      }
                      placeholder="Add a task to this project..."
                      className="flex-1 px-2.5 py-1.5 text-xs"
                      style={{
                        backgroundColor: 'var(--lifeos-bg)',
                        border: '1px solid var(--lifeos-border)',
                        borderRadius: '6px',
                      }}
                    />
                    <Button type="submit" size="sm" variant="secondary">
                      Add Task
                    </Button>
                  </form>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingProj ? 'Edit Project' : 'Create New Project'}
      >
        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <label className="block space-y-1">
            <span className="font-medium">Project Name *</span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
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
              <span className="font-medium">Status</span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                className="w-full px-2 py-2"
                style={{
                  backgroundColor: 'var(--lifeos-bg)',
                  border: '1px solid var(--lifeos-border)',
                  borderRadius: '6px',
                }}
              >
                <option value="planning">Planning</option>
                <option value="active">Active</option>
                <option value="on-hold">On Hold</option>
                <option value="completed">Completed</option>
              </select>
            </label>
            <label className="block space-y-1">
              <span className="font-medium">Start Date</span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-2 py-2"
                style={{
                  backgroundColor: 'var(--lifeos-bg)',
                  border: '1px solid var(--lifeos-border)',
                  borderRadius: '6px',
                }}
              />
            </label>
            <label className="block space-y-1">
              <span className="font-medium">Deadline</span>
              <input
                type="date"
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
            <label className="block space-y-1">
              <span className="font-medium">Color</span>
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
            <Button type="submit">{editingProj ? 'Save Project' : 'Create Project'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) deleteProject(deleteId, false);
        }}
        title="Delete Project"
        message="Remove this project? Linked tasks will remain in your task list."
        confirmLabel="Delete Project"
      />
    </div>
  );
};
