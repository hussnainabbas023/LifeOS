import React, { useState } from 'react';
import { ChevronDown, ChevronUp, HelpCircle, Keyboard, Palette, ShieldCheck, Sparkles } from 'lucide-react';
import { useLifeOS } from '../../context/LifeOSContext';
import { Button } from '../ui/ThemeComponents';

const FAQS = [
  {
    q: 'How does LifeOS save my tasks, notes, and custom themes?',
    a: 'All your productivity items and personalization profiles are saved automatically to your browser’s localStorage. You can also export a complete JSON backup anytime in Settings or My Workspace > Profiles.',
  },
  {
    q: 'How does the Contrast Checker prevent unreadable colors?',
    a: 'In My Workspace > Color Studio, LifeOS evaluates every foreground/background pair using WCAG 2.2 relative luminance ratios. If a combination drops below 4.5:1, LifeOS alerts you immediately and provides an automatic readability guard.',
  },
  {
    q: 'Can I customize the dashboard layout and widgets?',
    a: 'Yes. On the Overview screen, click "Customize Widgets" to toggle visibility, reorder widgets via buttons or drag-and-drop, and cycle widget widths between compact, wide, and full.',
  },
  {
    q: 'Does Focus Mode play audio automatically?',
    a: 'No. Ambient soundscapes (Warm Noise or Soft Rain) are generated locally using the Web Audio API only when you explicitly turn them on.',
  },
];

export const HelpSupportModule: React.FC = () => {
  const { setOnboardingOpen, setActiveSection, setWorkspaceTab } = useLifeOS();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Help & Documentation</h2>
          <p className="text-sm mt-0.5" style={{ color: 'var(--lifeos-muted)' }}>
            Keyboard shortcuts, workspace setup wizard, accessibility guide, and frequently asked questions.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => setOnboardingOpen(true)}>
            <Sparkles className="w-3.5 h-3.5" />
            Launch Welcome Setup
          </Button>
          <Button
            size="sm"
            onClick={() => {
              setWorkspaceTab('accessibility');
              setActiveSection('workspace');
            }}
          >
            <Palette className="w-3.5 h-3.5" />
            Accessibility Studio
          </Button>
        </div>
      </div>

      {/* Keyboard Shortcuts & HCI Highlights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="lifeos-card space-y-4">
          <div className="flex items-center gap-2">
            <Keyboard className="w-4 h-4" style={{ color: 'var(--lifeos-accent)' }} />
            <h3 className="text-sm font-semibold">Keyboard Shortcuts</h3>
          </div>
          <div className="divide-y text-xs" style={{ borderColor: 'var(--lifeos-border)' }}>
            {[
              { keys: '⌘K / Ctrl+K', desc: 'Open Global Search & Command Palette' },
              { keys: 'Esc', desc: 'Close active dialogs, search, or modals' },
              { keys: 'Tab / Shift+Tab', desc: 'Navigate controls with visible focus rings' },
              { keys: 'Enter', desc: 'Submit quick-add task or checklist item' },
            ].map((item) => (
              <div
                key={item.keys}
                className="py-2.5 flex items-center justify-between gap-4"
                style={{ borderColor: 'var(--lifeos-border)' }}
              >
                <span>{item.desc}</span>
                <kbd
                  className="px-2 py-0.5 font-mono-tabular text-[11px] rounded shrink-0"
                  style={{ backgroundColor: 'var(--lifeos-hover)', border: '1px solid var(--lifeos-border)' }}
                >
                  {item.keys}
                </kbd>
              </div>
            ))}
          </div>
        </div>

        <div className="lifeos-card space-y-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4" style={{ color: 'var(--lifeos-accent)' }} />
            <h3 className="text-sm font-semibold">Human-Centered Design Principles</h3>
          </div>
          <ul className="space-y-2 text-xs leading-relaxed" style={{ color: 'var(--lifeos-muted)' }}>
            <li>• <strong style={{ color: 'var(--lifeos-text)' }}>Visibility & Feedback:</strong> Every action displays immediate toast feedback with Undo support for deletions and completions.</li>
            <li>• <strong style={{ color: 'var(--lifeos-text)' }}>Error Prevention:</strong> Destructive deletions ask for confirmation, and Color Studio prevents unreadable contrast silently breaking the UI.</li>
            <li>• <strong style={{ color: 'var(--lifeos-text)' }}>Progressive Disclosure:</strong> Simple defaults upfront, with full typography, color, layout, and scheduling studios ready when needed.</li>
            <li>• <strong style={{ color: 'var(--lifeos-text)' }}>WCAG 2.2 AA Accessibility:</strong> Non-color-only indicators, dyslexia-friendly fonts, 10px–40px scaling, and reduced-motion support.</li>
          </ul>
        </div>
      </div>

      {/* FAQ Accordion */}
      <div className="lifeos-card space-y-3">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-4 h-4" style={{ color: 'var(--lifeos-accent)' }} />
          <h3 className="text-sm font-semibold">Frequently Asked Questions</h3>
        </div>
        <div className="divide-y" style={{ borderColor: 'var(--lifeos-border)' }}>
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={faq.q} className="py-3" style={{ borderColor: 'var(--lifeos-border)' }}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-3 text-left text-sm font-medium cursor-pointer"
                >
                  <span>{faq.q}</span>
                  {isOpen ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
                </button>
                {isOpen && (
                  <p className="text-xs mt-2 leading-relaxed" style={{ color: 'var(--lifeos-muted)' }}>
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
