import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Plus, Minus, Volume2, VolumeX } from 'lucide-react';
import { playTimerBeep } from '../utils/audioAlert';

interface RestTimerProps {
  initialSeconds: number;
  onTimerComplete?: () => void;
  compact?: boolean;
}

export const RestTimer: React.FC<RestTimerProps> = ({
  initialSeconds = 45,
  onTimerComplete,
  compact = false
}) => {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setSecondsLeft(initialSeconds);
    setIsRunning(false);
  }, [initialSeconds]);

  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current as NodeJS.Timeout);
            setIsRunning(false);
            if (soundEnabled) {
              playTimerBeep('finish');
            }
            if (typeof navigator !== 'undefined' && navigator.vibrate) {
              navigator.vibrate([200, 100, 200]);
            }
            if (onTimerComplete) onTimerComplete();
            return 0;
          }
          if (prev <= 4 && soundEnabled) {
            playTimerBeep('beep');
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, soundEnabled, onTimerComplete]);

  const toggleRun = () => {
    if (secondsLeft === 0) {
      setSecondsLeft(initialSeconds);
      setIsRunning(true);
    } else {
      setIsRunning(!isRunning);
    }
  };

  const resetTimer = () => {
    setIsRunning(false);
    setSecondsLeft(initialSeconds);
  };

  const adjustSeconds = (delta: number) => {
    setSecondsLeft((prev) => Math.max(5, prev + delta));
  };

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const timeFormatted = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  const progressPct = initialSeconds > 0 ? ((initialSeconds - secondsLeft) / initialSeconds) * 100 : 0;

  if (compact) {
    return (
      <div className="flex items-center space-x-2 bg-[#222222] border border-[#333333] px-3 py-1.5 rounded-lg text-sm">
        <span className="font-mono font-bold text-[#FF7A00]">{timeFormatted}</span>
        <button
          onClick={toggleRun}
          className="p-1 text-gray-300 hover:text-white"
        >
          {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
        </button>
        <button
          onClick={resetTimer}
          className="p-1 text-gray-400 hover:text-gray-200"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div className="bg-[#1C1C1C] border border-[#2E2E2E] rounded-2xl p-4 shadow-xl">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs uppercase tracking-wider font-bold text-gray-400">
          Rest Interval Timer
        </span>
        <button
          onClick={() => setSoundEnabled(!soundEnabled)}
          className="text-gray-400 hover:text-white p-1 rounded transition-colors"
          title={soundEnabled ? 'Mute audio cue' : 'Enable audio cue'}
        >
          {soundEnabled ? <Volume2 className="w-4 h-4 text-[#FF7A00]" /> : <VolumeX className="w-4 h-4" />}
        </button>
      </div>

      {/* Time Display and Circular Visual */}
      <div className="flex flex-col items-center justify-center my-2">
        <div className="relative w-32 h-32 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="44"
              stroke="#2B2B2B"
              strokeWidth="6"
              fill="transparent"
            />
            <circle
              cx="50"
              cy="50"
              r="44"
              stroke="#FF7A00"
              strokeWidth="6"
              strokeDasharray={276.4}
              strokeDashoffset={276.4 - (276.4 * progressPct) / 100}
              strokeLinecap="round"
              fill="transparent"
              className="transition-all duration-500 ease-linear"
            />
          </svg>
          <div className="absolute flex flex-col items-center">
            <span className="font-mono text-3xl font-extrabold text-white tracking-tight">
              {timeFormatted}
            </span>
            <span className="text-[11px] text-gray-400 font-medium">
              {isRunning ? 'RESTING' : secondsLeft === 0 ? 'READY!' : 'PAUSED'}
            </span>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center space-x-3 mt-3">
        <button
          onClick={() => adjustSeconds(-15)}
          className="w-9 h-9 rounded-full bg-[#262626] hover:bg-[#333333] border border-[#383838] flex items-center justify-center text-gray-300 font-bold transition-all text-xs"
          title="-15 seconds"
        >
          -15
        </button>

        <button
          onClick={toggleRun}
          className={`px-6 py-2.5 rounded-xl font-extrabold text-sm flex items-center space-x-2 transition-all shadow-lg ${
            isRunning
              ? 'bg-[#2E2E2E] text-white hover:bg-[#383838] border border-gray-600'
              : 'bg-[#FF7A00] text-black hover:bg-[#ff8c1a] shadow-[#FF7A00]/25'
          }`}
        >
          {isRunning ? (
            <>
              <Pause className="w-4 h-4 fill-current" />
              <span>PAUSE</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-current" />
              <span>{secondsLeft === 0 ? 'RESTART' : 'START REST'}</span>
            </>
          )}
        </button>

        <button
          onClick={resetTimer}
          className="w-9 h-9 rounded-full bg-[#262626] hover:bg-[#333333] border border-[#383838] flex items-center justify-center text-gray-300 transition-all"
          title="Reset"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        <button
          onClick={() => adjustSeconds(15)}
          className="w-9 h-9 rounded-full bg-[#262626] hover:bg-[#333333] border border-[#383838] flex items-center justify-center text-gray-300 font-bold transition-all text-xs"
          title="+15 seconds"
        >
          +15
        </button>
      </div>
    </div>
  );
};
