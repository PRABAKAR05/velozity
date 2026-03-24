import React, { useMemo } from 'react';
import { useTaskStore } from '../../store/useTaskStore';
import { USERS } from '../../data/seedGenerator';

const TODAY = new Date('2026-03-24');
const DAY_WIDTH = 40;
const ROW_HEIGHT = 40;
const LEFT_COL_WIDTH = 160;

const PRIORITY_COLORS: Record<string, string> = {
  Critical: '#EF4444',
  High: '#F97316',
  Medium: '#EAB308',
  Low: '#3B82F6',
};

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

const TimelineView: React.FC = () => {
  const getFilteredTasks = useTaskStore((s) => s.getFilteredTasks);

  const year = TODAY.getFullYear();
  const month = TODAY.getMonth();
  const daysInMonth = getDaysInMonth(year, month);
  const monthStart = new Date(year, month, 1);
  const monthEnd = new Date(year, month, daysInMonth);
  const todayDay = TODAY.getDate();

  const monthLabel = TODAY.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const allTasks = useMemo(() => getFilteredTasks(), [getFilteredTasks,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    useTaskStore.getState().tasks, useTaskStore.getState().filters]);

  const visibleTasks = useMemo(() => {
    return allTasks.filter((task) => {
      const due = new Date(task.dueDate);
      if (task.startDate) {
        const start = new Date(task.startDate);
        return start <= monthEnd && due >= monthStart;
      }
      return due >= monthStart && due <= monthEnd;
    });
  }, [allTasks, monthEnd, monthStart]);

  if (visibleTasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3">
        <div className="w-14 h-14 rounded-full bg-white/5 flex items-center justify-center">
          <svg className="w-7 h-7 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
        <p className="text-gray-500 text-sm">No tasks in this period</p>
      </div>
    );
  }

  const totalWidth = daysInMonth * DAY_WIDTH;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Month header */}
      <div className="flex items-center px-4 py-3 border-b border-white/10">
        <div style={{ width: LEFT_COL_WIDTH }} className="flex-shrink-0 text-sm font-bold text-white">
          Task
        </div>
        <div className="overflow-hidden flex-1">
          <div className="text-center text-sm font-semibold text-indigo-400 mb-1">{monthLabel}</div>
        </div>
      </div>

      {/* Scrollable timeline area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Fixed left column */}
        <div
          style={{ width: LEFT_COL_WIDTH }}
          className="flex-shrink-0 overflow-y-auto border-r border-white/10"
        >
          {/* Day header spacer */}
          <div style={{ height: ROW_HEIGHT }} className="border-b border-white/10 bg-gray-900/50" />
          {visibleTasks.map((task) => (
            <div
              key={task.id}
              style={{ height: ROW_HEIGHT }}
              className="flex items-center px-3 border-b border-white/5 text-xs text-gray-300 truncate"
              title={task.title}
            >
              {task.title}
            </div>
          ))}
        </div>

        {/* Scrollable grid */}
        <div className="flex-1 overflow-auto">
          <div style={{ width: totalWidth, minWidth: totalWidth }}>
            {/* Day header row */}
            <div
              style={{ height: ROW_HEIGHT, display: 'flex' }}
              className="border-b border-white/10 bg-gray-900/50 sticky top-0 z-10"
            >
              {Array.from({ length: daysInMonth }, (_, i) => {
                const day = i + 1;
                const isToday = day === todayDay;
                return (
                  <div
                    key={day}
                    style={{ width: DAY_WIDTH, flexShrink: 0 }}
                    className={`flex items-center justify-center text-xs border-r border-white/5 font-medium ${isToday ? 'text-red-400 font-bold' : 'text-gray-500'}`}
                  >
                    {day}
                  </div>
                );
              })}
            </div>

            {/* Task rows */}
            <div className="relative">
              {visibleTasks.map((task, rowIdx) => {
                const due = new Date(task.dueDate);
                const start = task.startDate ? new Date(task.startDate) : null;
                const assignee = USERS.find((u) => u.id === task.assigneeId);
                const color = PRIORITY_COLORS[task.priority];

                // Calculate bar position
                const effectiveStart = start
                  ? Math.max(0, (start < monthStart ? 0 : start.getDate() - 1))
                  : due.getDate() - 1;
                const effectiveEnd = Math.min(daysInMonth - 1, due.getDate() - 1);

                const isNullStart = !task.startDate || start! < monthStart;
                const barLeft = effectiveStart * DAY_WIDTH;
                const barWidth = isNullStart && !task.startDate
                  ? DAY_WIDTH
                  : Math.max(DAY_WIDTH, (effectiveEnd - effectiveStart + 1) * DAY_WIDTH);

                const isDiamond = !task.startDate;

                return (
                  <div
                    key={task.id}
                    style={{ height: ROW_HEIGHT, position: 'relative' }}
                    className={`border-b border-white/5 ${rowIdx % 2 === 1 ? 'bg-white/[0.01]' : ''}`}
                  >
                    {/* Grid lines */}
                    {Array.from({ length: daysInMonth }, (_, i) => (
                      <div
                        key={i}
                        style={{
                          position: 'absolute',
                          left: i * DAY_WIDTH,
                          top: 0,
                          width: DAY_WIDTH,
                          height: '100%',
                          borderRight: '1px solid rgba(255,255,255,0.04)',
                          backgroundColor: i + 1 === todayDay ? 'rgba(239,68,68,0.06)' : 'transparent',
                        }}
                      />
                    ))}

                    {/* Task bar or diamond */}
                    {isDiamond ? (
                      <div
                        title={`${task.title} | Due: ${task.dueDate} | ${assignee?.name ?? ''}`}
                        style={{
                          position: 'absolute',
                          left: barLeft + DAY_WIDTH / 2 - 7,
                          top: '50%',
                          transform: 'translateY(-50%) rotate(45deg)',
                          width: 14,
                          height: 14,
                          backgroundColor: color,
                          borderRadius: 2,
                          zIndex: 1,
                        }}
                      />
                    ) : (
                      <div
                        title={`${task.title} | ${task.startDate ?? 'No start'} → ${task.dueDate} | ${assignee?.name ?? ''} | ${task.priority}`}
                        style={{
                          position: 'absolute',
                          left: barLeft,
                          top: '50%',
                          transform: 'translateY(-50%)',
                          width: barWidth,
                          height: 22,
                          backgroundColor: color,
                          opacity: 0.85,
                          borderRadius: 6,
                          zIndex: 1,
                          display: 'flex',
                          alignItems: 'center',
                          paddingLeft: 6,
                          overflow: 'hidden',
                        }}
                      >
                        <span className="text-white text-xs font-medium truncate" style={{ fontSize: 10 }}>
                          {task.title}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Today's red vertical line */}
              <div
                style={{
                  position: 'absolute',
                  left: (todayDay - 1) * DAY_WIDTH + DAY_WIDTH / 2,
                  top: 0,
                  bottom: 0,
                  width: 2,
                  backgroundColor: '#EF4444',
                  opacity: 0.7,
                  pointerEvents: 'none',
                  zIndex: 5,
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TimelineView;
