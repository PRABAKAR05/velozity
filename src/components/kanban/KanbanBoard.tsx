import React, { useMemo } from 'react';
import { useTaskStore } from '../../store/useTaskStore';
import { useDragAndDrop } from '../../hooks/useDragAndDrop';
import KanbanColumn from './KanbanColumn';
import type { Status, CollabUser } from '../../types';

const STATUSES: Status[] = ['To Do', 'In Progress', 'In Review', 'Done'];

interface KanbanBoardProps {
  collabUsers: CollabUser[];
}

const KanbanBoard: React.FC<KanbanBoardProps> = ({ collabUsers }) => {
  const getTasksByStatus = useTaskStore((s) => s.getTasksByStatus);
  const dnd = useDragAndDrop();

  const columnTasks = useMemo(
    () =>
      STATUSES.reduce(
        (acc, status) => {
          acc[status] = getTasksByStatus(status);
          return acc;
        },
        {} as Record<Status, ReturnType<typeof getTasksByStatus>>
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [getTasksByStatus, useTaskStore.getState().tasks, useTaskStore.getState().filters, useTaskStore.getState().sortConfig]
  );

  return (
    <div className="flex gap-4 p-4 overflow-x-auto h-full">
      {STATUSES.map((status) => (
        <KanbanColumn
          key={status}
          status={status}
          tasks={columnTasks[status]}
          dnd={dnd}
          collabUsers={collabUsers}
        />
      ))}
    </div>
  );
};

export default KanbanBoard;
