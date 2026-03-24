import { useState, useEffect, useRef, useCallback } from 'react';
import type { CollabUser } from '../types';
import { useTaskStore } from '../store/useTaskStore';

const COLLAB_USERS: CollabUser[] = [
  { id: 'collab-1', name: 'Jordan', color: '#F43F5E', currentTaskId: null },
  { id: 'collab-2', name: 'Sam', color: '#06B6D4', currentTaskId: null },
  { id: 'collab-3', name: 'Riley', color: '#84CC16', currentTaskId: null },
];

function getRandomInterval(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function useCollabSimulator(): CollabUser[] {
  const [collabUsers, setCollabUsers] = useState<CollabUser[]>(COLLAB_USERS);
  const getFilteredTasks = useTaskStore((s) => s.getFilteredTasks);
  const timeoutsRef = useRef<number[]>([]);

  const assignRandomTask = useCallback(
    (userId: string) => {
      const tasks = getFilteredTasks();
      if (tasks.length === 0) return;
      const randomTask = tasks[Math.floor(Math.random() * tasks.length)];
      setCollabUsers((prev) =>
        prev.map((u) =>
          u.id === userId ? { ...u, currentTaskId: randomTask.id } : u
        )
      );
    },
    [getFilteredTasks]
  );

  const scheduleNext = useCallback(
    (userId: string) => {
      const interval = getRandomInterval(4000, 8000);
      const timeoutId = window.setTimeout(() => {
        assignRandomTask(userId);
        scheduleNext(userId);
      }, interval);
      timeoutsRef.current.push(timeoutId);
    },
    [assignRandomTask]
  );

  useEffect(() => {
    // Assign initial tasks
    const tasks = getFilteredTasks();
    if (tasks.length > 0) {
      setCollabUsers(
        COLLAB_USERS.map((u) => ({
          ...u,
          currentTaskId: tasks[Math.floor(Math.random() * tasks.length)].id,
        }))
      );
    }

    // Schedule periodic moves for each user
    COLLAB_USERS.forEach((u) => scheduleNext(u.id));

    return () => {
      timeoutsRef.current.forEach(window.clearTimeout);
      timeoutsRef.current = [];
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return collabUsers;
}
