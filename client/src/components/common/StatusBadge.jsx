import React from 'react';

const statusConfig = {
  // Pickup statuses
  pending: {
    label: 'Pending Review',
    bg: 'bg-amber-50 dark:bg-amber-950/40',
    text: 'text-amber-700 dark:text-amber-400',
    border: 'border-amber-200 dark:border-amber-800/70',
    dot: 'bg-amber-400',
  },
  accepted: {
    label: 'Accepted',
    bg: 'bg-teal-50 dark:bg-teal-950/50',
    text: 'text-teal-700 dark:text-teal-400',
    border: 'border-teal-200 dark:border-teal-800/80',
    dot: 'bg-teal-50 dark:bg-teal-950/500',
  },
  rejected: {
    label: 'Rejected',
    bg: 'bg-rose-50 dark:bg-rose-950/40',
    text: 'text-rose-700 dark:text-rose-300',
    border: 'border-rose-200 dark:border-rose-800/70',
    dot: 'bg-rose-50 dark:bg-rose-950/400',
  },
  scheduled: {
    label: 'Scheduled',
    bg: 'bg-blue-50 dark:bg-blue-950/40',
    text: 'text-blue-700 dark:text-blue-300',
    border: 'border-blue-200 dark:border-blue-800/70',
    dot: 'bg-blue-50 dark:bg-blue-950/400',
  },
  collected: {
    label: 'Collected',
    bg: 'bg-emerald-50 dark:bg-emerald-950/40',
    text: 'text-emerald-700 dark:text-emerald-400',
    border: 'border-emerald-200 dark:border-emerald-800/70',
    dot: 'bg-emerald-50 dark:bg-emerald-950/400',
  },
  processed: {
    label: 'Recycled & Processed',
    bg: 'bg-purple-50 dark:bg-purple-950/40',
    text: 'text-purple-700 dark:text-purple-300',
    border: 'border-purple-200 dark:border-purple-800/70',
    dot: 'bg-purple-50 dark:bg-purple-950/400',
  },
  cancelled: {
    label: 'Cancelled',
    bg: 'bg-slate-100 dark:bg-slate-800',
    text: 'text-slate-600 dark:text-slate-300',
    border: 'border-slate-200 dark:border-slate-800',
    dot: 'bg-slate-400',
  },

  // Batch statuses
  draft: {
    label: 'Draft Batch',
    bg: 'bg-slate-50 dark:bg-slate-800/70',
    text: 'text-slate-700 dark:text-slate-300',
    border: 'border-slate-200 dark:border-slate-800',
    dot: 'bg-slate-400',
  },
  planned: {
    label: 'Route Planned',
    bg: 'bg-cyan-50 dark:bg-cyan-950/40',
    text: 'text-cyan-700 dark:text-cyan-300',
    border: 'border-cyan-200 dark:border-cyan-800/70',
    dot: 'bg-cyan-50 dark:bg-cyan-950/400',
  },
  in_progress: {
    label: 'In Progress',
    bg: 'bg-indigo-50 dark:bg-indigo-950/40',
    text: 'text-indigo-700 dark:text-indigo-300',
    border: 'border-indigo-200 dark:border-indigo-800/70',
    dot: 'bg-indigo-50 dark:bg-indigo-950/400',
  },
  completed: {
    label: 'Completed',
    bg: 'bg-emerald-50 dark:bg-emerald-950/40',
    text: 'text-emerald-700 dark:text-emerald-400',
    border: 'border-emerald-200 dark:border-emerald-800/70',
    dot: 'bg-emerald-50 dark:bg-emerald-950/400',
  },

  // Verification statuses
  verified: {
    label: 'Verified Facility',
    bg: 'bg-emerald-50 dark:bg-emerald-950/40',
    text: 'text-emerald-700 dark:text-emerald-400',
    border: 'border-emerald-200 dark:border-emerald-800/70',
    dot: 'bg-emerald-50 dark:bg-emerald-950/400',
  },
};

export const StatusBadge = ({ status, className = '' }) => {
  const config = statusConfig[status] || {
    label: status || 'Unknown',
    bg: 'bg-slate-100 dark:bg-slate-800',
    text: 'text-slate-700 dark:text-slate-300',
    border: 'border-slate-200 dark:border-slate-800',
    dot: 'bg-slate-400',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${config.bg} ${config.text} ${config.border} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
};
