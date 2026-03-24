import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { useCollabSimulator } from './hooks/useCollabSimulator';
import { useURLFilters } from './hooks/useURLFilters';
import { useTaskStore } from './store/useTaskStore';
import FilterBar from './components/filters/FilterBar';
import KanbanBoard from './components/kanban/KanbanBoard';
import ListView from './components/list/ListView';
import TimelineView from './components/timeline/TimelineView';
import CollaborationIndicators from './components/collaboration/CollaborationIndicators';

const VIEWS = ['kanban', 'list', 'timeline'] as const;
type View = typeof VIEWS[number];

const VIEW_ICONS: Record<View, React.ReactElement> = {
  kanban: (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
    </svg>
  ),
  list: (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
    </svg>
  ),
  timeline: (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  ),
};

function AppInner() {
  useURLFilters();
  const collabUsers = useCollabSimulator();
  const activeView = useTaskStore((s) => s.activeView);
  const setView = useTaskStore((s) => s.setView);

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 bg-gray-900/90 border-b border-white/10 backdrop-blur-sm sticky top-0 z-20">
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <div>
            <span className="text-base font-bold tracking-tight bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
              Velozity
            </span>
            <p className="text-xs text-gray-500 leading-none">Project Tracker</p>
          </div>
        </div>

        {/* View Toggle */}
        <div className="flex items-center gap-1 bg-white/5 rounded-xl p-1 border border-white/10">
          {VIEWS.map((view) => (
            <button
              key={view}
              onClick={() => setView(view)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all capitalize ${
                activeView === view
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25'
                  : 'text-gray-400 hover:text-white hover:bg-white/10'
              }`}
            >
              {VIEW_ICONS[view]}
              <span className="hidden sm:inline">{view}</span>
            </button>
          ))}
        </div>

        {/* Collab Bar */}
        <CollaborationIndicators collabUsers={collabUsers} />
      </header>

      {/* Filter Bar */}
      <FilterBar />

      {/* Main Content */}
      <main className="flex-1 overflow-hidden">
        {activeView === 'kanban' && <KanbanBoard collabUsers={collabUsers} />}
        {activeView === 'list' && <ListView />}
        {activeView === 'timeline' && <TimelineView />}
      </main>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppInner />
    </BrowserRouter>
  );
}

export default App;
