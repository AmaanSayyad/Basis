import Image from "next/image";
import { cn } from "@/lib/utils";

/** Canonical Basis “B” mark — use for brand chrome (not network/partner logos). */
export function BasisLogo({
  size = 24,
  className,
  alt = "Basis",
}: {
  size?: number;
  className?: string;
  alt?: string;
}) {
  return (
    <Image
      src="/logos/basis.svg"
      alt={alt}
      width={size}
      height={size}
      className={cn("rounded-[22%] object-cover", className)}
      unoptimized
      priority={size >= 22}
    />
  );
}
