import React, { useEffect } from 'react';
import { LernOsLogo } from '../netffly/LernOsLogo';

interface StartupIntroProps {
  deviceHint?: 'portal' | 'admin' | 'tablet' | 'smartphone' | 'scanner' | 'watch';
  onComplete: () => void;
}

export const StartupIntro: React.FC<StartupIntroProps> = ({ onComplete }) => {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      onComplete();
    }, 350);
    return () => window.clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 bg-[#07080c] flex items-center justify-center pointer-events-none">
      <div className="flex flex-col items-center gap-3 animate-pulse">
        <LernOsLogo size={48} />
        <span className="font-display text-sm font-bold tracking-wide text-cyan-300">
          $coolZz.HooD
        </span>
      </div>
    </div>
  );
};
