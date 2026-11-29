import React, { useEffect, useState } from 'react';
import { Package } from 'lucide-react';

interface ProductImageProps {
  src: string;
  alt: string;
  brand?: string;
  className?: string;
  onClick?: () => void;
}

export const ProductImage: React.FC<ProductImageProps> = ({
  src,
  alt,
  brand,
  className = 'w-full h-full object-contain',
  onClick,
}) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed || !src) {
    return (
      <div
        onClick={onClick}
        className={`flex flex-col items-center justify-center bg-slate-50 text-slate-400 p-4 text-center select-none ${
          onClick ? 'cursor-pointer' : ''
        } w-full h-full`}
      >
        <Package className="w-8 h-8 mb-1.5 text-slate-300" />
        <span className="text-[11px] font-bold text-slate-500 line-clamp-2 max-w-[180px]">
          {brand ? `${brand} · ` : ''}
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onClick={onClick}
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
