import { useNow } from './useNow';

export interface ClockState {
  timeString: string;
  meridiem: string;
  dateString: string;
  greeting: string;
  hours: number;
  minutes: number;
  seconds: number;
}

const pad = (n: number) => n.toString().padStart(2, '0');

export const useClock = (
  format24h = false,
  showMeridiem = true,
  dateFormat: 'full' | 'short' | 'iso' = 'full',
  showSeconds = false
): ClockState => {
  // Minute resolution unless the widget actually displays seconds.
  const now = useNow(showSeconds ? 1000 : 60000);
  const date = new Date(now);

  const hours = date.getHours();
  const minutes = date.getMinutes();
  const seconds = date.getSeconds();

  let displayHours = hours;
  let meridiem = '';

  if (!format24h) {
    meridiem = hours >= 12 ? 'PM' : 'AM';
    displayHours = hours % 12 || 12;
  }

  const timeString = `${displayHours}:${pad(minutes)}`;

  let dateString = '';
  if (dateFormat === 'full') {
    dateString = date.toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    });
  } else if (dateFormat === 'short') {
    dateString = date.toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  } else {
    dateString = date.toISOString().split('T')[0];
  }

  let greeting = 'Good morning';
  if (hours >= 12 && hours < 17) {
    greeting = 'Good afternoon';
  } else if (hours >= 17 && hours < 22) {
    greeting = 'Good evening';
  } else if (hours >= 22 || hours < 5) {
    greeting = 'Good night';
  }

  return {
    timeString,
    meridiem: showMeridiem && !format24h ? meridiem : '',
    dateString,
    greeting,
    hours,
    minutes,
    seconds,
  };
};
