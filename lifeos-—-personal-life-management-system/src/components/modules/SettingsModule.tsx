import React, { useState } from 'react';
import {
  Accessibility,
  Bell,
  Database,
  Download,
  Layers,
  Layout,
  Palette,
  RefreshCw,
  Shield,
  SwatchBook,
  Trash2,
  Type,
  Upload,
} from 'lucide-react';
import { useLifeOS } from '../../context/LifeOSContext';
import { PersonalizationTab } from '../../types/lifeos';
import { Button, ConfirmDialog, Modal } from '../ui/ThemeComponents';

export const SettingsModule: React.FC = () => {
  const {
    preferences,
    setPreferences,
    setActiveSection,
    setWorkspaceTab,
    requestBrowserNotifications,
    resetDemoData,
    clearAllData,
    exportFullBackup,
    importFullBackup,
    pushToast,
  } = useLifeOS();

  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [importJson, setImportJson] = useState('');
  const [importErr, setImportErr] = useState('');

  const openPersonalization = (tab: PersonalizationTab) => {
    setWorkspaceTab(tab);
    setActiveSection('workspace');
  };

  const handleDownloadBackup = () => {
    const content = exportFullBackup();
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lifeos-full-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast({ title: 'Full workspace backup downloaded', variant: 'success' });
  };

  const handleImportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = importFullBackup(importJson);
    if (!res.ok) {
      setImportErr(res.error ?? 'Import failed.');
      return;
    }
    setImportErr('');
    setImportJson('');
    setImportOpen(false);
  };

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setImportJson(String(reader.result ?? ''));
      setImportErr('');
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Settings</h2>
        <p className="text-sm mt-0.5" style={{ color: 'var(--lifeos-muted)' }}>
          Manage your profile, workspace personalization shortcuts, notifications, privacy, and local backups.
        </p>
      </div>

      {/* Personal Details & Clock */}
      <div className="lifeos-card space-y-4">
        <h3 className="text-sm font-semibold">General Preferences</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <label className="block space-y-1.5">
            <span className="font-medium">Display Name (Greeting)</span>
            <input
              type="text"
              value={preferences.userName}
              onChange={(e) =>
                setPreferences((prev) => ({ ...prev, userName: e.target.value }))
              }
              placeholder="Your name"
              className="w-full px-3 py-2 text-sm"
              style={{
                backgroundColor: 'var(--lifeos-bg)',
                border: '1px solid var(--lifeos-border)',
                borderRadius: '6px',
              }}
            />
          </label>
          <div className="flex items-end pb-1">
            <label className="inline-flex items-center gap-2.5 cursor-pointer text-sm">
              <input
                type="checkbox"
                checked={preferences.clock24h}
                onChange={(e) =>
                  setPreferences((prev) => ({ ...prev, clock24h: e.target.checked }))
                }
                className="w-4 h-4 accent-[var(--lifeos-accent)]"
              />
              <span>Use 24-hour digital clock format</span>
            </label>
          </div>
        </div>
      </div>

      {/* Appearance & Personalization Hub Shortcuts */}
      <div className="lifeos-card space-y-4">
        <div>
          <h3 className="text-sm font-semibold">Appearance & Personalization Studios</h3>
          <p className="text-xs mt-0.5" style={{ color: 'var(--lifeos-muted)' }}>
            Jump directly to any studio inside My Workspace to customize your environment.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {(
            [
              { tab: 'themes', title: 'Themes Library', desc: '37+ curated light, dark & nature themes', icon: SwatchBook },
              { tab: 'colors', title: 'Custom Color Studio', desc: 'HEX/RGB/HSL tokens & contrast checker', icon: Palette },
              { tab: 'typography', title: 'Typography Studio', desc: '23 fonts & 10px–40px scaling', icon: Type },
              { tab: 'layout', title: 'Layout & Density', desc: 'Widths, sidebar position & spacing', icon: Layout },
              { tab: 'accessibility', title: 'Accessibility Studio', desc: 'WCAG 2.2 AA, dyslexia & focus tools', icon: Accessibility },
              { tab: 'profiles', title: 'Profiles & JSON', desc: 'Switch, duplicate, export & import', icon: Layers },
            ] as {
            tab: PersonalizationTab;
            title: string;
            desc: string;
            icon: React.FC<{ className?: string; style?: React.CSSProperties }>;
          }[]
          ).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.tab}
                type="button"
                onClick={() => openPersonalization(item.tab)}
                className="p-3.5 rounded-md text-left flex items-start gap-3 cursor-pointer transition-colors"
                style={{ backgroundColor: 'var(--lifeos-hover)', border: '1px solid var(--lifeos-border)' }}
              >
                <Icon className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--lifeos-accent)' }} />
                <div>
                  <div className="text-xs font-semibold">{item.title}</div>
                  <div className="text-[11px] mt-0.5" style={{ color: 'var(--lifeos-muted)' }}>
                    {item.desc}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Notifications & Consent */}
      <div className="lifeos-card space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Bell className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--lifeos-accent)' }} />
            <div>
              <h3 className="text-sm font-semibold">Notifications & Reminders</h3>
              <p className="text-xs mt-0.5" style={{ color: 'var(--lifeos-muted)' }}>
                Browser notifications are only requested when you explicitly grant permission.
              </p>
            </div>
          </div>
          <Button variant="secondary" size="sm" onClick={requestBrowserNotifications}>
            {preferences.notifications.browserNotificationsEnabled
              ? 'Browser Notifications Active'
              : 'Enable Browser Notifications'}
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2" style={{ borderTop: '1px solid var(--lifeos-border)' }}>
          {(
            [
              { key: 'taskReminders', label: 'Task deadline & overdue reminders' },
              { key: 'eventReminders', label: 'Upcoming calendar event alerts' },
              { key: 'habitReminders', label: 'Daily habit check-in reminders' },
              { key: 'goalUpdates', label: 'Goal milestone & completion notices' },
            ] as const
          ).map((item) => (
            <label key={item.key} className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={preferences.notifications[item.key]}
                onChange={(e) =>
                  setPreferences((prev) => ({
                    ...prev,
                    notifications: { ...prev.notifications, [item.key]: e.target.checked },
                  }))
                }
                className="w-4 h-4 accent-[var(--lifeos-accent)]"
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Privacy & Data Management */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="lifeos-card space-y-3">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4" style={{ color: 'var(--lifeos-accent)' }} />
            <h3 className="text-sm font-semibold">Privacy & Storage</h3>
          </div>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--lifeos-muted)' }}>
            LifeOS runs entirely in your browser. All tasks, notes, events, goals, habits, projects, and personalization settings are stored locally in your browser's localStorage. Nothing is transmitted to external servers.
          </p>
          <label className="flex items-center gap-2.5 text-xs cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={preferences.privacy.autoSaveNotes}
              onChange={(e) =>
                setPreferences((prev) => ({
                  ...prev,
                  privacy: { ...prev.privacy, autoSaveNotes: e.target.checked },
                }))
              }
              className="w-4 h-4 accent-[var(--lifeos-accent)]"
            />
            <span>Autosave notes & scratchpad changes immediately</span>
          </label>
        </div>

        <div className="lifeos-card space-y-4">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4" style={{ color: 'var(--lifeos-accent)' }} />
            <h3 className="text-sm font-semibold">Data Management & Backups</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" onClick={handleDownloadBackup}>
              <Download className="w-3.5 h-3.5" /> Export Backup (.json)
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setImportJson('');
                setImportErr('');
                setImportOpen(true);
              }}
            >
              <Upload className="w-3.5 h-3.5" /> Import Backup
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setConfirmResetOpen(true)}>
              <RefreshCw className="w-3.5 h-3.5" /> Reset Demo Data
            </Button>
            <Button variant="danger" size="sm" onClick={() => setConfirmClearOpen(true)}>
              <Trash2 className="w-3.5 h-3.5" /> Clear All Data
            </Button>
          </div>
        </div>
      </div>

      {/* Import Modal */}
      <Modal open={importOpen} onClose={() => setImportOpen(false)} title="Restore Full Workspace Backup">
        <form onSubmit={handleImportSubmit} className="space-y-4 text-xs">
          <label className="block space-y-1.5">
            <span className="font-medium">Choose Backup File (.json)</span>
            <input type="file" accept=".json,application/json" onChange={handleFilePick} className="block w-full" />
          </label>
          <label className="block space-y-1.5">
            <span className="font-medium">Or Paste Backup JSON</span>
            <textarea
              rows={6}
              required
              value={importJson}
              onChange={(e) => setImportJson(e.target.value)}
              className="w-full p-2.5 font-mono-tabular"
              style={{
                backgroundColor: 'var(--lifeos-bg)',
                border: '1px solid var(--lifeos-border)',
                borderRadius: '6px',
              }}
            />
          </label>
          {importErr && (
            <p className="font-medium" style={{ color: 'var(--lifeos-error)' }}>
              {importErr}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setImportOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Restore Backup</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        onConfirm={resetDemoData}
        title="Reset Demonstration Data"
        message="This will replace your current tasks, events, habits, goals, notes, and projects with the default LifeOS sample dataset. Your appearance profile remains untouched."
        confirmLabel="Reset Demo Data"
        danger={false}
      />

      <ConfirmDialog
        open={confirmClearOpen}
        onClose={() => setConfirmClearOpen(false)}
        onConfirm={clearAllData}
        title="Clear All Workspace Data"
        message="This removes all tasks, notes, events, goals, habits, and projects so you can start completely blank. Consider exporting a backup first."
        confirmLabel="Clear Everything"
      />
    </div>
  );
};
