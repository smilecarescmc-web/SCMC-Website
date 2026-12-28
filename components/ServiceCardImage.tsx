"use client";

import Image from "next/image";
import { useState } from "react";

type ServiceCardImageProps = {
  src: string | null | undefined;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  fallbackLabel?: string;
};

/**
 * Optimized Next.js Image wrapper for service & treatment cards with graceful
 * fallback styling whenever photography is missing or fails to load.
 * Parent container must have `position: relative` and an explicit height/aspect.
 */
export function ServiceCardImage({
  src,
  alt,
  sizes,
  priority = false,
  className = "scmc-media-cover",
  fallbackLabel = "SMILE CARE",
}: ServiceCardImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const validSrc = src && src.trim() && failedSrc !== src ? src : null;

  if (!validSrc) {
    return (
      <div className={`scmc-media-fallback ${className}`} role="img" aria-label={alt}>
        <span>{fallbackLabel}</span>
        <small>RAS AL KHAIMAH</small>
      </div>
    );
  }

  return (
    <Image
      src={validSrc}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      loading={priority ? "eager" : "lazy"}
      className={className}
      onError={() => setFailedSrc(validSrc)}
    />
  );
}
