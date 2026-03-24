import React, { useRef, useCallback, useMemo } from 'react';
import type { Task, CollabUser } from '../../types';
import { USERS } from '../../data/seedGenerator';
import Avatar from '../ui/Avatar';
import PriorityBadge from '../ui/Badge';

interface KanbanCardProps {
  task: Task;
  index: number;
  isDragging: boolean;
  collabUsers: CollabUser[];
  getDragHandlers: (taskId: string, status: Task['status'], index: number, ref: React.RefObject<HTMLDivElement | null>) => {
    draggable: true;
    onDragStart: (e: React.DragEvent<HTMLDivElement>) => void;
    onDragEnd: (e: React.DragEvent<HTMLDivElement>) => void;
    onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => void;
  };
}

const TODAY = '2026-03-24';

function formatDueDate(dueDate: string): { text: string; className: string } {
  if (dueDate === TODAY) {
    return { text: 'Due Today', className: 'text-amber-400 font-semibold' };
  }
  const due = new Date(dueDate);
  const now = new Date(TODAY);
  const diffMs = now.getTime() - due.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays > 0 && diffDays <= 7) {
    return {
      text: due.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      className: 'text-red-400 font-medium',
    };
  }
  if (diffDays > 7) {
    return { text: `${diffDays} days overdue`, className: 'text-red-500 font-bold' };
  }
  return {
    text: due.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    className: 'text-gray-400',
  };
}

const KanbanCard: React.FC<KanbanCardProps> = ({
  task,
  index,
  isDragging,
  collabUsers,
  getDragHandlers,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const assignee = useMemo(() => USERS.find((u) => u.id === task.assigneeId), [task.assigneeId]);
  const usersOnCard = useMemo(
    () => collabUsers.filter((u) => u.currentTaskId === task.id),
    [collabUsers, task.id]
  );
  const dueDateInfo = useMemo(() => formatDueDate(task.dueDate), [task.dueDate]);

  const dragHandlers = getDragHandlers(task.id, task.status, index, cardRef);

  const isBeingDragged = isDragging;
  // We keep the card in DOM but set opacity: 0 when dragging to act as placeholder
  const cardStyle = isBeingDragged
    ? ({ opacity: 0 } as React.CSSProperties)
    : {};

  return (
    <div
      ref={cardRef}
      data-task-card
      data-task-id={task.id}
      {...dragHandlers}
      style={cardStyle}
      className={`group bg-gray-800 border border-white/10 rounded-xl p-3.5 cursor-grab active:cursor-grabbing transition-all hover:border-white/25 hover:shadow-lg hover:shadow-black/30 select-none ${isBeingDragged ? 'pointer-events-none' : ''}`}
    >
      {/* Drag handle */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 className="text-sm font-medium text-white leading-snug line-clamp-2 flex-1">
          {task.title}
        </h3>
        <span className="text-gray-600 group-hover:text-gray-400 text-lg select-none flex-shrink-0 transition-colors cursor-grab mt-0.5">
          ⠿
        </span>
      </div>

      {/* Priority badge */}
      <div className="mb-3">
        <PriorityBadge priority={task.priority} />
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1">
          {assignee && <Avatar name={assignee.name} color={assignee.color} size="sm" />}
          {/* Collab users on this card */}
          {usersOnCard.length > 0 && (
            <div className="flex items-center">
              {usersOnCard.slice(0, 2).map((u, i) => (
                <div
                  key={u.id}
                  className="transition-all duration-300"
                  style={{ marginLeft: i === 0 ? 2 : -4 }}
                >
                  <Avatar name={u.name} color={u.color} size="sm" />
                </div>
              ))}
              {usersOnCard.length > 2 && (
                <span className="ml-0.5 text-xs text-gray-400 font-medium">
                  +{usersOnCard.length - 2}
                </span>
              )}
            </div>
          )}
        </div>
        <span className={`text-xs ${dueDateInfo.className}`}>{dueDateInfo.text}</span>
      </div>
    </div>
  );
};

export default React.memo(KanbanCard);
