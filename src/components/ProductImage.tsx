import React, { useEffect, useState } from 'react';
import { Package } from 'lucide-react';

interface ProductImageProps {
  src?: string;
  alt: string;
  brand: string;
  packSize?: string;
  isDemo?: boolean;
  isBn?: boolean;
  podium?: boolean;
  className?: string;
}

export const ProductImage: React.FC<ProductImageProps> = ({
  src,
  alt,
  brand,
  packSize,
  isDemo,
  isBn,
  podium = true,
  className = '',
}) => {
  const [loading, setLoading] = useState(Boolean(src));
  const [errored, setErrored] = useState(false);

  useEffect(() => {
    setErrored(false);
    setLoading(Boolean(src));
  }, [src]);

  const showImage = Boolean(src) && !errored;

  return (
    <div
      className={`aspect-[4/3] w-full ${
        podium ? 'product-podium-bg' : 'bg-[#FAF8FC]'
      } flex items-center justify-center p-4 relative overflow-hidden ${className}`}
    >
      {podium && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 bottom-3 h-5 rounded-full bg-gradient-to-r from-transparent via-[#6D4C7D]/12 to-transparent blur-sm"
        />
      )}

      {showImage ? (
        <>
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#F7F4FA]">
              <div className="h-6 w-6 rounded-full border-2 border-[#D8D0E0] border-t-[#6D4C7D] animate-spin" />
            </div>
          )}
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            onLoad={() => setLoading(false)}
            onError={() => {
              setLoading(false);
              setErrored(true);
            }}
            className={`relative z-10 h-full w-full object-contain drop-shadow-[0_10px_14px_rgba(62,39,75,0.12)] transition-all duration-300 ${
              loading ? 'opacity-0' : 'opacity-100'
            }`}
          />
        </>
      ) : (
        <div className="relative z-10 flex flex-col items-center justify-center text-center space-y-2 max-w-[220px] px-2">
          <div className="h-12 w-12 rounded-2xl bg-white/90 border border-[#E2D8EB] shadow-sm flex items-center justify-center text-[#6D4C7D]">
            <Package className="h-5 w-5" />
          </div>
          <div className="space-y-0.5">
            <div className="font-display text-sm font-semibold text-[#3E274B] leading-tight">
              {brand}
            </div>
            {packSize && (
              <div className="text-[11px] text-[#6B6175]">{packSize}</div>
            )}
          </div>
          <div className="text-[11px] font-medium text-[#6D4C7D]">
            {isDemo
              ? isBn
                ? 'ডেমো প্রোডাক্ট (ছবি অনুপলব্ধ)'
                : 'Demonstration Product'
              : isBn
              ? 'পণ্যের ছবি শীঘ্রই আসছে'
              : 'Product image coming soon'}
          </div>
        </div>
      )}
    </div>
  );
};
