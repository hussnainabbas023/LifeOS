import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, RotateCcw, Sparkles, Wand2 } from 'lucide-react';
import { useLifeOS } from '../../context/LifeOSContext';
import { PRESET_COLOR_PALETTES, THEME_LIBRARY } from '../../data/themes';
import { ColorTokens } from '../../types/lifeos';
import {
  autoFixContrast,
  evaluateColorAccessibility,
  hexToRgb,
  hslToRgb,
  normalizeHex,
  pickReadableTextForBg,
  rgbToHex,
  rgbToHsl,
} from '../../utils/colorContrast';
import { Button } from '../ui/ThemeComponents';

const COLOR_TOKEN_FIELDS: { key: keyof ColorTokens; label: string; group: 'brand' | 'surfaces' | 'typography' | 'states' }[] = [
  { key: 'primary', label: 'Primary Color', group: 'brand' },
  { key: 'secondary', label: 'Secondary Color', group: 'brand' },
  { key: 'accent', label: 'Accent Color', group: 'brand' },
  { key: 'button', label: 'Button Color', group: 'brand' },
  { key: 'hover', label: 'Hover Color', group: 'brand' },
  { key: 'highlight', label: 'Highlight Color', group: 'brand' },
  { key: 'background', label: 'Background Color', group: 'surfaces' },
  { key: 'sidebar', label: 'Sidebar Color', group: 'surfaces' },
  { key: 'card', label: 'Card Background', group: 'surfaces' },
  { key: 'border', label: 'Border Color', group: 'surfaces' },
  { key: 'text', label: 'Text Color', group: 'typography' },
  { key: 'heading', label: 'Heading Color', group: 'typography' },
  { key: 'muted', label: 'Muted Text Color', group: 'typography' },
  { key: 'success', label: 'Success Color', group: 'states' },
  { key: 'warning', label: 'Warning Color', group: 'states' },
  { key: 'error', label: 'Error Color', group: 'states' },
];

export const ColorStudioTab: React.FC = () => {
  const { appearance, updateAppearance, pushToast } = useLifeOS();
  const [selectedToken, setSelectedToken] = useState<keyof ColorTokens>('accent');
  const [hexDraft, setHexDraft] = useState<string>(appearance.colors.accent);

  const rawColors = appearance.colors;
  const activeColorHex = rawColors[selectedToken];
  const rgb = useMemo(() => hexToRgb(activeColorHex), [activeColorHex]);
  const hsl = useMemo(() => rgbToHsl(rgb), [rgb]);

  const contrastResults = useMemo(() => evaluateColorAccessibility(rawColors), [rawColors]);
  const hasContrastIssues = contrastResults.some((c) => !c.passesAA);

  const updateTokenColor = (key: keyof ColorTokens, hex: string) => {
    const normalized = normalizeHex(hex);
    if (!normalized) return;
    updateAppearance((prev) => {
      const nextColors = { ...prev.colors, [key]: normalized };
      if (key === 'button') {
        nextColors.buttonText = pickReadableTextForBg(normalized);
      }
      return { ...prev, colors: nextColors };
    });
    if (key === selectedToken) setHexDraft(normalized);
  };

  const selectToken = (key: keyof ColorTokens) => {
    setSelectedToken(key);
    setHexDraft(rawColors[key]);
  };

  const handleHexInput = (val: string) => {
    setHexDraft(val);
    const valid = normalizeHex(val);
    if (valid) updateTokenColor(selectedToken, valid);
  };

  const handleRgbChange = (channel: 'r' | 'g' | 'b', val: number) => {
    const next = { ...rgb, [channel]: Math.max(0, Math.min(255, Number(val) || 0)) };
    updateTokenColor(selectedToken, rgbToHex(next));
  };

  const handleHslChange = (channel: 'h' | 's' | 'l', val: number) => {
    const max = channel === 'h' ? 360 : 100;
    const next = { ...hsl, [channel]: Math.max(0, Math.min(max, Number(val) || 0)) };
    updateTokenColor(selectedToken, rgbToHex(hslToRgb(next)));
  };

  const handleAutoFix = () => {
    updateAppearance((prev) => ({
      ...prev,
      colors: autoFixContrast(prev.colors),
    }));
    pushToast({ title: 'Adjusted low-contrast text & button pairs to meet WCAG 2.2 AA', variant: 'success' });
  };

  const handleResetColors = () => {
    const base = THEME_LIBRARY.find((t) => t.id === appearance.themeId) ?? THEME_LIBRARY[0];
    updateAppearance((prev) => ({
      ...prev,
      colors: { ...base.colors },
      gradient: {
        enabled: false,
        startColor: base.colors.background,
        endColor: base.colors.highlight,
        angle: 135,
        pattern: 'none',
      },
    }));
    setHexDraft(base.colors[selectedToken]);
    pushToast({ title: 'Color tokens reset to theme defaults', variant: 'info' });
  };

  return (
    <div className="space-y-6">
      {/* Contrast Warning & Live Guard */}
      <div
        className="lifeos-card flex flex-col md:flex-row md:items-center justify-between gap-4"
        style={{
          borderColor: hasContrastIssues ? 'var(--lifeos-warning)' : 'var(--lifeos-border)',
        }}
      >
        <div className="flex items-start gap-3">
          {hasContrastIssues ? (
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" style={{ color: 'var(--lifeos-warning)' }} />
          ) : (
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" style={{ color: 'var(--lifeos-success)' }} />
          )}
          <div>
            <h3 className="text-sm font-semibold">
              {hasContrastIssues
                ? 'Contrast Warning: Some color combinations reduce readability'
                : 'WCAG 2.2 AA Readability Check Passed'}
            </h3>
            <p className="text-xs mt-0.5" style={{ color: 'var(--lifeos-muted)' }}>
              {hasContrastIssues
                ? 'Essential text requires at least 4.5:1 contrast. LifeOS automatically protects live UI legibility, or you can auto-fix your palette below.'
                : 'All body text, headings, navigation, and button labels achieve >= 4.5:1 contrast ratio.'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {hasContrastIssues && (
            <Button size="sm" onClick={handleAutoFix}>
              <Wand2 className="w-3.5 h-3.5" />
              Auto-Fix Readability
            </Button>
          )}
          <Button variant="secondary" size="sm" onClick={handleResetColors}>
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Colors
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left: All 16 Token Selectors + Inspector */}
        <div className="xl:col-span-7 space-y-5">
          {/* Preset Palettes */}
          <div className="lifeos-card space-y-3">
            <h3 className="text-sm font-semibold">Preset Accent Palettes</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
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
                  className="p-2.5 text-left rounded-md cursor-pointer transition-colors"
                  style={{
                    backgroundColor: 'var(--lifeos-hover)',
                    border: '1px solid var(--lifeos-border)',
                  }}
                >
                  <div className="flex items-center gap-1.5 mb-1.5">
                    {[pal.primary, pal.secondary, pal.accent, pal.button].map((c, idx) => (
                      <span key={idx} className="w-4 h-4 rounded-sm" style={{ backgroundColor: c }} />
                    ))}
                  </div>
                  <div className="text-xs font-medium">{pal.name}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Color Token Grid */}
          <div className="lifeos-card space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Color Tokens</h3>
              <span className="text-xs" style={{ color: 'var(--lifeos-muted)' }}>
                Click any token to edit HEX / RGB / HSL
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {COLOR_TOKEN_FIELDS.map((field) => {
                const active = selectedToken === field.key;
                const val = rawColors[field.key];
                return (
                  <button
                    key={field.key}
                    type="button"
                    onClick={() => selectToken(field.key)}
                    className="p-2 rounded-md text-left flex items-center gap-2 cursor-pointer transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--lifeos-highlight)' : 'var(--lifeos-hover)',
                      border: `1px solid ${active ? 'var(--lifeos-accent)' : 'var(--lifeos-border)'}`,
                    }}
                  >
                    <span
                      className="w-5 h-5 rounded shrink-0 border"
                      style={{ backgroundColor: val, borderColor: 'var(--lifeos-border)' }}
                    />
                    <div className="min-w-0">
                      <div className="text-[11px] font-medium truncate">{field.label}</div>
                      <div className="text-[10px] font-mono-tabular uppercase" style={{ color: 'var(--lifeos-muted)' }}>
                        {val}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Token Editor (Picker + HEX + RGB + HSL) */}
            <div
              className="p-4 rounded-lg space-y-4"
              style={{ backgroundColor: 'var(--lifeos-hover)', border: '1px solid var(--lifeos-border)' }}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={activeColorHex}
                    onChange={(e) => updateTokenColor(selectedToken, e.target.value)}
                    aria-label={`Color picker for ${selectedToken}`}
                    className="w-11 h-10 rounded cursor-pointer border-0 bg-transparent p-0"
                  />
                  <div>
                    <div className="text-sm font-semibold">
                      {COLOR_TOKEN_FIELDS.find((f) => f.key === selectedToken)?.label}
                    </div>
                    <div className="text-xs font-mono-tabular" style={{ color: 'var(--lifeos-muted)' }}>
                      {activeColorHex.toUpperCase()} · rgb({rgb.r}, {rgb.g}, {rgb.b}) · hsl({hsl.h}°, {hsl.s}%, {hsl.l}%)
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                {/* HEX */}
                <label className="block space-y-1">
                  <span className="font-medium" style={{ color: 'var(--lifeos-muted)' }}>
                    HEX
                  </span>
                  <input
                    type="text"
                    value={hexDraft}
                    onChange={(e) => handleHexInput(e.target.value)}
                    placeholder="#2563eb"
                    className="w-full px-2.5 py-1.5 font-mono-tabular text-xs"
                    style={{
                      backgroundColor: 'var(--lifeos-card)',
                      border: '1px solid var(--lifeos-border)',
                      borderRadius: '6px',
                    }}
                  />
                </label>

                {/* RGB */}
                <div className="space-y-1">
                  <span className="font-medium block" style={{ color: 'var(--lifeos-muted)' }}>
                    RGB (0–255)
                  </span>
                  <div className="grid grid-cols-3 gap-1">
                    {(['r', 'g', 'b'] as const).map((ch) => (
                      <input
                        key={ch}
                        type="number"
                        min={0}
                        max={255}
                        aria-label={`RGB ${ch.toUpperCase()}`}
                        value={rgb[ch]}
                        onChange={(e) => handleRgbChange(ch, Number(e.target.value))}
                        className="w-full px-1.5 py-1.5 font-mono-tabular text-xs text-center"
                        style={{
                          backgroundColor: 'var(--lifeos-card)',
                          border: '1px solid var(--lifeos-border)',
                          borderRadius: '6px',
                        }}
                      />
                    ))}
                  </div>
                </div>

                {/* HSL */}
                <div className="space-y-1">
                  <span className="font-medium block" style={{ color: 'var(--lifeos-muted)' }}>
                    HSL (H / S% / L%)
                  </span>
                  <div className="grid grid-cols-3 gap-1">
                    {(['h', 's', 'l'] as const).map((ch) => (
                      <input
                        key={ch}
                        type="number"
                        min={0}
                        max={ch === 'h' ? 360 : 100}
                        aria-label={`HSL ${ch.toUpperCase()}`}
                        value={hsl[ch]}
                        onChange={(e) => handleHslChange(ch, Number(e.target.value))}
                        className="w-full px-1.5 py-1.5 font-mono-tabular text-xs text-center"
                        style={{
                          backgroundColor: 'var(--lifeos-card)',
                          border: '1px solid var(--lifeos-border)',
                          borderRadius: '6px',
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Custom Gradient & Background Surface Creator */}
          <div className="lifeos-card space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold">Custom Gradient & Background Texture</h3>
                <p className="text-xs" style={{ color: 'var(--lifeos-muted)' }}>
                  Add an optional subtle gradient wash or geometric texture to your workspace canvas.
                </p>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={appearance.gradient.enabled}
                  onChange={(e) =>
                    updateAppearance((prev) => ({
                      ...prev,
                      gradient: { ...prev.gradient, enabled: e.target.checked },
                    }))
                  }
                  className="w-4 h-4 accent-[var(--lifeos-accent)]"
                />
                Enable Gradient
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
              <label className="block space-y-1">
                <span style={{ color: 'var(--lifeos-muted)' }}>Start Color</span>
                <input
                  type="color"
                  value={appearance.gradient.startColor}
                  onChange={(e) =>
                    updateAppearance((prev) => ({
                      ...prev,
                      gradient: { ...prev.gradient, startColor: e.target.value },
                    }))
                  }
                  className="w-full h-9 rounded cursor-pointer border"
                  style={{ borderColor: 'var(--lifeos-border)' }}
                />
              </label>
              <label className="block space-y-1">
                <span style={{ color: 'var(--lifeos-muted)' }}>End Color</span>
                <input
                  type="color"
                  value={appearance.gradient.endColor}
                  onChange={(e) =>
                    updateAppearance((prev) => ({
                      ...prev,
                      gradient: { ...prev.gradient, endColor: e.target.value },
                    }))
                  }
                  className="w-full h-9 rounded cursor-pointer border"
                  style={{ borderColor: 'var(--lifeos-border)' }}
                />
              </label>
              <label className="block space-y-1">
                <span style={{ color: 'var(--lifeos-muted)' }}>Angle ({appearance.gradient.angle}°)</span>
                <input
                  type="range"
                  min={0}
                  max={360}
                  value={appearance.gradient.angle}
                  onChange={(e) =>
                    updateAppearance((prev) => ({
                      ...prev,
                      gradient: { ...prev.gradient, angle: Number(e.target.value) },
                    }))
                  }
                  className="w-full mt-2 accent-[var(--lifeos-accent)]"
                />
              </label>
              <label className="block space-y-1">
                <span style={{ color: 'var(--lifeos-muted)' }}>Canvas Pattern</span>
                <select
                  value={appearance.gradient.pattern}
                  onChange={(e) =>
                    updateAppearance((prev) => ({
                      ...prev,
                      gradient: {
                        ...prev.gradient,
                        pattern: e.target.value as 'none' | 'dots' | 'grid',
                      },
                    }))
                  }
                  className="w-full px-2.5 py-2 text-xs"
                  style={{
                    backgroundColor: 'var(--lifeos-bg)',
                    border: '1px solid var(--lifeos-border)',
                    borderRadius: '6px',
                  }}
                >
                  <option value="none">Clean Solid</option>
                  <option value="dots">Subtle Dot Grid</option>
                  <option value="grid">Architectural Grid</option>
                </select>
              </label>
            </div>
          </div>
        </div>

        {/* Right: Live Preview & Contrast Matrix */}
        <div className="xl:col-span-5 space-y-5">
          {/* Live Interactive Preview */}
          <div className="lifeos-card space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Live Color Preview</h3>
              <Sparkles className="w-4 h-4" style={{ color: 'var(--lifeos-accent)' }} />
            </div>

            <div
              className="p-4 rounded-lg border space-y-3"
              style={{
                background: appearance.gradient.enabled
                  ? `linear-gradient(${appearance.gradient.angle}deg, ${appearance.gradient.startColor}, ${appearance.gradient.endColor})`
                  : rawColors.background,
                borderColor: rawColors.border,
                color: rawColors.text,
              }}
            >
              <div
                className="p-3.5 rounded-md border space-y-2.5"
                style={{ backgroundColor: rawColors.card, borderColor: rawColors.border }}
              >
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-bold" style={{ color: rawColors.heading }}>
                    Sample Workspace Card
                  </h4>
                  <span className="text-xs font-semibold" style={{ color: rawColors.accent }}>
                    Active Accent
                  </span>
                </div>
                <p className="text-xs leading-relaxed" style={{ color: rawColors.text }}>
                  Body text demonstrates comfortable reading contrast on your chosen card surface.
                </p>
                <p className="text-xs" style={{ color: rawColors.muted }}>
                  Muted metadata · Updated 2 mins ago
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span
                    className="px-3 py-1.5 text-xs font-medium rounded"
                    style={{ backgroundColor: rawColors.button, color: rawColors.buttonText }}
                  >
                    Primary Button
                  </span>
                  <span className="text-xs font-medium" style={{ color: rawColors.success }}>
                    ● Success
                  </span>
                  <span className="text-xs font-medium" style={{ color: rawColors.warning }}>
                    ▲ Warning
                  </span>
                  <span className="text-xs font-medium" style={{ color: rawColors.error }}>
                    ✕ Error
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* WCAG 2.2 Contrast Audit Table */}
          <div className="lifeos-card space-y-3">
            <h3 className="text-sm font-semibold">Contrast & Readability Audit</h3>
            <div className="space-y-2">
              {contrastResults.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 p-2.5 rounded-md text-xs"
                  style={{
                    backgroundColor: 'var(--lifeos-hover)',
                    border: '1px solid var(--lifeos-border)',
                  }}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-5 h-5 rounded flex items-center justify-center text-[10px] font-bold shrink-0 border"
                      style={{ backgroundColor: item.bg, color: item.fg, borderColor: 'var(--lifeos-border)' }}
                    >
                      Aa
                    </span>
                    <span className="truncate">{item.label}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 font-mono-tabular">
                    <span className="font-semibold">{item.ratio.toFixed(1)}:1</span>
                    <span
                      className="font-sans font-semibold"
                      style={{
                        color: item.passesAA
                          ? 'var(--lifeos-success)'
                          : item.passesAALarge
                            ? 'var(--lifeos-warning)'
                            : 'var(--lifeos-error)',
                      }}
                    >
                      {item.passesAAA ? 'AAA' : item.passesAA ? 'Pass AA' : 'Low Contrast'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
