import React, { useRef } from 'react';
import type { Task, Status, CollabUser } from '../../types';
import KanbanCard from './KanbanCard';
import type { DragAndDropResult } from '../../hooks/useDragAndDrop';

interface KanbanColumnProps {
  status: Status;
  tasks: Task[];
  dnd: DragAndDropResult;
  collabUsers: CollabUser[];
}

const COLUMN_COLORS: Record<Status, { accent: string; header: string }> = {
  'To Do': { accent: '#6B7280', header: 'text-gray-400' },
  'In Progress': { accent: '#3B82F6', header: 'text-blue-400' },
  'In Review': { accent: '#8B5CF6', header: 'text-purple-400' },
  Done: { accent: '#10B981', header: 'text-emerald-400' },
};

const KanbanColumn: React.FC<KanbanColumnProps> = ({ status, tasks, dnd, collabUsers }) => {
  const columnRef = useRef<HTMLDivElement>(null);
  const { getDragHandlers, getDropHandlers, dragOverColumn, draggingTaskId } = dnd;
  const dropHandlers = getDropHandlers(status, columnRef);
  const isOver = dragOverColumn === status;
  const colors = COLUMN_COLORS[status];

  return (
    <div
      className={`flex flex-col rounded-2xl border transition-colors duration-200 min-w-[260px] flex-1 ${isOver ? 'border-white/30' : 'border-white/10'}`}
      style={{
        backgroundColor: isOver
          ? `${colors.accent}14`
          : 'rgba(255,255,255,0.03)',
      }}
      {...dropHandlers}
    >
      {/* Column header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <span
            className="w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: colors.accent }}
          />
          <h2 className={`text-sm font-bold tracking-wide ${colors.header}`}>{status}</h2>
        </div>
        <span className="text-xs font-semibold text-gray-500 bg-white/10 px-2 py-0.5 rounded-full">
          {tasks.length}
        </span>
      </div>

      {/* Cards */}
      <div
        ref={columnRef}
        className="flex-1 overflow-y-auto p-3 space-y-2.5"
        style={{ maxHeight: 'calc(100vh - 200px)' }}
      >
        {tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-center">
            <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center mb-2">
              <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                />
              </svg>
            </div>
            <p className="text-xs text-gray-600">No tasks here</p>
          </div>
        ) : (
          tasks.map((task, index) => (
            <KanbanCard
              key={task.id}
              task={task}
              index={index}
              isDragging={draggingTaskId === task.id}
              collabUsers={collabUsers}
              getDragHandlers={getDragHandlers}
            />
          ))
        )}
        {/* Drop zone indicator at bottom */}
        {isOver && (
          <div className="h-1 rounded-full transition-all" style={{ backgroundColor: colors.accent }} />
        )}
      </div>
    </div>
  );
};

export default React.memo(KanbanColumn);
