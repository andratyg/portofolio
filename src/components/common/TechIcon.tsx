import React from 'react';
import { SkillIcon } from './SkillIcon';

interface TechIconProps {
  name: string;
  className?: string;
  size?: number;
}

export const TechIcon: React.FC<TechIconProps> = ({
  name,
  className,
  size = 20,
}) => {
  return <SkillIcon name={name} size={size} className={className} />;
};
