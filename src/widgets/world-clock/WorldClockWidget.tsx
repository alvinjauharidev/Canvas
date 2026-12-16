import React from 'react';
import { useNow } from '../../hooks/useNow';

interface CityTime {
  name: string;
  zone: string;
}

const CITIES: CityTime[] = [
  { name: 'Tokyo', zone: 'Asia/Tokyo' },
  { name: 'London', zone: 'Europe/London' },
  { name: 'New York', zone: 'America/New_York' },
];

const formatInZone = (now: number, timeZone: string) => {
  try {
    return new Date(now).toLocaleTimeString(undefined, {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  } catch {
    return '--:--';
  }
};

export const WorldClockWidget: React.FC = () => {
  const now = useNow(60000);

  return (
    <div className="flex items-center justify-around h-full w-full p-3 text-white select-none">
      {CITIES.map((city) => (
        <div key={city.name} className="flex flex-col items-center">
          <span className="text-[10px] font-semibold tracking-wider text-white/60 uppercase">
            {city.name}
          </span>
          <span className="text-xl font-bold font-mono text-white mt-0.5 tabular-nums">
            {formatInZone(now, city.zone)}
          </span>
        </div>
      ))}
    </div>
  );
};
