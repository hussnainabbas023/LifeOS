import React, { useMemo, useState } from 'react';
import { Check, Clock, Eye, Monitor, Moon, Plus, RotateCcw, Star, Sun, Trash2 } from 'lucide-react';
import { useLifeOS } from '../../context/LifeOSContext';
import { ColorMode, ThemeCategory } from '../../types/lifeos';
import { Button, Modal } from '../ui/ThemeComponents';

const CATEGORY_TABS: { id: 'all' | 'favorites' | ThemeCategory; label: string }[] = [
  { id: 'all', label: 'All Themes' },
  { id: 'favorites', label: 'Favorites' },
  { id: 'light', label: 'Light (12)' },
  { id: 'dark', label: 'Dark (8)' },
  { id: 'professional', label: 'Professional (6)' },
  { id: 'nature', label: 'Nature-Inspired (6)' },
  { id: 'creative', label: 'Creative (5)' },
  { id: 'custom', label: 'Custom' },
];

export const ThemeLibraryTab: React.FC = () => {
  const {
    allThemes,
    appearance,
    previewThemeId,
    setPreviewThemeId,
    applyTheme,
    setColorMode,
    preferences,
    setPreferences,
    toggleFavoriteTheme,
    saveCustomTheme,
    deleteCustomTheme,
    restoreDefaultAppearance,
  } = useLifeOS();

  const [categoryFilter, setCategoryFilter] = useState<'all' | 'favorites' | ThemeCategory>('all');
  const [createOpen, setCreateOpen] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customDesc, setCustomDesc] = useState('');
  const [scheduleExpanded, setScheduleExpanded] = useState(preferences.themeSchedule.enabled);

  const filteredThemes = useMemo(() => {
    if (categoryFilter === 'all') return allThemes;
    if (categoryFilter === 'favorites') {
      return allThemes.filter((t) => preferences.favoriteThemeIds.includes(t.id));
    }
    return allThemes.filter((t) => t.category === categoryFilter);
  }, [allThemes, categoryFilter, preferences.favoriteThemeIds]);

  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;
    saveCustomTheme(customName, customDesc);
    setCustomName('');
    setCustomDesc('');
    setCreateOpen(false);
    setCategoryFilter('custom');
  };

  return (
    <div className="space-y-6">
      {/* Mode + Actions Bar */}
      <div className="lifeos-card flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold" style={{ color: 'var(--lifeos-muted)' }}>
            Appearance Mode:
          </span>
          <div
            className="inline-flex p-1 rounded-lg"
            style={{ backgroundColor: 'var(--lifeos-hover)', border: '1px solid var(--lifeos-border)' }}
          >
            {(
              [
                { id: 'light', label: 'Light', icon: Sun },
                { id: 'dark', label: 'Dark', icon: Moon },
                { id: 'system', label: 'System', icon: Monitor },
              ] as { id: ColorMode; label: string; icon: React.FC<{ className?: string }> }[]
            ).map((m) => {
              const Icon = m.icon;
              const active = appearance.colorMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setColorMode(m.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--lifeos-card)' : 'transparent',
                    color: active ? 'var(--lifeos-text)' : 'var(--lifeos-muted)',
                    boxShadow: active ? '0 1px 2px rgba(0,0,0,0.08)' : undefined,
                  }}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => setScheduleExpanded((v) => !v)}>
            <Clock className="w-3.5 h-3.5" />
            {preferences.themeSchedule.enabled ? 'Schedule Active' : 'Schedule Theme'}
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="w-3.5 h-3.5" />
            Save Current as Theme
          </Button>
          <Button variant="secondary" size="sm" onClick={restoreDefaultAppearance}>
            <RotateCcw className="w-3.5 h-3.5" />
            Restore Default
          </Button>
        </div>
      </div>

      {/* Automatic Theme Schedule Panel (Progressive Disclosure) */}
      {scheduleExpanded && (
        <div className="lifeos-card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold">Scheduled Automatic Theme Switching</h3>
              <p className="text-xs" style={{ color: 'var(--lifeos-muted)' }}>
                Automatically transition between your preferred daytime and nighttime themes based on the hour.
              </p>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={preferences.themeSchedule.enabled}
                onChange={(e) =>
                  setPreferences((prev) => ({
                    ...prev,
                    themeSchedule: { ...prev.themeSchedule, enabled: e.target.checked },
                  }))
                }
                className="w-4 h-4 accent-[var(--lifeos-accent)]"
              />
              Enable Schedule
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <label className="block text-xs space-y-1">
              <span style={{ color: 'var(--lifeos-muted)' }}>Daytime Starts (Hour)</span>
              <input
                type="number"
                min={0}
                max={23}
                value={preferences.themeSchedule.dayStartHour}
                onChange={(e) =>
                  setPreferences((prev) => ({
                    ...prev,
                    themeSchedule: { ...prev.themeSchedule, dayStartHour: Number(e.target.value) },
                  }))
                }
                className="w-full px-3 py-2 text-sm tabular-nums"
                style={{
                  backgroundColor: 'var(--lifeos-bg)',
                  border: '1px solid var(--lifeos-border)',
                  borderRadius: 'calc(var(--lifeos-radius) - 2px)',
                }}
              />
            </label>
            <label className="block text-xs space-y-1">
              <span style={{ color: 'var(--lifeos-muted)' }}>Daytime Theme</span>
              <select
                value={preferences.themeSchedule.dayThemeId}
                onChange={(e) =>
                  setPreferences((prev) => ({
                    ...prev,
                    themeSchedule: { ...prev.themeSchedule, dayThemeId: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 text-sm"
                style={{
                  backgroundColor: 'var(--lifeos-bg)',
                  border: '1px solid var(--lifeos-border)',
                  borderRadius: 'calc(var(--lifeos-radius) - 2px)',
                }}
              >
                {allThemes.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-xs space-y-1">
              <span style={{ color: 'var(--lifeos-muted)' }}>Nighttime Starts (Hour)</span>
              <input
                type="number"
                min={0}
                max={23}
                value={preferences.themeSchedule.nightStartHour}
                onChange={(e) =>
                  setPreferences((prev) => ({
                    ...prev,
                    themeSchedule: { ...prev.themeSchedule, nightStartHour: Number(e.target.value) },
                  }))
                }
                className="w-full px-3 py-2 text-sm tabular-nums"
                style={{
                  backgroundColor: 'var(--lifeos-bg)',
                  border: '1px solid var(--lifeos-border)',
                  borderRadius: 'calc(var(--lifeos-radius) - 2px)',
                }}
              />
            </label>
            <label className="block text-xs space-y-1">
              <span style={{ color: 'var(--lifeos-muted)' }}>Nighttime Theme</span>
              <select
                value={preferences.themeSchedule.nightThemeId}
                onChange={(e) =>
                  setPreferences((prev) => ({
                    ...prev,
                    themeSchedule: { ...prev.themeSchedule, nightThemeId: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 text-sm"
                style={{
                  backgroundColor: 'var(--lifeos-bg)',
                  border: '1px solid var(--lifeos-border)',
                  borderRadius: 'calc(var(--lifeos-radius) - 2px)',
                }}
              >
                {allThemes.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      )}

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {CATEGORY_TABS.map((cat) => {
          const active = categoryFilter === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryFilter(cat.id)}
              className="px-3 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors"
              style={{
                backgroundColor: active ? 'var(--lifeos-button)' : 'var(--lifeos-card)',
                color: active ? 'var(--lifeos-button-text)' : 'var(--lifeos-text)',
                border: '1px solid var(--lifeos-border)',
                borderRadius: 'calc(var(--lifeos-radius) - 2px)',
              }}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Theme Grid */}
      {filteredThemes.length === 0 ? (
        <div className="lifeos-card text-center py-10">
          <p className="text-sm font-medium">No themes in this category yet.</p>
          <p className="text-xs mt-1 mb-4" style={{ color: 'var(--lifeos-muted)' }}>
            {categoryFilter === 'favorites'
              ? 'Click the star icon on any theme card to save it to your favorites.'
              : 'Customize colors in the Color Studio and save your own custom theme.'}
          </p>
          {categoryFilter === 'custom' && (
            <Button size="sm" onClick={() => setCreateOpen(true)}>
              Create Custom Theme
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredThemes.map((theme) => {
            const isActive = appearance.themeId === theme.id && !previewThemeId;
            const isPreviewing = previewThemeId === theme.id;
            const isFav = preferences.favoriteThemeIds.includes(theme.id);

            return (
              <div
                key={theme.id}
                className="lifeos-card flex flex-col justify-between gap-3"
                style={{
                  borderColor: isActive || isPreviewing ? 'var(--lifeos-accent)' : 'var(--lifeos-border)',
                }}
              >
                {/* Live Mini Workspace Preview */}
                <div>
                  <div
                    className="h-24 rounded-md overflow-hidden flex border mb-3"
                    style={{
                      backgroundColor: theme.colors.background,
                      borderColor: theme.colors.border,
                    }}
                  >
                    {/* Mini Sidebar */}
                    <div
                      className="w-12 h-full p-2 flex flex-col gap-1.5 border-r"
                      style={{
                        backgroundColor: theme.colors.sidebar,
                        borderColor: theme.colors.border,
                      }}
                    >
                      <div className="w-5 h-2 rounded-sm" style={{ backgroundColor: theme.colors.accent }} />
                      <div className="w-7 h-1.5 rounded-sm opacity-45" style={{ backgroundColor: theme.colors.text }} />
                      <div className="w-6 h-1.5 rounded-sm opacity-30" style={{ backgroundColor: theme.colors.text }} />
                    </div>
                    {/* Mini Main Area */}
                    <div className="flex-1 p-2.5 flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <div className="w-16 h-2 rounded-sm" style={{ backgroundColor: theme.colors.heading }} />
                        <div
                          className="px-1.5 py-0.5 text-[9px] font-semibold rounded-sm"
                          style={{ backgroundColor: theme.colors.button, color: theme.colors.buttonText }}
                        >
                          Action
                        </div>
                      </div>
                      <div
                        className="p-2 rounded border flex items-center justify-between"
                        style={{ backgroundColor: theme.colors.card, borderColor: theme.colors.border }}
                      >
                        <div className="space-y-1">
                          <div className="w-20 h-1.5 rounded-sm" style={{ backgroundColor: theme.colors.text }} />
                          <div className="w-12 h-1.5 rounded-sm opacity-50" style={{ backgroundColor: theme.colors.muted }} />
                        </div>
                        <div className="flex gap-1">
                          {[theme.colors.accent, theme.colors.success, theme.colors.warning].map((sw, idx) => (
                            <span
                              key={idx}
                              className="w-2.5 h-2.5 rounded-full"
                              style={{ backgroundColor: sw }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Title & Category */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="text-sm font-semibold truncate">{theme.name}</h4>
                      <p className="text-xs mt-0.5 line-clamp-2" style={{ color: 'var(--lifeos-muted)' }}>
                        {theme.description}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleFavoriteTheme(theme.id)}
                        aria-label={isFav ? `Remove ${theme.name} from favorites` : `Favorite ${theme.name}`}
                        className="p-1.5 rounded cursor-pointer"
                        style={{ color: isFav ? 'var(--lifeos-warning)' : 'var(--lifeos-muted)' }}
                      >
                        <Star className="w-4 h-4" fill={isFav ? 'currentColor' : 'none'} />
                      </button>
                      {theme.category === 'custom' && (
                        <button
                          type="button"
                          onClick={() => deleteCustomTheme(theme.id)}
                          aria-label={`Delete custom theme ${theme.name}`}
                          className="p-1.5 rounded cursor-pointer"
                          style={{ color: 'var(--lifeos-error)' }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between gap-2 pt-2" style={{ borderTop: '1px solid var(--lifeos-border)' }}>
                  <span className="text-[11px] capitalize" style={{ color: 'var(--lifeos-muted)' }}>
                    {theme.category} · {theme.isDark ? 'Dark' : 'Light'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setPreviewThemeId(isPreviewing ? null : theme.id)}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      {isPreviewing ? 'Stop' : 'Preview'}
                    </Button>
                    <Button
                      size="sm"
                      variant={isActive ? 'secondary' : 'primary'}
                      onClick={() => applyTheme(theme.id)}
                    >
                      {isActive ? (
                        <>
                          <Check className="w-3.5 h-3.5" /> Applied
                        </>
                      ) : (
                        'Apply'
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Save Custom Theme Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Save Current Appearance as Custom Theme"
        subtitle="Captures your current Color Studio palette in your Theme Library."
      >
        <form onSubmit={handleCreateCustom} className="space-y-4">
          <label className="block text-xs space-y-1.5">
            <span className="font-medium">Theme Name</span>
            <input
              type="text"
              required
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="e.g., Studio Indigo Morning"
              className="w-full px-3 py-2 text-sm"
              style={{
                backgroundColor: 'var(--lifeos-bg)',
                border: '1px solid var(--lifeos-border)',
                borderRadius: 'calc(var(--lifeos-radius) - 2px)',
              }}
            />
          </label>
          <label className="block text-xs space-y-1.5">
            <span className="font-medium">Description</span>
            <input
              type="text"
              value={customDesc}
              onChange={(e) => setCustomDesc(e.target.value)}
              placeholder="Optional short note about this theme"
              className="w-full px-3 py-2 text-sm"
              style={{
                backgroundColor: 'var(--lifeos-bg)',
                border: '1px solid var(--lifeos-border)',
                borderRadius: 'calc(var(--lifeos-radius) - 2px)',
              }}
            />
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Theme</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
