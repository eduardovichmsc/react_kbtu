import type { ComponentProps } from "react";
import { cn } from "@/utils/cn";
import { Spinner } from "./spinner";

const VARIANTS = {
  primary: "bg-accent text-neutral-950 hover:bg-[#ff7a55] font-medium",
  secondary: "bg-neutral-900 text-white border border-neutral-800 hover:border-neutral-600",
  ghost: "text-neutral-300 hover:text-white hover:bg-neutral-900",
  danger: "bg-red-500/10 text-red-300 border border-red-500/30 hover:bg-red-500/20",
};

const SIZES = {
  sm: "h-9 px-3 text-sm",
  md: "h-11 px-5",
};

interface Props extends ComponentProps<"button"> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md";
  loading?: boolean;
}

export function Button(props: Props) {
  const {
    variant = "primary",
    size = "md",
    loading,
    disabled,
    className,
    children,
    ...rest
  } = props;

  return (
    <button
      type="button"
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full transition-colors cursor-pointer",
        "disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap",
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...rest}
    >
      {loading && <Spinner className="size-4" />}
      {children}
    </button>
  );
}
