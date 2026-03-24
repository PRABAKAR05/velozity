export type Priority = 'Critical' | 'High' | 'Medium' | 'Low';
export type Status = 'To Do' | 'In Progress' | 'In Review' | 'Done';

export interface User {
  id: string;
  name: string;
  color: string;
}

export interface Task {
  id: string;
  title: string;
  status: Status;
  priority: Priority;
  assigneeId: string;
  startDate: string | null;
  dueDate: string;
  createdAt: string;
}

export interface CollabUser {
  id: string;
  name: string;
  color: string;
  currentTaskId: string | null;
}

export interface Filters {
  status: Status[];
  priority: Priority[];
  assigneeIds: string[];
  dueDateFrom: string;
  dueDateTo: string;
}

export type SortField = 'title' | 'priority' | 'dueDate';

export interface SortConfig {
  field: SortField;
  direction: 'asc' | 'desc';
}
