import React, { useState, useEffect } from 'react';
import { CountdownConfig } from '../../types';

interface CountdownWidgetProps {
  config: CountdownConfig;
}

export const CountdownWidget: React.FC<CountdownWidgetProps> = ({ config }) => {
  const [diff, setDiff] = useState({ days: 0, hours: 0, minutes: 0 });

  useEffect(() => {
    const calculate = () => {
      const target = new Date(config.targetDate).getTime();
      const now = Date.now();
      const difference = Math.max(0, target - now);

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((difference / 1000 / 60) % 60);

      setDiff({ days, hours, minutes });
    };

    calculate();
    const interval = setInterval(calculate, 60000);
    return () => clearInterval(interval);
  }, [config.targetDate]);

  return (
    <div className="flex flex-col items-center justify-center h-full w-full p-4 text-white select-none text-center">
      <div className="text-xs font-semibold tracking-wider uppercase text-white/60 mb-1">
        {config.title || 'COUNTDOWN'}
      </div>
      <div className="flex items-baseline gap-3 text-white font-bold">
        <div>
          <span className="text-3xl sm:text-4xl font-mono">{diff.days}</span>
          <span className="text-xs text-white/60 block font-sans">Days</span>
        </div>
        <span className="text-xl text-white/40">:</span>
        <div>
          <span className="text-3xl sm:text-4xl font-mono">{String(diff.hours).padStart(2, '0')}</span>
          <span className="text-xs text-white/60 block font-sans">Hours</span>
        </div>
        <span className="text-xl text-white/40">:</span>
        <div>
          <span className="text-3xl sm:text-4xl font-mono">{String(diff.minutes).padStart(2, '0')}</span>
          <span className="text-xs text-white/60 block font-sans">Mins</span>
        </div>
      </div>
    </div>
  );
};
