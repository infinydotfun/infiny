import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Github } from 'lucide-react';
import VideoBackground from '../components/VideoBackground';
import ContractAddress from '../components/ContractAddress';

export default function Landing() {
  const navigate = useNavigate();
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const scrollThreshold = 150;
  const hasRedirectedRef = useRef(false);

  useEffect(() => {
    let scrollTimeout: NodeJS.Timeout;
    let totalScrollDelta = 0;

    const handleWheel = (e: WheelEvent) => {
      if (hasRedirectedRef.current) return;

      if (e.deltaY > 0) {
        totalScrollDelta += e.deltaY;
        setScrollProgress(Math.min((totalScrollDelta / scrollThreshold) * 100, 100));

        if (totalScrollDelta >= scrollThreshold) {
          hasRedirectedRef.current = true;
          setIsTransitioning(true);

          setTimeout(() => {
            navigate('/dashboard');
          }, 300);
        }

        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
          if (!hasRedirectedRef.current) {
            totalScrollDelta = 0;
            setScrollProgress(0);
          }
        }, 1000);
      } else {
        totalScrollDelta = Math.max(0, totalScrollDelta - 50);
        setScrollProgress(Math.min((totalScrollDelta / scrollThreshold) * 100, 100));
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (hasRedirectedRef.current) return;
      const touch = e.touches[0];
      (window as any).touchStartY = touch.clientY;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (hasRedirectedRef.current) return;
      const touch = e.touches[0];
      const deltaY = (window as any).touchStartY - touch.clientY;

      if (deltaY > 0) {
        totalScrollDelta += deltaY * 0.5;
        setScrollProgress(Math.min((totalScrollDelta / scrollThreshold) * 100, 100));

        if (totalScrollDelta >= scrollThreshold) {
          hasRedirectedRef.current = true;
          setIsTransitioning(true);

          setTimeout(() => {
            navigate('/dashboard');
          }, 300);
        }
      }

      (window as any).touchStartY = touch.clientY;
    };

    window.addEventListener('wheel', handleWheel, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });

    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      clearTimeout(scrollTimeout);
    };
  }, [navigate]);

  return (
    <>
      <VideoBackground />
      <div
        className={`fixed inset-0 flex items-center justify-center overflow-hidden transition-opacity duration-300 ${
          isTransitioning ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div className="relative z-10 text-center px-4 animate-fadeIn">
          <div className="flex flex-col items-center mb-8">
            <img
              src="/INFINY.png"
              alt="Infiny"
              className="h-32 md:h-40 w-auto mb-6"
            />
            <h1 className="text-5xl md:text-6xl font-light tracking-wider">
              AI AGENTS ON SOLANA
            </h1>
          </div>

          <p className="text-sm text-gray-400 font-mono tracking-wider max-w-2xl mx-auto leading-relaxed">
            Build, deploy, and monetize AI agents with instant USDC micropayments on the Solana
            <br />
            blockchain. Pay-per-use model with no subscriptions.
          </p>
        </div>

        <div className="absolute bottom-16 left-1/2 -translate-x-1/2 flex flex-col items-center animate-bounce-slow">
          <div className="text-xs text-gray-600 tracking-wider mb-3 font-mono">
            SCROLL TO EXPLORE
          </div>
          <div className="flex flex-col items-center">
            <div className="w-[2px] h-12 bg-gradient-to-b from-gray-700 to-transparent" />
          </div>
        </div>

        {scrollProgress > 0 && (
          <div className="fixed bottom-0 left-0 right-0 h-1 bg-gray-900 z-50">
            <div
              className="h-full bg-white transition-all duration-200"
              style={{ width: `${scrollProgress}%` }}
            />
          </div>
        )}

        <div className="fixed top-6 left-6 z-50">
          <img
            src="/INFINY.png"
            alt="Infiny"
            className="h-8 w-auto"
          />
        </div>
        <div className="fixed top-6 right-6 z-50 flex items-center gap-4">
          <a
            href="https://github.com/laborydotfun/Labory"
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-400 hover:text-white transition-colors duration-200"
            title="View on GitHub"
          >
            <Github className="w-5 h-5" />
          </a>
          <button
            onClick={() => navigate('/dashboard')}
            className="text-xs font-medium tracking-wider hover:text-gray-300 transition-colors duration-200 border border-gray-700 hover:border-gray-500 px-6 py-3"
          >
            LAUNCH
          </button>
        </div>

        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 max-w-md">
          <ContractAddress />
        </div>
      </div>
    </>
  );
}
