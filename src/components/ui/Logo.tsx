import Image from "next/image";
import { site } from "@/config/site";
import { cn } from "@/lib/cn";

/** Logo ứng dụng (public/logo.svg). */
export function Logo({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <Image
      src="/logo.svg"
      alt={site.name}
      width={size}
      height={size}
      priority
      className={cn("shrink-0 select-none", className)}
    />
  );
}
