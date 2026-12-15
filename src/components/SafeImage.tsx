import { useState } from 'react';
import { Factory } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  fallbackTone?: 'clean' | 'industrial';
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'Visual Layer',
  fallbackTone = 'industrial',
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-3 p-6 text-center ${
          fallbackTone === 'clean'
            ? 'bg-gradient-to-br from-[#DCEFE6] via-[#EDF6F1] to-[#CFE6DC] text-[#143D30]'
            : 'bg-gradient-to-br from-[#1C211F] via-[#262C2A] to-[#141716] text-[#E4E7E5]'
        } ${className}`}
        role="img"
        aria-label={alt}
      >
        <Factory className="h-8 w-8 opacity-75" aria-hidden="true" />
        <p className="font-display text-sm font-semibold">{fallbackTitle}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
      draggable={false}
    />
  );
}
