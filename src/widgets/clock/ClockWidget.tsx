import React from 'react';
import { useClock } from '../../hooks/useClock';
import { ClockConfig } from '../../types';

interface ClockWidgetProps {
  config?: ClockConfig;
}

const pad = (n: number) => n.toString().padStart(2, '0');

export const ClockWidget: React.FC<ClockWidgetProps> = ({ config }) => {
  const format24h = config?.format24h ?? false;
  const showMeridiem = config?.showMeridiem ?? true;
  const dateFormat = config?.dateFormat ?? 'full';
  const showSeconds = config?.showSeconds ?? false;

  const { timeString, meridiem, dateString, seconds } = useClock(
    format24h,
    showMeridiem,
    dateFormat,
    showSeconds
  );

  return (
    <div className="flex flex-col items-center justify-center h-full w-full select-none text-white drop-shadow-md">
      <div className="flex items-baseline gap-1 sm:gap-2 font-bold tracking-tight text-7xl sm:text-8xl md:text-9xl leading-none">
        <span>{timeString}</span>
        {showSeconds && (
          <span className="text-3xl sm:text-4xl md:text-5xl font-semibold tabular-nums text-white/70">
            :{pad(seconds)}
          </span>
        )}
        {meridiem && (
          <span className="text-xl sm:text-2xl font-medium tracking-normal text-white/70 uppercase ml-1">
            {meridiem}
          </span>
        )}
      </div>
      <div className="mt-2 text-lg sm:text-xl font-medium text-white/80 tracking-wide">
        {dateString}
      </div>
    </div>
  );
};
