import React from 'react';
import { Accessibility, CheckCircle2, Layout, RotateCcw } from 'lucide-react';
import { useLifeOS } from '../../context/LifeOSContext';
import { DEFAULT_ACCESSIBILITY, DEFAULT_LAYOUT } from '../../data/themes';
import { ColorBlindPalette, DensityPreset, GridColumnsMode, NavPosition, ShadowLevel } from '../../types/lifeos';
import { Button } from '../ui/ThemeComponents';

export const LayoutStudioTab: React.FC = () => {
  const { appearance, updateAppearance, setActiveSection, pushToast } = useLifeOS();
  const { layout } = appearance;

  const applyDensity = (density: DensityPreset) => {
    const map: Record<DensityPreset, { cardPaddingPx: number; sectionGapPx: number; sidebarWidthPx: number }> = {
      compact: { cardPaddingPx: 14, sectionGapPx: 14, sidebarWidthPx: 224 },
      comfortable: { cardPaddingPx: 20, sectionGapPx: 24, sidebarWidthPx: 252 },
      spacious: { cardPaddingPx: 28, sectionGapPx: 32, sidebarWidthPx: 280 },
    };
    updateAppearance((prev) => ({
      ...prev,
      layout: {
        ...prev.layout,
        density,
        ...map[density],
      },
    }));
  };

  return (
    <div className="space-y-6">
      <div className="lifeos-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold">Layout & Workspace Structure</h3>
          <p className="text-xs mt-0.5" style={{ color: 'var(--lifeos-muted)' }}>
            Tune workspace density, content container width, sidebar geometry, corner radius, and card depth.
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            updateAppearance((prev) => ({ ...prev, layout: { ...DEFAULT_LAYOUT } }));
            pushToast({ title: 'Layout reset to default comfortable spacing', variant: 'info' });
          }}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Layout
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Density & Navigation */}
        <div className="lifeos-card space-y-5">
          <div className="space-y-2">
            <label className="text-xs font-semibold block">Layout Density Preset</label>
            <div className="grid grid-cols-3 gap-2">
              {(['compact', 'comfortable', 'spacious'] as DensityPreset[]).map((d) => {
                const active = layout.density === d;
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => applyDensity(d)}
                    className="px-3 py-2 text-xs font-medium capitalize rounded cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--lifeos-button)' : 'var(--lifeos-hover)',
                      color: active ? 'var(--lifeos-button-text)' : 'var(--lifeos-text)',
                      border: '1px solid var(--lifeos-border)',
                    }}
                  >
                    {d}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2" style={{ borderTop: '1px solid var(--lifeos-border)' }}>
            <div className="space-y-2">
              <label className="text-xs font-semibold block">Navigation Position</label>
              <div className="grid grid-cols-2 gap-2">
                {(['left', 'right'] as NavPosition[]).map((pos) => {
                  const active = layout.navPosition === pos;
                  return (
                    <button
                      key={pos}
                      type="button"
                      onClick={() =>
                        updateAppearance((prev) => ({
                          ...prev,
                          layout: { ...prev.layout, navPosition: pos },
                        }))
                      }
                      className="px-3 py-2 text-xs font-medium capitalize rounded cursor-pointer"
                      style={{
                        backgroundColor: active ? 'var(--lifeos-highlight)' : 'var(--lifeos-hover)',
                        color: active ? 'var(--lifeos-accent)' : 'var(--lifeos-text)',
                        border: `1px solid ${active ? 'var(--lifeos-accent)' : 'var(--lifeos-border)'}`,
                      }}
                    >
                      {pos} Sidebar
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold block">Dashboard Grid Columns</label>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'auto', label: 'Auto (3)' },
                    { id: '2', label: '2 Cols' },
                    { id: '3', label: '3 Cols' },
                  ] as { id: GridColumnsMode; label: string }[]
                ).map((g) => {
                  const active = layout.gridColumns === g.id;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() =>
                        updateAppearance((prev) => ({
                          ...prev,
                          layout: { ...prev.layout, gridColumns: g.id },
                        }))
                      }
                      className="px-2 py-2 text-xs font-medium rounded cursor-pointer"
                      style={{
                        backgroundColor: active ? 'var(--lifeos-highlight)' : 'var(--lifeos-hover)',
                        color: active ? 'var(--lifeos-accent)' : 'var(--lifeos-text)',
                        border: `1px solid ${active ? 'var(--lifeos-accent)' : 'var(--lifeos-border)'}`,
                      }}
                    >
                      {g.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-2" style={{ borderTop: '1px solid var(--lifeos-border)' }}>
            <label className="flex items-center justify-between text-xs cursor-pointer">
              <span className="font-medium">Show Sidebar Text Labels</span>
              <input
                type="checkbox"
                checked={layout.showSidebarLabels}
                onChange={(e) =>
                  updateAppearance((prev) => ({
                    ...prev,
                    layout: { ...prev.layout, showSidebarLabels: e.target.checked },
                  }))
                }
                className="w-4 h-4 accent-[var(--lifeos-accent)]"
              />
            </label>
            <label className="flex items-center justify-between text-xs cursor-pointer">
              <span className="font-medium">Collapse Sidebar Rail</span>
              <input
                type="checkbox"
                checked={layout.sidebarCollapsed}
                onChange={(e) =>
                  updateAppearance((prev) => ({
                    ...prev,
                    layout: { ...prev.layout, sidebarCollapsed: e.target.checked },
                  }))
                }
                className="w-4 h-4 accent-[var(--lifeos-accent)]"
              />
            </label>
          </div>
        </div>

        {/* Dimensions & Surfaces */}
        <div className="lifeos-card space-y-4 text-xs">
          <div className="space-y-1.5">
            <div className="flex justify-between">
              <span className="font-medium">Content Max Width</span>
              <span className="font-mono-tabular">
                {layout.contentMaxWidthPx >= 9000 ? 'Full Width' : `${layout.contentMaxWidthPx}px`}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={960}
                max={1680}
                step={40}
                value={Math.min(1680, layout.contentMaxWidthPx)}
                onChange={(e) =>
                  updateAppearance((prev) => ({
                    ...prev,
                    layout: { ...prev.layout, contentMaxWidthPx: Number(e.target.value) },
                  }))
                }
                className="flex-1 accent-[var(--lifeos-accent)]"
              />
              <button
                type="button"
                onClick={() =>
                  updateAppearance((prev) => ({
                    ...prev,
                    layout: {
                      ...prev.layout,
                      contentMaxWidthPx: prev.layout.contentMaxWidthPx >= 9000 ? 1360 : 9999,
                    },
                  }))
                }
                className="px-2.5 py-1 rounded cursor-pointer"
                style={{
                  backgroundColor: layout.contentMaxWidthPx >= 9000 ? 'var(--lifeos-button)' : 'var(--lifeos-hover)',
                  color: layout.contentMaxWidthPx >= 9000 ? 'var(--lifeos-button-text)' : 'var(--lifeos-text)',
                  border: '1px solid var(--lifeos-border)',
                }}
              >
                Full
              </button>
            </div>
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between">
              <span className="font-medium">Sidebar Width</span>
              <span className="font-mono-tabular">{layout.sidebarWidthPx}px</span>
            </div>
            <input
              type="range"
              min={210}
              max={320}
              step={4}
              value={layout.sidebarWidthPx}
              onChange={(e) =>
                updateAppearance((prev) => ({
                  ...prev,
                  layout: { ...prev.layout, sidebarWidthPx: Number(e.target.value) },
                }))
              }
              className="w-full accent-[var(--lifeos-accent)]"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between">
              <span className="font-medium">Card Inner Padding</span>
              <span className="font-mono-tabular">{layout.cardPaddingPx}px</span>
            </div>
            <input
              type="range"
              min={12}
              max={32}
              step={2}
              value={layout.cardPaddingPx}
              onChange={(e) =>
                updateAppearance((prev) => ({
                  ...prev,
                  layout: { ...prev.layout, cardPaddingPx: Number(e.target.value) },
                }))
              }
              className="w-full accent-[var(--lifeos-accent)]"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between">
              <span className="font-medium">Section & Widget Spacing</span>
              <span className="font-mono-tabular">{layout.sectionGapPx}px</span>
            </div>
            <input
              type="range"
              min={12}
              max={36}
              step={2}
              value={layout.sectionGapPx}
              onChange={(e) =>
                updateAppearance((prev) => ({
                  ...prev,
                  layout: { ...prev.layout, sectionGapPx: Number(e.target.value) },
                }))
              }
              className="w-full accent-[var(--lifeos-accent)]"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between">
              <span className="font-medium">Corner Border Radius</span>
              <span className="font-mono-tabular">{layout.borderRadiusPx}px</span>
            </div>
            <input
              type="range"
              min={0}
              max={20}
              step={1}
              value={layout.borderRadiusPx}
              onChange={(e) =>
                updateAppearance((prev) => ({
                  ...prev,
                  layout: { ...prev.layout, borderRadiusPx: Number(e.target.value) },
                }))
              }
              className="w-full accent-[var(--lifeos-accent)]"
            />
          </label>

          <div className="space-y-1.5 pt-1">
            <span className="font-medium block">Card Elevation Shadow</span>
            <div className="grid grid-cols-3 gap-2">
              {(['none', 'subtle', 'elevated'] as ShadowLevel[]).map((sh) => {
                const active = layout.shadowLevel === sh;
                return (
                  <button
                    key={sh}
                    type="button"
                    onClick={() =>
                      updateAppearance((prev) => ({
                        ...prev,
                        layout: { ...prev.layout, shadowLevel: sh },
                      }))
                    }
                    className="px-3 py-1.5 capitalize rounded cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--lifeos-button)' : 'var(--lifeos-hover)',
                      color: active ? 'var(--lifeos-button-text)' : 'var(--lifeos-text)',
                      border: '1px solid var(--lifeos-border)',
                    }}
                  >
                    {sh}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2 flex justify-between items-center" style={{ borderTop: '1px solid var(--lifeos-border)' }}>
            <span style={{ color: 'var(--lifeos-muted)' }}>Arrange & resize dashboard widgets directly on Overview.</span>
            <Button variant="secondary" size="sm" onClick={() => setActiveSection('overview')}>
              <Layout className="w-3.5 h-3.5" />
              Overview Widgets
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const AccessibilityStudioTab: React.FC = () => {
  const { appearance, updateAppearance, pushToast } = useLifeOS();
  const acc = appearance.accessibility;

  const toggleAcc = (key: keyof typeof acc) => {
    if (key === 'colorBlindPalette') return;
    updateAppearance((prev) => ({
      ...prev,
      accessibility: {
        ...prev.accessibility,
        [key]: !prev.accessibility[key],
      },
    }));
  };

  const osReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const toggles: {
    key: Exclude<keyof typeof acc, 'colorBlindPalette'>;
    title: string;
    description: string;
  }[] = [
    {
      key: 'highContrast',
      title: 'High Contrast Mode',
      description: 'Maximizes foreground-to-background luminance contrast and strengthens container borders.',
    },
    {
      key: 'reducedMotion',
      title: 'Reduced Motion Mode',
      description: `Disables smooth transitions and motion effects.${osReducedMotion ? ' (Your OS preference is currently active.)' : ''}`,
    },
    {
      key: 'largerText',
      title: 'Larger Text Mode (18px+)',
      description: 'Ensures interface text stays at a comfortable 18px minimum across all modules.',
    },
    {
      key: 'dyslexiaFriendlyFont',
      title: 'Dyslexia-Friendly Typography',
      description: 'Switches UI copy to Atkinson Hyperlegible & Lexend for unambiguous letterform distinction.',
    },
    {
      key: 'increasedLineSpacing',
      title: 'Increased Line Spacing (1.8+)',
      description: 'Adds generous vertical breathing room between lines of text.',
    },
    {
      key: 'increasedLetterSpacing',
      title: 'Increased Letter Spacing',
      description: 'Widens character tracking to reduce visual crowding.',
    },
    {
      key: 'enhancedFocusIndicators',
      title: 'Enhanced Keyboard Focus Rings',
      description: 'Renders bold, high-visibility focus outlines when navigating via Tab and Shift+Tab.',
    },
    {
      key: 'comfortableReadingMode',
      title: 'Comfortable Reading Mode',
      description: 'Applies soft low-glare warm paper toning in light mode to minimize visual fatigue.',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="lifeos-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Accessibility className="w-5 h-5 shrink-0 mt-0.5" style={{ color: 'var(--lifeos-accent)' }} />
          <div>
            <h3 className="text-sm font-semibold">Accessibility Studio (WCAG 2.2 AA)</h3>
            <p className="text-xs mt-0.5" style={{ color: 'var(--lifeos-muted)' }}>
              Every status indicator pairs icons/labels with color, supports keyboard-only navigation, and respects OS reduced motion.
            </p>
          </div>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            updateAppearance((prev) => ({ ...prev, accessibility: { ...DEFAULT_ACCESSIBILITY } }));
            pushToast({ title: 'Accessibility settings reset to defaults', variant: 'info' });
          }}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Accessibility
        </Button>
      </div>

      {/* Toggle Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {toggles.map((item) => {
          const enabled = acc[item.key];
          return (
            <button
              key={item.key}
              type="button"
              role="switch"
              aria-checked={enabled}
              onClick={() => toggleAcc(item.key)}
              className="lifeos-card text-left flex items-start justify-between gap-4 cursor-pointer transition-colors"
              style={{
                borderColor: enabled ? 'var(--lifeos-accent)' : 'var(--lifeos-border)',
                backgroundColor: enabled ? 'var(--lifeos-highlight)' : 'var(--lifeos-card)',
              }}
            >
              <div>
                <div className="text-sm font-semibold flex items-center gap-2">
                  <span>{item.title}</span>
                  {enabled && (
                    <span className="text-xs font-medium" style={{ color: 'var(--lifeos-accent)' }}>
                      On
                    </span>
                  )}
                </div>
                <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--lifeos-muted)' }}>
                  {item.description}
                </p>
              </div>
              <span
                className="w-10 h-6 rounded-full p-0.5 transition-colors shrink-0 flex items-center"
                style={{
                  backgroundColor: enabled ? 'var(--lifeos-accent)' : 'var(--lifeos-border)',
                  justifyContent: enabled ? 'flex-end' : 'flex-start',
                }}
              >
                <span className="w-5 h-5 rounded-full bg-white shadow-sm" />
              </span>
            </button>
          );
        })}
      </div>

      {/* Color-Blind Safe Palette Selector */}
      <div className="lifeos-card space-y-4">
        <div>
          <h3 className="text-sm font-semibold">Color-Blind-Friendly Semantic Palettes</h3>
          <p className="text-xs mt-0.5" style={{ color: 'var(--lifeos-muted)' }}>
            Re-maps success, warning, error, and accent cues to scientifically validated distinguishable hues—always paired with explicit text labels and icons.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {(
            [
              { id: 'default', label: 'Standard Semantic', desc: 'Green / Amber / Crimson' },
              {
                id: 'deuteranopia-protanopia',
                label: 'Red-Green Safe (Okabe-Ito)',
                desc: 'Blue / Gold / Vermilion',
              },
              { id: 'tritanopia', label: 'Blue-Yellow Safe', desc: 'Teal / Rose / Vermilion' },
              { id: 'monochrome', label: 'Monochrome High-Clarity', desc: 'Pure luminance & icons' },
            ] as { id: ColorBlindPalette; label: string; desc: string }[]
          ).map((pal) => {
            const active = acc.colorBlindPalette === pal.id;
            return (
              <button
                key={pal.id}
                type="button"
                onClick={() =>
                  updateAppearance((prev) => ({
                    ...prev,
                    accessibility: { ...prev.accessibility, colorBlindPalette: pal.id },
                  }))
                }
                className="p-3 rounded-md text-left cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--lifeos-highlight)' : 'var(--lifeos-hover)',
                  border: `1px solid ${active ? 'var(--lifeos-accent)' : 'var(--lifeos-border)'}`,
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold">{pal.label}</span>
                  {active && <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--lifeos-accent)' }} />}
                </div>
                <p className="text-[11px] mt-1" style={{ color: 'var(--lifeos-muted)' }}>
                  {pal.desc}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
