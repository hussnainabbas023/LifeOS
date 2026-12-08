import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  CheckSquare,
  FileText,
  Flame,
  FolderKanban,
  Search,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import { useLifeOS } from '../../context/LifeOSContext';
import { formatDateISO } from '../../data/demoData';
import { FONT_LIBRARY, PRESET_COLOR_PALETTES, THEME_LIBRARY } from '../../data/themes';
import { DensityPreset, GoalTimeframe, Priority } from '../../types/lifeos';
import { pickReadableTextForBg } from '../../utils/colorContrast';
import { NAV_ITEMS } from '../layout/Sidebar';
import { Button, Modal } from '../ui/ThemeComponents';

export const GlobalSearchModal: React.FC = () => {
  const {
    searchOpen,
    setSearchOpen,
    tasks,
    notes,
    events,
    projects,
    goals,
    habits,
    setActiveSection,
    setQuickCreateOpen,
    setQuickCreateType,
  } = useLifeOS();

  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const out: { id: string; type: string; title: string; sub: string; section: Parameters<typeof setActiveSection>[0] }[] = [];

    tasks.forEach((t) => {
      if (t.title.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)) {
        out.push({ id: t.id, type: 'Task', title: t.title, sub: `${t.category} · ${t.priority}`, section: 'tasks' });
      }
    });
    notes.forEach((n) => {
      if (n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)) {
        out.push({ id: n.id, type: 'Note', title: n.title, sub: n.category, section: 'notes' });
      }
    });
    events.forEach((e) => {
      if (e.title.toLowerCase().includes(q)) {
        out.push({ id: e.id, type: 'Event', title: e.title, sub: `${e.date} · ${e.startTime}`, section: 'calendar' });
      }
    });
    projects.forEach((p) => {
      if (p.name.toLowerCase().includes(q)) {
        out.push({ id: p.id, type: 'Project', title: p.name, sub: p.status, section: 'projects' });
      }
    });
    goals.forEach((g) => {
      if (g.title.toLowerCase().includes(q)) {
        out.push({ id: g.id, type: 'Goal', title: g.title, sub: `${g.progress}% · ${g.timeframe}`, section: 'goals' });
      }
    });
    habits.forEach((h) => {
      if (h.name.toLowerCase().includes(q)) {
        out.push({ id: h.id, type: 'Habit', title: h.name, sub: h.category, section: 'habits' });
      }
    });

    return out.slice(0, 14);
  }, [query, tasks, notes, events, projects, goals, habits]);

  if (!searchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4"
      style={{ backgroundColor: 'rgba(9, 9, 11, 0.55)' }}
      role="dialog"
      aria-modal="true"
      aria-label="Global search and command palette"
      onClick={(e) => {
        if (e.target === e.currentTarget) setSearchOpen(false);
      }}
    >
      <div
        className="w-full max-w-xl overflow-hidden"
        style={{
          backgroundColor: 'var(--lifeos-card)',
          border: '1px solid var(--lifeos-border)',
          borderRadius: 'var(--lifeos-radius)',
          boxShadow: '0 24px 60px rgba(0,0,0,0.28)',
        }}
      >
        <div
          className="flex items-center gap-3 px-4 py-3"
          style={{ borderBottom: '1px solid var(--lifeos-border)' }}
        >
          <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--lifeos-muted)' }} />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tasks, notes, events, projects, goals, habits..."
            className="flex-1 text-sm bg-transparent border-0 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label="Close search"
            className="p-1 cursor-pointer"
            style={{ color: 'var(--lifeos-muted)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-2">
          {!query.trim() ? (
            <div className="p-2 space-y-3">
              <div>
                <div className="px-2 py-1 text-[11px] font-semibold" style={{ color: 'var(--lifeos-muted)' }}>
                  Quick Actions
                </div>
                <div className="grid grid-cols-2 gap-1.5 mt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      setQuickCreateType('task');
                      setQuickCreateOpen(true);
                    }}
                    className="flex items-center gap-2 px-3 py-2 text-xs rounded cursor-pointer text-left"
                    style={{ backgroundColor: 'var(--lifeos-hover)' }}
                  >
                    <CheckSquare className="w-3.5 h-3.5" style={{ color: 'var(--lifeos-accent)' }} />
                    Create New Task
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      setQuickCreateType('note');
                      setQuickCreateOpen(true);
                    }}
                    className="flex items-center gap-2 px-3 py-2 text-xs rounded cursor-pointer text-left"
                    style={{ backgroundColor: 'var(--lifeos-hover)' }}
                  >
                    <FileText className="w-3.5 h-3.5" style={{ color: 'var(--lifeos-accent)' }} />
                    Create Quick Note
                  </button>
                </div>
              </div>

              <div>
                <div className="px-2 py-1 text-[11px] font-semibold" style={{ color: 'var(--lifeos-muted)' }}>
                  Jump to Workspace
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1 mt-1">
                  {NAV_ITEMS.map((nav) => {
                    const Icon = nav.icon;
                    return (
                      <button
                        key={nav.id}
                        type="button"
                        onClick={() => {
                          setActiveSection(nav.id);
                          setSearchOpen(false);
                        }}
                        className="flex items-center gap-2 px-2.5 py-2 text-xs rounded text-left cursor-pointer"
                        style={{ color: 'var(--lifeos-text)' }}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{nav.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : results.length === 0 ? (
            <p className="text-xs py-8 text-center" style={{ color: 'var(--lifeos-muted)' }}>
              No items found matching "{query}".
            </p>
          ) : (
            <div className="space-y-1">
              {results.map((r) => (
                <button
                  key={`${r.type}-${r.id}`}
                  type="button"
                  onClick={() => {
                    setActiveSection(r.section);
                    setSearchOpen(false);
                    setQuery('');
                  }}
                  className="w-full flex items-center justify-between gap-3 px-3 py-2.5 text-left rounded cursor-pointer"
                  style={{ backgroundColor: 'var(--lifeos-hover)' }}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">{r.title}</div>
                    <div className="text-[11px]" style={{ color: 'var(--lifeos-muted)' }}>
                      {r.type} · {r.sub}
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--lifeos-muted)' }} />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const QuickCreateModal: React.FC = () => {
  const {
    quickCreateOpen,
    setQuickCreateOpen,
    quickCreateType,
    setQuickCreateType,
    addTask,
    addNote,
    addEvent,
    addGoal,
  } = useLifeOS();

  const todayISO = formatDateISO(new Date());
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [date, setDate] = useState(todayISO);
  const [startTime, setStartTime] = useState('10:00');
  const [timeframe, setTimeframe] = useState<GoalTimeframe>('weekly');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (quickCreateType === 'task') {
      addTask({
        title: title.trim(),
        description: details.trim(),
        status: 'todo',
        priority,
        category: 'Personal',
        tags: [],
        dueDate: date,
        inMyDay: true,
        subtasks: [],
      });
    } else if (quickCreateType === 'note') {
      addNote({
        title: title.trim(),
        content: details.trim(),
        category: 'Personal',
        pinned: false,
        favorite: false,
        isChecklist: false,
        checklistItems: [],
      });
    } else if (quickCreateType === 'event') {
      addEvent({
        title: title.trim(),
        description: details.trim(),
        date,
        startTime,
        endTime: startTime,
        category: 'Personal',
        color: '#2563eb',
      });
    } else {
      addGoal({
        title: title.trim(),
        description: details.trim(),
        timeframe,
        domain: 'personal',
        status: 'in-progress',
        deadline: date,
        progress: 0,
        milestones: [],
      });
    }
    setTitle('');
    setDetails('');
    setQuickCreateOpen(false);
  };

  return (
    <Modal
      open={quickCreateOpen}
      onClose={() => setQuickCreateOpen(false)}
      title="Quick Create"
      subtitle="Add to any LifeOS module without leaving your current view."
    >
      <div className="space-y-4 text-xs">
        <div className="grid grid-cols-4 gap-1.5">
          {(
            [
              { id: 'task', label: 'Task', icon: CheckSquare },
              { id: 'note', label: 'Note', icon: FileText },
              { id: 'event', label: 'Event', icon: Calendar },
              { id: 'goal', label: 'Goal', icon: Target },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = quickCreateType === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setQuickCreateType(tab.id)}
                className="flex items-center justify-center gap-1.5 py-2 rounded font-medium cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--lifeos-button)' : 'var(--lifeos-hover)',
                  color: active ? 'var(--lifeos-button-text)' : 'var(--lifeos-text)',
                }}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <label className="block space-y-1">
            <span className="font-medium">Title *</span>
            <input
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={`Enter ${quickCreateType} title...`}
              className="w-full px-3 py-2 text-sm"
              style={{
                backgroundColor: 'var(--lifeos-bg)',
                border: '1px solid var(--lifeos-border)',
                borderRadius: '6px',
              }}
            />
          </label>

          <label className="block space-y-1">
            <span className="font-medium">{quickCreateType === 'note' ? 'Content' : 'Notes / Description'}</span>
            <textarea
              rows={3}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              className="w-full px-3 py-2 text-sm"
              style={{
                backgroundColor: 'var(--lifeos-bg)',
                border: '1px solid var(--lifeos-border)',
                borderRadius: '6px',
              }}
            />
          </label>

          {quickCreateType === 'task' && (
            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="font-medium">Priority</span>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as Priority)}
                  className="w-full px-2.5 py-2"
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
                <span className="font-medium">Due Date</span>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-2.5 py-2"
                  style={{
                    backgroundColor: 'var(--lifeos-bg)',
                    border: '1px solid var(--lifeos-border)',
                    borderRadius: '6px',
                  }}
                />
              </label>
            </div>
          )}

          {quickCreateType === 'event' && (
            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="font-medium">Date</span>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-2.5 py-2"
                  style={{
                    backgroundColor: 'var(--lifeos-bg)',
                    border: '1px solid var(--lifeos-border)',
                    borderRadius: '6px',
                  }}
                />
              </label>
              <label className="block space-y-1">
                <span className="font-medium">Start Time</span>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full px-2.5 py-2"
                  style={{
                    backgroundColor: 'var(--lifeos-bg)',
                    border: '1px solid var(--lifeos-border)',
                    borderRadius: '6px',
                  }}
                />
              </label>
            </div>
          )}

          {quickCreateType === 'goal' && (
            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="font-medium">Timeframe</span>
                <select
                  value={timeframe}
                  onChange={(e) => setTimeframe(e.target.value as GoalTimeframe)}
                  className="w-full px-2.5 py-2"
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
                <span className="font-medium">Deadline</span>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-2.5 py-2"
                  style={{
                    backgroundColor: 'var(--lifeos-bg)',
                    border: '1px solid var(--lifeos-border)',
                    borderRadius: '6px',
                  }}
                />
              </label>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setQuickCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create</Button>
          </div>
        </form>
      </div>
    </Modal>
  );
};

export const OnboardingWizardModal: React.FC = () => {
  const {
    onboardingOpen,
    setOnboardingOpen,
    appearance,
    applyTheme,
    updateAppearance,
    widgets,
    updateWidgets,
    preferences,
    setPreferences,
    pushToast,
  } = useLifeOS();

  const [step, setStep] = useState(0);
  const featuredThemes = useMemo(
    () =>
      THEME_LIBRARY.filter((t) =>
        ['pure-white', 'soft-ivory', 'arctic-blue', 'sage-garden', 'deep-navy', 'midnight-black', 'forest-night', 'aurora'].includes(
          t.id
        )
      ),
    []
  );

  const featuredFonts = useMemo(
    () =>
      FONT_LIBRARY.filter((f) =>
        ['Plus Jakarta Sans', 'DM Sans', 'IBM Plex Sans', 'Manrope', 'Lora', 'Atkinson Hyperlegible'].includes(f.name)
      ),
    []
  );

  const finishOnboarding = () => {
    setPreferences((prev) => ({ ...prev, onboardingCompleted: true, onboardingDismissed: true }));
    setOnboardingOpen(false);
    pushToast({ title: 'Your personalized LifeOS workspace is ready', variant: 'success' });
  };

  return (
    <Modal
      open={onboardingOpen}
      onClose={() => setOnboardingOpen(false)}
      title="Welcome to LifeOS — Personalize Your Workspace"
      subtitle="Configure your ideal environment with live preview, or skip anytime."
      maxWidth="max-w-3xl"
    >
      <div className="space-y-5 text-xs">
        {/* Stepper Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3" style={{ borderBottom: '1px solid var(--lifeos-border)' }}>
          {['1. Theme & Name', '2. Colors & Font', '3. Layout & Accessibility', '4. Dashboard Widgets'].map(
            (label, idx) => (
              <button
                key={label}
                type="button"
                onClick={() => setStep(idx)}
                className="px-2.5 py-1.5 rounded font-medium cursor-pointer"
                style={{
                  backgroundColor: step === idx ? 'var(--lifeos-button)' : 'var(--lifeos-hover)',
                  color: step === idx ? 'var(--lifeos-button-text)' : 'var(--lifeos-text)',
                }}
              >
                {label}
              </button>
            )
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Left: Step Controls */}
          <div className="md:col-span-7 space-y-4">
            {step === 0 && (
              <>
                <label className="block space-y-1">
                  <span className="font-semibold">What should LifeOS call you?</span>
                  <input
                    type="text"
                    value={preferences.userName}
                    onChange={(e) =>
                      setPreferences((prev) => ({ ...prev, userName: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm"
                    style={{
                      backgroundColor: 'var(--lifeos-bg)',
                      border: '1px solid var(--lifeos-border)',
                      borderRadius: '6px',
                    }}
                  />
                </label>

                <div className="space-y-2">
                  <span className="font-semibold block">Choose a Starting Theme</span>
                  <div className="grid grid-cols-2 gap-2">
                    {featuredThemes.map((t) => {
                      const active = appearance.themeId === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => applyTheme(t.id)}
                          className="p-2.5 rounded-md text-left flex items-center justify-between gap-2 cursor-pointer"
                          style={{
                            backgroundColor: t.colors.background,
                            color: t.colors.text,
                            border: `2px solid ${active ? 'var(--lifeos-accent)' : t.colors.border}`,
                          }}
                        >
                          <span className="font-medium truncate">{t.name}</span>
                          <span className="w-3.5 h-3.5 rounded-full shrink-0" style={{ backgroundColor: t.colors.accent }} />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {step === 1 && (
              <>
                <div className="space-y-2">
                  <span className="font-semibold block">Accent Palette</span>
                  <div className="grid grid-cols-3 gap-2">
                    {PRESET_COLOR_PALETTES.map((pal) => (
                      <button
                        key={pal.name}
                        type="button"
                        onClick={() =>
                          updateAppearance((prev) => ({
                            ...prev,
                            colors: {
                              ...prev.colors,
                              primary: pal.primary,
                              secondary: pal.secondary,
                              accent: pal.accent,
                              button: pal.button,
                              buttonText: pickReadableTextForBg(pal.button),
                            },
                          }))
                        }
                        className="p-2 rounded text-left cursor-pointer"
                        style={{ backgroundColor: 'var(--lifeos-hover)', border: '1px solid var(--lifeos-border)' }}
                      >
                        <div className="flex gap-1 mb-1">
                          <span className="w-3 h-3 rounded-full" style={{ backgroundColor: pal.accent }} />
                          <span className="w-3 h-3 rounded-full" style={{ backgroundColor: pal.button }} />
                        </div>
                        <span className="font-medium">{pal.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="font-semibold block">Primary Font</span>
                  <div className="grid grid-cols-2 gap-2">
                    {featuredFonts.map((f) => {
                      const active = appearance.typography.bodyFont === f.name;
                      return (
                        <button
                          key={f.name}
                          type="button"
                          onClick={() =>
                            updateAppearance((prev) => ({
                              ...prev,
                              typography: {
                                ...prev.typography,
                                globalFont: f.name,
                                headingFont: f.name,
                                bodyFont: f.name,
                              },
                            }))
                          }
                          className="p-2 rounded text-left cursor-pointer flex items-center justify-between"
                          style={{
                            fontFamily: f.cssFamily,
                            backgroundColor: active ? 'var(--lifeos-highlight)' : 'var(--lifeos-hover)',
                            border: `1px solid ${active ? 'var(--lifeos-accent)' : 'var(--lifeos-border)'}`,
                          }}
                        >
                          <span>{f.name}</span>
                          {active && <Check className="w-3.5 h-3.5" style={{ color: 'var(--lifeos-accent)' }} />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <label className="block space-y-1">
                  <div className="flex justify-between">
                    <span className="font-semibold">Text Size</span>
                    <span className="font-mono-tabular">{appearance.typography.baseFontSizePx}px</span>
                  </div>
                  <input
                    type="range"
                    min={12}
                    max={24}
                    value={appearance.typography.baseFontSizePx}
                    onChange={(e) =>
                      updateAppearance((prev) => ({
                        ...prev,
                        typography: {
                          ...prev.typography,
                          sizePreset: 'custom',
                          baseFontSizePx: Number(e.target.value),
                        },
                      }))
                    }
                    className="w-full accent-[var(--lifeos-accent)]"
                  />
                </label>
              </>
            )}

            {step === 2 && (
              <>
                <div className="space-y-2">
                  <span className="font-semibold block">Layout Density</span>
                  <div className="grid grid-cols-3 gap-2">
                    {(['compact', 'comfortable', 'spacious'] as DensityPreset[]).map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() =>
                          updateAppearance((prev) => ({
                            ...prev,
                            layout: { ...prev.layout, density: d },
                          }))
                        }
                        className="py-2 capitalize rounded font-medium cursor-pointer"
                        style={{
                          backgroundColor:
                            appearance.layout.density === d ? 'var(--lifeos-button)' : 'var(--lifeos-hover)',
                          color:
                            appearance.layout.density === d ? 'var(--lifeos-button-text)' : 'var(--lifeos-text)',
                        }}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5 pt-2">
                  <span className="font-semibold block">Quick Accessibility Options</span>
                  {(
                    [
                      { key: 'highContrast', label: 'High Contrast Mode' },
                      { key: 'largerText', label: 'Larger Text Mode (18px+)' },
                      { key: 'dyslexiaFriendlyFont', label: 'Dyslexia-Friendly Typography' },
                      { key: 'reducedMotion', label: 'Reduced Motion' },
                    ] as const
                  ).map((acc) => (
                    <label key={acc.key} className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={appearance.accessibility[acc.key]}
                        onChange={(e) =>
                          updateAppearance((prev) => ({
                            ...prev,
                            accessibility: { ...prev.accessibility, [acc.key]: e.target.checked },
                          }))
                        }
                        className="w-4 h-4 accent-[var(--lifeos-accent)]"
                      />
                      <span>{acc.label}</span>
                    </label>
                  ))}
                </div>
              </>
            )}

            {step === 3 && (
              <div className="space-y-2">
                <span className="font-semibold block">Choose Dashboard Widgets</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {widgets.map((w) => (
                    <label
                      key={w.id}
                      className="flex items-center gap-2 p-2 rounded cursor-pointer"
                      style={{ backgroundColor: 'var(--lifeos-hover)' }}
                    >
                      <input
                        type="checkbox"
                        checked={w.visible}
                        onChange={() =>
                          updateWidgets((prev) =>
                            prev.map((item) => (item.id === w.id ? { ...item, visible: !item.visible } : item))
                          )
                        }
                        className="w-4 h-4 accent-[var(--lifeos-accent)]"
                      />
                      <span>{w.title}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: Live Mini Preview */}
          <div className="md:col-span-5">
            <div
              className="p-4 rounded-lg border space-y-3 h-full flex flex-col justify-between"
              style={{
                backgroundColor: 'var(--lifeos-bg)',
                borderColor: 'var(--lifeos-border)',
              }}
            >
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold" style={{ color: 'var(--lifeos-accent)' }}>
                  <Sparkles className="w-3.5 h-3.5" /> Live Workspace Preview
                </div>
                <div
                  className="p-3 rounded border space-y-2"
                  style={{ backgroundColor: 'var(--lifeos-card)', borderColor: 'var(--lifeos-border)' }}
                >
                  <div className="font-bold text-sm">Good day, {preferences.userName || 'Friend'}</div>
                  <p className="text-xs" style={{ color: 'var(--lifeos-muted)' }}>
                    Your typography, theme, and density update immediately across the real app behind this card.
                  </p>
                  <div className="pt-1">
                    <span
                      className="inline-block px-2.5 py-1 text-[11px] font-medium rounded"
                      style={{ backgroundColor: 'var(--lifeos-button)', color: 'var(--lifeos-button-text)' }}
                    >
                      Sample Primary Action
                    </span>
                  </div>
                </div>
              </div>
              <p className="text-[11px]" style={{ color: 'var(--lifeos-muted)' }}>
                You can modify every single setting anytime in My Workspace.
              </p>
            </div>
          </div>
        </div>

        {/* Footer Navigation */}
        <div className="flex items-center justify-between pt-3" style={{ borderTop: '1px solid var(--lifeos-border)' }}>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setPreferences((prev) => ({ ...prev, onboardingDismissed: true }));
              setOnboardingOpen(false);
            }}
          >
            Skip for Now
          </Button>
          <div className="flex items-center gap-2">
            {step > 0 && (
              <Button type="button" variant="secondary" size="sm" onClick={() => setStep((s) => s - 1)}>
                Back
              </Button>
            )}
            {step < 3 ? (
              <Button type="button" size="sm" onClick={() => setStep((s) => s + 1)}>
                Next Step
              </Button>
            ) : (
              <Button type="button" size="sm" onClick={finishOnboarding}>
                Finish Setup
              </Button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};

// Suppress unused imports cleanly
void Flame;
void FolderKanban;
