import { useRef, useState, useCallback } from 'react';
import { useTaskStore } from '../store/useTaskStore';
import type { Status } from '../types';

interface DragState {
  taskId: string;
  sourceStatus: Status;
  sourceIndex: number;
}

interface DragHandlers {
  draggable: true;
  onDragStart: (e: React.DragEvent<HTMLDivElement>) => void;
  onDragEnd: (e: React.DragEvent<HTMLDivElement>) => void;
  onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => void;
}

interface DropHandlers {
  onDragOver: (e: React.DragEvent<HTMLDivElement>) => void;
  onDrop: (e: React.DragEvent<HTMLDivElement>) => void;
  onDragEnter: (e: React.DragEvent<HTMLDivElement>) => void;
  onDragLeave: (e: React.DragEvent<HTMLDivElement>) => void;
}

export interface DragAndDropResult {
  getDragHandlers: (taskId: string, status: Status, index: number, cardRef: React.RefObject<HTMLDivElement | null>) => DragHandlers;
  getDropHandlers: (status: Status, columnRef: React.RefObject<HTMLDivElement | null>) => DropHandlers;
  isDragging: boolean;
  draggingTaskId: string | null;
  dragOverColumn: Status | null;
  getInsertIndex: (status: Status) => number;
}

export function useDragAndDrop(): DragAndDropResult {
  const moveTask = useTaskStore((s) => s.moveTask);
  const [isDragging, setIsDragging] = useState(false);
  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<Status | null>(null);
  const [insertIndices, setInsertIndices] = useState<Record<string, number>>({});

  const dragState = useRef<DragState | null>(null);
  const ghostRef = useRef<HTMLElement | null>(null);
  const originalRect = useRef<DOMRect | null>(null);
  const pointerActiveRef = useRef(false);

  const cleanup = useCallback(() => {
    setIsDragging(false);
    setDraggingTaskId(null);
    setDragOverColumn(null);
    setInsertIndices({});
    dragState.current = null;
    if (ghostRef.current) {
      document.body.removeChild(ghostRef.current);
      ghostRef.current = null;
    }
  }, []);

  const calculateInsertIndex = useCallback((columnEl: HTMLDivElement, clientY: number): number => {
    const cards = Array.from(columnEl.querySelectorAll<HTMLElement>('[data-task-card]'));
    for (let i = 0; i < cards.length; i++) {
      const rect = cards[i].getBoundingClientRect();
      const midpoint = rect.top + rect.height / 2;
      if (clientY < midpoint) return i;
    }
    return cards.length;
  }, []);

  const getDragHandlers = useCallback(
    (taskId: string, status: Status, index: number, cardRef: React.RefObject<HTMLDivElement | null>): DragHandlers => ({
      draggable: true,

      onDragStart: (e: React.DragEvent<HTMLDivElement>) => {
        dragState.current = { taskId, sourceStatus: status, sourceIndex: index };
        setIsDragging(true);
        setDraggingTaskId(taskId);
        originalRect.current = cardRef.current?.getBoundingClientRect() ?? null;

        // Create ghost image
        if (cardRef.current) {
          const clone = cardRef.current.cloneNode(true) as HTMLElement;
          clone.style.position = 'fixed';
          clone.style.top = '-9999px';
          clone.style.left = '-9999px';
          clone.style.width = `${cardRef.current.offsetWidth}px`;
          clone.style.opacity = '0.9';
          clone.style.pointerEvents = 'none';
          clone.style.zIndex = '9999';
          document.body.appendChild(clone);
          ghostRef.current = clone;
          e.dataTransfer.setDragImage(clone, 20, 20);
        }

        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('taskId', taskId);
      },

      onDragEnd: (e: React.DragEvent<HTMLDivElement>) => {
        if (e.dataTransfer.dropEffect === 'none' && dragState.current && cardRef.current && originalRect.current) {
          // Snap back animation
          const el = cardRef.current;
          const rect = originalRect.current;
          const startX = e.clientX - rect.left;
          const startY = e.clientY - rect.top;
          el.style.transform = `translate(${startX}px, ${startY}px)`;
          el.style.transition = 'none';
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              el.style.transition = 'transform 300ms cubic-bezier(0.25, 0.46, 0.45, 0.94)';
              el.style.transform = 'translate(0, 0)';
              setTimeout(() => {
                el.style.transform = '';
                el.style.transition = '';
              }, 310);
            });
          });
        }
        cleanup();
      },

      onPointerDown: (_e: React.PointerEvent<HTMLDivElement>) => {
        // Touch support is handled via pointer events on the card
        pointerActiveRef.current = true;
      },
    }),
    [cleanup]
  );

  const getDropHandlers = useCallback(
    (status: Status, columnRef: React.RefObject<HTMLDivElement | null>): DropHandlers => ({
      onDragEnter: (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setDragOverColumn(status);
      },

      onDragOver: (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        setDragOverColumn(status);

        if (columnRef.current) {
          const idx = calculateInsertIndex(columnRef.current, e.clientY);
          setInsertIndices((prev) => ({ ...prev, [status]: idx }));
        }
      },

      onDragLeave: (e: React.DragEvent<HTMLDivElement>) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          setDragOverColumn((prev) => (prev === status ? null : prev));
        }
      },

      onDrop: (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        const taskId = e.dataTransfer.getData('taskId') || dragState.current?.taskId;
        if (!taskId) return;

        const idx = columnRef.current ? calculateInsertIndex(columnRef.current, e.clientY) : 0;
        moveTask(taskId, status, idx);
        cleanup();
      },
    }),
    [calculateInsertIndex, cleanup, moveTask]
  );

  const getInsertIndex = useCallback(
    (status: Status): number => insertIndices[status] ?? -1,
    [insertIndices]
  );

  return {
    getDragHandlers,
    getDropHandlers,
    isDragging,
    draggingTaskId,
    dragOverColumn,
    getInsertIndex,
  };
}
