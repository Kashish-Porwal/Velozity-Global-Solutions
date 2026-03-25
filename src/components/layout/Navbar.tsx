import { LayoutDashboard, List, Calendar } from 'lucide-react';

import { useStore } from '../../store/useStore';
import { Avatar, cn } from '../common/UI';

export const Navbar = () => {
    const { view, setView, collaborators } = useStore();

    // Flatten collaborators to get unique users
    const activeUsers = Array.from(new Set(Object.values(collaborators).flat())).slice(0, 4);

    return (
        <nav className="glass sticky top-0 z-50 flex items-center justify-between px-8 py-4 mb-6 mx-4 mt-4 rounded-2xl">
            <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20 transform -rotate-6">
                    <LayoutDashboard className="text-white w-6 h-6" />
                </div>
                <div>
                    <h1 className="text-xl font-bold tracking-tight text-white">Velozity<span className="text-indigo-400">Track</span></h1>
                    <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">Project Intelligence</p>
                </div>
            </div>

            <div className="flex bg-slate-900/50 p-1 rounded-xl border border-white/5 ring-1 ring-black/20">
                {[
                    { id: 'Kanban', icon: LayoutDashboard },
                    { id: 'List', icon: List },
                    { id: 'Timeline', icon: Calendar },
                ].map((item) => (
                    <button
                        key={item.id}
                        onClick={() => setView(item.id as any)}
                        className={cn(
                            'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                            view === item.id
                                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20 scale-105'
                                : 'text-slate-400 hover:text-white hover:bg-white/5'
                        )}
                    >
                        <item.icon size={16} />
                        {item.id}
                    </button>
                ))}
            </div>

            <div className="flex items-center gap-4">
                <div className="flex -space-x-2 mr-2">
                    {activeUsers.map((user) => (

                        <Avatar key={user} name={user} size="sm" className="ring-4 ring-[#030712]" />
                    ))}
                    {activeUsers.length > 0 && (
                        <div className="w-8 h-8 rounded-full bg-slate-800 border-2 border-[#030712] flex items-center justify-center text-[10px] font-bold text-slate-400">
                            +{Math.floor(Math.random() * 5) + 2}
                        </div>
                    )}
                </div>
                <div className="h-8 w-px bg-white/10 mx-2" />
                <button className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-semibold transition-all shadow-lg shadow-indigo-500/20 hover:scale-105 active:scale-95">
                    New Task
                </button>
            </div>
        </nav>
    );
};
