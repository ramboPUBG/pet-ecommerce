"use client";

import Image, { type ImageProps } from "next/image";
import { useEffect, useState } from "react";

interface SafeImageProps extends Omit<ImageProps, "src"> {
  src?: string | null;
  fallbackSrc?: string;
}

const normalizeSrc = (src: string | null | undefined, fallbackSrc: string): string => {
  if (typeof src !== "string") {
    return fallbackSrc;
  }

  const trimmed = src.trim();
  return trimmed.length > 0 ? trimmed : fallbackSrc;
};

export default function SafeImage({
  src,
  fallbackSrc = "/logo.png",
  onError,
  alt,
  ...rest
}: SafeImageProps) {
  const resolvedSrc = normalizeSrc(src, fallbackSrc);
  const [currentSrc, setCurrentSrc] = useState(resolvedSrc);

  useEffect(() => {
    setCurrentSrc(resolvedSrc);
  }, [resolvedSrc]);

  return (
    <Image
      {...rest}
      src={currentSrc}
      alt={alt}
      onError={(event) => {
        if (currentSrc !== fallbackSrc) {
          setCurrentSrc(fallbackSrc);
        }
        onError?.(event);
      }}
    />
  );
}

