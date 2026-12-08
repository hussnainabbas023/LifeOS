import {
  CalendarEvent,
  DashboardWidgetConfig,
  FocusSession,
  Goal,
  Habit,
  Note,
  NotificationItem,
  Project,
  Task,
  UserPreferences,
} from '../types/lifeos';

export function formatDateISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysISO(base: Date, offsetDays: number): string {
  const d = new Date(base);
  d.setDate(d.getDate() + offsetDays);
  return formatDateISO(d);
}

export function createDemoData() {
  const now = new Date();
  const today = formatDateISO(now);
  const yesterday = addDaysISO(now, -1);
  const twoDaysAgo = addDaysISO(now, -2);
  const tomorrow = addDaysISO(now, 1);
  const inThreeDays = addDaysISO(now, 3);
  const inSevenDays = addDaysISO(now, 7);
  const inFourteenDays = addDaysISO(now, 14);

  const projects: Project[] = [
    {
      id: 'proj-1',
      name: 'Q4 Product Architecture & HCI Audit',
      description: 'Complete usability heuristics evaluation, accessibility verification, and design system documentation.',
      status: 'active',
      startDate: addDaysISO(now, -10),
      deadline: inFourteenDays,
      color: '#2563eb',
      createdAt: addDaysISO(now, -10),
    },
    {
      id: 'proj-2',
      name: 'Personal Wellness & Study Routine',
      description: 'Establish consistent morning focus blocks, hydration, and evening reading habits.',
      status: 'active',
      startDate: addDaysISO(now, -20),
      deadline: addDaysISO(now, 30),
      color: '#059669',
      createdAt: addDaysISO(now, -20),
    },
    {
      id: 'proj-3',
      name: 'Annual Tax & Financial Filing',
      description: 'Organize receipts, statements, and quarterly expense summaries.',
      status: 'planning',
      startDate: today,
      deadline: addDaysISO(now, 25),
      color: '#d97706',
      createdAt: today,
    },
  ];

  const tasks: Task[] = [
    {
      id: 'task-1',
      title: 'Review WCAG 2.2 AA contrast ratios across workspace themes',
      description: 'Verify every foreground/background surface pair achieves at least 4.5:1 contrast for body copy.',
      status: 'in-progress',
      priority: 'high',
      category: 'Design',
      tags: ['accessibility', 'ui'],
      dueDate: today,
      dueTime: '14:30',
      reminder: '14:00',
      inMyDay: true,
      projectId: 'proj-1',
      subtasks: [
        { id: 'st-1', title: 'Check light mode neutral surfaces', completed: true },
        { id: 'st-2', title: 'Check dark mode optical weight', completed: false },
      ],
      order: 0,
      createdAt: yesterday,
    },
    {
      id: 'task-2',
      title: 'Prepare sprint review presentation slides',
      description: 'Summarize completed user research findings and key task completion metrics.',
      status: 'todo',
      priority: 'urgent',
      category: 'Work',
      tags: ['presentation', 'team'],
      dueDate: today,
      dueTime: '16:00',
      reminder: '15:30',
      inMyDay: true,
      projectId: 'proj-1',
      subtasks: [
        { id: 'st-3', title: 'Export analytics chart summaries', completed: false },
        { id: 'st-4', title: 'Write executive 3-point summary', completed: false },
      ],
      order: 1,
      createdAt: twoDaysAgo,
    },
    {
      id: 'task-3',
      title: '30-minute evening walk & screen break',
      description: 'Step outside before sunset without phone notifications.',
      status: 'todo',
      priority: 'medium',
      category: 'Health',
      tags: ['wellness'],
      dueDate: today,
      dueTime: '18:00',
      inMyDay: true,
      projectId: 'proj-2',
      subtasks: [],
      order: 2,
      createdAt: today,
    },
    {
      id: 'task-4',
      title: 'Read Chapter 4 of The Design of Everyday Things',
      description: 'Take structured margin notes on affordances, signifiers, and constraints.',
      status: 'done',
      priority: 'medium',
      category: 'Study',
      tags: ['hci', 'reading'],
      dueDate: today,
      inMyDay: true,
      projectId: 'proj-2',
      subtasks: [],
      order: 3,
      createdAt: yesterday,
      completedAt: today,
    },
    {
      id: 'task-5',
      title: 'Renew cloud backup & verify archive integrity',
      description: 'Check automated snapshot schedule and export monthly JSON backup.',
      status: 'todo',
      priority: 'high',
      category: 'Personal',
      tags: ['maintenance'],
      dueDate: yesterday, // intentionally overdue to showcase overdue indicator!
      inMyDay: false,
      projectId: 'proj-3',
      subtasks: [],
      order: 4,
      createdAt: twoDaysAgo,
    },
    {
      id: 'task-6',
      title: 'Draft quarterly roadmap milestones',
      description: 'Align deliverables with team availability for the next six weeks.',
      status: 'todo',
      priority: 'low',
      category: 'Work',
      tags: ['planning'],
      dueDate: inThreeDays,
      inMyDay: false,
      projectId: 'proj-1',
      subtasks: [],
      order: 5,
      createdAt: today,
    },
    {
      id: 'task-7',
      title: 'Organize Q4 digital invoices folder',
      description: 'Sort PDF receipts by month and vendor.',
      status: 'done',
      priority: 'low',
      category: 'Finance',
      tags: ['tax'],
      dueDate: yesterday,
      inMyDay: false,
      projectId: 'proj-3',
      subtasks: [],
      order: 6,
      createdAt: twoDaysAgo,
      completedAt: yesterday,
    },
  ];

  const events: CalendarEvent[] = [
    {
      id: 'evt-1',
      title: 'Morning Deep Focus Block',
      description: 'Uninterrupted design & documentation work.',
      date: today,
      startTime: '09:30',
      endTime: '11:00',
      category: 'Work',
      color: '#2563eb',
      reminderMinutes: 15,
    },
    {
      id: 'evt-2',
      title: 'HCI Design Critique & Sync',
      description: 'Walk through accessibility settings and personalization controls.',
      date: today,
      startTime: '14:00',
      endTime: '15:00',
      category: 'Meeting',
      color: '#7c3aed',
      reminderMinutes: 10,
    },
    {
      id: 'evt-3',
      title: 'Strength & Mobility Session',
      description: '45-minute full body mobility routine.',
      date: today,
      startTime: '17:30',
      endTime: '18:15',
      category: 'Health',
      color: '#059669',
      reminderMinutes: 30,
    },
    {
      id: 'evt-4',
      title: 'Weekly Planning & Review',
      description: 'Review active goals, clear inbox tasks, and schedule priorities.',
      date: tomorrow,
      startTime: '10:00',
      endTime: '11:00',
      category: 'Personal',
      color: '#d97706',
    },
    {
      id: 'evt-5',
      title: 'Research Seminar: Cognitive Load in UI',
      description: 'Take notes on progressive disclosure patterns.',
      date: inThreeDays,
      startTime: '13:00',
      endTime: '14:30',
      category: 'Study',
      color: '#0284c7',
    },
  ];

  const goals: Goal[] = [
    {
      id: 'goal-1',
      title: 'Complete HCI Usability & Accessibility Certification',
      description: 'Finish all 6 modules and practical heuristic evaluation workbook.',
      timeframe: 'monthly',
      domain: 'professional',
      status: 'in-progress',
      deadline: inFourteenDays,
      progress: 67,
      milestones: [
        { id: 'ms-1', title: 'Complete Nielsen Heuristics case study', completed: true },
        { id: 'ms-2', title: 'Audit WCAG 2.2 AA color & keyboard compliance', completed: true },
        { id: 'ms-3', title: 'Submit final interactive prototype', completed: false },
      ],
      createdAt: addDaysISO(now, -14),
    },
    {
      id: 'goal-2',
      title: 'Maintain 20 Hours of Deep Work This Week',
      description: 'Log focused Pomodoro blocks without context switching.',
      timeframe: 'weekly',
      domain: 'professional',
      status: 'in-progress',
      deadline: inThreeDays,
      progress: 55,
      milestones: [
        { id: 'ms-4', title: '10 hours logged by Wednesday', completed: true },
        { id: 'ms-5', title: '20 hours logged by Sunday', completed: false },
      ],
      createdAt: addDaysISO(now, -4),
    },
    {
      id: 'goal-3',
      title: 'Finish 3 Daily High-Impact Priorities',
      description: 'Complete all starred My Day tasks before 17:00.',
      timeframe: 'daily',
      domain: 'personal',
      status: 'in-progress',
      deadline: today,
      progress: 33,
      milestones: [
        { id: 'ms-6', title: 'Complete morning study reading', completed: true },
        { id: 'ms-7', title: 'Finish contrast audit', completed: false },
        { id: 'ms-8', title: 'Evening walk', completed: false },
      ],
      createdAt: today,
    },
    {
      id: 'goal-4',
      title: 'Read 24 Non-Fiction Books This Year',
      description: 'Two books per month across psychology, design, and systems thinking.',
      timeframe: 'yearly',
      domain: 'personal',
      status: 'in-progress',
      deadline: addDaysISO(now, 23),
      progress: 92,
      milestones: [
        { id: 'ms-9', title: '20 books completed', completed: true },
        { id: 'ms-10', title: '22 books completed', completed: true },
        { id: 'ms-11', title: '24 books completed', completed: false },
      ],
      createdAt: addDaysISO(now, -180),
    },
  ];

  // Build 10 days of realistic habit completion dates
  const lastDays = (offsets: number[]) => offsets.map((o) => addDaysISO(now, o));

  const habits: Habit[] = [
    {
      id: 'hab-1',
      name: 'Morning Deep Reading (20 min)',
      description: 'Read physical book or technical paper before opening messages.',
      category: 'Learning',
      frequency: 'daily',
      targetDaysPerWeek: 7,
      reminderTime: '08:00',
      completedDates: lastDays([0, -1, -2, -3, -4, -6, -7, -8, -10]),
      createdAt: addDaysISO(now, -30),
    },
    {
      id: 'hab-2',
      name: 'Hydration — 2.5L Water',
      description: 'Keep desk carafe filled throughout focus sessions.',
      category: 'Health',
      frequency: 'daily',
      targetDaysPerWeek: 7,
      reminderTime: '11:00',
      completedDates: lastDays([-1, -2, -3, -5, -6, -7, -9]),
      createdAt: addDaysISO(now, -25),
    },
    {
      id: 'hab-3',
      name: 'Daily Shutdown & Tomorrow Plan',
      description: 'Spend 10 minutes organizing tomorrow’s top 3 tasks.',
      category: 'Productivity',
      frequency: 'weekdays',
      targetDaysPerWeek: 5,
      reminderTime: '18:30',
      completedDates: lastDays([-1, -2, -3, -4, -7, -8, -9]),
      createdAt: addDaysISO(now, -20),
    },
    {
      id: 'hab-4',
      name: 'Outdoor Movement / Stretch',
      description: 'At least 25 minutes away from screens.',
      category: 'Fitness',
      frequency: 'daily',
      targetDaysPerWeek: 5,
      reminderTime: '17:30',
      completedDates: lastDays([0, -2, -4, -5, -8]),
      createdAt: addDaysISO(now, -18),
    },
  ];

  const notes: Note[] = [
    {
      id: 'note-1',
      title: 'HCI Design Principles Checklist',
      content:
        'Key takeaways for clean personal software:\n• Visibility of system status: show clear immediate feedback on every save and state change.\n• Recognition over recall: keep frequent actions visible and keyboard shortcuts discoverable.\n• Flexibility & efficiency: support both beginners (clean defaults) and power users (Cmd+K, profiles).\n• Error prevention: ask before destructive deletes and validate color contrast automatically.',
      category: 'Design',
      pinned: true,
      favorite: true,
      isChecklist: false,
      checklistItems: [],
      updatedAt: today,
      createdAt: twoDaysAgo,
    },
    {
      id: 'note-2',
      title: 'Weekly Grocery & Errands',
      content: '',
      category: 'Personal',
      pinned: false,
      favorite: false,
      isChecklist: true,
      checklistItems: [
        { id: 'cl-1', text: 'Whole bean coffee & green tea', checked: true },
        { id: 'cl-2', text: 'Fresh berries, spinach, avocados', checked: false },
        { id: 'cl-3', text: 'A5 dot-grid notebook refill', checked: false },
      ],
      updatedAt: yesterday,
      createdAt: yesterday,
    },
    {
      id: 'note-3',
      title: 'Meeting Notes — Accessibility Review',
      content:
        'Action items from today’s sync:\n1. Ensure text scaling from 10px to 40px never breaks button alignment.\n2. Provide color-blind safe semantic palettes alongside explicit text labels.\n3. Allow JSON export & import of personalization profiles.',
      category: 'Work',
      pinned: true,
      favorite: false,
      isChecklist: false,
      checklistItems: [],
      updatedAt: today,
      createdAt: today,
    },
  ];

  const focusSessions: FocusSession[] = [
    {
      id: 'foc-1',
      mode: 'focus',
      durationMinutes: 25,
      taskId: 'task-1',
      taskTitle: 'Review WCAG 2.2 AA contrast ratios across workspace themes',
      completedAt: `${today}T10:15:00`,
    },
    {
      id: 'foc-2',
      mode: 'focus',
      durationMinutes: 25,
      taskId: 'task-4',
      taskTitle: 'Read Chapter 4 of The Design of Everyday Things',
      completedAt: `${today}T11:05:00`,
    },
    {
      id: 'foc-3',
      mode: 'focus',
      durationMinutes: 50,
      taskId: 'task-2',
      taskTitle: 'Prepare sprint review presentation slides',
      completedAt: `${yesterday}T15:30:00`,
    },
    {
      id: 'foc-4',
      mode: 'focus',
      durationMinutes: 25,
      completedAt: `${twoDaysAgo}T09:45:00`,
    },
  ];

  const notifications: NotificationItem[] = [
    {
      id: 'notif-1',
      title: 'Overdue Task',
      message: '"Renew cloud backup & verify archive integrity" was due yesterday.',
      type: 'task',
      read: false,
      createdAt: today,
      targetSection: 'tasks',
    },
    {
      id: 'notif-2',
      title: 'Upcoming Event Today',
      message: 'HCI Design Critique & Sync starts at 14:00.',
      type: 'event',
      read: false,
      createdAt: today,
      targetSection: 'calendar',
    },
    {
      id: 'notif-3',
      title: 'Habit Reminder',
      message: '2 daily habits remaining for today (Hydration & Shutdown Plan).',
      type: 'habit',
      read: false,
      createdAt: today,
      targetSection: 'habits',
    },
  ];

  const widgets: DashboardWidgetConfig[] = [
    { id: 'daily-overview', title: 'Daily Overview', visible: true, size: 'full', order: 0 },
    { id: 'todays-tasks', title: "Today's Tasks", visible: true, size: 'wide', order: 1 },
    { id: 'daily-progress', title: 'Daily Progress', visible: true, size: 'compact', order: 2 },
    { id: 'upcoming-events', title: 'Upcoming Events', visible: true, size: 'compact', order: 3 },
    { id: 'important-reminders', title: 'Important Reminders', visible: true, size: 'compact', order: 4 },
    { id: 'focus-shortcut', title: 'Focus Session Shortcut', visible: true, size: 'compact', order: 5 },
    { id: 'quick-notes', title: 'Quick Notes', visible: true, size: 'wide', order: 6 },
    { id: 'calendar-preview', title: 'Calendar Preview', visible: true, size: 'compact', order: 7 },
    { id: 'weekly-summary', title: 'Weekly Productivity Summary', visible: true, size: 'wide', order: 8 },
  ];

  const preferences: UserPreferences = {
    userName: 'Alex',
    clock24h: false,
    onboardingCompleted: false,
    onboardingDismissed: false,
    favoriteThemeIds: ['pure-white', 'soft-ivory', 'deep-navy', 'sage-garden'],
    themeSchedule: {
      enabled: false,
      dayStartHour: 7,
      nightStartHour: 19,
      dayThemeId: 'pure-white',
      nightThemeId: 'deep-navy',
    },
    notifications: {
      taskReminders: true,
      eventReminders: true,
      habitReminders: true,
      goalUpdates: true,
      browserNotificationsEnabled: false,
    },
    privacy: {
      localOnlyNoticeAcknowledged: true,
      autoSaveNotes: true,
    },
    recentSections: ['overview', 'my-day', 'tasks', 'workspace'],
  };

  // Unused variable suppression for future milestone
  void inSevenDays;

  return {
    tasks,
    events,
    goals,
    habits,
    notes,
    projects,
    focusSessions,
    notifications,
    widgets,
    preferences,
  };
}
