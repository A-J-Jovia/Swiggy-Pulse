import React, { useState } from 'react';
import { Utensils } from 'lucide-react';

export default function FoodImage({
  src,
  alt = '',
  className = '',
  imgClassName = 'w-full h-full object-cover',
  fallbackClassName = 'bg-gradient-to-br from-[#FFF3EC] to-[#F3E1D3] text-[#FC8019]',
  children
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={`relative overflow-hidden ${failed || !src ? fallbackClassName : 'bg-swiggy-surface'} ${className}`}>
      {!failed && src ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setFailed(true)}
          className={imgClassName}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center">
          <Utensils className="w-5 h-5 opacity-70" />
        </div>
      )}
      {children}
    </div>
  );
}
