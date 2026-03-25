import { useMemo } from 'react';
import { useStore } from '../../store/useStore';
import type { Task } from '../../utils/mockData';
import { Avatar, cn } from '../common/UI';

import { format, startOfMonth, endOfMonth, eachDayOfInterval, isToday } from 'date-fns';


const DAY_WIDTH = 40;
const ROW_HEIGHT = 48;

export const TimelineView = () => {
    const { tasks, status: statusFilters, priority: priorityFilters, assignee: assigneeFilters, collaborators } = useStore();

    const today = new Date();
    const monthStart = startOfMonth(today);
    const monthEnd = endOfMonth(today);
    const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

    const filteredTasks = useMemo(() => {
        return tasks.filter(t => {
            // Basic filters
            if (statusFilters.length && !statusFilters.includes(t.status)) return false;
            if (priorityFilters.length && !priorityFilters.includes(t.priority)) return false;
            if (assigneeFilters.length && !assigneeFilters.includes(t.assignee)) return false;

            // Timeline visibility: task must have some portion in the current month
            const dueDate = new Date(t.dueDate);
            const startDate = t.startDate ? new Date(t.startDate) : dueDate;

            return (
                (startDate >= monthStart && startDate <= monthEnd) ||
                (dueDate >= monthStart && dueDate <= monthEnd) ||
                (startDate < monthStart && dueDate > monthEnd)
            );
        }).slice(0, 50); // Limit to 50 for performance in timeline
    }, [tasks, statusFilters, priorityFilters, assigneeFilters, monthStart, monthEnd]);

    const getTaskStyle = (task: Task) => {
        const dueDate = new Date(task.dueDate);
        const startDate = task.startDate ? new Date(task.startDate) : dueDate;

        // Clamp to month boundaries for visual width
        const displayStart = startDate < monthStart ? monthStart : startDate;
        const displayEnd = dueDate > monthEnd ? monthEnd : dueDate;

        const startOffset = Math.max(0, differenceInDays(displayStart, monthStart)) * DAY_WIDTH;
        const duration = Math.max(1, differenceInDays(displayEnd, displayStart) + 1);
        const width = duration * DAY_WIDTH;

        const colors = {
            Critical: 'bg-red-500/40 border-red-500/50',
            High: 'bg-orange-500/40 border-orange-500/50',
            Medium: 'bg-yellow-500/40 border-yellow-500/50',
            Low: 'bg-blue-500/40 border-blue-500/50',
        };

        return {
            left: `${startOffset}px`,
            width: `${width}px`,
            widthVal: width,
            className: cn("absolute h-8 rounded-lg border flex items-center px-3 text-[10px] font-bold text-white shadow-lg overflow-hidden whitespace-nowrap", colors[task.priority])
        };

    };

    function differenceInDays(dateLeft: Date, dateRight: Date): number {
        const diff = dateLeft.getTime() - dateRight.getTime();
        return Math.floor(diff / (1000 * 60 * 60 * 24));
    }

    return (
        <div className="glass rounded-2xl overflow-hidden flex flex-col h-[calc(100vh-280px)] border border-white/5">
            {/* Header axis */}
            <div className="flex bg-white/3 border-b border-white/5 overflow-hidden">
                <div className="w-64 flex-shrink-0 border-r border-white/5 p-4 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                    Task
                </div>
                <div className="flex overflow-x-auto scrollbar-hide">
                    {days.map(day => (
                        <div
                            key={day.toISOString()}
                            style={{ width: `${DAY_WIDTH}px` }}
                            className={cn(
                                "flex-shrink-0 text-center py-2 border-r border-white/5 flex flex-col items-center justify-center",
                                isToday(day) && "bg-indigo-500/10"
                            )}
                        >
                            <span className="text-[10px] text-slate-500 font-bold">{format(day, 'EEE')}</span>
                            <span className={cn("text-xs font-bold transition-colors", isToday(day) ? "text-indigo-400" : "text-slate-300")}>
                                {format(day, 'd')}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Rows */}
            <div className="flex-1 overflow-auto custom-scrollbar relative">
                {/* Today Marker Line */}
                <div
                    className="absolute top-0 bottom-0 w-px bg-indigo-500/50 z-10 pointer-events-none"
                    style={{ left: `calc(16rem + ${differenceInDays(today, monthStart) * DAY_WIDTH + (DAY_WIDTH / 2)}px)` }}
                />

                {filteredTasks.map((task) => {

                    const style = getTaskStyle(task);
                    const taskCollabs = collaborators[task.id] || [];

                    return (
                        <div key={task.id} className="flex hover:bg-white/2 transition-colors border-b border-white/5 group" style={{ height: `${ROW_HEIGHT}px` }}>
                            <div className="w-64 flex-shrink-0 border-r border-white/5 px-4 flex items-center gap-3 overflow-hidden">
                                <div className="relative">
                                    <Avatar name={task.assignee} size="xs" />
                                    {taskCollabs.length > 0 && <div className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-green-500 rounded-full border border-[#030712]" />}
                                </div>
                                <span className="text-xs font-semibold text-white truncate">{task.title}</span>
                            </div>

                            <div className="flex-1 relative overflow-visible h-full flex items-center">
                                <div
                                    className={style.className}
                                    style={{ left: style.left, width: style.width }}
                                >
                                    <span className="truncate">{task.title}</span>
                                    {style.widthVal < 100 && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white opacity-50 shrink-0" />}

                                </div>
                            </div>
                        </div>
                    );
                })}

                {filteredTasks.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-full text-slate-500 italic py-20">
                        No scheduled tasks in this period matching filters
                    </div>
                )}
            </div>

            <div className="px-6 py-2 bg-white/2 border-t border-white/5 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                Mar 2026 - Timeline Visualization
            </div>
        </div>
    );
};
