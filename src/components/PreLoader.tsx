import React, { useEffect, useState } from "react";

interface PreLoaderProps {
  message?: string;
  onComplete?: () => void;
  duration?: number; // ms
}

export default function PreLoader({ message = "BOOTING SECURITY SUBSYSTEM...", onComplete, duration = 1200 }: PreLoaderProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - start;
      const currentProgress = Math.min(100, Math.floor((elapsed / duration) * 100));
      setProgress(currentProgress);

      if (elapsed >= duration) {
        clearInterval(interval);
        if (onComplete) {
          onComplete();
        }
      }
    }, 40);

    return () => clearInterval(interval);
  }, [duration, onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-neo-bg px-6">
      <div className="neo-border bg-white p-8 max-w-md w-full neo-shadow-lg text-center relative overflow-hidden">
        {/* Playful decorative top bar */}
        <div className="absolute top-0 left-0 right-0 h-3 bg-neo-pink border-b-4 border-black"></div>
        
        <h2 className="text-2xl font-bold font-sans tracking-tight mb-2 mt-4 text-black">
          CASHGENIUS SYSTEMS
        </h2>
        
        <p className="font-mono text-xs text-gray-700 tracking-wider mb-6 animate-pulse uppercase">
          {message}
        </p>
        
        {/* Neo-brutalist custom percentage indicator */}
        <div className="text-4xl font-extrabold font-mono text-neo-pink mb-4 stroke-text">
          {progress}%
        </div>
        
        {/* Neo-brutalist progress bar */}
        <div className="w-full h-8 neo-border bg-white rounded-none p-1 relative">
          <div 
            className="h-full bg-neo-yellow neo-border-thin transition-all duration-75"
            style={{ width: `${progress}%` }}
          ></div>
        </div>

        <div className="flex justify-between items-center mt-6 font-mono text-[10px] text-gray-500">
          <div>IP: 0.0.0.0 (SECURE)</div>
          <div>ESTABLISHED: 2026.06</div>
        </div>
      </div>
    </div>
  );
}
