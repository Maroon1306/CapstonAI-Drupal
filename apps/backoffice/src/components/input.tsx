import { forwardRef, useId, type InputHTMLAttributes } from "react";
import { cn } from "../lib/cn";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  function Input({ label, error, className, id, ...rest }, ref) {
    const generatedId = useId();
    const inputId = id ?? rest.name ?? generatedId;
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="text-sm font-medium text-capston-black"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={cn(
            "w-full rounded-md border-2 border-capston-black bg-offwhite px-3 py-2 text-sm shadow-capston-3d-xs outline-none transition-shadow placeholder:text-capston-black/40 focus:shadow-capston-3d-sm",
            error && "border-cpink-500",
            className,
          )}
          {...rest}
        />
        {error && (
          <span className="text-xs text-cpink-600">{error}</span>
        )}
      </div>
    );
  },
);
