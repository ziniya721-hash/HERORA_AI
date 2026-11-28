import React, { useEffect, useState } from 'react';

export type AtmosphereVariant =
  | 'aura'
  | 'orbit'
  | 'studio'
  | 'growth'
  | 'safety'
  | 'garden'
  | 'map';

interface ModuleAtmosphereProps {
  variant: AtmosphereVariant;
  children: React.ReactNode;
  className?: string;
}

export const ModuleAtmosphere: React.FC<ModuleAtmosphereProps> = ({
  variant,
  children,
  className = '',
}) => {
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.innerWidth < 768;
    if (isReduced || isMobile) return;

    const handleMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 18;
      const ny = (e.clientY / window.innerHeight - 0.5) * 18;
      setParallax({ x: nx, y: ny });
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMove);
  }, []);

  const surfaceBg: Record<AtmosphereVariant, string> = {
    aura: 'bg-gradient-to-b from-[#FAF5FC] via-[#FCFBF9] to-[#F7F3FA]',
    orbit: 'bg-gradient-to-b from-[#FDF6F2] via-[#FCFBF9] to-[#F7F2FA]',
    studio: 'bg-gradient-to-b from-[#FCF9FB] via-[#FCFBF9] to-[#F8F4FA]',
    growth: 'bg-gradient-to-b from-[#F5F2F9] via-[#FCFBF9] to-[#EFF5F1]',
    safety: 'bg-gradient-to-b from-[#FCF8F8] via-[#FCFBF9] to-[#F3F7F4]',
    garden: 'bg-gradient-to-b from-[#FCF9F3] via-[#FCFBF9] to-[#EFF5F1]',
    map: 'bg-gradient-to-b from-[#F7F8FA] via-[#FCFBF9] to-[#F4F6F5]',
  };

  return (
    <div className={`relative overflow-hidden min-h-full ${surfaceBg[variant]} ${className}`}>
      {/* Non-intrusive 3D Atmospheric Background Layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none fixed inset-0 z-0 overflow-hidden"
      >
        {variant === 'aura' && (
          <>
            <div
              className="absolute -top-28 -right-24 h-[460px] w-[460px] rounded-full blur-3xl opacity-45 animate-herora-glow"
              style={{
                background:
                  'radial-gradient(circle, rgba(214,185,235,0.75) 0%, rgba(246,200,214,0.4) 55%, transparent 75%)',
                transform: `translate3d(${parallax.x * 0.9}px, ${parallax.y * 0.9}px, 0)`,
              }}
            />
            <div
              className="absolute top-[38%] -left-32 h-[380px] w-[380px] rounded-full blur-3xl opacity-35"
              style={{
                background:
                  'radial-gradient(circle, rgba(198,223,208,0.7) 0%, rgba(247,219,206,0.35) 60%, transparent 78%)',
                transform: `translate3d(${-parallax.x * 0.6}px, ${-parallax.y * 0.6}px, 0)`,
              }}
            />
            {/* Floating translucent 3D glass sphere */}
            <div
              className="hidden md:block absolute top-32 right-[12%] h-24 w-24 rounded-full border border-white/80 shadow-lg animate-herora-float"
              style={{
                background:
                  'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.92), rgba(226,204,240,0.45) 65%, rgba(109,76,125,0.12))',
              }}
            />
          </>
        )}

        {variant === 'orbit' && (
          <>
            <div
              className="absolute -top-20 right-[-80px] h-[440px] w-[440px] rounded-full blur-3xl opacity-45"
              style={{
                background:
                  'radial-gradient(circle, rgba(248,209,192,0.7) 0%, rgba(225,204,240,0.4) 55%, transparent 78%)',
                transform: `translate3d(${parallax.x * 0.7}px, ${parallax.y * 0.7}px, 0)`,
              }}
            />
            <svg
              viewBox="0 0 400 400"
              className="hidden md:block absolute top-20 right-6 w-80 h-80 opacity-35 animate-herora-orbit"
            >
              <circle cx="200" cy="200" r="155" fill="none" stroke="#CBBAD8" strokeWidth="1.2" strokeDasharray="8 10" />
              <circle cx="200" cy="200" r="112" fill="none" stroke="#EAB8AA" strokeWidth="1" />
              <circle cx="355" cy="200" r="7" fill="#B84A62" fillOpacity="0.45" />
            </svg>
          </>
        )}

        {variant === 'studio' && (
          <>
            <div
              className="absolute -top-24 left-1/4 h-[380px] w-[520px] rounded-full blur-3xl opacity-45"
              style={{
                background:
                  'radial-gradient(circle, rgba(247,214,226,0.65) 0%, rgba(235,224,245,0.45) 60%, transparent 80%)',
              }}
            />
            <div
              className="hidden md:block absolute top-44 right-10 h-28 w-28 rounded-3xl rotate-12 border border-white/80 animate-herora-float-alt"
              style={{
                background:
                  'linear-gradient(135deg, rgba(255,255,255,0.75), rgba(245,226,236,0.35))',
              }}
            />
          </>
        )}

        {variant === 'growth' && (
          <>
            <div
              className="absolute -top-24 -right-16 h-[420px] w-[420px] rounded-full blur-3xl opacity-45"
              style={{
                background:
                  'radial-gradient(circle, rgba(190,224,205,0.75) 0%, rgba(224,206,240,0.45) 60%, transparent 80%)',
                transform: `translate3d(${parallax.x * 0.7}px, ${parallax.y * 0.7}px, 0)`,
              }}
            />
            <svg
              viewBox="0 0 360 280"
              className="hidden md:block absolute bottom-10 right-8 w-80 h-60 opacity-30"
            >
              <path d="M20 240 L120 170 L210 190 L330 60" fill="none" stroke="#3D6B58" strokeWidth="2" strokeDasharray="5 6" />
              <circle cx="120" cy="170" r="8" fill="#6D4C7D" fillOpacity="0.4" />
              <circle cx="210" cy="190" r="6" fill="#3D6B58" fillOpacity="0.45" />
              <circle cx="330" cy="60" r="10" fill="#3D6B58" fillOpacity="0.55" />
            </svg>
          </>
        )}

        {variant === 'safety' && (
          <>
            <div
              className="absolute -top-20 right-[-60px] h-[380px] w-[380px] rounded-full blur-3xl opacity-40"
              style={{
                background:
                  'radial-gradient(circle, rgba(242,202,211,0.6) 0%, rgba(203,225,213,0.45) 60%, transparent 80%)',
              }}
            />
            <svg
              viewBox="0 0 320 320"
              className="hidden md:block absolute top-28 right-8 w-72 h-72 opacity-25"
            >
              <circle cx="160" cy="160" r="130" fill="none" stroke="#C79AA5" strokeWidth="1.2" />
              <circle cx="160" cy="160" r="95" fill="none" stroke="#99BFAE" strokeWidth="1.2" />
              <circle cx="160" cy="160" r="60" fill="none" stroke="#C79AA5" strokeWidth="1" />
            </svg>
          </>
        )}

        {variant === 'garden' && (
          <>
            <div
              className="absolute -top-20 left-1/3 h-[360px] w-[460px] rounded-full blur-3xl opacity-45"
              style={{
                background:
                  'radial-gradient(circle, rgba(204,227,212,0.65) 0%, rgba(246,236,214,0.5) 60%, transparent 80%)',
              }}
            />
            <svg
              viewBox="0 0 260 260"
              className="hidden md:block absolute top-24 right-8 w-56 h-56 opacity-25 animate-herora-float"
            >
              <path d="M130 20 C190 50 220 120 130 220 C40 120 70 50 130 20 Z" fill="none" stroke="#3D6B58" strokeWidth="1.5" />
              <path d="M130 40 L130 210" stroke="#6D4C7D" strokeWidth="1" strokeDasharray="4 4" />
            </svg>
          </>
        )}

        {variant === 'map' && (
          <div
            className="absolute inset-0 opacity-[0.22]"
            style={{
              backgroundImage:
                'radial-gradient(#C8BED4 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />
        )}
      </div>

      {/* Foreground interactive content */}
      <div className="relative z-10">{children}</div>
    </div>
  );
};
