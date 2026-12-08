import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { createDemoData, formatDateISO } from '../data/demoData';
import {
  DEFAULT_ACCESSIBILITY,
  DEFAULT_LAYOUT,
  DEFAULT_TYPOGRAPHY,
  getDefaultAppearance,
  resolveFontCss,
  STARTER_PROFILES,
  THEME_LIBRARY,
} from '../data/themes';
import {
  CalendarEvent,
  ColorMode,
  ColorTokens,
  DashboardWidgetConfig,
  FocusSession,
  Goal,
  Habit,
  NavSection,
  Note,
  NotificationItem,
  PersonalizationProfile,
  PersonalizationTab,
  Project,
  Task,
  ThemeDefinition,
  ToastMessage,
  UserPreferences,
  WorkspaceAppearance,
} from '../types/lifeos';
import { applyColorBlindSemanticPalette, autoFixContrast, isColorDark } from '../utils/colorContrast';

const STORAGE_KEY = 'lifeos_workspace_state_v1';

interface StoredState {
  tasks: Task[];
  events: CalendarEvent[];
  goals: Goal[];
  habits: Habit[];
  notes: Note[];
  projects: Project[];
  focusSessions: FocusSession[];
  notifications: NotificationItem[];
  widgets: DashboardWidgetConfig[];
  appearance: WorkspaceAppearance;
  profiles: PersonalizationProfile[];
  activeProfileId: string;
  customThemes: ThemeDefinition[];
  preferences: UserPreferences;
  quickScratchpad: string;
}

function loadInitialState(): StoredState {
  const demo = createDemoData();
  const fallback: StoredState = {
    ...demo,
    appearance: getDefaultAppearance('pure-white'),
    profiles: STARTER_PROFILES,
    activeProfileId: STARTER_PROFILES[0].id,
    customThemes: [],
    quickScratchpad: 'Capture quick thoughts, reminders, or meeting scratch notes here. Changes autosave locally.',
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<StoredState>;
    return {
      ...fallback,
      ...parsed,
      appearance: {
        ...fallback.appearance,
        ...(parsed.appearance ?? {}),
        colors: { ...fallback.appearance.colors, ...(parsed.appearance?.colors ?? {}) },
        gradient: { ...fallback.appearance.gradient, ...(parsed.appearance?.gradient ?? {}) },
        typography: { ...fallback.appearance.typography, ...(parsed.appearance?.typography ?? {}) },
        layout: { ...fallback.appearance.layout, ...(parsed.appearance?.layout ?? {}) },
        accessibility: { ...fallback.appearance.accessibility, ...(parsed.appearance?.accessibility ?? {}) },
      },
      preferences: {
        ...fallback.preferences,
        ...(parsed.preferences ?? {}),
        themeSchedule: {
          ...fallback.preferences.themeSchedule,
          ...(parsed.preferences?.themeSchedule ?? {}),
        },
        notifications: {
          ...fallback.preferences.notifications,
          ...(parsed.preferences?.notifications ?? {}),
        },
        privacy: {
          ...fallback.preferences.privacy,
          ...(parsed.preferences?.privacy ?? {}),
        },
      },
    };
  } catch {
    return fallback;
  }
}

export interface FocusTimerState {
  mode: 'focus' | 'short-break' | 'long-break';
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  secondsLeft: number;
  running: boolean;
  linkedTaskId?: string;
  fullscreen: boolean;
}

interface LifeOSContextValue {
  activeSection: NavSection;
  setActiveSection: (section: NavSection) => void;
  workspaceTab: PersonalizationTab;
  setWorkspaceTab: (tab: PersonalizationTab) => void;

  // Domain Data
  tasks: Task[];
  events: CalendarEvent[];
  goals: Goal[];
  habits: Habit[];
  notes: Note[];
  projects: Project[];
  focusSessions: FocusSession[];
  notifications: NotificationItem[];
  widgets: DashboardWidgetConfig[];
  quickScratchpad: string;
  setQuickScratchpad: (text: string) => void;

  // Appearance & Personalization
  appearance: WorkspaceAppearance;
  effectiveAppearance: WorkspaceAppearance;
  previewThemeId: string | null;
  setPreviewThemeId: (id: string | null) => void;
  allThemes: ThemeDefinition[];
  customThemes: ThemeDefinition[];
  profiles: PersonalizationProfile[];
  activeProfileId: string;
  preferences: UserPreferences;
  setPreferences: React.Dispatch<React.SetStateAction<UserPreferences>>;

  // Appearance Mutators
  applyTheme: (themeId: string) => void;
  setColorMode: (mode: ColorMode) => void;
  updateAppearance: (updater: (prev: WorkspaceAppearance) => WorkspaceAppearance) => void;
  toggleFavoriteTheme: (themeId: string) => void;
  saveCustomTheme: (name: string, description: string) => void;
  deleteCustomTheme: (themeId: string) => void;
  restoreDefaultAppearance: () => void;

  // Profile Mutators
  switchProfile: (profileId: string) => void;
  createProfile: (name: string, description: string) => void;
  updateProfileMeta: (profileId: string, name: string, description: string) => void;
  duplicateProfile: (profileId: string) => void;
  deleteProfile: (profileId: string) => void;
  saveCurrentToActiveProfile: () => void;
  importSettingsJson: (jsonStr: string) => { ok: boolean; error?: string };
  exportSettingsJson: () => string;

  // Task CRUD
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'order'>) => Task;
  updateTask: (id: string, patch: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTaskDone: (id: string) => void;
  reorderTasks: (orderedIds: string[]) => void;

  // Event CRUD
  addEvent: (evt: Omit<CalendarEvent, 'id'>) => void;
  updateEvent: (id: string, patch: Partial<CalendarEvent>) => void;
  deleteEvent: (id: string) => void;

  // Goal CRUD
  addGoal: (goal: Omit<Goal, 'id' | 'createdAt'>) => void;
  updateGoal: (id: string, patch: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;

  // Habit CRUD
  addHabit: (habit: Omit<Habit, 'id' | 'createdAt' | 'completedDates'>) => void;
  updateHabit: (id: string, patch: Partial<Habit>) => void;
  deleteHabit: (id: string) => void;
  toggleHabitDate: (id: string, dateISO: string) => void;

  // Note CRUD
  addNote: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => Note;
  updateNote: (id: string, patch: Partial<Note>) => void;
  deleteNote: (id: string) => void;

  // Project CRUD
  addProject: (proj: Omit<Project, 'id' | 'createdAt'>) => void;
  updateProject: (id: string, patch: Partial<Project>) => void;
  deleteProject: (id: string, deleteTasks?: boolean) => void;

  // Widget Mutators
  updateWidgets: (updater: (prev: DashboardWidgetConfig[]) => DashboardWidgetConfig[]) => void;

  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  clearNotifications: () => void;
  requestBrowserNotifications: () => Promise<void>;

  // Focus Timer
  focusTimer: FocusTimerState;
  setFocusTimer: React.Dispatch<React.SetStateAction<FocusTimerState>>;
  startFocusTimer: (mode?: FocusTimerState['mode'], customMinutes?: number, taskId?: string) => void;

  // Global Overlays
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  quickCreateOpen: boolean;
  setQuickCreateOpen: (open: boolean) => void;
  quickCreateType: 'task' | 'note' | 'event' | 'goal';
  setQuickCreateType: (type: 'task' | 'note' | 'event' | 'goal') => void;
  onboardingOpen: boolean;
  setOnboardingOpen: (open: boolean) => void;

  // Data Management & Feedback
  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  resetDemoData: () => void;
  clearAllData: () => void;
  exportFullBackup: () => string;
  importFullBackup: (jsonStr: string) => { ok: boolean; error?: string };
}

const LifeOSContext = createContext<LifeOSContextValue | null>(null);

export const LifeOSProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialRef = useRef<StoredState | null>(null);
  if (!initialRef.current) {
    initialRef.current = loadInitialState();
  }
  const init = initialRef.current;

  const [activeSection, setActiveSectionRaw] = useState<NavSection>('overview');
  const [workspaceTab, setWorkspaceTab] = useState<PersonalizationTab>('themes');

  const [tasks, setTasks] = useState<Task[]>(init.tasks);
  const [events, setEvents] = useState<CalendarEvent[]>(init.events);
  const [goals, setGoals] = useState<Goal[]>(init.goals);
  const [habits, setHabits] = useState<Habit[]>(init.habits);
  const [notes, setNotes] = useState<Note[]>(init.notes);
  const [projects, setProjects] = useState<Project[]>(init.projects);
  const [focusSessions, setFocusSessions] = useState<FocusSession[]>(init.focusSessions);
  const [notifications, setNotifications] = useState<NotificationItem[]>(init.notifications);
  const [widgets, setWidgets] = useState<DashboardWidgetConfig[]>(init.widgets);
  const [appearance, setAppearance] = useState<WorkspaceAppearance>(init.appearance);
  const [profiles, setProfiles] = useState<PersonalizationProfile[]>(init.profiles);
  const [activeProfileId, setActiveProfileId] = useState<string>(init.activeProfileId);
  const [customThemes, setCustomThemes] = useState<ThemeDefinition[]>(init.customThemes);
  const [preferences, setPreferences] = useState<UserPreferences>(init.preferences);
  const [quickScratchpad, setQuickScratchpad] = useState<string>(init.quickScratchpad);

  const [previewThemeId, setPreviewThemeId] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickCreateOpen, setQuickCreateOpen] = useState(false);
  const [quickCreateType, setQuickCreateType] = useState<'task' | 'note' | 'event' | 'goal'>('task');
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [focusTimer, setFocusTimer] = useState<FocusTimerState>({
    mode: 'focus',
    focusMinutes: 25,
    shortBreakMinutes: 5,
    longBreakMinutes: 15,
    secondsLeft: 25 * 60,
    running: false,
    fullscreen: false,
  });

  const allThemes = useMemo(() => [...THEME_LIBRARY, ...customThemes], [customThemes]);

  const pushToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const setActiveSection = useCallback((section: NavSection) => {
    setActiveSectionRaw(section);
    setPreferences((prev) => {
      const nextRecent = [section, ...prev.recentSections.filter((s) => s !== section)].slice(0, 5);
      return { ...prev, recentSections: nextRecent };
    });
  }, []);

  // Persist to localStorage
  useEffect(() => {
    try {
      const stateToSave: StoredState = {
        tasks,
        events,
        goals,
        habits,
        notes,
        projects,
        focusSessions,
        notifications,
        widgets,
        appearance,
        profiles,
        activeProfileId,
        customThemes,
        preferences,
        quickScratchpad,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
    } catch {
      // Ignore quota errors gracefully
    }
  }, [
    tasks,
    events,
    goals,
    habits,
    notes,
    projects,
    focusSessions,
    notifications,
    widgets,
    appearance,
    profiles,
    activeProfileId,
    customThemes,
    preferences,
    quickScratchpad,
  ]);

  // Scheduled Theme Evaluator
  useEffect(() => {
    if (!preferences.themeSchedule.enabled) return;

    const evaluateSchedule = () => {
      const hour = new Date().getHours();
      const { dayStartHour, nightStartHour, dayThemeId, nightThemeId } = preferences.themeSchedule;
      const isDay =
        dayStartHour < nightStartHour
          ? hour >= dayStartHour && hour < nightStartHour
          : hour >= dayStartHour || hour < nightStartHour;
      const targetId = isDay ? dayThemeId : nightThemeId;
      const targetTheme = allThemes.find((t) => t.id === targetId);
      if (targetTheme && appearance.themeId !== targetTheme.id) {
        setAppearance((prev) => ({
          ...prev,
          themeId: targetTheme.id,
          colorMode: targetTheme.isDark ? 'dark' : 'light',
          colors: { ...targetTheme.colors },
        }));
      }
    };

    evaluateSchedule();
    const timer = window.setInterval(evaluateSchedule, 60000);
    return () => window.clearInterval(timer);
  }, [preferences.themeSchedule, allThemes, appearance.themeId]);

  // Compute effective appearance (including preview theme + accessibility modifiers)
  const effectiveAppearance = useMemo<WorkspaceAppearance>(() => {
    let base = appearance;
    if (previewThemeId) {
      const previewTheme = allThemes.find((t) => t.id === previewThemeId);
      if (previewTheme) {
        base = {
          ...appearance,
          themeId: previewTheme.id,
          colorMode: previewTheme.isDark ? 'dark' : 'light',
          colors: { ...previewTheme.colors },
        };
      }
    }

    const acc = base.accessibility;
    let colors: ColorTokens = { ...base.colors };

    // Apply color-blind semantic overrides
    colors = applyColorBlindSemanticPalette(colors, acc.colorBlindPalette);

    // Comfortable reading mode warms background gently in light mode
    if (acc.comfortableReadingMode && !isColorDark(colors.background)) {
      colors = {
        ...colors,
        background: '#fbf9f3',
        card: '#fffef9',
        sidebar: '#f4f0e6',
        text: '#1c1917',
      };
    }

    // High contrast mode enforces crisp ink & strong borders
    if (acc.highContrast) {
      const dark = isColorDark(colors.background);
      colors = dark
        ? {
            ...colors,
            background: '#000000',
            sidebar: '#0a0a0a',
            card: '#0f0f0f',
            text: '#ffffff',
            heading: '#ffffff',
            muted: '#e5e5e5',
            border: '#737373',
            button: '#ffffff',
            buttonText: '#000000',
          }
        : {
            ...colors,
            background: '#ffffff',
            sidebar: '#f5f5f5',
            card: '#ffffff',
            text: '#000000',
            heading: '#000000',
            muted: '#262626',
            border: '#404040',
            button: '#000000',
            buttonText: '#ffffff',
          };
    }

    // Final readability guard
    colors = autoFixContrast(colors);

    return {
      ...base,
      colors,
    };
  }, [appearance, previewThemeId, allThemes]);

  // Inject CSS variables & DOM classes for real-time theming
  useEffect(() => {
    const root = document.documentElement;
    const { colors, typography, layout, accessibility } = effectiveAppearance;
    const dark = isColorDark(colors.background);

    root.classList.toggle('dark', dark);
    root.classList.toggle('reduced-motion', accessibility.reducedMotion);
    root.classList.toggle('enhanced-focus', accessibility.enhancedFocusIndicators);

    root.style.setProperty('--lifeos-primary', colors.primary);
    root.style.setProperty('--lifeos-secondary', colors.secondary);
    root.style.setProperty('--lifeos-accent', colors.accent);
    root.style.setProperty('--lifeos-bg', colors.background);
    root.style.setProperty('--lifeos-sidebar', colors.sidebar);
    root.style.setProperty('--lifeos-card', colors.card);
    root.style.setProperty('--lifeos-text', colors.text);
    root.style.setProperty('--lifeos-heading', colors.heading);
    root.style.setProperty('--lifeos-muted', colors.muted);
    root.style.setProperty('--lifeos-border', colors.border);
    root.style.setProperty('--lifeos-button', colors.button);
    root.style.setProperty('--lifeos-button-text', colors.buttonText);
    root.style.setProperty('--lifeos-hover', colors.hover);
    root.style.setProperty('--lifeos-highlight', colors.highlight);
    root.style.setProperty('--lifeos-success', colors.success);
    root.style.setProperty('--lifeos-warning', colors.warning);
    root.style.setProperty('--lifeos-error', colors.error);

    // Typography & Accessibility overrides
    const bodyFontName = accessibility.dyslexiaFriendlyFont ? 'Atkinson Hyperlegible' : typography.bodyFont;
    const headingFontName = accessibility.dyslexiaFriendlyFont ? 'Lexend' : typography.headingFont;
    const navFontName = accessibility.dyslexiaFriendlyFont ? 'Atkinson Hyperlegible' : typography.navFont;
    const buttonFontName = accessibility.dyslexiaFriendlyFont ? 'Atkinson Hyperlegible' : typography.buttonFont;

    root.style.setProperty('--lifeos-font-body', resolveFontCss(bodyFontName));
    root.style.setProperty('--lifeos-font-heading', resolveFontCss(headingFontName));
    root.style.setProperty('--lifeos-font-nav', resolveFontCss(navFontName));
    root.style.setProperty('--lifeos-font-button', resolveFontCss(buttonFontName));

    const effectiveFontSize = accessibility.largerText
      ? Math.max(18, typography.baseFontSizePx)
      : typography.baseFontSizePx;
    const effectiveLineHeight = accessibility.increasedLineSpacing
      ? Math.max(1.8, typography.lineHeight)
      : typography.lineHeight;
    const effectiveLetterSpacing = accessibility.increasedLetterSpacing
      ? Math.max(0.04, typography.letterSpacingEm)
      : dark
        ? Math.max(0.01, typography.letterSpacingEm)
        : typography.letterSpacingEm;

    root.style.setProperty('--lifeos-font-size', `${effectiveFontSize}px`);
    root.style.setProperty('--lifeos-font-weight', String(typography.fontWeight));
    root.style.setProperty('--lifeos-line-height', String(effectiveLineHeight));
    root.style.setProperty('--lifeos-letter-spacing', `${effectiveLetterSpacing}em`);
    root.style.setProperty('--lifeos-word-spacing', `${typography.wordSpacingEm}em`);
    root.style.setProperty('--lifeos-heading-scale', String(typography.headingScale));

    // Layout
    root.style.setProperty('--lifeos-radius', `${layout.borderRadiusPx}px`);
    root.style.setProperty('--lifeos-card-padding', `${layout.cardPaddingPx}px`);
    root.style.setProperty('--lifeos-section-gap', `${layout.sectionGapPx}px`);
    root.style.setProperty('--lifeos-sidebar-width', `${layout.sidebarWidthPx}px`);
    root.style.setProperty(
      '--lifeos-content-max-width',
      layout.contentMaxWidthPx >= 9000 ? '100%' : `${layout.contentMaxWidthPx}px`
    );

    const shadowCss =
      layout.shadowLevel === 'none'
        ? 'none'
        : layout.shadowLevel === 'subtle'
          ? dark
            ? '0 1px 3px rgba(0,0,0,0.35)'
            : '0 1px 2px rgba(15,23,42,0.05)'
          : dark
            ? '0 8px 24px rgba(0,0,0,0.45)'
            : '0 6px 20px rgba(15,23,42,0.08)';
    root.style.setProperty('--lifeos-shadow', shadowCss);
  }, [effectiveAppearance]);

  // Focus Timer interval
  useEffect(() => {
    if (!focusTimer.running) return;
    const interval = window.setInterval(() => {
      setFocusTimer((prev) => {
        if (!prev.running) return prev;
        if (prev.secondsLeft <= 1) {
          const duration =
            prev.mode === 'focus'
              ? prev.focusMinutes
              : prev.mode === 'short-break'
                ? prev.shortBreakMinutes
                : prev.longBreakMinutes;
          const linkedTask = tasks.find((t) => t.id === prev.linkedTaskId);
          const session: FocusSession = {
            id: `foc-${Date.now()}`,
            mode: prev.mode,
            durationMinutes: duration,
            taskId: linkedTask?.id,
            taskTitle: linkedTask?.title,
            completedAt: new Date().toISOString(),
          };
          setFocusSessions((sessions) => [session, ...sessions]);
          pushToast({
            title: prev.mode === 'focus' ? 'Focus session complete' : 'Break complete',
            description: `Logged ${duration} minutes.`,
            variant: 'success',
          });
          if (
            preferences.notifications.browserNotificationsEnabled &&
            typeof Notification !== 'undefined' &&
            Notification.permission === 'granted'
          ) {
            new Notification('LifeOS Focus Timer', {
              body: `${prev.mode === 'focus' ? 'Focus session' : 'Break'} (${duration}m) completed.`,
            });
          }
          return { ...prev, running: false, secondsLeft: duration * 60 };
        }
        return { ...prev, secondsLeft: prev.secondsLeft - 1 };
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [focusTimer.running, tasks, pushToast, preferences.notifications.browserNotificationsEnabled]);

  const startFocusTimer = useCallback(
    (mode: FocusTimerState['mode'] = 'focus', customMinutes?: number, taskId?: string) => {
      setFocusTimer((prev) => {
        const mins =
          customMinutes ??
          (mode === 'focus'
            ? prev.focusMinutes
            : mode === 'short-break'
              ? prev.shortBreakMinutes
              : prev.longBreakMinutes);
        return {
          ...prev,
          mode,
          focusMinutes: mode === 'focus' && customMinutes ? customMinutes : prev.focusMinutes,
          secondsLeft: mins * 60,
          running: true,
          linkedTaskId: taskId ?? prev.linkedTaskId,
        };
      });
    },
    []
  );

  // Global keyboard shortcuts (Cmd+K search, Esc close overlays)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setQuickCreateOpen(false);
        setOnboardingOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Theme & Appearance helpers
  const applyTheme = useCallback(
    (themeId: string) => {
      const theme = allThemes.find((t) => t.id === themeId);
      if (!theme) return;
      setPreviewThemeId(null);
      setAppearance((prev) => ({
        ...prev,
        themeId: theme.id,
        colorMode: theme.isDark ? 'dark' : 'light',
        colors: { ...theme.colors },
      }));
      pushToast({ title: `Applied "${theme.name}" theme`, variant: 'success' });
    },
    [allThemes, pushToast]
  );

  const setColorMode = useCallback(
    (mode: ColorMode) => {
      let prefersDark = false;
      if (mode === 'system' && typeof window !== 'undefined' && window.matchMedia) {
        prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      } else {
        prefersDark = mode === 'dark';
      }

      const currentTheme = allThemes.find((t) => t.id === appearance.themeId);
      if (currentTheme && currentTheme.isDark === prefersDark) {
        setAppearance((prev) => ({ ...prev, colorMode: mode }));
        return;
      }

      const fallbackTheme = prefersDark
        ? allThemes.find((t) => t.id === 'deep-navy') ?? allThemes.find((t) => t.isDark) ?? allThemes[0]
        : allThemes.find((t) => t.id === 'pure-white') ?? allThemes.find((t) => !t.isDark) ?? allThemes[0];

      setAppearance((prev) => ({
        ...prev,
        colorMode: mode,
        themeId: fallbackTheme.id,
        colors: { ...fallbackTheme.colors },
      }));
    },
    [allThemes, appearance.themeId]
  );

  const updateAppearance = useCallback((updater: (prev: WorkspaceAppearance) => WorkspaceAppearance) => {
    setPreviewThemeId(null);
    setAppearance(updater);
  }, []);

  const toggleFavoriteTheme = useCallback((themeId: string) => {
    setPreferences((prev) => {
      const exists = prev.favoriteThemeIds.includes(themeId);
      return {
        ...prev,
        favoriteThemeIds: exists
          ? prev.favoriteThemeIds.filter((id) => id !== themeId)
          : [...prev.favoriteThemeIds, themeId],
      };
    });
  }, []);

  const saveCustomTheme = useCallback(
    (name: string, description: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const newTheme: ThemeDefinition = {
        id: `custom-${Date.now()}`,
        name: trimmed,
        category: 'custom',
        isDark: isColorDark(appearance.colors.background),
        description: description.trim() || 'Custom user-created workspace theme.',
        colors: { ...appearance.colors },
      };
      setCustomThemes((prev) => [...prev, newTheme]);
      setAppearance((prev) => ({ ...prev, themeId: newTheme.id }));
      pushToast({ title: `Saved custom theme "${trimmed}"`, variant: 'success' });
    },
    [appearance.colors, pushToast]
  );

  const deleteCustomTheme = useCallback((themeId: string) => {
    setCustomThemes((prev) => prev.filter((t) => t.id !== themeId));
  }, []);

  const restoreDefaultAppearance = useCallback(() => {
    setPreviewThemeId(null);
    setAppearance(getDefaultAppearance('pure-white'));
    pushToast({ title: 'Restored default workspace appearance', variant: 'info' });
  }, [pushToast]);

  // Profiles
  const switchProfile = useCallback(
    (profileId: string) => {
      const prof = profiles.find((p) => p.id === profileId);
      if (!prof) return;
      setPreviewThemeId(null);
      setActiveProfileId(prof.id);
      setAppearance(JSON.parse(JSON.stringify(prof.appearance)) as WorkspaceAppearance);
      pushToast({ title: `Switched to "${prof.name}"`, variant: 'success' });
    },
    [profiles, pushToast]
  );

  const createProfile = useCallback(
    (name: string, description: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const newProf: PersonalizationProfile = {
        id: `profile-${Date.now()}`,
        name: trimmed,
        description: description.trim() || 'Custom saved personalization profile.',
        appearance: JSON.parse(JSON.stringify(appearance)) as WorkspaceAppearance,
        updatedAt: new Date().toISOString(),
      };
      setProfiles((prev) => [...prev, newProf]);
      setActiveProfileId(newProf.id);
      pushToast({ title: `Created profile "${trimmed}"`, variant: 'success' });
    },
    [appearance, pushToast]
  );

  const updateProfileMeta = useCallback((profileId: string, name: string, description: string) => {
    setProfiles((prev) =>
      prev.map((p) =>
        p.id === profileId ? { ...p, name: name.trim() || p.name, description, updatedAt: new Date().toISOString() } : p
      )
    );
  }, []);

  const duplicateProfile = useCallback(
    (profileId: string) => {
      const src = profiles.find((p) => p.id === profileId);
      if (!src) return;
      const copy: PersonalizationProfile = {
        ...JSON.parse(JSON.stringify(src)),
        id: `profile-${Date.now()}`,
        name: `${src.name} (Copy)`,
        updatedAt: new Date().toISOString(),
      };
      setProfiles((prev) => [...prev, copy]);
      pushToast({ title: `Duplicated "${src.name}"`, variant: 'success' });
    },
    [profiles, pushToast]
  );

  const deleteProfile = useCallback(
    (profileId: string) => {
      if (profiles.length <= 1) {
        pushToast({ title: 'At least one profile must remain', variant: 'warning' });
        return;
      }
      setProfiles((prev) => prev.filter((p) => p.id !== profileId));
      if (activeProfileId === profileId) {
        const next = profiles.find((p) => p.id !== profileId);
        if (next) setActiveProfileId(next.id);
      }
      pushToast({ title: 'Profile deleted', variant: 'info' });
    },
    [profiles, activeProfileId, pushToast]
  );

  const saveCurrentToActiveProfile = useCallback(() => {
    setProfiles((prev) =>
      prev.map((p) =>
        p.id === activeProfileId
          ? {
              ...p,
              appearance: JSON.parse(JSON.stringify(appearance)) as WorkspaceAppearance,
              updatedAt: new Date().toISOString(),
            }
          : p
      )
    );
    pushToast({ title: 'Updated active profile with current settings', variant: 'success' });
  }, [activeProfileId, appearance, pushToast]);

  const exportSettingsJson = useCallback(() => {
    return JSON.stringify(
      {
        version: 'lifeos-settings-1',
        appearance,
        profiles,
        customThemes,
        widgets,
      },
      null,
      2
    );
  }, [appearance, profiles, customThemes, widgets]);

  const importSettingsJson = useCallback(
    (jsonStr: string): { ok: boolean; error?: string } => {
      try {
        const parsed = JSON.parse(jsonStr);
        if (!parsed || typeof parsed !== 'object' || !parsed.appearance) {
          return { ok: false, error: 'Invalid LifeOS settings JSON format.' };
        }
        setAppearance({
          ...getDefaultAppearance('pure-white'),
          ...parsed.appearance,
          typography: { ...DEFAULT_TYPOGRAPHY, ...(parsed.appearance.typography ?? {}) },
          layout: { ...DEFAULT_LAYOUT, ...(parsed.appearance.layout ?? {}) },
          accessibility: { ...DEFAULT_ACCESSIBILITY, ...(parsed.appearance.accessibility ?? {}) },
        });
        if (Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
          setProfiles(parsed.profiles);
        }
        if (Array.isArray(parsed.customThemes)) {
          setCustomThemes(parsed.customThemes);
        }
        if (Array.isArray(parsed.widgets)) {
          setWidgets(parsed.widgets);
        }
        pushToast({ title: 'Settings imported successfully', variant: 'success' });
        return { ok: true };
      } catch {
        return { ok: false, error: 'Could not parse JSON. Please verify the file contents.' };
      }
    },
    [pushToast]
  );

  // Task CRUD
  const addTask = useCallback(
    (task: Omit<Task, 'id' | 'createdAt' | 'order'>) => {
      const newTask: Task = {
        ...task,
        id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: formatDateISO(new Date()),
        order: tasks.length,
      };
      setTasks((prev) => [newTask, ...prev]);
      pushToast({ title: 'Task added', description: newTask.title, variant: 'success' });
      return newTask;
    },
    [tasks.length, pushToast]
  );

  const updateTask = useCallback((id: string, patch: Partial<Task>) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  }, []);

  const deleteTask = useCallback(
    (id: string) => {
      const target = tasks.find((t) => t.id === id);
      if (!target) return;
      setTasks((prev) => prev.filter((t) => t.id !== id));
      pushToast({
        title: 'Task deleted',
        description: target.title,
        variant: 'info',
        undoLabel: 'Undo',
        onUndo: () => setTasks((prev) => [target, ...prev]),
      });
    },
    [tasks, pushToast]
  );

  const toggleTaskDone = useCallback(
    (id: string) => {
      const target = tasks.find((t) => t.id === id);
      if (!target) return;
      const nextStatus = target.status === 'done' ? 'todo' : 'done';
      const todayISO = formatDateISO(new Date());
      setTasks((prev) =>
        prev.map((t) =>
          t.id === id
            ? {
                ...t,
                status: nextStatus,
                completedAt: nextStatus === 'done' ? todayISO : undefined,
              }
            : t
        )
      );
      if (nextStatus === 'done') {
        pushToast({
          title: 'Task completed',
          description: target.title,
          variant: 'success',
          undoLabel: 'Undo',
          onUndo: () =>
            setTasks((prev) =>
              prev.map((t) => (t.id === id ? { ...t, status: target.status, completedAt: target.completedAt } : t))
            ),
        });
      }
    },
    [tasks, pushToast]
  );

  const reorderTasks = useCallback((orderedIds: string[]) => {
    setTasks((prev) => {
      const map = new Map(prev.map((t) => [t.id, t]));
      const reordered: Task[] = [];
      orderedIds.forEach((id, idx) => {
        const item = map.get(id);
        if (item) {
          reordered.push({ ...item, order: idx });
          map.delete(id);
        }
      });
      map.forEach((item) => reordered.push({ ...item, order: reordered.length }));
      return reordered;
    });
  }, []);

  // Event CRUD
  const addEvent = useCallback(
    (evt: Omit<CalendarEvent, 'id'>) => {
      const created: CalendarEvent = { ...evt, id: `evt-${Date.now()}` };
      setEvents((prev) => [...prev, created]);
      pushToast({ title: 'Event scheduled', description: created.title, variant: 'success' });
    },
    [pushToast]
  );

  const updateEvent = useCallback((id: string, patch: Partial<CalendarEvent>) => {
    setEvents((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  }, []);

  const deleteEvent = useCallback(
    (id: string) => {
      const target = events.find((e) => e.id === id);
      setEvents((prev) => prev.filter((e) => e.id !== id));
      if (target) {
        pushToast({
          title: 'Event removed',
          description: target.title,
          variant: 'info',
          undoLabel: 'Undo',
          onUndo: () => setEvents((prev) => [...prev, target]),
        });
      }
    },
    [events, pushToast]
  );

  // Goal CRUD
  const addGoal = useCallback(
    (goal: Omit<Goal, 'id' | 'createdAt'>) => {
      const created: Goal = { ...goal, id: `goal-${Date.now()}`, createdAt: formatDateISO(new Date()) };
      setGoals((prev) => [created, ...prev]);
      pushToast({ title: 'Goal created', description: created.title, variant: 'success' });
    },
    [pushToast]
  );

  const updateGoal = useCallback((id: string, patch: Partial<Goal>) => {
    setGoals((prev) => prev.map((g) => (g.id === id ? { ...g, ...patch } : g)));
  }, []);

  const deleteGoal = useCallback(
    (id: string) => {
      const target = goals.find((g) => g.id === id);
      setGoals((prev) => prev.filter((g) => g.id !== id));
      if (target) {
        pushToast({
          title: 'Goal deleted',
          variant: 'info',
          undoLabel: 'Undo',
          onUndo: () => setGoals((prev) => [target, ...prev]),
        });
      }
    },
    [goals, pushToast]
  );

  // Habit CRUD
  const addHabit = useCallback(
    (habit: Omit<Habit, 'id' | 'createdAt' | 'completedDates'>) => {
      const created: Habit = {
        ...habit,
        id: `hab-${Date.now()}`,
        completedDates: [],
        createdAt: formatDateISO(new Date()),
      };
      setHabits((prev) => [created, ...prev]);
      pushToast({ title: 'Habit added', description: created.name, variant: 'success' });
    },
    [pushToast]
  );

  const updateHabit = useCallback((id: string, patch: Partial<Habit>) => {
    setHabits((prev) => prev.map((h) => (h.id === id ? { ...h, ...patch } : h)));
  }, []);

  const deleteHabit = useCallback(
    (id: string) => {
      const target = habits.find((h) => h.id === id);
      setHabits((prev) => prev.filter((h) => h.id !== id));
      if (target) {
        pushToast({
          title: 'Habit deleted',
          variant: 'info',
          undoLabel: 'Undo',
          onUndo: () => setHabits((prev) => [target, ...prev]),
        });
      }
    },
    [habits, pushToast]
  );

  const toggleHabitDate = useCallback((id: string, dateISO: string) => {
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== id) return h;
        const exists = h.completedDates.includes(dateISO);
        return {
          ...h,
          completedDates: exists
            ? h.completedDates.filter((d) => d !== dateISO)
            : [...h.completedDates, dateISO],
        };
      })
    );
  }, []);

  // Note CRUD
  const addNote = useCallback(
    (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => {
      const nowISO = formatDateISO(new Date());
      const created: Note = {
        ...note,
        id: `note-${Date.now()}`,
        createdAt: nowISO,
        updatedAt: nowISO,
      };
      setNotes((prev) => [created, ...prev]);
      pushToast({ title: 'Note created', description: created.title, variant: 'success' });
      return created;
    },
    [pushToast]
  );

  const updateNote = useCallback((id: string, patch: Partial<Note>) => {
    const nowISO = formatDateISO(new Date());
    setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, ...patch, updatedAt: nowISO } : n)));
  }, []);

  const deleteNote = useCallback(
    (id: string) => {
      const target = notes.find((n) => n.id === id);
      setNotes((prev) => prev.filter((n) => n.id !== id));
      if (target) {
        pushToast({
          title: 'Note deleted',
          variant: 'info',
          undoLabel: 'Undo',
          onUndo: () => setNotes((prev) => [target, ...prev]),
        });
      }
    },
    [notes, pushToast]
  );

  // Project CRUD
  const addProject = useCallback(
    (proj: Omit<Project, 'id' | 'createdAt'>) => {
      const created: Project = { ...proj, id: `proj-${Date.now()}`, createdAt: formatDateISO(new Date()) };
      setProjects((prev) => [created, ...prev]);
      pushToast({ title: 'Project created', description: created.name, variant: 'success' });
    },
    [pushToast]
  );

  const updateProject = useCallback((id: string, patch: Partial<Project>) => {
    setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }, []);

  const deleteProject = useCallback(
    (id: string, deleteTasks = false) => {
      const target = projects.find((p) => p.id === id);
      setProjects((prev) => prev.filter((p) => p.id !== id));
      if (deleteTasks) {
        setTasks((prev) => prev.filter((t) => t.projectId !== id));
      } else {
        setTasks((prev) => prev.map((t) => (t.projectId === id ? { ...t, projectId: undefined } : t)));
      }
      if (target) {
        pushToast({ title: 'Project removed', description: target.name, variant: 'info' });
      }
    },
    [projects, pushToast]
  );

  const updateWidgets = useCallback((updater: (prev: DashboardWidgetConfig[]) => DashboardWidgetConfig[]) => {
    setWidgets(updater);
  }, []);

  // Notifications
  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const requestBrowserNotifications = useCallback(async () => {
    if (typeof Notification === 'undefined') {
      pushToast({ title: 'Browser notifications unavailable in this environment', variant: 'warning' });
      return;
    }
    try {
      const result = await Notification.requestPermission();
      if (result === 'granted') {
        setPreferences((prev) => ({
          ...prev,
          notifications: { ...prev.notifications, browserNotificationsEnabled: true },
        }));
        pushToast({ title: 'Browser notifications enabled', variant: 'success' });
      } else {
        setPreferences((prev) => ({
          ...prev,
          notifications: { ...prev.notifications, browserNotificationsEnabled: false },
        }));
        pushToast({ title: 'Notification permission not granted', variant: 'info' });
      }
    } catch {
      pushToast({ title: 'Could not request notification permission', variant: 'error' });
    }
  }, [pushToast]);

  // Data Reset / Backup
  const resetDemoData = useCallback(() => {
    const demo = createDemoData();
    setTasks(demo.tasks);
    setEvents(demo.events);
    setGoals(demo.goals);
    setHabits(demo.habits);
    setNotes(demo.notes);
    setProjects(demo.projects);
    setFocusSessions(demo.focusSessions);
    setNotifications(demo.notifications);
    setWidgets(demo.widgets);
    pushToast({ title: 'Sample demonstration data restored', variant: 'success' });
  }, [pushToast]);

  const clearAllData = useCallback(() => {
    setTasks([]);
    setEvents([]);
    setGoals([]);
    setHabits([]);
    setNotes([]);
    setProjects([]);
    setFocusSessions([]);
    setNotifications([]);
    setQuickScratchpad('');
    pushToast({ title: 'All workspace items cleared', variant: 'info' });
  }, [pushToast]);

  const exportFullBackup = useCallback(() => {
    return JSON.stringify(
      {
        version: 'lifeos-backup-1',
        exportedAt: new Date().toISOString(),
        tasks,
        events,
        goals,
        habits,
        notes,
        projects,
        focusSessions,
        widgets,
        appearance,
        profiles,
        customThemes,
        preferences,
        quickScratchpad,
      },
      null,
      2
    );
  }, [
    tasks,
    events,
    goals,
    habits,
    notes,
    projects,
    focusSessions,
    widgets,
    appearance,
    profiles,
    customThemes,
    preferences,
    quickScratchpad,
  ]);

  const importFullBackup = useCallback(
    (jsonStr: string): { ok: boolean; error?: string } => {
      try {
        const parsed = JSON.parse(jsonStr);
        if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.tasks)) {
          return { ok: false, error: 'Invalid LifeOS backup JSON.' };
        }
        setTasks(parsed.tasks ?? []);
        setEvents(parsed.events ?? []);
        setGoals(parsed.goals ?? []);
        setHabits(parsed.habits ?? []);
        setNotes(parsed.notes ?? []);
        setProjects(parsed.projects ?? []);
        setFocusSessions(parsed.focusSessions ?? []);
        if (Array.isArray(parsed.widgets)) setWidgets(parsed.widgets);
        if (parsed.appearance) setAppearance(parsed.appearance);
        if (Array.isArray(parsed.profiles)) setProfiles(parsed.profiles);
        if (Array.isArray(parsed.customThemes)) setCustomThemes(parsed.customThemes);
        if (parsed.preferences) setPreferences(parsed.preferences);
        if (typeof parsed.quickScratchpad === 'string') setQuickScratchpad(parsed.quickScratchpad);
        pushToast({ title: 'Workspace backup restored', variant: 'success' });
        return { ok: true };
      } catch {
        return { ok: false, error: 'Could not parse backup JSON.' };
      }
    },
    [pushToast]
  );

  const value: LifeOSContextValue = {
    activeSection,
    setActiveSection,
    workspaceTab,
    setWorkspaceTab,
    tasks,
    events,
    goals,
    habits,
    notes,
    projects,
    focusSessions,
    notifications,
    widgets,
    quickScratchpad,
    setQuickScratchpad,
    appearance,
    effectiveAppearance,
    previewThemeId,
    setPreviewThemeId,
    allThemes,
    customThemes,
    profiles,
    activeProfileId,
    preferences,
    setPreferences,
    applyTheme,
    setColorMode,
    updateAppearance,
    toggleFavoriteTheme,
    saveCustomTheme,
    deleteCustomTheme,
    restoreDefaultAppearance,
    switchProfile,
    createProfile,
    updateProfileMeta,
    duplicateProfile,
    deleteProfile,
    saveCurrentToActiveProfile,
    importSettingsJson,
    exportSettingsJson,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskDone,
    reorderTasks,
    addEvent,
    updateEvent,
    deleteEvent,
    addGoal,
    updateGoal,
    deleteGoal,
    addHabit,
    updateHabit,
    deleteHabit,
    toggleHabitDate,
    addNote,
    updateNote,
    deleteNote,
    addProject,
    updateProject,
    deleteProject,
    updateWidgets,
    markNotificationRead,
    markAllNotificationsRead,
    clearNotifications,
    requestBrowserNotifications,
    focusTimer,
    setFocusTimer,
    startFocusTimer,
    searchOpen,
    setSearchOpen,
    quickCreateOpen,
    setQuickCreateOpen,
    quickCreateType,
    setQuickCreateType,
    onboardingOpen,
    setOnboardingOpen,
    toasts,
    pushToast,
    dismissToast,
    resetDemoData,
    clearAllData,
    exportFullBackup,
    importFullBackup,
  };

  return <LifeOSContext.Provider value={value}>{children}</LifeOSContext.Provider>;
};

export function useLifeOS() {
  const ctx = useContext(LifeOSContext);
  if (!ctx) throw new Error('useLifeOS must be used within LifeOSProvider');
  return ctx;
}
