import { addDays, subDays } from 'date-fns';

export type Priority = 'Low' | 'Medium' | 'High' | 'Critical';
export type Status = 'To Do' | 'In Progress' | 'In Review' | 'Done';

export interface Task {
    id: string;
    title: string;
    description: string;
    status: Status;
    priority: Priority;
    assignee: string;
    startDate?: string;
    dueDate: string;
    collaborators: string[];
}

const USERS = ['Alice Robertson', 'Bob Smith', 'Charlie Davis', 'Diana Prince', 'Edward Norton', 'Fiona Gallagher'];
const PRIORITIES: Priority[] = ['Low', 'Medium', 'High', 'Critical'];
const STATUSES: Status[] = ['To Do', 'In Progress', 'In Review', 'Done'];

const generateTasks = (count: number): Task[] => {
    const tasks: Task[] = [];
    const today = new Date();

    for (let i = 1; i <= count; i++) {
        const priority = PRIORITIES[Math.floor(Math.random() * PRIORITIES.length)];
        const status = STATUSES[Math.floor(Math.random() * STATUSES.length)];
        const assignee = USERS[Math.floor(Math.random() * USERS.length)];

        // Some tasks have missing start dates
        const hasStartDate = Math.random() > 0.2;
        const dueDateOffset = Math.floor(Math.random() * 60) - 15; // -15 to +45 days from today
        const dueDate = addDays(today, dueDateOffset);
        const startDate = hasStartDate ? subDays(dueDate, Math.floor(Math.random() * 10) + 1) : undefined;

        tasks.push({
            id: `task-${i}`,
            title: `Project Task ${i}: ${['Implement', 'Design', 'Refactor', 'Test', 'Review', 'Deploy'][Math.floor(Math.random() * 6)]} ${['API', 'UI', 'Database', 'Auth', 'Security', 'Performance'][Math.floor(Math.random() * 6)]} Module`,
            description: `Detailed description for task ${i}. Focusing on key deliverables and milestones.`,
            status,
            priority,
            assignee,
            startDate: startDate?.toISOString(),
            dueDate: dueDate.toISOString(),
            collaborators: [],
        });
    }

    return tasks;
};

export const MOCK_TASKS = generateTasks(505);
export { USERS, PRIORITIES, STATUSES };
