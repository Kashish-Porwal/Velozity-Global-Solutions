import { useState, useRef, useMemo, useEffect } from 'react';
import { useStore } from '../../store/useStore';
import type { Task } from '../../utils/mockData';
import { STATUSES } from '../../utils/mockData';

import { Badge, Avatar, cn } from '../common/UI';
import { ArrowUpDown, ChevronDown, Calendar, Search } from 'lucide-react';
import { format, isToday, isBefore } from 'date-fns';

const ROW_HEIGHT = 72;
const BUFFER = 5;

export const ListView = () => {
    const { tasks, status: statusFilters, priority: priorityFilters, assignee: assigneeFilters, updateTaskStatus } = useStore();
    const [scrollTop, setScrollTop] = useState(0);
    const [containerHeight, setContainerHeight] = useState(600);
    const [sortConfig, setSortConfig] = useState<{ key: keyof Task; direction: 'asc' | 'desc' } | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    // Filter and Sort
    const processedTasks = useMemo(() => {
        let result = tasks.filter(t => {
            if (statusFilters.length && !statusFilters.includes(t.status)) return false;
            if (priorityFilters.length && !priorityFilters.includes(t.priority)) return false;
            if (assigneeFilters.length && !assigneeFilters.includes(t.assignee)) return false;
            return true;
        });

        if (sortConfig) {
            result.sort((a, b) => {
                const valA = a[sortConfig.key] || '';
                const valB = b[sortConfig.key] || '';
                if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
                if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
                return 0;
            });
        }
        return result;
    }, [tasks, statusFilters, priorityFilters, assigneeFilters, sortConfig]);

    // Virtual Scroll Logic
    const startIndex = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - BUFFER);
    const visibleCount = Math.ceil(containerHeight / ROW_HEIGHT) + 2 * BUFFER;
    const visibleTasks = processedTasks.slice(startIndex, startIndex + visibleCount);

    useEffect(() => {
        if (containerRef.current) {
            const resizeObserver = new ResizeObserver((entries) => {
                for (const entry of entries) {
                    setContainerHeight(entry.contentRect.height);
                }
            });
            resizeObserver.observe(containerRef.current);
            return () => resizeObserver.disconnect();
        }
    }, []);

    const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
        setScrollTop(e.currentTarget.scrollTop);
    };

    const toggleSort = (key: keyof Task) => {
        setSortConfig(current => {
            if (current?.key === key) {
                return { key, direction: current.direction === 'asc' ? 'desc' : 'asc' };
            }
            return { key, direction: 'asc' };
        });
    };

    const StatusDropdown = ({ task }: { task: Task }) => {
        const [isOpen, setIsOpen] = useState(false);
        return (
            <div className="relative">
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 transition-colors border border-white/5 whitespace-nowrap"
                >
                    <Badge variant={task.status}>{task.status}</Badge>
                    <ChevronDown size={14} className={cn("text-slate-500 transition-transform", isOpen && "rotate-180")} />
                </button>
                {isOpen && (
                    <>
                        <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
                        <div className="absolute top-full mt-2 left-0 w-48 glass rounded-xl overflow-hidden shadow-2xl z-50 border border-white/10 animate-in fade-in zoom-in duration-200">
                            {STATUSES.map(s => (
                                <button
                                    key={s}
                                    onClick={() => {
                                        updateTaskStatus(task.id, s);
                                        setIsOpen(false);
                                    }}
                                    className="w-full px-4 py-2 text-left text-sm hover:bg-indigo-600/20 hover:text-indigo-300 transition-colors flex items-center justify-between"
                                >
                                    {s}
                                    {task.status === s && <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />}
                                </button>
                            ))}
                        </div>
                    </>
                )}
            </div>
        );
    };

    return (
        <div className="glass rounded-2xl overflow-hidden border border-white/5 flex flex-col h-[calc(100vh-280px)]">
            {/* Table Header */}
            <div className="grid grid-cols-[1fr_150px_150px_150px_150px] gap-4 px-6 py-4 bg-white/3 border-b border-white/5 text-[10px] items-center font-bold uppercase tracking-widest text-slate-500">
                <button onClick={() => toggleSort('title')} className="flex items-center gap-2 hover:text-white transition-colors group">
                    Task Title <ArrowUpDown size={12} className={cn("transition-opacity", sortConfig?.key !== 'title' && "opacity-0 group-hover:opacity-100")} />
                </button>
                <button onClick={() => toggleSort('status')} className="flex items-center gap-2 hover:text-white transition-colors group">
                    Status <ArrowUpDown size={12} className={cn("transition-opacity", sortConfig?.key !== 'status' && "opacity-0 group-hover:opacity-100")} />
                </button>
                <button onClick={() => toggleSort('priority')} className="flex items-center gap-2 hover:text-white transition-colors group">
                    Priority <ArrowUpDown size={12} className={cn("transition-opacity", sortConfig?.key !== 'priority' && "opacity-0 group-hover:opacity-100")} />
                </button>
                <button onClick={() => toggleSort('assignee')} className="flex items-center gap-2 hover:text-white transition-colors group">
                    Assignee <ArrowUpDown size={12} className={cn("transition-opacity", sortConfig?.key !== 'assignee' && "opacity-0 group-hover:opacity-100")} />
                </button>
                <button onClick={() => toggleSort('dueDate')} className="flex items-center gap-2 hover:text-white transition-colors group">
                    Due Date <ArrowUpDown size={12} className={cn("transition-opacity", sortConfig?.key !== 'dueDate' && "opacity-0 group-hover:opacity-100")} />
                </button>
            </div>

            {/* Table Body (Virtual Scroller) */}
            <div
                ref={containerRef}
                onScroll={handleScroll}
                className="flex-1 overflow-auto relative custom-scrollbar"
            >
                {processedTasks.length === 0 ? (
                    <div className="flex flex-col items-center justify-center p-20 text-slate-500">
                        <Search size={48} className="mb-4 opacity-20" />
                        <p className="text-lg font-medium">No tasks found matching your filters</p>
                        <p className="text-sm opacity-60">Try adjusting your selection or clear all filters</p>
                    </div>
                ) : (
                    <div style={{ height: `${processedTasks.length * ROW_HEIGHT}px`, position: 'relative' }}>
                        <div style={{ transform: `translateY(${startIndex * ROW_HEIGHT}px)` }}>
                            {visibleTasks.map((task) => (
                                <div
                                    key={task.id}
                                    className="grid grid-cols-[1fr_150px_150px_150px_150px] gap-4 px-6 items-center border-b border-white/5 hover:bg-white/2 transition-colors"
                                    style={{ height: `${ROW_HEIGHT}px` }}
                                >
                                    <div className="font-semibold text-white truncate pr-4">{task.title}</div>
                                    <div><StatusDropdown task={task} /></div>
                                    <div><Badge variant={task.priority}>{task.priority}</Badge></div>
                                    <div className="flex items-center gap-2">
                                        <Avatar name={task.assignee} size="xs" />
                                        <span className="text-xs text-slate-300">{task.assignee.split(' ')[0]}</span>
                                    </div>
                                    <div className={cn(
                                        "text-xs font-medium flex items-center gap-2",
                                        isToday(new Date(task.dueDate)) ? "text-indigo-400" : isBefore(new Date(task.dueDate), new Date()) ? "text-red-400" : "text-slate-400"
                                    )}>
                                        <Calendar size={14} />
                                        {isToday(new Date(task.dueDate)) ? "Today" : format(new Date(task.dueDate), 'MMM d, yyyy')}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Footer Info */}
            <div className="px-6 py-3 bg-white/2 border-t border-white/5 text-[10px] font-bold text-slate-500 uppercase tracking-widest flex justify-between items-center">
                <span>Showing {visibleTasks.length} of {processedTasks.length} tasks</span>
                <span className="text-indigo-400">Virtual Scrolling Active</span>
            </div>
        </div>
    );
};
