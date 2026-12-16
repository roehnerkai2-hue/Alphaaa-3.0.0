import React, { useState } from 'react';

export const COOLZZ_LOGO_SRC = '/icon.svg';

interface LernOsLogoProps {
  size?: number;
  className?: string;
}

export const LernOsLogo: React.FC<LernOsLogoProps> = ({ size = 32, className = '' }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (!imgFailed) {
    return (
      <span
        className={`inline-flex items-center justify-center rounded-xl overflow-hidden bg-slate-900 border border-cyan-400/40 shrink-0 ${className}`}
        style={{ width: size, height: size }}
      >
        <img
          src="/icon.svg"
          alt="$coolZz.HooD Logo"
          width={size}
          height={size}
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-sky-600 text-slate-950 font-display font-bold shrink-0 ${className}`}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.45) }}
    >
      $C
    </span>
  );
};
