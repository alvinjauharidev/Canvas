import React from 'react';
import { useClock } from '../../hooks/useClock';

interface GreetingWidgetProps {
  customName?: string;
}

export const GreetingWidget: React.FC<GreetingWidgetProps> = ({ customName }) => {
  const { greeting } = useClock();

  return (
    <div className="flex items-center justify-center h-full w-full select-none text-white drop-shadow">
      <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-white/90">
        {greeting}{customName ? `, ${customName}` : ''}
      </h2>
    </div>
  );
};
