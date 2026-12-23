import { useState } from 'react';
import { QUADRANTS } from '../domain/quadrants';
import type { QuadrantId, Task } from '../domain/types';
import { QuadrantColumn } from './QuadrantColumn';

export interface QuadrantBoardProps {
  activeTasksByQuadrant: Record<QuadrantId, Task[]>;
  todayDate: string;
  isFiltering?: boolean;
  onAddClick: (quadrant: QuadrantId) => void;
  onComplete: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onMove: (id: string, targetQuadrant: QuadrantId) => void;
  onTagClick?: (tag: string) => void;
}

export function QuadrantBoard({
  activeTasksByQuadrant,
  todayDate,
  isFiltering = false,
  onAddClick,
  onComplete,
  onEdit,
  onDelete,
  onMove,
  onTagClick,
}: QuadrantBoardProps) {
  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);

  return (
    <div
      className="grid grid-cols-1 gap-4 lg:grid-cols-2"
      aria-label="艾森豪四象限看板"
    >
      {QUADRANTS.map((quadrant) => (
        <QuadrantColumn
          key={quadrant.id}
          quadrant={quadrant}
          tasks={activeTasksByQuadrant[quadrant.id]}
          todayDate={todayDate}
          draggingTaskId={draggingTaskId}
          isFiltering={isFiltering}
          onAddClick={onAddClick}
          onComplete={onComplete}
          onEdit={onEdit}
          onDelete={onDelete}
          onMove={onMove}
          onDragStart={setDraggingTaskId}
          onDragEnd={() => setDraggingTaskId(null)}
          onTagClick={onTagClick}
        />
      ))}
    </div>
  );
}
