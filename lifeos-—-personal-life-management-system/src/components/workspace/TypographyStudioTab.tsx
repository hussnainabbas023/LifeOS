import React, { useMemo, useState } from 'react';
import { Check, RotateCcw, Type } from 'lucide-react';
import { useLifeOS } from '../../context/LifeOSContext';
import { DEFAULT_TYPOGRAPHY, FONT_LIBRARY, FONT_SIZE_PRESETS, FontOption } from '../../data/themes';
import { FontSizePreset } from '../../types/lifeos';
import { Button } from '../ui/ThemeComponents';

type FontTarget = 'all' | 'headingFont' | 'bodyFont' | 'navFont' | 'buttonFont';

export const TypographyStudioTab: React.FC = () => {
  const { appearance, updateAppearance, pushToast } = useLifeOS();
  const { typography } = appearance;

  const [target, setTarget] = useState<FontTarget>('all');
  const [categoryFilter, setCategoryFilter] = useState<'All' | FontOption['category']>('All');

  const filteredFonts = useMemo(() => {
    if (categoryFilter === 'All') return FONT_LIBRARY;
    return FONT_LIBRARY.filter((f) => f.category === categoryFilter);
  }, [categoryFilter]);

  const applyFontChoice = (fontName: string) => {
    updateAppearance((prev) => {
      if (target === 'all') {
        return {
          ...prev,
          typography: {
            ...prev.typography,
            globalFont: fontName,
            headingFont: fontName,
            bodyFont: fontName,
            navFont: fontName,
            buttonFont: fontName,
          },
        };
      }
      return {
        ...prev,
        typography: {
          ...prev.typography,
          [target]: fontName,
        },
      };
    });
  };

  const applySizePreset = (presetId: FontSizePreset, px: number) => {
    updateAppearance((prev) => ({
      ...prev,
      typography: {
        ...prev.typography,
        sizePreset: presetId,
        baseFontSizePx: presetId === 'custom' ? prev.typography.baseFontSizePx : px,
      },
    }));
  };

  const handleResetTypography = () => {
    updateAppearance((prev) => ({
      ...prev,
      typography: { ...DEFAULT_TYPOGRAPHY },
    }));
    pushToast({ title: 'Typography restored to defaults', variant: 'info' });
  };

  const activeFontForTarget =
    target === 'all' ? typography.bodyFont : typography[target];

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="lifeos-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold">Typography Studio</h3>
          <p className="text-xs mt-0.5" style={{ color: 'var(--lifeos-muted)' }}>
            Customize fonts, pixel scaling (10px–40px), line height, letter spacing, and weight across the entire LifeOS app.
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={handleResetTypography}>
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Typography
        </Button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left: Font Library & Target Selector */}
        <div className="xl:col-span-7 space-y-5">
          <div className="lifeos-card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-semibold">1. Choose What to Style</span>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'all', label: 'Entire Website' },
                    { id: 'headingFont', label: 'Headings' },
                    { id: 'bodyFont', label: 'Body Text' },
                    { id: 'navFont', label: 'Navigation' },
                    { id: 'buttonFont', label: 'Buttons' },
                  ] as { id: FontTarget; label: string }[]
                ).map((t) => {
                  const active = target === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTarget(t.id)}
                      className="px-2.5 py-1 text-xs font-medium rounded cursor-pointer"
                      style={{
                        backgroundColor: active ? 'var(--lifeos-button)' : 'var(--lifeos-hover)',
                        color: active ? 'var(--lifeos-button-text)' : 'var(--lifeos-text)',
                        border: '1px solid var(--lifeos-border)',
                      }}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Mapping Summary */}
            <div
              className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-2.5 rounded-md text-xs"
              style={{ backgroundColor: 'var(--lifeos-hover)', border: '1px solid var(--lifeos-border)' }}
            >
              <div>
                <span className="block text-[10px]" style={{ color: 'var(--lifeos-muted)' }}>Headings</span>
                <span className="font-semibold truncate block">{typography.headingFont}</span>
              </div>
              <div>
                <span className="block text-[10px]" style={{ color: 'var(--lifeos-muted)' }}>Body</span>
                <span className="font-semibold truncate block">{typography.bodyFont}</span>
              </div>
              <div>
                <span className="block text-[10px]" style={{ color: 'var(--lifeos-muted)' }}>Navigation</span>
                <span className="font-semibold truncate block">{typography.navFont}</span>
              </div>
              <div>
                <span className="block text-[10px]" style={{ color: 'var(--lifeos-muted)' }}>Buttons</span>
                <span className="font-semibold truncate block">{typography.buttonFont}</span>
              </div>
            </div>

            {/* Category Filter */}
            <div className="flex flex-wrap gap-1.5">
              {(['All', 'Modern Sans Serif', 'Professional', 'Elegant', 'Monospace', 'Accessible'] as const).map(
                (cat) => {
                  const active = categoryFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategoryFilter(cat)}
                      className="px-2.5 py-1 text-xs rounded cursor-pointer"
                      style={{
                        backgroundColor: active ? 'var(--lifeos-highlight)' : 'transparent',
                        color: active ? 'var(--lifeos-accent)' : 'var(--lifeos-muted)',
                        border: '1px solid var(--lifeos-border)',
                      }}
                    >
                      {cat}
                    </button>
                  );
                }
              )}
            </div>

            {/* Font Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[420px] overflow-y-auto pr-1">
              {filteredFonts.map((font) => {
                const selected = activeFontForTarget === font.name;
                return (
                  <button
                    key={font.name}
                    type="button"
                    onClick={() => applyFontChoice(font.name)}
                    className="p-3 rounded-md text-left cursor-pointer transition-colors flex flex-col justify-between gap-1.5"
                    style={{
                      backgroundColor: selected ? 'var(--lifeos-highlight)' : 'var(--lifeos-hover)',
                      border: `1px solid ${selected ? 'var(--lifeos-accent)' : 'var(--lifeos-border)'}`,
                      fontFamily: font.cssFamily,
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold">{font.name}</span>
                      {selected && <Check className="w-4 h-4 shrink-0" style={{ color: 'var(--lifeos-accent)' }} />}
                    </div>
                    <p className="text-xs" style={{ color: 'var(--lifeos-muted)' }}>
                      {font.previewText}
                    </p>
                    <span className="text-[10px]" style={{ color: 'var(--lifeos-muted)' }}>
                      {font.category}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Scale, Spacing & Live Preview */}
        <div className="xl:col-span-5 space-y-5">
          {/* Comprehensive Font Size Scale + Numeric Px Control */}
          <div className="lifeos-card space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Font Size Scale (10px – 40px)</h3>
              <span className="text-sm font-bold font-mono-tabular" style={{ color: 'var(--lifeos-accent)' }}>
                {typography.baseFontSizePx}px
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {FONT_SIZE_PRESETS.map((p) => {
                const active = typography.sizePreset === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => applySizePreset(p.id, p.px)}
                    className="px-2 py-1.5 text-xs rounded cursor-pointer text-center"
                    style={{
                      backgroundColor: active ? 'var(--lifeos-button)' : 'var(--lifeos-hover)',
                      color: active ? 'var(--lifeos-button-text)' : 'var(--lifeos-text)',
                      border: '1px solid var(--lifeos-border)',
                    }}
                  >
                    {p.label} {p.id !== 'custom' ? `(${p.px})` : ''}
                  </button>
                );
              })}
            </div>

            {/* Numeric Pixel Slider + Number Input */}
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={10}
                max={40}
                step={1}
                value={typography.baseFontSizePx}
                aria-label="Base font size in pixels"
                onChange={(e) =>
                  updateAppearance((prev) => ({
                    ...prev,
                    typography: {
                      ...prev.typography,
                      sizePreset: 'custom',
                      baseFontSizePx: Math.max(10, Math.min(40, Number(e.target.value) || 15)),
                    },
                  }))
                }
                className="flex-1 accent-[var(--lifeos-accent)]"
              />
              <input
                type="number"
                min={10}
                max={40}
                value={typography.baseFontSizePx}
                aria-label="Numeric font size in pixels"
                onChange={(e) =>
                  updateAppearance((prev) => ({
                    ...prev,
                    typography: {
                      ...prev.typography,
                      sizePreset: 'custom',
                      baseFontSizePx: Math.max(10, Math.min(40, Number(e.target.value) || 15)),
                    },
                  }))
                }
                className="w-16 px-2 py-1 text-xs font-mono-tabular text-center"
                style={{
                  backgroundColor: 'var(--lifeos-bg)',
                  border: '1px solid var(--lifeos-border)',
                  borderRadius: '6px',
                }}
              />
            </div>

            {/* Fine Controls */}
            <div className="grid grid-cols-2 gap-3 pt-2 text-xs" style={{ borderTop: '1px solid var(--lifeos-border)' }}>
              <label className="space-y-1">
                <span className="flex justify-between">
                  <span style={{ color: 'var(--lifeos-muted)' }}>Font Weight</span>
                  <span className="font-mono-tabular">{typography.fontWeight}</span>
                </span>
                <select
                  value={typography.fontWeight}
                  onChange={(e) =>
                    updateAppearance((prev) => ({
                      ...prev,
                      typography: { ...prev.typography, fontWeight: Number(e.target.value) as 400 | 500 | 600 },
                    }))
                  }
                  className="w-full px-2.5 py-1.5"
                  style={{
                    backgroundColor: 'var(--lifeos-bg)',
                    border: '1px solid var(--lifeos-border)',
                    borderRadius: '6px',
                  }}
                >
                  <option value={400}>Regular (400)</option>
                  <option value={500}>Medium (500)</option>
                  <option value={600}>SemiBold (600)</option>
                </select>
              </label>

              <label className="space-y-1">
                <span className="flex justify-between">
                  <span style={{ color: 'var(--lifeos-muted)' }}>Line Height</span>
                  <span className="font-mono-tabular">{typography.lineHeight.toFixed(2)}</span>
                </span>
                <input
                  type="range"
                  min={1.2}
                  max={2.0}
                  step={0.05}
                  value={typography.lineHeight}
                  onChange={(e) =>
                    updateAppearance((prev) => ({
                      ...prev,
                      typography: { ...prev.typography, lineHeight: Number(e.target.value) },
                    }))
                  }
                  className="w-full mt-2 accent-[var(--lifeos-accent)]"
                />
              </label>

              <label className="space-y-1">
                <span className="flex justify-between">
                  <span style={{ color: 'var(--lifeos-muted)' }}>Letter Spacing</span>
                  <span className="font-mono-tabular">{typography.letterSpacingEm.toFixed(2)}em</span>
                </span>
                <input
                  type="range"
                  min={-0.02}
                  max={0.12}
                  step={0.01}
                  value={typography.letterSpacingEm}
                  onChange={(e) =>
                    updateAppearance((prev) => ({
                      ...prev,
                      typography: { ...prev.typography, letterSpacingEm: Number(e.target.value) },
                    }))
                  }
                  className="w-full mt-2 accent-[var(--lifeos-accent)]"
                />
              </label>

              <label className="space-y-1">
                <span className="flex justify-between">
                  <span style={{ color: 'var(--lifeos-muted)' }}>Word Spacing</span>
                  <span className="font-mono-tabular">{typography.wordSpacingEm.toFixed(2)}em</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={0.2}
                  step={0.02}
                  value={typography.wordSpacingEm}
                  onChange={(e) =>
                    updateAppearance((prev) => ({
                      ...prev,
                      typography: { ...prev.typography, wordSpacingEm: Number(e.target.value) },
                    }))
                  }
                  className="w-full mt-2 accent-[var(--lifeos-accent)]"
                />
              </label>
            </div>
          </div>

          {/* Live Typography Preview */}
          <div className="lifeos-card space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Live Typography Preview</h3>
              <Type className="w-4 h-4" style={{ color: 'var(--lifeos-accent)' }} />
            </div>
            <div
              className="p-4 rounded-md space-y-2.5"
              style={{ backgroundColor: 'var(--lifeos-hover)', border: '1px solid var(--lifeos-border)' }}
            >
              <h4 className="text-lg font-bold">
                Thoughtful Design Reduces Cognitive Load
              </h4>
              <p>
                Every paragraph, task row, and personal note scales harmoniously with your chosen typeface, weight, and spacing rhythm—making long study or work sessions effortless.
              </p>
              <div className="pt-1 flex items-center gap-3">
                <Button size="sm" type="button">
                  Sample Button Text
                </Button>
                <span className="text-xs lifeos-nav-text" style={{ color: 'var(--lifeos-muted)' }}>
                  Sample Navigation Label
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
