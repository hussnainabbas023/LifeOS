import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Check,
  CheckSquare,
  FileText,
  Menu,
  Moon,
  Palette,
  Plus,
  Search,
  Sparkles,
  Sun,
  Target,
  CalendarPlus,
  Trash2,
} from 'lucide-react';
import { useLifeOS } from '../../context/LifeOSContext';
import { NAV_ITEMS } from './Sidebar';

export const TopBar: React.FC<{
  onOpenMobileNav: () => void;
}> = ({ onOpenMobileNav }) => {
  const {
    activeSection,
    setActiveSection,
    setWorkspaceTab,
    effectiveAppearance,
    setColorMode,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    clearNotifications,
    setSearchOpen,
    setQuickCreateOpen,
    setQuickCreateType,
    profiles,
    activeProfileId,
    switchProfile,
    previewThemeId,
    setPreviewThemeId,
    applyTheme,
    allThemes,
  } = useLifeOS();

  const [notifOpen, setNotifOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const quickRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (quickRef.current && !quickRef.current.contains(e.target as Node)) setQuickOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const currentNav = NAV_ITEMS.find((i) => i.id === activeSection);
  const unreadCount = notifications.filter((n) => !n.read).length;
  const isDark = effectiveAppearance.colorMode === 'dark';
  const activeProfile = profiles.find((p) => p.id === activeProfileId);
  const previewTheme = previewThemeId ? allThemes.find((t) => t.id === previewThemeId) : null;

  return (
    <>
      {previewTheme && (
        <div
          className="px-4 py-2 flex flex-wrap items-center justify-between gap-3 text-xs"
          style={{
            backgroundColor: 'var(--lifeos-highlight)',
            borderBottom: '1px solid var(--lifeos-border)',
            color: 'var(--lifeos-text)',
          }}
        >
          <span>
            Previewing theme: <strong>{previewTheme.name}</strong> — test the interface before deciding.
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPreviewThemeId(null)}
              className="px-2.5 py-1 rounded border text-xs font-medium cursor-pointer"
              style={{ borderColor: 'var(--lifeos-border)', backgroundColor: 'var(--lifeos-card)' }}
            >
              Cancel Preview
            </button>
            <button
              type="button"
              onClick={() => applyTheme(previewTheme.id)}
              className="px-2.5 py-1 rounded text-xs font-medium cursor-pointer"
              style={{ backgroundColor: 'var(--lifeos-button)', color: 'var(--lifeos-button-text)' }}
            >
              Apply Theme
            </button>
          </div>
        </div>
      )}

      <header
        className="sticky top-0 z-30 h-16 px-4 sm:px-6 flex items-center justify-between gap-4"
        style={{
          backgroundColor: 'var(--lifeos-card)',
          borderBottom: '1px solid var(--lifeos-border)',
        }}
      >
        {/* Left: Mobile Trigger + Page Title */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileNav}
            aria-label="Open navigation menu"
            className="lg:hidden p-2 -ml-1 rounded-md cursor-pointer"
            style={{ color: 'var(--lifeos-text)' }}
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 text-sm min-w-0">
            <span className="hidden sm:inline" style={{ color: 'var(--lifeos-muted)' }}>
              LifeOS
            </span>
            <span className="hidden sm:inline" style={{ color: 'var(--lifeos-muted)' }} aria-hidden="true">
              /
            </span>
            <h1 className="font-semibold text-base truncate">{currentNav?.label ?? 'Overview'}</h1>
          </div>
        </div>

        {/* Right: Global Search, Quick Create, Notifications, Mode/Profile */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Global Search Trigger */}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Global search and command palette"
            className="flex items-center gap-2 px-3 py-1.5 text-xs transition-colors cursor-pointer min-h-[36px]"
            style={{
              backgroundColor: 'var(--lifeos-hover)',
              color: 'var(--lifeos-muted)',
              border: '1px solid var(--lifeos-border)',
              borderRadius: 'calc(var(--lifeos-radius) - 2px)',
            }}
          >
            <Search className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden md:inline whitespace-nowrap">Search workspace...</span>
            <kbd
              className="hidden sm:inline-block px-1.5 py-0.5 text-[11px] font-mono-tabular"
              style={{
                backgroundColor: 'var(--lifeos-card)',
                border: '1px solid var(--lifeos-border)',
                borderRadius: '4px',
              }}
            >
              ⌘K
            </kbd>
          </button>

          {/* Profile Quick Switcher */}
          <div className="relative hidden sm:block" ref={profileRef}>
            <button
              type="button"
              onClick={() => setProfileOpen((v) => !v)}
              aria-expanded={profileOpen}
              aria-label="Switch workspace profile"
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium cursor-pointer min-h-[36px]"
              style={{
                border: '1px solid var(--lifeos-border)',
                borderRadius: 'calc(var(--lifeos-radius) - 2px)',
                backgroundColor: 'var(--lifeos-card)',
                color: 'var(--lifeos-text)',
              }}
            >
              <Palette className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--lifeos-accent)' }} />
              <span className="max-w-[125px] truncate">{activeProfile?.name ?? 'Workspace'}</span>
            </button>
            {profileOpen && (
              <div
                className="absolute right-0 mt-2 w-64 p-2 z-50"
                style={{
                  backgroundColor: 'var(--lifeos-card)',
                  border: '1px solid var(--lifeos-border)',
                  borderRadius: 'var(--lifeos-radius)',
                  boxShadow: '0 12px 32px rgba(0,0,0,0.14)',
                }}
              >
                <div className="px-2.5 py-1.5 text-xs font-semibold" style={{ color: 'var(--lifeos-muted)' }}>
                  Appearance Profiles
                </div>
                <div className="space-y-0.5">
                  {profiles.map((prof) => {
                    const active = prof.id === activeProfileId;
                    return (
                      <button
                        key={prof.id}
                        type="button"
                        onClick={() => {
                          switchProfile(prof.id);
                          setProfileOpen(false);
                        }}
                        className="w-full flex items-center justify-between gap-2 px-2.5 py-2 text-xs text-left rounded cursor-pointer"
                        style={{
                          backgroundColor: active ? 'var(--lifeos-highlight)' : 'transparent',
                          color: active ? 'var(--lifeos-accent)' : 'var(--lifeos-text)',
                        }}
                      >
                        <span className="truncate font-medium">{prof.name}</span>
                        {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
                <div className="pt-2 mt-2" style={{ borderTop: '1px solid var(--lifeos-border)' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveSection('workspace');
                      setWorkspaceTab('themes');
                      setProfileOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs font-medium rounded cursor-pointer"
                    style={{ color: 'var(--lifeos-accent)' }}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Open Personalization Center
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Light / Dark Quick Toggle */}
          <button
            type="button"
            onClick={() => setColorMode(isDark ? 'light' : 'dark')}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="p-2 rounded-md cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center"
            style={{
              border: '1px solid var(--lifeos-border)',
              borderRadius: 'calc(var(--lifeos-radius) - 2px)',
              color: 'var(--lifeos-text)',
            }}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Notifications Center */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setNotifOpen((v) => !v)}
              aria-label={`Notifications (${unreadCount} unread)`}
              aria-expanded={notifOpen}
              className="relative p-2 rounded-md cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center"
              style={{
                border: '1px solid var(--lifeos-border)',
                borderRadius: 'calc(var(--lifeos-radius) - 2px)',
                color: 'var(--lifeos-text)',
              }}
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span
                  className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 text-[10px] font-bold flex items-center justify-center rounded-full tabular-nums"
                  style={{
                    backgroundColor: 'var(--lifeos-error)',
                    color: '#ffffff',
                  }}
                >
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div
                className="absolute right-0 mt-2 w-80 max-w-[90vw] p-3 z-50"
                style={{
                  backgroundColor: 'var(--lifeos-card)',
                  border: '1px solid var(--lifeos-border)',
                  borderRadius: 'var(--lifeos-radius)',
                  boxShadow: '0 14px 36px rgba(0,0,0,0.16)',
                }}
              >
                <div className="flex items-center justify-between pb-2 mb-2" style={{ borderBottom: '1px solid var(--lifeos-border)' }}>
                  <span className="text-xs font-semibold">Notifications</span>
                  <div className="flex items-center gap-2">
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-xs cursor-pointer"
                        style={{ color: 'var(--lifeos-accent)' }}
                      >
                        Mark all read
                      </button>
                    )}
                    {notifications.length > 0 && (
                      <button
                        type="button"
                        onClick={clearNotifications}
                        aria-label="Clear all notifications"
                        className="p-1 cursor-pointer"
                        style={{ color: 'var(--lifeos-muted)' }}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {notifications.length === 0 ? (
                  <p className="text-xs py-6 text-center" style={{ color: 'var(--lifeos-muted)' }}>
                    You are all caught up. No pending reminders.
                  </p>
                ) : (
                  <div className="space-y-2 max-h-72 overflow-y-auto">
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        className="p-2.5 rounded-md text-xs flex items-start justify-between gap-2"
                        style={{
                          backgroundColor: n.read ? 'transparent' : 'var(--lifeos-hover)',
                          border: '1px solid var(--lifeos-border)',
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            markNotificationRead(n.id);
                            if (n.targetSection) setActiveSection(n.targetSection);
                            setNotifOpen(false);
                          }}
                          className="text-left flex-1 cursor-pointer"
                        >
                          <div className="font-semibold flex items-center gap-1.5">
                            <span>{n.title}</span>
                            {!n.read && (
                              <span className="text-[10px] font-semibold" style={{ color: 'var(--lifeos-accent)' }}>
                                New
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 leading-snug" style={{ color: 'var(--lifeos-muted)' }}>
                            {n.message}
                          </p>
                        </button>
                        {!n.read && (
                          <button
                            type="button"
                            onClick={() => markNotificationRead(n.id)}
                            aria-label="Mark notification as read"
                            className="p-1 cursor-pointer shrink-0"
                            style={{ color: 'var(--lifeos-accent)' }}
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <div className="pt-2 mt-2 flex justify-between items-center" style={{ borderTop: '1px solid var(--lifeos-border)' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveSection('settings');
                      setNotifOpen(false);
                    }}
                    className="text-xs cursor-pointer"
                    style={{ color: 'var(--lifeos-muted)' }}
                  >
                    Notification Preferences
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Global Quick-Action Button */}
          <div className="relative" ref={quickRef}>
            <button
              type="button"
              onClick={() => setQuickOpen((v) => !v)}
              aria-expanded={quickOpen}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer min-h-[36px]"
              style={{
                backgroundColor: 'var(--lifeos-button)',
                color: 'var(--lifeos-button-text)',
                borderRadius: 'calc(var(--lifeos-radius) - 2px)',
              }}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create</span>
            </button>

            {quickOpen && (
              <div
                className="absolute right-0 mt-2 w-48 p-1.5 z-50"
                style={{
                  backgroundColor: 'var(--lifeos-card)',
                  border: '1px solid var(--lifeos-border)',
                  borderRadius: 'var(--lifeos-radius)',
                  boxShadow: '0 12px 32px rgba(0,0,0,0.16)',
                }}
              >
                {(
                  [
                    { type: 'task', label: 'New Task', icon: CheckSquare },
                    { type: 'note', label: 'Quick Note', icon: FileText },
                    { type: 'event', label: 'Schedule Event', icon: CalendarPlus },
                    { type: 'goal', label: 'New Goal', icon: Target },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.type}
                      type="button"
                      onClick={() => {
                        setQuickCreateType(item.type);
                        setQuickCreateOpen(true);
                        setQuickOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded text-left cursor-pointer hover:opacity-80"
                      style={{ color: 'var(--lifeos-text)' }}
                    >
                      <Icon className="w-3.5 h-3.5" style={{ color: 'var(--lifeos-accent)' }} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </header>
    </>
  );
};
