import React from 'react';
import {
  BarChart3,
  Calendar,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Compass,
  FileText,
  Flame,
  FolderKanban,
  HelpCircle,
  LayoutDashboard,
  Palette,
  Settings,
  Sun,
  Target,
  Timer,
  X,
} from 'lucide-react';
import { useLifeOS } from '../../context/LifeOSContext';
import { NavSection } from '../../types/lifeos';

export const NAV_ITEMS: { id: NavSection; label: string; icon: React.FC<{ className?: string }>; group: 'core' | 'system' }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, group: 'core' },
  { id: 'my-day', label: 'My Day', icon: Sun, group: 'core' },
  { id: 'tasks', label: 'My Tasks', icon: CheckSquare, group: 'core' },
  { id: 'calendar', label: 'Calendar', icon: Calendar, group: 'core' },
  { id: 'goals', label: 'Goals', icon: Target, group: 'core' },
  { id: 'habits', label: 'Habits', icon: Flame, group: 'core' },
  { id: 'notes', label: 'Notes', icon: FileText, group: 'core' },
  { id: 'focus', label: 'Focus Mode', icon: Timer, group: 'core' },
  { id: 'projects', label: 'Projects', icon: FolderKanban, group: 'core' },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, group: 'core' },
  { id: 'workspace', label: 'My Workspace', icon: Palette, group: 'system' },
  { id: 'settings', label: 'Settings', icon: Settings, group: 'system' },
  { id: 'help', label: 'Help & Support', icon: HelpCircle, group: 'system' },
];

export const Sidebar: React.FC<{
  mobileOpen: boolean;
  onCloseMobile: () => void;
}> = ({ mobileOpen, onCloseMobile }) => {
  const { activeSection, setActiveSection, effectiveAppearance, updateAppearance, tasks, focusTimer } = useLifeOS();
  const { layout } = effectiveAppearance;
  const collapsed = layout.sidebarCollapsed || !layout.showSidebarLabels;
  const pendingCount = tasks.filter((t) => t.status !== 'done').length;

  const toggleCollapse = () => {
    updateAppearance((prev) => ({
      ...prev,
      layout: { ...prev.layout, sidebarCollapsed: !prev.layout.sidebarCollapsed },
    }));
  };

  const renderNavList = (isMobile: boolean) => {
    const showText = isMobile || !collapsed;
    const coreItems = NAV_ITEMS.filter((i) => i.group === 'core');
    const systemItems = NAV_ITEMS.filter((i) => i.group === 'system');

    const renderItem = (item: (typeof NAV_ITEMS)[number]) => {
      const active = activeSection === item.id;
      const Icon = item.icon;
      return (
        <button
          key={item.id}
          type="button"
          onClick={() => {
            setActiveSection(item.id);
            if (isMobile) onCloseMobile();
          }}
          title={!showText ? item.label : undefined}
          aria-current={active ? 'page' : undefined}
          className="group relative w-full flex items-center gap-3 px-3 py-2.5 text-sm transition-colors duration-150 cursor-pointer lifeos-nav-text min-h-[40px]"
          style={{
            borderRadius: 'calc(var(--lifeos-radius) - 2px)',
            backgroundColor: active ? 'var(--lifeos-highlight)' : 'transparent',
            color: active ? 'var(--lifeos-accent)' : 'var(--lifeos-text)',
            fontWeight: active ? 600 : 500,
          }}
        >
          <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
          {showText && <span className="truncate flex-1 text-left">{item.label}</span>}
          {showText && item.id === 'tasks' && pendingCount > 0 && (
            <span className="text-xs tabular-nums font-medium" style={{ color: 'var(--lifeos-muted)' }}>
              {pendingCount}
            </span>
          )}
          {showText && item.id === 'focus' && focusTimer.running && (
            <span className="text-xs font-mono-tabular font-medium" style={{ color: 'var(--lifeos-accent)' }}>
              {String(Math.floor(focusTimer.secondsLeft / 60)).padStart(2, '0')}:
              {String(focusTimer.secondsLeft % 60).padStart(2, '0')}
            </span>
          )}
          {!showText && (
            <span
              role="tooltip"
              className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity fixed z-50 px-2.5 py-1 text-xs font-medium whitespace-nowrap shadow-md"
              style={{
                left: layout.navPosition === 'left' ? '74px' : undefined,
                right: layout.navPosition === 'right' ? '74px' : undefined,
                backgroundColor: 'var(--lifeos-button)',
                color: 'var(--lifeos-button-text)',
                borderRadius: '6px',
              }}
            >
              {item.label}
            </span>
          )}
        </button>
      );
    };

    return (
      <div className="flex flex-col h-full">
        {/* Brand Header */}
        <div
          className="flex items-center justify-between gap-2 px-4 h-16 shrink-0"
          style={{ borderBottom: '1px solid var(--lifeos-border)' }}
        >
          <button
            type="button"
            onClick={() => {
              setActiveSection('overview');
              if (isMobile) onCloseMobile();
            }}
            className="flex items-center gap-2.5 min-w-0 cursor-pointer text-left"
          >
            <span
              className="w-8 h-8 flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--lifeos-button)',
                color: 'var(--lifeos-button-text)',
                borderRadius: 'calc(var(--lifeos-radius) - 2px)',
              }}
            >
              <Compass className="w-4 h-4" aria-hidden="true" />
            </span>
            {showText && (
              <span className="text-base font-bold tracking-tight whitespace-nowrap lifeos-heading">
                LifeOS
              </span>
            )}
          </button>

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="p-2 rounded-md cursor-pointer"
              style={{ color: 'var(--lifeos-muted)' }}
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={toggleCollapse}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="p-1.5 rounded-md transition-colors cursor-pointer"
              style={{ color: 'var(--lifeos-muted)' }}
            >
              {layout.navPosition === 'left' ? (
                collapsed ? (
                  <ChevronRight className="w-4 h-4" />
                ) : (
                  <ChevronLeft className="w-4 h-4" />
                )
              ) : collapsed ? (
                <ChevronLeft className="w-4 h-4" />
              ) : (
                <ChevronRight className="w-4 h-4" />
              )}
            </button>
          )}
        </div>

        {/* Navigation Items */}
        <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-2.5 py-4 space-y-5">
          <div className="space-y-0.5">{coreItems.map(renderItem)}</div>
          <div
            className="pt-4 space-y-0.5"
            style={{ borderTop: '1px solid var(--lifeos-border)' }}
          >
            {systemItems.map(renderItem)}
          </div>
        </nav>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className="hidden lg:flex flex-col shrink-0 h-screen sticky top-0 transition-all duration-200"
        style={{
          width: collapsed ? '68px' : `${layout.sidebarWidthPx}px`,
          backgroundColor: 'var(--lifeos-sidebar)',
          borderRight: layout.navPosition === 'left' ? '1px solid var(--lifeos-border)' : undefined,
          borderLeft: layout.navPosition === 'right' ? '1px solid var(--lifeos-border)' : undefined,
        }}
      >
        {renderNavList(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          style={{ backgroundColor: 'rgba(9, 9, 11, 0.5)' }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onCloseMobile();
          }}
        >
          <aside
            className={`w-[272px] max-w-[85vw] h-full flex flex-col ${
              layout.navPosition === 'right' ? 'ml-auto' : ''
            }`}
            style={{
              backgroundColor: 'var(--lifeos-sidebar)',
              borderRight: layout.navPosition === 'left' ? '1px solid var(--lifeos-border)' : undefined,
              borderLeft: layout.navPosition === 'right' ? '1px solid var(--lifeos-border)' : undefined,
            }}
          >
            {renderNavList(true)}
          </aside>
        </div>
      )}
    </>
  );
};
