import { MotionConfig } from 'motion/react';
import { SystemsView } from './components/dag';
import { TelemetryHud } from './components/hud';
import { InferenceSandboxView } from './components/sandbox';
import {
  CommandPalette,
  MobileDock,
  ModuleRail,
  TopTelemetryBar,
} from './components/shell';
import { TraceWaterfallView } from './components/trace';
import {
  ExperienceLogView,
  OverviewView,
  SpecsView,
} from './components/views';
import { useWorkbench, WorkbenchProvider } from './state/workbenchStore';

function WorkbenchViewport() {
  const { activeView } = useWorkbench();

  return (
    <div className="min-h-screen bg-canvas text-text-primary flex flex-col">
      <TopTelemetryBar />

      <div className="flex flex-1 min-h-0">
        <ModuleRail />

        <main
          id="workbench-main"
          className="min-w-0 flex-1 overflow-x-clip px-4 py-5 pb-20 md:px-6 md:py-6 md:pb-8"
        >
          <div className="mx-auto w-full max-w-[1200px]">
            {activeView === 'overview' && <OverviewView />}
            {activeView === 'systems' && <SystemsView />}
            {activeView === 'traces' && <TraceWaterfallView />}
            {activeView === 'sandbox' && <InferenceSandboxView />}
            {activeView === 'log' && <ExperienceLogView />}
            {activeView === 'specs' && <SpecsView />}
          </div>
        </main>
      </div>

      <MobileDock />
      <CommandPalette />
      <TelemetryHud />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <WorkbenchProvider>
        <WorkbenchViewport />
      </WorkbenchProvider>
    </MotionConfig>
  );
}
