import { useState, useEffect, useCallback } from 'react';
import { Clock, AlertTriangle } from 'lucide-react';

export default function Timer({ duration, onTimeUp }) {
  const [timeLeft, setTimeLeft] = useState(duration * 60); // seconds

  const formatTime = useCallback((secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }, []);

  useEffect(() => {
    if (timeLeft <= 0) { onTimeUp(); return; }
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) { onTimeUp(); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft, onTimeUp]);

  const isWarning  = timeLeft <= 300; // 5 mins
  const isDanger   = timeLeft <= 60;  // 1 min
  const percentage = (timeLeft / (duration * 60)) * 100;

  return (
    <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border 
                    font-mono font-bold text-lg transition-all duration-500
                    ${isDanger
                      ? 'bg-red-500/20 border-red-500/50 text-red-400 animate-pulse'
                      : isWarning
                      ? 'bg-amber-500/20 border-amber-500/50 text-amber-400'
                      : 'bg-slate-800 border-slate-700 text-white'}`}>
      {isDanger
        ? <AlertTriangle size={20} className="text-red-400" />
        : <Clock size={20} />}
      <span>{formatTime(timeLeft)}</span>
      {/* Progress bar */}
      <div className="w-20 h-1.5 bg-slate-700 rounded-full overflow-hidden hidden sm:block">
        <div
          className={`h-full rounded-full transition-all duration-1000
                     ${isDanger ? 'bg-red-500' 
                       : isWarning ? 'bg-amber-500' : 'bg-blue-500'}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}