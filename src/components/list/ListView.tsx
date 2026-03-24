import React, { useMemo, useState, useCallback } from 'react';
import { useTaskStore } from '../../store/useTaskStore';
import { USERS } from '../../data/seedGenerator';
import VirtualList from './VirtualList';
import PriorityBadge, { StatusBadge } from '../ui/Badge';
import Avatar from '../ui/Avatar';
import type { Task, Status, SortField } from '../../types';

const TODAY = '2026-03-24';
const STATUSES: Status[] = ['To Do', 'In Progress', 'In Review', 'Done'];

function formatDueDate(dueDate: string): { text: string; className: string } {
  if (dueDate === TODAY) return { text: 'Due Today', className: 'text-amber-400 font-semibold' };
  const due = new Date(dueDate);
  const now = new Date(TODAY);
  const diffDays = Math.floor((now.getTime() - due.getTime()) / 86400000);
  if (diffDays > 7) return { text: `${diffDays}d overdue`, className: 'text-red-500 font-bold' };
  if (diffDays > 0) return { text: due.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), className: 'text-red-400' };
  return { text: due.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: '2-digit' }), className: 'text-gray-400' };
}

interface InlineStatusDropdownProps {
  task: Task;
}

const InlineStatusDropdown: React.FC<InlineStatusDropdownProps> = ({ task }) => {
  const [open, setOpen] = useState(false);
  const updateTaskStatus = useTaskStore((s) => s.updateTaskStatus);

  return (
    <div className="relative" onClick={(e) => e.stopPropagation()}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1"
      >
        <StatusBadge status={task.status} />
        <svg className="w-3 h-3 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-full mt-1 z-50 bg-gray-900 border border-white/20 rounded-xl shadow-2xl py-1 min-w-[140px]">
            {STATUSES.map((s) => (
              <button
                key={s}
                onClick={() => { updateTaskStatus(task.id, s); setOpen(false); }}
                className="w-full text-left px-3 py-2 hover:bg-white/10 text-sm text-white transition-colors flex items-center gap-2"
              >
                <StatusBadge status={s} />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

const ROW_HEIGHT = 56;
const HEADER_HEIGHT = 120;

const ListView: React.FC = () => {
  const getFilteredTasks = useTaskStore((s) => s.getFilteredTasks);
  const clearFilters = useTaskStore((s) => s.clearFilters);
  const hasActiveFilters = useTaskStore((s) => s.hasActiveFilters);
  const setSort = useTaskStore((s) => s.setSort);
  const sortConfig = useTaskStore((s) => s.sortConfig);

  const tasks = useMemo(() => getFilteredTasks(), [getFilteredTasks,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    useTaskStore.getState().tasks, useTaskStore.getState().filters, useTaskStore.getState().sortConfig]);

  const containerHeight = typeof window !== 'undefined'
    ? window.innerHeight - HEADER_HEIGHT - 56 - 48
    : 600;

  const handleSort = useCallback((field: SortField) => setSort(field), [setSort]);

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortConfig.field !== field) return <span className="text-gray-600">↕</span>;
    return <span className="text-indigo-400">{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>;
  };

  const renderRow = useCallback((task: Task, index: number) => {
    const assignee = USERS.find((u) => u.id === task.assigneeId);
    const due = formatDueDate(task.dueDate);
    const isEven = index % 2 === 0;

    return (
      <div
        key={task.id}
        style={{ height: ROW_HEIGHT }}
        className={`flex items-center border-b border-white/5 px-4 gap-4 transition-colors hover:bg-white/5 ${isEven ? 'bg-transparent' : 'bg-white/[0.02]'}`}
      >
        {/* Title */}
        <div className="flex-1 min-w-0">
          <p className="text-sm text-white font-medium truncate">{task.title}</p>
        </div>

        {/* Assignee */}
        <div className="w-32 hidden md:flex items-center gap-2 flex-shrink-0">
          {assignee && (
            <>
              <Avatar name={assignee.name} color={assignee.color} size="sm" />
              <span className="text-xs text-gray-400 truncate">{assignee.name.split(' ')[0]}</span>
            </>
          )}
        </div>

        {/* Priority */}
        <div className="w-24 flex-shrink-0">
          <PriorityBadge priority={task.priority} />
        </div>

        {/* Status */}
        <div className="w-32 flex-shrink-0">
          <InlineStatusDropdown task={task} />
        </div>

        {/* Due date */}
        <div className="w-28 flex-shrink-0 text-right">
          <span className={`text-xs ${due.className}`}>{due.text}</span>
        </div>
      </div>
    );
  }, []);

  return (
    <div className="flex flex-col h-full">
      {/* Table header */}
      <div className="flex items-center px-4 py-3 border-b border-white/10 bg-white/[0.02] gap-4">
        <button
          onClick={() => handleSort('title')}
          className="flex-1 flex items-center gap-1 text-xs font-semibold text-gray-400 uppercase tracking-wider text-left hover:text-white transition-colors"
        >
          Title <SortIcon field="title" />
        </button>
        <div className="w-32 hidden md:block text-xs font-semibold text-gray-400 uppercase tracking-wider">
          Assignee
        </div>
        <button
          onClick={() => handleSort('priority')}
          className="w-24 flex items-center gap-1 text-xs font-semibold text-gray-400 uppercase tracking-wider hover:text-white transition-colors"
        >
          Priority <SortIcon field="priority" />
        </button>
        <div className="w-32 text-xs font-semibold text-gray-400 uppercase tracking-wider">Status</div>
        <button
          onClick={() => handleSort('dueDate')}
          className="w-28 flex items-center gap-1 justify-end text-xs font-semibold text-gray-400 uppercase tracking-wider hover:text-white transition-colors"
        >
          Due Date <SortIcon field="dueDate" />
        </button>
      </div>

      {tasks.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center p-8">
          <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center">
            <svg className="w-8 h-8 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
              />
            </svg>
          </div>
          <div>
            <p className="text-white font-semibold mb-1">No tasks match your filters</p>
            <p className="text-gray-500 text-sm mb-4">Try adjusting your filters to see more results</p>
            {hasActiveFilters() && (
              <button
                onClick={clearFilters}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-colors"
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>
      ) : (
        <VirtualList
          items={tasks}
          containerHeight={containerHeight}
          renderRow={renderRow}
        />
      )}
    </div>
  );
};

export default ListView;
