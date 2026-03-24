import { useEffect } from 'react';
import { useTaskStore } from '../store/useTaskStore';
import type { Status, Priority, Filters } from '../types';

const STATUSES: Status[] = ['To Do', 'In Progress', 'In Review', 'Done'];
const PRIORITIES: Priority[] = ['Critical', 'High', 'Medium', 'Low'];

function parseArrayParam<T extends string>(value: string | null, validValues: T[]): T[] {
  if (!value) return [];
  return value
    .split(',')
    .map((s) => s.trim())
    .filter((s): s is T => validValues.includes(s as T));
}

function filtersToParams(filters: Filters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.status.length > 0) params.set('status', filters.status.join(','));
  if (filters.priority.length > 0) params.set('priority', filters.priority.join(','));
  if (filters.assigneeIds.length > 0) params.set('assignees', filters.assigneeIds.join(','));
  if (filters.dueDateFrom) params.set('dueDateFrom', filters.dueDateFrom);
  if (filters.dueDateTo) params.set('dueDateTo', filters.dueDateTo);
  return params;
}

function paramsToFilters(params: URLSearchParams): Partial<Filters> {
  return {
    status: parseArrayParam(params.get('status'), STATUSES),
    priority: parseArrayParam(params.get('priority'), PRIORITIES),
    assigneeIds: params.get('assignees')?.split(',').filter(Boolean) ?? [],
    dueDateFrom: params.get('dueDateFrom') ?? '',
    dueDateTo: params.get('dueDateTo') ?? '',
  };
}

export function useURLFilters(): void {
  const setFilter = useTaskStore((s) => s.setFilter);
  const filters = useTaskStore((s) => s.filters);

  // On mount: read URL params and initialize filters
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const parsed = paramsToFilters(params);
    if (parsed.status) setFilter('status', parsed.status);
    if (parsed.priority) setFilter('priority', parsed.priority);
    if (parsed.assigneeIds) setFilter('assigneeIds', parsed.assigneeIds);
    if (parsed.dueDateFrom !== undefined) setFilter('dueDateFrom', parsed.dueDateFrom);
    if (parsed.dueDateTo !== undefined) setFilter('dueDateTo', parsed.dueDateTo);

    // Listen for popstate (back/forward navigation)
    const handlePopState = () => {
      const p = new URLSearchParams(window.location.search);
      const f = paramsToFilters(p);
      if (f.status) setFilter('status', f.status);
      if (f.priority) setFilter('priority', f.priority);
      if (f.assigneeIds) setFilter('assigneeIds', f.assigneeIds);
      if (f.dueDateFrom !== undefined) setFilter('dueDateFrom', f.dueDateFrom);
      if (f.dueDateTo !== undefined) setFilter('dueDateTo', f.dueDateTo);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // On every filter change: update URL
  useEffect(() => {
    const params = filtersToParams(filters);
    const search = params.toString();
    const newUrl = search
      ? `${window.location.pathname}?${search}`
      : window.location.pathname;
    window.history.replaceState(null, '', newUrl);
  }, [filters]);
}
