import React, { useState, useEffect } from 'react';
import { PomodoroConfig } from '../../types';
import { Play, Pause, RotateCcw } from 'lucide-react';

interface PomodoroWidgetProps {
  config: PomodoroConfig;
}

export const PomodoroWidget: React.FC<PomodoroWidgetProps> = ({ config }) => {
  const workSeconds = (config?.workDuration || 25) * 60;
  const breakSeconds = (config?.breakDuration || 5) * 60;

  const [timeLeft, setTimeLeft] = useState<number>(workSeconds);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isBreak, setIsBreak] = useState<boolean>(false);

  useEffect(() => {
    let timer: any = null;
    if (isRunning && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    } else if (timeLeft === 0) {
      if (!isBreak) {
        setIsBreak(true);
        setTimeLeft(breakSeconds);
      } else {
        setIsBreak(false);
        setTimeLeft(workSeconds);
      }
      setIsRunning(false);
    }
    return () => clearInterval(timer);
  }, [isRunning, timeLeft, isBreak, workSeconds, breakSeconds]);

  const toggleRun = () => setIsRunning(!isRunning);

  const resetTimer = () => {
    setIsRunning(false);
    setIsBreak(false);
    setTimeLeft(workSeconds);
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const timeStr = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

  return (
    <div className="flex flex-col items-center justify-between h-full w-full p-4 text-white select-none">
      <div className="text-xs font-semibold tracking-wider uppercase text-white/60">
        {isBreak ? 'Break Time ☕' : 'Focus Session 🎯'}
      </div>
      <div className="text-4xl font-bold tracking-tight font-mono text-white">
        {timeStr}
      </div>
      <div className="flex items-center gap-3">
        <button
          onClick={toggleRun}
          className="p-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white transition-all shadow"
        >
          {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
        </button>
        <button
          onClick={resetTimer}
          className="p-2 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-white/70 hover:text-white transition-all"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
