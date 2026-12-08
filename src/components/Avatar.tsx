import React, { useState } from 'react';
import { Member } from '../types/kanban';

interface AvatarProps {
  member: Member;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  xs: 'w-6 h-6 text-[10px]',
  sm: 'w-7 h-7 text-[11px]',
  md: 'w-8 h-8 text-xs',
  lg: 'w-10 h-10 text-sm',
};

export const Avatar: React.FC<AvatarProps> = ({
  member,
  size = 'sm',
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);

  return (
    <span
      title={`${member.name} — ${member.roleTitle}`}
      className={`relative inline-flex items-center justify-center rounded-full overflow-hidden shrink-0 select-none bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300 font-semibold ${SIZE_MAP[size]} ${className}`}
    >
      {!imgError && member.avatarUrl ? (
        <img
          src={member.avatarUrl}
          alt={member.name}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <span>{member.initials}</span>
      )}
    </span>
  );
};
