import React from 'react';
import type { Priority } from '../../types';

const PRIORITY_COLORS: Record<Priority, { bg: string; text: string }> = {
  Critical: { bg: '#FEE2E2', text: '#EF4444' },
  High: { bg: '#FFEDD5', text: '#F97316' },
  Medium: { bg: '#FEF9C3', text: '#EAB308' },
  Low: { bg: '#DBEAFE', text: '#3B82F6' },
};

interface PriorityBadgeProps {
  priority: Priority;
  className?: string;
}

const PriorityBadge: React.FC<PriorityBadgeProps> = ({ priority, className = '' }) => {
  const colors = PRIORITY_COLORS[priority];
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${className}`}
      style={{ backgroundColor: colors.bg, color: colors.text }}
    >
      {priority}
    </span>
  );
};

interface StatusBadgeProps {
  status: string;
  className?: string;
}

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  'To Do': { bg: '#F3F4F6', text: '#6B7280' },
  'In Progress': { bg: '#DBEAFE', text: '#2563EB' },
  'In Review': { bg: '#EDE9FE', text: '#7C3AED' },
  Done: { bg: '#D1FAE5', text: '#059669' },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = '' }) => {
  const colors = STATUS_COLORS[status] ?? { bg: '#F3F4F6', text: '#6B7280' };
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${className}`}
      style={{ backgroundColor: colors.bg, color: colors.text }}
    >
      {status}
    </span>
  );
};

export default React.memo(PriorityBadge);
