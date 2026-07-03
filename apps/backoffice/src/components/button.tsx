import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "../lib/cn";

type Variant = "primary" | "secondary" | "ghost";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  children: ReactNode;
}

const variantClasses: Record<Variant, string> = {
  primary:
    "bg-cream-200 text-capston-black border-2 border-capston-black shadow-capston-3d-sm hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-capston-3d active:translate-x-[1px] active:translate-y-[1px] active:shadow-none",
  secondary:
    "bg-offwhite text-capston-black border-2 border-capston-black shadow-capston-3d-sm hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-capston-3d active:translate-x-[1px] active:translate-y-[1px] active:shadow-none",
  ghost:
    "bg-transparent text-capston-black hover:bg-cream-100 border-2 border-transparent",
};

export function Button({
  variant = "primary",
  className,
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none disabled:hover:translate-x-0 disabled:hover:translate-y-0 disabled:hover:shadow-none",
        variantClasses[variant],
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
