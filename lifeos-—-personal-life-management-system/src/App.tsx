/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { LifeOSProvider, useLifeOS } from './context/LifeOSContext';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { OverviewDashboard } from './components/dashboard/OverviewDashboard';
import { TasksModule } from './components/modules/TasksModule';
import { MyDayModule } from './components/modules/MyDayModule';
import { CalendarModule } from './components/modules/CalendarModule';
import { GoalsModule } from './components/modules/GoalsModule';
import { HabitsModule } from './components/modules/HabitsModule';
import { NotesModule } from './components/modules/NotesModule';
import { FocusModule } from './components/modules/FocusModule';
import { ProjectsModule } from './components/modules/ProjectsModule';
import { AnalyticsModule } from './components/modules/AnalyticsModule';
import { PersonalizationCenter } from './components/workspace/PersonalizationCenter';
import { SettingsModule } from './components/modules/SettingsModule';
import { HelpSupportModule } from './components/modules/HelpSupportModule';
import {
  GlobalSearchModal,
  OnboardingWizardModal,
  QuickCreateModal,
} from './components/overlays/GlobalOverlays';
import { ToastContainer } from './components/ui/ThemeComponents';

const LifeOSShell: React.FC = () => {
  const { activeSection, effectiveAppearance } = useLifeOS();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const { layout, gradient } = effectiveAppearance;

  const patternClass =
    gradient.pattern === 'dots'
      ? 'bg-pattern-dots'
      : gradient.pattern === 'grid'
        ? 'bg-pattern-grid'
        : '';

  const canvasStyle: React.CSSProperties = gradient.enabled
    ? {
        backgroundImage: `linear-gradient(${gradient.angle}deg, ${gradient.startColor}, ${gradient.endColor})`,
        color: 'var(--lifeos-text)',
      }
    : {
        backgroundColor: 'var(--lifeos-bg)',
        color: 'var(--lifeos-text)',
      };

  const renderSection = () => {
    switch (activeSection) {
      case 'overview':
        return <OverviewDashboard />;
      case 'tasks':
        return <TasksModule />;
      case 'my-day':
        return <MyDayModule />;
      case 'calendar':
        return <CalendarModule />;
      case 'goals':
        return <GoalsModule />;
      case 'habits':
        return <HabitsModule />;
      case 'notes':
        return <NotesModule />;
      case 'focus':
        return <FocusModule />;
      case 'projects':
        return <ProjectsModule />;
      case 'analytics':
        return <AnalyticsModule />;
      case 'workspace':
        return <PersonalizationCenter />;
      case 'settings':
        return <SettingsModule />;
      case 'help':
        return <HelpSupportModule />;
    }
  };

  return (
    <div
      className={`min-h-screen flex ${layout.navPosition === 'right' ? 'flex-row-reverse' : 'flex-row'} ${patternClass}`}
      style={canvasStyle}
    >
      <Sidebar mobileOpen={mobileNavOpen} onCloseMobile={() => setMobileNavOpen(false)} />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar onOpenMobileNav={() => setMobileNavOpen(true)} />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6">
          <div
            className="mx-auto w-full"
            style={{ maxWidth: 'var(--lifeos-content-max-width)' }}
          >
            {renderSection()}
          </div>
        </main>
      </div>

      <GlobalSearchModal />
      <QuickCreateModal />
      <OnboardingWizardModal />
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <LifeOSProvider>
      <LifeOSShell />
    </LifeOSProvider>
  );
}
