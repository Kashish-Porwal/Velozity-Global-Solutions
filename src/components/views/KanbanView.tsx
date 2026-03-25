import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useStore } from '../../store/useStore';
import type { Task, Status } from '../../utils/mockData';
import { STATUSES } from '../../utils/mockData';
import { Badge, Avatar, cn } from '../common/UI';
import { Calendar, MoreHorizontal } from 'lucide-react';
import { format, isToday, isBefore, differenceInDays } from 'date-fns';


export const KanbanView = () => {
    const { tasks, status: statusFilters, priority: priorityFilters, assignee: assigneeFilters, updateTaskStatus, collaborators } = useStore();
    const [draggingTask, setDraggingTask] = useState<{ id: string; x: number; y: number; startX: number; startY: number } | null>(null);
    const [dropTarget, setDropTarget] = useState<Status | null>(null);
    const ghostRef = useRef<HTMLDivElement>(null);

    // Filter tasks
    const filteredTasks = useMemo(() => {
        return tasks.filter(t => {
            if (statusFilters.length && !statusFilters.includes(t.status)) return false;
            if (priorityFilters.length && !priorityFilters.includes(t.priority)) return false;
            if (assigneeFilters.length && !assigneeFilters.includes(t.assignee)) return false;
            return true;
        });
    }, [tasks, statusFilters, priorityFilters, assigneeFilters]);

    // Pointer Handlers
    const handlePointerDown = (e: React.PointerEvent, taskId: string) => {
        const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
        setDraggingTask({
            id: taskId,
            x: rect.left,
            y: rect.top,
            startX: e.clientX - rect.left,
            startY: e.clientY - rect.top,
        });
        (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    };

    const handlePointerMove = (e: PointerEvent) => {
        if (!draggingTask) return;

        // Update ghost position
        const newX = e.clientX - draggingTask.startX;
        const newY = e.clientY - draggingTask.startY;

        if (ghostRef.current) {
            ghostRef.current.style.transform = `translate(${newX}px, ${newY}px) scale(1.05) rotate(2deg)`;
        }

        // Identify drop target status
        const elements = document.elementsFromPoint(e.clientX, e.clientY);
        const colElement = elements.find(el => el.hasAttribute('data-column-status'));
        const status = colElement?.getAttribute('data-column-status') as Status;
        setDropTarget(status || null);
    };

    const handlePointerUp = (_e: PointerEvent) => {
        if (!draggingTask) return;

        if (dropTarget) {
            updateTaskStatus(draggingTask.id, dropTarget);
        }

        setDraggingTask(null);
        setDropTarget(null);
    };

    useEffect(() => {
        if (draggingTask) {
            window.addEventListener('pointermove', handlePointerMove);
            window.addEventListener('pointerup', handlePointerUp);
        } else {
            window.removeEventListener('pointermove', handlePointerMove);
            window.removeEventListener('pointerup', handlePointerUp);
        }
        return () => {
            window.removeEventListener('pointermove', handlePointerMove);
            window.removeEventListener('pointerup', handlePointerUp);
        };
    }, [draggingTask, dropTarget]);

    const TaskCard = ({ task, isGhost = false }: { task: Task; isGhost?: boolean }) => {
        const taskCollabs = collaborators[task.id] || [];
        const date = new Date(task.dueDate);
        const overdue = isBefore(date, new Date()) && !isToday(date);
        const daysOverdue = differenceInDays(new Date(), date);

        return (
            <div
                className={cn(
                    "glass-card p-4 rounded-xl mb-4 group cursor-grab active:cursor-grabbing select-none",
                    isGhost && "fixed top-0 left-0 z-50 pointer-events-none opacity-80 shadow-2xl",
                    draggingTask?.id === task.id && !isGhost && "opacity-20 grayscale"
                )}
                onPointerDown={!isGhost ? (e) => handlePointerDown(e, task.id) : undefined}
            >
                <div className="flex justify-between items-start mb-3">
                    <Badge variant={task.priority}>{task.priority}</Badge>
                    <button className="text-slate-500 hover:text-white transition-colors">
                        <MoreHorizontal size={16} />
                    </button>
                </div>

                <h4 className="text-sm font-semibold text-white mb-3 line-clamp-2 uppercase tracking-wide leading-tight">
                    {task.title}
                </h4>

                <div className="flex items-center justify-between mt-auto pt-3 border-t border-white/5">
                    <div className="flex items-center gap-2">
                        <div className="relative">
                            <Avatar name={task.assignee} size="xs" />
                            {taskCollabs.length > 0 && (
                                <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-green-500 border-2 border-[#030712] rounded-full animate-pulse" title="Simulated user active" />
                            )}
                        </div>
                        <span className="text-[10px] text-slate-400 font-medium">{task.assignee.split(' ')[0]}</span>
                    </div>

                    <div className={cn(
                        "flex items-center gap-1 text-[10px] font-bold",
                        isToday(date) ? "text-indigo-400" : overdue ? "text-red-400" : "text-slate-400"
                    )}>
                        <Calendar size={12} />
                        {isToday(date) ? "Due Today" : overdue ? (daysOverdue > 7 ? `${daysOverdue}d overdue` : format(date, 'MMM d')) : format(date, 'MMM d')}
                    </div>
                </div>

                {/* Collaboration Overlays */}
                {taskCollabs.length > 0 && (
                    <div className="flex -space-x-1 mt-2">
                        {taskCollabs.map(user => (
                            <Avatar key={user} name={user} size="xs" className="ring-2 ring-slate-900" />
                        ))}
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 min-h-full">
            {STATUSES.map(status => {
                const columnTasks = filteredTasks.filter(t => t.status === status);
                const isActive = dropTarget === status;

                return (
                    <div
                        key={status}
                        data-column-status={status}
                        className={cn(
                            "flex flex-col rounded-2xl p-4 transition-all duration-300 border border-transparent",
                            isActive ? "bg-indigo-500/5 border-indigo-500/30 scale-[1.01]" : "bg-transparent"
                        )}
                    >
                        <div className="flex items-center justify-between mb-4 px-2">
                            <div className="flex items-center gap-2">
                                <h3 className="text-sm font-bold text-white uppercase tracking-widest">{status}</h3>
                                <span className="text-[10px] bg-white/5 text-slate-400 px-2 py-0.5 rounded-full font-bold">
                                    {columnTasks.length}
                                </span>
                            </div>
                            <div className="w-2 h-2 rounded-full bg-slate-700" />
                        </div>

                        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-4">
                            {columnTasks.map(task => (
                                <TaskCard key={task.id} task={task} />
                            ))}

                            {/* Empty state */}
                            {columnTasks.length === 0 && (
                                <div className="flex flex-col items-center justify-center h-40 border-2 border-dashed border-white/5 rounded-2xl text-slate-600">
                                    <span className="text-xs font-medium">Drop tasks here</span>
                                </div>
                            )}

                            {/* Drag Placeholder */}
                            {isActive && draggingTask && tasks.find(t => t.id === draggingTask.id)?.status !== status && (
                                <div className="h-32 border-2 border-dashed border-indigo-500/30 rounded-2xl bg-indigo-500/5 animate-pulse" />
                            )}
                        </div>
                    </div>
                );
            })}

            {/* Dragging Ghost */}
            {draggingTask && (
                <div
                    ref={ghostRef}
                    className="fixed top-0 left-0 z-50 pointer-events-none transition-transform duration-75 ease-out"
                    style={{
                        width: '280px', // Standard card width
                        transform: `translate(${draggingTask.x}px, ${draggingTask.y}px)`
                    }}
                >
                    <TaskCard task={tasks.find(t => t.id === draggingTask.id)!} isGhost />
                </div>
            )}
        </div>
    );
};
