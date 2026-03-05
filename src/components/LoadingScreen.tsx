import { useEffect, useState } from 'react';

interface LoadingScreenProps {
  onLoadComplete: () => void;
}

export default function LoadingScreen({ onLoadComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    const duration = 2000;
    const interval = 20;
    const increment = (interval / duration) * 100;

    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        const next = prev + increment;
        if (next >= 100) {
          clearInterval(progressInterval);
          setIsComplete(true);
          setTimeout(() => {
            onLoadComplete();
          }, 300);
          return 100;
        }
        return next;
      });
    }, interval);

    return () => clearInterval(progressInterval);
  }, [onLoadComplete]);

  return (
    <div
      className={`fixed inset-0 z-[200] bg-black flex flex-col items-center justify-center transition-opacity duration-300 ${
        isComplete ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="relative">
        <div className="mb-12 flex justify-center animate-pulse">
          <img
            src="/INFINY.png"
            alt="Infiny"
            className="h-20 w-auto"
          />
        </div>

        <div className="w-64 h-[2px] bg-gray-900 relative overflow-hidden">
          <div
            className="absolute left-0 top-0 h-full bg-white transition-all duration-200"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="mt-6 text-center">
          <div className="text-xs text-gray-600 tracking-wider font-mono">
            LOADING {Math.floor(progress)}%
          </div>
        </div>
      </div>

      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(circle at 2px 2px, rgba(255, 255, 255, 0.1) 1px, transparent 0)`,
            backgroundSize: '40px 40px',
            opacity: 0.3,
          }}
        />
      </div>

      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 border border-gray-900 rounded-full animate-ping-slow opacity-20" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 border border-gray-800 rounded-full animate-ping-slower opacity-10" />
    </div>
  );
}
