import { useState, useRef, useCallback } from 'react';
import type { Task } from '../types';

interface VirtualScrollOptions {
  rowHeight: number;
  containerHeight: number;
  buffer?: number;
}

interface VirtualScrollResult {
  containerRef: React.RefObject<HTMLDivElement | null>;
  visibleStart: number;
  visibleEnd: number;
  topSpacerHeight: number;
  bottomSpacerHeight: number;
  onScroll: () => void;
  totalHeight: number;
}

export function useVirtualScroll(items: Task[], options: VirtualScrollOptions): VirtualScrollResult {
  const { rowHeight, containerHeight, buffer = 5 } = options;
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);

  const onScroll = useCallback(() => {
    if (containerRef.current) {
      setScrollTop(containerRef.current.scrollTop);
    }
  }, []);

  const visibleStart = Math.max(0, Math.floor(scrollTop / rowHeight) - buffer);
  const visibleEnd = Math.min(
    items.length,
    Math.ceil((scrollTop + containerHeight) / rowHeight) + buffer
  );

  const topSpacerHeight = visibleStart * rowHeight;
  const bottomSpacerHeight = (items.length - visibleEnd) * rowHeight;
  const totalHeight = items.length * rowHeight;

  return {
    containerRef,
    visibleStart,
    visibleEnd,
    topSpacerHeight,
    bottomSpacerHeight,
    onScroll,
    totalHeight,
  };
}
