import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

/** Bề mặt kính mờ (vibrancy) như thanh điều hướng của Apple. */
export function Glass({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "bg-glass backdrop-blur-2xl backdrop-saturate-[1.8] border-hairline",
        className,
      )}
      {...props}
    />
  );
}
