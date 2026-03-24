import React from 'react';

interface AvatarProps {
  name: string;
  color: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(' ');
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

const sizeMap = {
  sm: { container: 'w-6 h-6 text-xs', border: '1px' },
  md: { container: 'w-8 h-8 text-sm', border: '2px' },
  lg: { container: 'w-10 h-10 text-base', border: '2px' },
};

const Avatar: React.FC<AvatarProps> = ({ name, color, size = 'md', className = '' }) => {
  const { container } = sizeMap[size];
  return (
    <div
      className={`${container} rounded-full flex items-center justify-center font-semibold text-white flex-shrink-0 ring-2 ring-white ${className}`}
      style={{ backgroundColor: color }}
      title={name}
    >
      {getInitials(name)}
    </div>
  );
};

export default React.memo(Avatar);
