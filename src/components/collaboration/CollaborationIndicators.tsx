import React from 'react';
import type { CollabUser } from '../../types';
import Avatar from '../ui/Avatar';

interface CollaborationIndicatorsProps {
  collabUsers: CollabUser[];
}

const CollaborationIndicators: React.FC<CollaborationIndicatorsProps> = ({ collabUsers }) => {
  const activeCount = collabUsers.filter((u) => u.currentTaskId !== null).length;

  return (
    <div className="flex items-center gap-3 px-3 py-1.5 bg-white/5 border border-white/10 rounded-xl">
      <div className="flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
        <span className="text-xs text-gray-400 font-medium whitespace-nowrap">
          {activeCount} {activeCount === 1 ? 'person' : 'people'} viewing
        </span>
      </div>
      <div className="flex items-center">
        {collabUsers.map((user, idx) => (
          <div
            key={user.id}
            style={{ marginLeft: idx === 0 ? 0 : -6 }}
            className="transition-all duration-500"
            title={user.name}
          >
            <Avatar name={user.name} color={user.color} size="sm" />
          </div>
        ))}
      </div>
    </div>
  );
};

export default React.memo(CollaborationIndicators);
