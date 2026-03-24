import type { User, Task, Priority, Status } from '../types';

export const USERS: User[] = [
  { id: 'user-1', name: 'Alice Chen', color: '#6366F1' },
  { id: 'user-2', name: 'Bob Smith', color: '#F59E0B' },
  { id: 'user-3', name: 'Carol White', color: '#10B981' },
  { id: 'user-4', name: 'Dan Lee', color: '#EC4899' },
  { id: 'user-5', name: 'Eva Brown', color: '#8B5CF6' },
  { id: 'user-6', name: 'Frank Miller', color: '#14B8A6' },
];

const TASK_TITLES = [
  'Implement OAuth flow',
  'Fix mobile nav bug',
  'Write API documentation',
  'Design onboarding screens',
  'Refactor authentication module',
  'Set up CI/CD pipeline',
  'Add unit tests for payment service',
  'Migrate database to PostgreSQL',
  'Build notification system',
  'Fix memory leak in dashboard',
  'Implement real-time chat',
  'Update user profile settings',
  'Create admin dashboard',
  'Optimize image loading performance',
  'Add dark mode support',
  'Fix XSS vulnerability in forms',
  'Implement file upload feature',
  'Write integration tests',
  'Refactor state management',
  'Add multi-language support',
  'Fix checkout flow bugs',
  'Implement search functionality',
  'Create landing page animations',
  'Set up error monitoring',
  'Build reporting module',
  'Implement two-factor authentication',
  'Fix Safari CSS compatibility issues',
  'Add CSV export feature',
  'Create email notification templates',
  'Refactor API endpoints',
  'Implement caching layer',
  'Fix race condition in data fetcher',
  'Add keyboard shortcuts',
  'Build audit log system',
  'Implement drag-and-drop upload',
  'Create user permission system',
  'Fix timezone handling bugs',
  'Add analytics dashboard',
  'Implement webhook system',
  'Write end-to-end tests',
  'Design system component library',
  'Fix pagination in list views',
  'Add PDF export functionality',
  'Optimize database queries',
  'Implement rate limiting',
];

const STATUSES: Status[] = ['To Do', 'In Progress', 'In Review', 'Done'];
const PRIORITIES: Priority[] = ['Critical', 'High', 'Medium', 'Low'];

function weightedRandom<T>(items: T[], weights: number[]): T {
  const total = weights.reduce((a, b) => a + b, 0);
  let rand = Math.random() * total;
  for (let i = 0; i < items.length; i++) {
    rand -= weights[i];
    if (rand <= 0) return items[i];
  }
  return items[items.length - 1];
}

function randomDateOffset(baseDate: Date, minDays: number, maxDays: number): string {
  const days = Math.floor(Math.random() * (maxDays - minDays + 1)) + minDays;
  const result = new Date(baseDate);
  result.setDate(result.getDate() + days);
  return result.toISOString().split('T')[0];
}

export function generateTasks(): Task[] {
  const tasks: Task[] = [];
  const today = new Date('2026-03-24');

  for (let i = 0; i < 500; i++) {
    const id = `task-${i + 1}`;

    const status = weightedRandom(STATUSES, [30, 25, 20, 25]);
    const priority = weightedRandom(PRIORITIES, [15, 30, 35, 20]);

    const assigneeId = USERS[Math.floor(Math.random() * USERS.length)].id;

    const titlePool = TASK_TITLES;
    const title = titlePool[i % titlePool.length] + (i >= titlePool.length ? ` (${Math.floor(i / titlePool.length) + 1})` : '');

    // 20% overdue tasks
    let dueDate: string;
    const rand = Math.random();
    if (rand < 0.08) {
      // Due today
      dueDate = today.toISOString().split('T')[0];
    } else if (rand < 0.28) {
      // Overdue: 1–30 days ago
      dueDate = randomDateOffset(today, -30, -1);
    } else {
      // Future: 1–90 days
      dueDate = randomDateOffset(today, 1, 90);
    }

    // 15% no startDate
    let startDate: string | null = null;
    if (Math.random() > 0.15) {
      startDate = randomDateOffset(today, -60, -1);
    }

    const createdAt = randomDateOffset(today, -120, -1);

    tasks.push({ id, title, status, priority, assigneeId, startDate, dueDate, createdAt });
  }

  return tasks;
}
