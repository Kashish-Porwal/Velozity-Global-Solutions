import React from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export const Badge = ({ children, variant = 'default', className }: {
    children: React.ReactNode;
    variant?: 'default' | 'Critical' | 'High' | 'Medium' | 'Low' | 'Done' | 'In Progress' | 'To Do' | 'In Review';
    className?: string;
}) => {
    const variants = {
        default: 'bg-slate-800 text-slate-200',
        Critical: 'bg-red-500/20 text-red-400 border border-red-500/30',
        High: 'bg-orange-500/20 text-orange-400 border border-orange-500/30',
        Medium: 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30',
        Low: 'bg-blue-500/20 text-blue-400 border border-blue-500/30',
        Done: 'bg-green-500/20 text-green-400 border border-green-500/30',
        'In Progress': 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30',
        'To Do': 'bg-slate-500/20 text-slate-400 border border-slate-500/30',
        'In Review': 'bg-purple-500/20 text-purple-400 border border-purple-500/30',
    };

    return (
        <span className={cn('px-2 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap', variants[variant as keyof typeof variants] || variants.default, className)}>
            {children}
        </span>
    );
};

export const Avatar = ({ name, size = 'sm', className }: { name: string; size?: 'xs' | 'sm' | 'md' | 'lg'; className?: string }) => {
    const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    const sizes = {
        xs: 'w-6 h-6 text-[10px]',
        sm: 'w-8 h-8 text-xs',
        md: 'w-10 h-10 text-sm',
        lg: 'w-12 h-12 text-base',
    };

    // Generate deterministic background color
    const colors = ['bg-indigo-500', 'bg-purple-500', 'bg-pink-500', 'bg-sky-500', 'bg-emerald-500', 'bg-amber-500'];
    const colorIndex = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % colors.length;

    return (
        <div className={cn(
            'rounded-full flex items-center justify-center font-bold text-white shadow-inner ring-2 ring-white/10',
            sizes[size],
            colors[colorIndex],
            className
        )}>
            {initials}
        </div>
    );
};
