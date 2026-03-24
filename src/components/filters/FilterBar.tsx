import React, { useCallback } from 'react';
import { useTaskStore } from '../../store/useTaskStore';
import { USERS } from '../../data/seedGenerator';
import MultiSelectDropdown from '../ui/Dropdown';
import type { Status, Priority, Filters } from '../../types';

const STATUSES: Status[] = ['To Do', 'In Progress', 'In Review', 'Done'];
const PRIORITIES: Priority[] = ['Critical', 'High', 'Medium', 'Low'];

const FilterBar: React.FC = () => {
  const filters = useTaskStore((s) => s.filters);
  const setFilter = useTaskStore((s) => s.setFilter);
  const clearFilters = useTaskStore((s) => s.clearFilters);
  const hasActiveFilters = useTaskStore((s) => s.hasActiveFilters);

  const handleStatusChange = useCallback(
    (selected: string[]) => setFilter('status', selected as Status[]),
    [setFilter]
  );
  const handlePriorityChange = useCallback(
    (selected: string[]) => setFilter('priority', selected as Priority[]),
    [setFilter]
  );
  const handleAssigneeChange = useCallback(
    (selected: string[]) => setFilter('assigneeIds', selected),
    [setFilter]
  );
  const handleDateFromChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => setFilter('dueDateFrom' as keyof Filters, e.target.value),
    [setFilter]
  );
  const handleDateToChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => setFilter('dueDateTo' as keyof Filters, e.target.value),
    [setFilter]
  );

  const statusOptions = STATUSES.map((s) => ({ value: s, label: s }));
  const priorityOptions = PRIORITIES.map((p) => ({ value: p, label: p }));
  const assigneeOptions = USERS.map((u) => ({ value: u.id, label: u.name, color: u.color }));

  return (
    <div className="flex items-center gap-3 px-4 py-3 bg-gray-900/80 border-b border-white/10 flex-wrap">
      <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest mr-1">Filters</span>

      <MultiSelectDropdown
        label="Status"
        options={statusOptions}
        selected={filters.status}
        onChange={handleStatusChange}
      />

      <MultiSelectDropdown
        label="Priority"
        options={priorityOptions}
        selected={filters.priority}
        onChange={handlePriorityChange}
      />

      <MultiSelectDropdown
        label="Assignee"
        options={assigneeOptions}
        selected={filters.assigneeIds}
        onChange={handleAssigneeChange}
      />

      <div className="flex items-center gap-2">
        <label className="text-xs text-gray-400 font-medium whitespace-nowrap">Due From</label>
        <input
          type="date"
          value={filters.dueDateFrom}
          onChange={handleDateFromChange}
          className="px-2 py-1.5 bg-white/10 border border-white/20 rounded-lg text-sm text-white [color-scheme:dark] focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      <div className="flex items-center gap-2">
        <label className="text-xs text-gray-400 font-medium whitespace-nowrap">Due To</label>
        <input
          type="date"
          value={filters.dueDateTo}
          onChange={handleDateToChange}
          className="px-2 py-1.5 bg-white/10 border border-white/20 rounded-lg text-sm text-white [color-scheme:dark] focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      {hasActiveFilters() && (
        <button
          type="button"
          onClick={clearFilters}
          className="ml-auto flex items-center gap-1.5 px-3 py-1.5 bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 text-red-400 hover:text-red-300 rounded-lg text-sm font-medium transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
          Clear all filters
        </button>
      )}
    </div>
  );
};

export default React.memo(FilterBar);
