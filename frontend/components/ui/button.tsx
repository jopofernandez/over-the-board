import * as React from "react";
import { cn } from "@/lib/utils";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "outline";
};

export function Button({ className, variant = "default", ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60",
        variant === "default" && "bg-brand-600 text-white hover:bg-brand-500",
        variant === "outline" && "border border-slate-300 bg-white hover:bg-slate-100",
        className
      )}
      {...props}
    />
  );
}
