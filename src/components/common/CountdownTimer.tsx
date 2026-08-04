import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

interface CountdownTimerProps {
  targetDate?: string;
  label?: string;
}

export const CountdownTimer: React.FC<CountdownTimerProps> = ({ 
  targetDate,
  label = "CLASSES START FROM AUGUST 25TH — VIP ENROLLMENT CLOSES IN:"
}) => {
  // Target date: August 25, 2026 09:00:00 UTC
  const defaultTarget = new Date('2026-08-25T09:00:00Z').getTime();
  const targetTime = targetDate ? new Date(targetDate).getTime() : defaultTarget;

  const [timeLeft, setTimeLeft] = useState({
    days: 3,
    hours: 14,
    minutes: 22,
    seconds: 45,
  });

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date().getTime();
      const difference = targetTime - now;

      if (difference <= 0) {
        clearInterval(interval);
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      } else {
        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);
        setTimeLeft({ days, hours, minutes, seconds });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [targetTime]);

  return (
    <div className="bg-[#0a100a]/90 border border-[#25F431]/40 rounded-2xl p-4 sm:p-6 shadow-2xl shadow-[#25F431]/10 backdrop-blur-md max-w-xl mx-auto my-6">
      <div className="flex items-center justify-center space-x-2 text-[#25F431] mb-3 text-xs sm:text-sm font-semibold tracking-wider uppercase font-mono">
        <Clock className="w-4 h-4 animate-spin text-[#25F431]" />
        <span>{label}</span>
      </div>

      <div className="grid grid-cols-4 gap-2 sm:gap-4 text-center">
        {[
          { value: timeLeft.days, unit: 'Days' },
          { value: timeLeft.hours, unit: 'Hours' },
          { value: timeLeft.minutes, unit: 'Mins' },
          { value: timeLeft.seconds, unit: 'Secs' },
        ].map((item, index) => (
          <div key={index} className="bg-[#060906] border border-[#25F431]/20 rounded-xl p-2 sm:p-3 shadow-inner">
            <div className="text-xl sm:text-3xl font-extrabold text-white font-mono tracking-wider">
              {String(item.value).padStart(2, '0')}
            </div>
            <div className="text-[10px] sm:text-xs text-[#25F431] font-bold uppercase mt-1">
              {item.unit}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
