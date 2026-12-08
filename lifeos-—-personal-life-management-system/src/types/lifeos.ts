export type NavSection =
  | 'overview'
  | 'tasks'
  | 'my-day'
  | 'calendar'
  | 'goals'
  | 'habits'
  | 'notes'
  | 'focus'
  | 'projects'
  | 'analytics'
  | 'workspace'
  | 'settings'
  | 'help';

export type PersonalizationTab =
  | 'themes'
  | 'colors'
  | 'typography'
  | 'layout'
  | 'accessibility'
  | 'profiles';

export type Priority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'todo' | 'in-progress' | 'done';

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: Priority;
  category: string;
  tags: string[];
  dueDate?: string; // YYYY-MM-DD
  dueTime?: string; // HH:MM
  reminder?: string; // ISO or HH:MM
  inMyDay: boolean;
  projectId?: string;
  subtasks: Subtask[];
  order: number;
  createdAt: string;
  completedAt?: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  category: 'Work' | 'Personal' | 'Health' | 'Study' | 'Meeting';
  color: string;
  reminderMinutes?: number;
}

export type GoalTimeframe = 'daily' | 'weekly' | 'monthly' | 'yearly';
export type GoalDomain = 'personal' | 'professional';
export type GoalStatus = 'in-progress' | 'completed' | 'paused';

export interface Milestone {
  id: string;
  title: string;
  completed: boolean;
}

export interface Goal {
  id: string;
  title: string;
  description: string;
  timeframe: GoalTimeframe;
  domain: GoalDomain;
  status: GoalStatus;
  deadline: string; // YYYY-MM-DD
  progress: number; // 0-100
  milestones: Milestone[];
  createdAt: string;
}

export interface Habit {
  id: string;
  name: string;
  description: string;
  category: string;
  frequency: 'daily' | 'weekdays' | 'weekends';
  targetDaysPerWeek: number;
  reminderTime?: string;
  completedDates: string[]; // YYYY-MM-DD[]
  createdAt: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  category: string;
  pinned: boolean;
  favorite: boolean;
  isChecklist: boolean;
  checklistItems: { id: string; text: string; checked: boolean }[];
  updatedAt: string;
  createdAt: string;
}

export type ProjectStatus = 'planning' | 'active' | 'on-hold' | 'completed';

export interface Project {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  startDate: string;
  deadline: string;
  color: string;
  createdAt: string;
}

export interface FocusSession {
  id: string;
  mode: 'focus' | 'short-break' | 'long-break';
  durationMinutes: number;
  taskId?: string;
  taskTitle?: string;
  completedAt: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'task' | 'event' | 'habit' | 'goal' | 'system';
  read: boolean;
  createdAt: string;
  targetSection?: NavSection;
}

export type WidgetId =
  | 'daily-overview'
  | 'todays-tasks'
  | 'upcoming-events'
  | 'daily-progress'
  | 'important-reminders'
  | 'quick-notes'
  | 'focus-shortcut'
  | 'calendar-preview'
  | 'weekly-summary';

export interface DashboardWidgetConfig {
  id: WidgetId;
  title: string;
  visible: boolean;
  size: 'compact' | 'wide' | 'full';
  order: number;
}

export type ThemeCategory =
  | 'light'
  | 'dark'
  | 'professional'
  | 'nature'
  | 'creative'
  | 'custom';

export interface ColorTokens {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  sidebar: string;
  card: string;
  text: string;
  heading: string;
  muted: string;
  border: string;
  button: string;
  buttonText: string;
  hover: string;
  highlight: string;
  success: string;
  warning: string;
  error: string;
}

export interface GradientConfig {
  enabled: boolean;
  startColor: string;
  endColor: string;
  angle: number;
  pattern: 'none' | 'dots' | 'grid';
}

export interface ThemeDefinition {
  id: string;
  name: string;
  category: ThemeCategory;
  isDark: boolean;
  description: string;
  colors: ColorTokens;
}

export type FontSizePreset =
  | 'xs'
  | 'sm'
  | 'normal'
  | 'md'
  | 'lg'
  | 'xl'
  | 'xxl'
  | 'xxxl'
  | 'custom';

export interface TypographyConfig {
  globalFont: string;
  headingFont: string;
  bodyFont: string;
  navFont: string;
  buttonFont: string;
  sizePreset: FontSizePreset;
  baseFontSizePx: number; // 10 - 40
  fontWeight: 400 | 500 | 600;
  lineHeight: number; // 1.2 - 2.0
  letterSpacingEm: number; // -0.02 - 0.12
  wordSpacingEm: number; // 0 - 0.2
  headingScale: number; // 0.85 - 1.35
}

export type DensityPreset = 'compact' | 'comfortable' | 'spacious';
export type ShadowLevel = 'none' | 'subtle' | 'elevated';
export type NavPosition = 'left' | 'right';
export type GridColumnsMode = 'auto' | '2' | '3';

export interface LayoutConfig {
  density: DensityPreset;
  contentMaxWidthPx: number; // 960 - 1680 (or 9999 for full)
  sidebarWidthPx: number; // 210 - 320
  sidebarCollapsed: boolean;
  showSidebarLabels: boolean;
  navPosition: NavPosition;
  cardPaddingPx: number; // 12 - 32
  sectionGapPx: number; // 12 - 36
  borderRadiusPx: number; // 0 - 20
  shadowLevel: ShadowLevel;
  gridColumns: GridColumnsMode;
}

export type ColorBlindPalette =
  | 'default'
  | 'deuteranopia-protanopia'
  | 'tritanopia'
  | 'monochrome';

export interface AccessibilityConfig {
  highContrast: boolean;
  reducedMotion: boolean;
  largerText: boolean;
  dyslexiaFriendlyFont: boolean;
  increasedLineSpacing: boolean;
  increasedLetterSpacing: boolean;
  enhancedFocusIndicators: boolean;
  colorBlindPalette: ColorBlindPalette;
  comfortableReadingMode: boolean;
}

export interface ThemeSchedule {
  enabled: boolean;
  dayStartHour: number; // 0-23
  nightStartHour: number; // 0-23
  dayThemeId: string;
  nightThemeId: string;
}

export type ColorMode = 'light' | 'dark' | 'system';

export interface WorkspaceAppearance {
  themeId: string;
  colorMode: ColorMode;
  colors: ColorTokens;
  gradient: GradientConfig;
  typography: TypographyConfig;
  layout: LayoutConfig;
  accessibility: AccessibilityConfig;
}

export interface PersonalizationProfile {
  id: string;
  name: string;
  description: string;
  appearance: WorkspaceAppearance;
  updatedAt: string;
}

export interface UserPreferences {
  userName: string;
  clock24h: boolean;
  onboardingCompleted: boolean;
  onboardingDismissed: boolean;
  favoriteThemeIds: string[];
  themeSchedule: ThemeSchedule;
  notifications: {
    taskReminders: boolean;
    eventReminders: boolean;
    habitReminders: boolean;
    goalUpdates: boolean;
    browserNotificationsEnabled: boolean;
  };
  privacy: {
    localOnlyNoticeAcknowledged: boolean;
    autoSaveNotes: boolean;
  };
  recentSections: NavSection[];
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'info' | 'success' | 'warning' | 'error';
  undoLabel?: string;
  onUndo?: () => void;
}
