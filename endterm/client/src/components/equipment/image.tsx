import { useState } from "react";
import { cn } from "@/utils/cn";

interface Props {
  src: string;
  alt: string;
  className?: string;
}

export function EquipmentImage({ src, alt, className }: Props) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={cn("absolute inset-0 grid place-items-center text-neutral-700", className)}
        aria-label={alt}
        role="img"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-12"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          aria-hidden
        >
          <rect x="3" y="7" width="18" height="13" rx="2" />
          <circle cx="12" cy="13.5" r="3.5" />
          <path d="M8 7l1.5-3h5L16 7" />
        </svg>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={cn("absolute inset-0 size-full object-contain", className)}
    />
  );
}
