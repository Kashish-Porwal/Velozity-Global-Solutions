import { useEffect } from 'react';
import { useStore } from './store/useStore';
import { Navbar } from './components/layout/Navbar';
import { Filters } from './components/layout/Filters';
import { USERS } from './utils/mockData';

// Views (to be implemented)
import { KanbanView } from './components/views/KanbanView';
import { ListView } from './components/views/ListView';
import { TimelineView } from './components/views/TimelineView';



function App() {
  const { view, tasks, collaborators, updateCollaborators } = useStore();

  // Simulated Collaboration
  useEffect(() => {
    const interval = setInterval(() => {
      // Pick 3 random tasks
      const randomTasks = [...tasks].sort(() => 0.5 - Math.random()).slice(0, 3);

      // Assign 1-2 users to each
      const newCollabs: Record<string, string[]> = {};
      randomTasks.forEach((task, i) => {
        const userCount = Math.random() > 0.7 ? 2 : 1;
        const users = USERS.slice(i, i + userCount);
        newCollabs[task.id] = users;
      });

      // Update all at once (clear old ones)
      // Actually we'll merge or clear. The requirement says "animate off card A onto card B"
      // So we just replace the global collab state.
      Object.keys(newCollabs).forEach(tid => updateCollaborators(tid, newCollabs[tid]));

      // Cleanup old ones randomly
      const currentIds = Object.keys(collaborators);
      if (currentIds.length > 5) {
        currentIds.slice(0, 2).forEach(id => updateCollaborators(id, []));
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [tasks, updateCollaborators, collaborators]);

  const renderView = () => {
    switch (view) {
      case 'Kanban': return <KanbanView />;
      case 'List': return <ListView />;
      case 'Timeline': return <TimelineView />;
      default: return <KanbanView />;
    }
  };

  return (
    <div className="min-h-screen bg-[#030712] text-slate-200 selection:bg-indigo-500/30">
      {/* Decorative background elements */}
      <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600/10 blur-[120px] rounded-full -z-10 animate-pulse" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/10 blur-[120px] rounded-full -z-10 animate-pulse" />

      <div className="relative z-10 flex flex-col h-screen overflow-hidden">
        <Navbar />
        <Filters />

        <main className="flex-1 overflow-auto px-4 pb-8">
          <div className="max-w-[1600px] mx-auto">
            {renderView()}
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
