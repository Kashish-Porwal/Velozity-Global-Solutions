import { create } from 'zustand';
import type { Task, Status, Priority } from '../utils/mockData';
import { MOCK_TASKS } from '../utils/mockData';


interface ViewState {
    view: 'Kanban' | 'List' | 'Timeline';
    setView: (view: 'Kanban' | 'List' | 'Timeline') => void;
}

interface FilterState {
    status: Status[];
    priority: Priority[];
    assignee: string[];
    dateRange: { from: string | null; to: string | null };
    setFilters: (filters: Partial<FilterState>) => void;
    clearFilters: () => void;
}

interface TaskState {
    tasks: Task[];
    setTasks: (tasks: Task[]) => void;
    updateTaskStatus: (taskId: string, status: Status) => void;
    collaborators: Record<string, string[]>; // taskId -> userNames
    updateCollaborators: (taskId: string, userNames: string[]) => void;
}

export const useStore = create<ViewState & FilterState & TaskState>((set) => ({
    // View State
    view: 'Kanban',
    setView: (view) => set({ view }),

    // Filter State
    status: [],
    priority: [],
    assignee: [],
    dateRange: { from: null, to: null },
    setFilters: (filters) => set((state) => ({ ...state, ...filters })),
    clearFilters: () => set({ status: [], priority: [], assignee: [], dateRange: { from: null, to: null } }),

    // Task State
    tasks: MOCK_TASKS,
    setTasks: (tasks) => set({ tasks }),
    updateTaskStatus: (taskId, status) => set((state) => ({
        tasks: state.tasks.map(t => t.id === taskId ? { ...t, status } : t)
    })),

    // Collaborators simulation
    collaborators: {},
    updateCollaborators: (taskId, userNames) => set((state) => ({
        collaborators: { ...state.collaborators, [taskId]: userNames }
    }))
}));
