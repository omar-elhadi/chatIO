import React from 'react';

interface UserAvatarProps {
  username: string;
  size?: 'small' | 'medium' | 'large';
  bgColor?: string;
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  username,
  size = 'medium',
  bgColor = 'bg-blue-500',
}) => {
  const sizeClasses = {
    small: 'w-6 h-6 text-xs',
    medium: 'w-8 h-8 text-sm',
    large: 'w-12 h-12 text-lg',
  };

  const initials = username
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div
      className={`${sizeClasses[size]} ${bgColor} rounded-full flex items-center justify-center font-bold text-white`}
      title={username}
    >
      {initials || username[0]?.toUpperCase()}
    </div>
  );
};
