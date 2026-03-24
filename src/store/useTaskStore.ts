import { create } from 'zustand';
import type { Task, Filters, Status, SortField, SortConfig } from '../types';
import { generateTasks } from '../data/seedGenerator';

const PRIORITY_ORDER: Record<string, number> = {
  Critical: 0,
  High: 1,
  Medium: 2,
  Low: 3,
};

const DEFAULT_FILTERS: Filters = {
  status: [],
  priority: [],
  assigneeIds: [],
  dueDateFrom: '',
  dueDateTo: '',
};

interface TaskStore {
  tasks: Task[];
  filters: Filters;
  activeView: 'kanban' | 'list' | 'timeline';
  sortConfig: SortConfig;

  // Actions
  updateTaskStatus: (taskId: string, newStatus: Status) => void;
  moveTask: (taskId: string, newStatus: Status, insertIndex: number) => void;
  setFilter: (key: keyof Filters, value: unknown) => void;
  clearFilters: () => void;
  setView: (view: 'kanban' | 'list' | 'timeline') => void;
  setSort: (field: SortField) => void;

  // Selectors
  getFilteredTasks: () => Task[];
  getTasksByStatus: (status: Status) => Task[];
  hasActiveFilters: () => boolean;
}

export const useTaskStore = create<TaskStore>((set, get) => ({
  tasks: generateTasks(),
  filters: { ...DEFAULT_FILTERS },
  activeView: 'kanban',
  sortConfig: { field: 'dueDate', direction: 'asc' },

  updateTaskStatus: (taskId, newStatus) =>
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === taskId ? { ...t, status: newStatus } : t
      ),
    })),

  moveTask: (taskId, newStatus, insertIndex) =>
    set((state) => {
      const task = state.tasks.find((t) => t.id === taskId);
      if (!task) return state;
      const withoutTask = state.tasks.filter((t) => t.id !== taskId);
      const updatedTask = { ...task, status: newStatus };
      // Find the position among same-status tasks
      const sameStatusCount = withoutTask.filter((t) => t.status === newStatus).length;
      const clampedIndex = Math.min(insertIndex, sameStatusCount);

      // Rebuild array: insert task at correct position among same-status tasks
      const result: Task[] = [];
      let sameStatusSeen = 0;
      let inserted = false;
      for (const t of withoutTask) {
        if (t.status === newStatus) {
          if (sameStatusSeen === clampedIndex && !inserted) {
            result.push(updatedTask);
            inserted = true;
          }
          result.push(t);
          sameStatusSeen++;
        } else {
          result.push(t);
        }
      }
      if (!inserted) result.push(updatedTask);
      return { tasks: result };
    }),

  setFilter: (key, value) =>
    set((state) => ({
      filters: { ...state.filters, [key]: value },
    })),

  clearFilters: () => set({ filters: { ...DEFAULT_FILTERS } }),

  setView: (view) => set({ activeView: view }),

  setSort: (field) =>
    set((state) => ({
      sortConfig: {
        field,
        direction:
          state.sortConfig.field === field && state.sortConfig.direction === 'asc'
            ? 'desc'
            : 'asc',
      },
    })),

  getFilteredTasks: () => {
    const { tasks, filters, sortConfig } = get();
    let filtered = tasks;

    if (filters.status.length > 0) {
      filtered = filtered.filter((t) => filters.status.includes(t.status));
    }
    if (filters.priority.length > 0) {
      filtered = filtered.filter((t) => filters.priority.includes(t.priority));
    }
    if (filters.assigneeIds.length > 0) {
      filtered = filtered.filter((t) => filters.assigneeIds.includes(t.assigneeId));
    }
    if (filters.dueDateFrom) {
      filtered = filtered.filter((t) => t.dueDate >= filters.dueDateFrom);
    }
    if (filters.dueDateTo) {
      filtered = filtered.filter((t) => t.dueDate <= filters.dueDateTo);
    }

    // Sort
    filtered = [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortConfig.field === 'title') {
        cmp = a.title.localeCompare(b.title);
      } else if (sortConfig.field === 'priority') {
        cmp = (PRIORITY_ORDER[a.priority] ?? 99) - (PRIORITY_ORDER[b.priority] ?? 99);
      } else if (sortConfig.field === 'dueDate') {
        cmp = a.dueDate.localeCompare(b.dueDate);
      }
      return sortConfig.direction === 'asc' ? cmp : -cmp;
    });

    return filtered;
  },

  getTasksByStatus: (status) => {
    const filtered = get().getFilteredTasks();
    return filtered.filter((t) => t.status === status);
  },

  hasActiveFilters: () => {
    const { filters } = get();
    return (
      filters.status.length > 0 ||
      filters.priority.length > 0 ||
      filters.assigneeIds.length > 0 ||
      filters.dueDateFrom !== '' ||
      filters.dueDateTo !== ''
    );
  },
}));
