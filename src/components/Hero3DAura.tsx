import React, { useState } from 'react';
import { CalendarHeart, Mic, ShoppingBag, Sparkles, Store } from 'lucide-react';
import { useHerora } from '../context/HeroraContext';

export const Hero3DAura: React.FC = () => {
  const { language, navigate, products, sellers } = useHerora();
  const isBn = language === 'bn';
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.innerWidth < 768) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 8, ry: x * 10 });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
      className="relative h-full min-h-[380px] sm:min-h-[430px] rounded-3xl border border-[#E6DCEF] overflow-hidden bg-gradient-to-br from-[#F3EAF9] via-[#FDF5F7] to-[#EDF5F0] p-6 flex items-center justify-center perspective-1000"
    >
      {/* Layered soft glowing 3D aura orbs */}
      <div
        aria-hidden="true"
        className="absolute -top-12 -right-12 h-56 w-56 rounded-full blur-2xl opacity-70 animate-herora-glow"
        style={{ background: 'radial-gradient(circle, #D8B4EC 0%, #F7C7D8 60%, transparent 80%)' }}
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-16 -left-10 h-60 w-60 rounded-full blur-2xl opacity-65"
        style={{ background: 'radial-gradient(circle, #BEE0CD 0%, #F5D9C8 65%, transparent 85%)' }}
      />

      {/* Orbital AI rings */}
      <svg
        aria-hidden="true"
        viewBox="0 0 420 420"
        className="absolute inset-0 m-auto w-[340px] h-[340px] sm:w-[400px] sm:h-[400px] opacity-65 pointer-events-none animate-herora-orbit"
      >
        <defs>
          <linearGradient id="heroraRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6D4C7D" stopOpacity="0.45" />
            <stop offset="50%" stopColor="#D67C92" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#3D6B58" stopOpacity="0.4" />
          </linearGradient>
        </defs>
        <circle
          cx="210"
          cy="210"
          r="175"
          fill="none"
          stroke="url(#heroraRingGrad)"
          strokeWidth="1.5"
          strokeDasharray="10 8"
        />
        <circle cx="210" cy="35" r="6" fill="#6D4C7D" fillOpacity="0.6" />
        <circle cx="210" cy="385" r="5" fill="#3D6B58" fillOpacity="0.55" />
      </svg>

      <svg
        aria-hidden="true"
        viewBox="0 0 360 360"
        className="absolute inset-0 m-auto w-[260px] h-[260px] sm:w-[310px] sm:h-[310px] opacity-55 pointer-events-none animate-herora-orbit-reverse"
      >
        <ellipse
          cx="180"
          cy="180"
          rx="145"
          ry="118"
          transform="rotate(-22 180 180)"
          fill="none"
          stroke="#9E73B5"
          strokeWidth="1.2"
        />
        <circle cx="322" cy="145" r="4.5" fill="#B84A62" fillOpacity="0.55" />
      </svg>

      {/* Interactive 3D Parallax Core Composition */}
      <div
        className="relative z-10 w-full max-w-md transition-transform duration-300 ease-out preserve-3d"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
      >
        {/* Center Glass Portrait Card */}
        <div className="mx-auto w-56 sm:w-64 rounded-3xl glass-card p-2.5 shadow-xl">
          <div className="aspect-[4/4.2] overflow-hidden rounded-2xl bg-[#EFEAF4] relative">
            <img
              src="/src/assets/images/hero_herora_bangladesh_1795864109595.jpg"
              alt="Bangladeshi woman calm wellness scene representing HERORA AI"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#281833]/80 via-[#281833]/30 to-transparent p-3.5 text-white">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#EAD9F6]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{isBn ? 'জেমিনি এআই ইকোসিস্টেম' : 'HERORA AI Aura'}</span>
              </div>
              <div className="text-xs font-semibold mt-0.5">
                {isBn ? 'বাংলা ও ইংরেজি সহায়ক' : 'Bangla & English Companion'}
              </div>
            </div>
          </div>
        </div>

        {/* Floating 3D Satellite Glass Cards */}
        <button
          type="button"
          onClick={() => navigate('hercare')}
          className="hidden sm:flex items-center gap-2.5 rounded-2xl glass-card px-3.5 py-2.5 text-left absolute -top-4 -left-3 shadow-lg hover:border-[#6D4C7D] animate-herora-float"
        >
          <span className="h-8 w-8 rounded-xl bg-[#F5EEF9] text-[#6D4C7D] flex items-center justify-center">
            <ShoppingBag className="h-4 w-4" />
          </span>
          <div>
            <div className="text-xs font-semibold text-[#1F1A24]">HerCare</div>
            <div className="text-[11px] text-[#5A5063] tabular-nums">
              {products.length} {isBn ? 'টি পণ্য' : 'Products'}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => navigate('herbusiness')}
          className="hidden sm:flex items-center gap-2.5 rounded-2xl glass-card px-3.5 py-2.5 text-left absolute top-6 -right-3 shadow-lg hover:border-[#3D6B58] animate-herora-float-alt"
        >
          <span className="h-8 w-8 rounded-xl bg-[#EAF4EE] text-[#2F5B48] flex items-center justify-center">
            <Store className="h-4 w-4" />
          </span>
          <div>
            <div className="text-xs font-semibold text-[#1F1A24]">HerBusiness</div>
            <div className="text-[11px] text-[#5A5063] tabular-nums">
              {sellers.length} {isBn ? 'উদ্যোগ' : 'Women Makers'}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => navigate('hercycle')}
          className="hidden sm:flex items-center gap-2.5 rounded-2xl glass-card px-3.5 py-2.5 text-left absolute -bottom-3 -left-2 shadow-lg hover:border-[#B84A62] animate-herora-float-alt"
        >
          <span className="h-8 w-8 rounded-xl bg-[#FDF0F3] text-[#9E3249] flex items-center justify-center">
            <CalendarHeart className="h-4 w-4" />
          </span>
          <div>
            <div className="text-xs font-semibold text-[#1F1A24]">HerCycle</div>
            <div className="text-[11px] text-[#5A5063]">
              {isBn ? 'ব্যক্তিগত ও অফলাইন' : 'Private & On-Device'}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => navigate('companion', { companionMode: 'voice' })}
          className="hidden sm:flex items-center gap-2.5 rounded-2xl bg-[#3E274B] text-white px-3.5 py-2.5 text-left absolute -bottom-4 -right-2 shadow-lg hover:bg-[#523463] animate-herora-float"
        >
          <span className="h-8 w-8 rounded-xl bg-white/15 flex items-center justify-center">
            <Mic className="h-4 w-4" />
          </span>
          <div>
            <div className="text-xs font-semibold">{isBn ? 'ভয়েস এআই' : 'Voice AI'}</div>
            <div className="text-[11px] text-[#E4D5F0]">
              {isBn ? 'কথা বলুন' : 'Bangla · English'}
            </div>
          </div>
        </button>
      </div>
    </div>
  );
};
