export function Logo() {
  return (
    <span className="flex items-center gap-2 font-bold tracking-tight text-lg">
      <svg viewBox="0 0 32 32" className="size-7" aria-hidden>
        <path
          d="M4 11V4h7M21 4h7v7M28 21v7h-7M11 28H4v-7"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
        />
        <circle cx="16" cy="16" r="4.5" fill="var(--color-accent)" />
      </svg>
      FrameRent
    </span>
  );
}
