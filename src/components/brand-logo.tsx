import React from "react";
import { ShieldPlus } from "lucide-react";
import { cn } from "@/lib/utils";

export function BrandLogo({
  size = "md",
  light = false,
  className,
}: {
  size?: "sm" | "md" | "lg";
  light?: boolean;
  className?: string;
}) {
  const iconBox =
    size === "sm"
      ? "h-8 w-8 rounded-lg"
      : size === "lg"
      ? "h-11 w-11 rounded-xl"
      : "h-9 w-9 rounded-xl";
  const textClass =
    size === "sm" ? "text-base" : size === "lg" ? "text-2xl" : "text-lg";

  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "inline-flex items-center justify-center shadow-sm",
          light
            ? "bg-white text-brand-700"
            : "bg-gradient-to-br from-brand-600 to-brand-800 text-white",
          iconBox
        )}
      >
        <ShieldPlus className={size === "lg" ? "h-6 w-6" : "h-5 w-5"} />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-bold tracking-tight",
            light ? "text-white" : "text-slate-900",
            textClass
          )}
        >
          Pharma<span className={light ? "text-brand-200" : "text-brand-700"}>Setu</span>
        </span>
        <span
          className={cn(
            "text-[10px] font-medium uppercase tracking-wider mt-0.5",
            light ? "text-brand-200" : "text-slate-500"
          )}
        >
          UP Pharmacy Portal
        </span>
      </span>
    </span>
  );
}
