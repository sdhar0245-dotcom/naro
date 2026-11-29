import { useState } from "react";

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackText?: string;
  fallbackIcon?: string;
}

export function ResilientImage({
  src,
  alt,
  className = "",
  fallbackText,
  fallbackIcon = "deployed_code",
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-[#191f2f] to-[#070e1d] text-[#adc6ff] ${className}`}
        aria-label={alt}
      >
        {fallbackText ? (
          <span className="text-xs font-semibold tracking-tight">{fallbackText}</span>
        ) : (
          <span className="material-symbols-outlined text-[18px]">{fallbackIcon}</span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
