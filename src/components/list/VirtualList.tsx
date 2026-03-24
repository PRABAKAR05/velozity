import React from 'react';
import type { Task } from '../../types';
import { useVirtualScroll } from '../../hooks/useVirtualScroll';

const ROW_HEIGHT = 56;

interface VirtualListProps {
  items: Task[];
  containerHeight: number;
  renderRow: (task: Task, index: number) => React.ReactNode;
}

const VirtualList: React.FC<VirtualListProps> = ({ items, containerHeight, renderRow }) => {
  const {
    containerRef,
    visibleStart,
    visibleEnd,
    topSpacerHeight,
    bottomSpacerHeight,
    onScroll,
  } = useVirtualScroll(items, { rowHeight: ROW_HEIGHT, containerHeight });

  return (
    <div
      ref={containerRef}
      onScroll={onScroll}
      style={{ height: containerHeight, overflowY: 'scroll' }}
      className="scrollbar-thin"
    >
      <div style={{ height: topSpacerHeight }} />
      {items.slice(visibleStart, visibleEnd).map((task, idx) =>
        renderRow(task, visibleStart + idx)
      )}
      <div style={{ height: bottomSpacerHeight }} />
    </div>
  );
};

export default VirtualList;
