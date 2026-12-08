import React from 'react';
import { Accessibility, Layers, Layout, Palette, SwatchBook, Type } from 'lucide-react';
import { useLifeOS } from '../../context/LifeOSContext';
import { PersonalizationTab } from '../../types/lifeos';
import { ThemeLibraryTab } from './ThemeLibraryTab';
import { ColorStudioTab } from './ColorStudioTab';
import { TypographyStudioTab } from './TypographyStudioTab';
import { AccessibilityStudioTab, LayoutStudioTab } from './LayoutAndAccessibilityTabs';
import { ProfilesTab } from './ProfilesTab';

const TABS: { id: PersonalizationTab; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'themes', label: 'Theme Library', icon: SwatchBook },
  { id: 'colors', label: 'Color Studio', icon: Palette },
  { id: 'typography', label: 'Typography Studio', icon: Type },
  { id: 'layout', label: 'Layout', icon: Layout },
  { id: 'accessibility', label: 'Accessibility', icon: Accessibility },
  { id: 'profiles', label: 'Profiles', icon: Layers },
];

export const PersonalizationCenter: React.FC = () => {
  const { workspaceTab, setWorkspaceTab } = useLifeOS();

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">My Workspace — Personalization Center</h2>
          <p className="text-sm mt-1" style={{ color: 'var(--lifeos-muted)' }}>
            Your life is unique. Your workspace should be unique too. Every change applies live and persists locally.
          </p>
        </div>
      </div>

      {/* Tab Bar */}
      <div
        role="tablist"
        aria-label="Personalization studios"
        className="flex flex-wrap gap-1.5 p-1.5"
        style={{
          backgroundColor: 'var(--lifeos-card)',
          border: '1px solid var(--lifeos-border)',
          borderRadius: 'var(--lifeos-radius)',
        }}
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = workspaceTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setWorkspaceTab(tab.id)}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors"
              style={{
                borderRadius: 'calc(var(--lifeos-radius) - 3px)',
                backgroundColor: active ? 'var(--lifeos-button)' : 'transparent',
                color: active ? 'var(--lifeos-button-text)' : 'var(--lifeos-text)',
              }}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Studio */}
      <div>
        {workspaceTab === 'themes' && <ThemeLibraryTab />}
        {workspaceTab === 'colors' && <ColorStudioTab />}
        {workspaceTab === 'typography' && <TypographyStudioTab />}
        {workspaceTab === 'layout' && <LayoutStudioTab />}
        {workspaceTab === 'accessibility' && <AccessibilityStudioTab />}
        {workspaceTab === 'profiles' && <ProfilesTab />}
      </div>
    </div>
  );
};
