import React from "react";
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
  const svgClass = size === "lg" ? "h-8 w-8" : size === "sm" ? "h-6 w-6" : "h-7 w-7";
  const textClass =
    size === "sm" ? "text-base" : size === "lg" ? "text-2xl" : "text-lg";

  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "inline-flex items-center justify-center shadow-sm overflow-hidden",
          light
            ? "bg-white"
            : "bg-gradient-to-br from-[#14a37f] via-[#0f765b] to-[#0b4f3d]",
          iconBox
        )}
      >
        <svg
          viewBox="0 0 64 64"
          className={svgClass}
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M32 7L51 14.2V30.8C51 42.6 42.8 52.1 32 56.2C21.2 52.1 13 42.6 13 30.8V14.2L32 7Z"
            fill={light ? "#0f765b" : "#ffffff"}
          />
          <rect
            x="28.6"
            y="18"
            width="6.8"
            height="19.5"
            rx="2.2"
            fill={light ? "#ffffff" : "#0f765b"}
          />
          <rect
            x="22.2"
            y="24.4"
            width="19.6"
            height="6.8"
            rx="2.2"
            fill={light ? "#ffffff" : "#0f765b"}
          />
          <path
            d="M21.5 42.5C24.7 39.4 28.2 38 32 38C35.8 38 39.3 39.4 42.5 42.5"
            stroke="#14a37f"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </svg>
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
