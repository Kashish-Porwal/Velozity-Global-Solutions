import { useEffect } from 'react';
import { Search, X } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { STATUSES, PRIORITIES } from '../../utils/mockData';

import { cn } from '../common/UI';

export const Filters = () => {
    const { status, priority, assignee, setFilters, clearFilters } = useStore();

    const toggleFilter = (type: 'status' | 'priority' | 'assignee', value: any) => {
        const current = useStore.getState()[type] as any[];
        const next = current.includes(value)
            ? current.filter(v => v !== value)
            : [...current, value];
        setFilters({ [type]: next });
    };

    const hasFilters = status.length > 0 || priority.length > 0 || assignee.length > 0;

    // URL Sync
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);

        // Load transitions
        const s = params.get('status')?.split(',').filter(Boolean) || [];
        const p = params.get('priority')?.split(',').filter(Boolean) || [];
        const a = params.get('assignee')?.split(',').filter(Boolean) || [];

        if (s.length || p.length || a.length) {
            setFilters({ status: s as any, priority: p as any, assignee: a as any });
        }
    }, []);

    useEffect(() => {
        const params = new URLSearchParams();
        if (status.length) params.set('status', status.join(','));
        if (priority.length) params.set('priority', priority.join(','));
        if (assignee.length) params.set('assignee', assignee.join(','));

        const newUrl = `${window.location.pathname}${params.toString() ? '?' + params.toString() : ''}`;
        window.history.replaceState({}, '', newUrl);
    }, [status, priority, assignee]);

    return (
        <div className="flex flex-col gap-4 px-8 mb-6">
            <div className="flex items-center gap-4 flex-wrap">
                <div className="flex-1 min-w-[200px] relative group">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors" size={18} />
                    <input
                        type="text"
                        placeholder="Search tasks..."
                        className="w-full bg-slate-900/50 border border-white/5 rounded-xl py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all border-white/10"
                    />
                </div>

                <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0 scrollbar-hide">
                    <div className="flex items-center gap-1 bg-slate-900/50 p-1 rounded-xl border border-white/5 whitespace-nowrap">
                        <span className="text-[10px] uppercase tracking-wider text-slate-500 px-2 font-bold">Status</span>
                        {STATUSES.map(s => (
                            <button
                                key={s}
                                onClick={() => toggleFilter('status', s)}
                                className={cn(
                                    'px-3 py-1 rounded-lg text-xs font-medium transition-all',
                                    status.includes(s) ? 'bg-indigo-600/20 text-indigo-400 ring-1 ring-indigo-500/30' : 'text-slate-400 hover:text-white'
                                )}
                            >
                                {s}
                            </button>
                        ))}
                    </div>

                    <div className="flex items-center gap-1 bg-slate-900/50 p-1 rounded-xl border border-white/5 whitespace-nowrap">
                        <span className="text-[10px] uppercase tracking-wider text-slate-500 px-2 font-bold">Priority</span>
                        {PRIORITIES.map(p => (
                            <button
                                key={p}
                                onClick={() => toggleFilter('priority', p)}
                                className={cn(
                                    'px-3 py-1 rounded-lg text-xs font-medium transition-all',
                                    priority.includes(p) ? 'bg-amber-600/20 text-amber-400 ring-1 ring-amber-500/30' : 'text-slate-400 hover:text-white'
                                )}
                            >
                                {p}
                            </button>
                        ))}
                    </div>

                    {hasFilters && (
                        <button
                            onClick={clearFilters}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-red-500/10 text-red-400 text-xs font-bold hover:bg-red-500/20 transition-all"
                        >
                            <X size={14} />
                            Clear
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};
