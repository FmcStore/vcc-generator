import type { BrandId } from "@/lib/generator";
import { IconCard } from "./icons";

export function BrandLogo({ id, size = 16 }: { id: BrandId; size?: number }) {
  if (id === "mastercard") {
    return (
      <svg width={1.55 * size} height={size} viewBox="6 3 36 26" aria-hidden="true">
        <circle cx="18" cy="16" r="11" fill="#ff5f00" opacity="0.95" />
        <circle cx="30" cy="16" r="11" fill="#ffb02e" opacity="0.9" />
        <path d="M24 7.6a11 11 0 0 1 0 16.8 11 11 0 0 1 0-16.8Z" fill="#ff7d1f" opacity="0.85" />
      </svg>
    );
  }
  if (id === "visa") {
    return (
      <svg width={1.55 * size} height={size} viewBox="0 0 52 32" aria-hidden="true">
        <text
          x="26"
          y="23"
          textAnchor="middle"
          fontSize="19"
          fontStyle="italic"
          fontWeight="800"
          letterSpacing="0.5"
          fill="currentColor"
        >
          VISA
        </text>
      </svg>
    );
  }
  if (id === "amex") {
    return (
      <svg width={1.15 * size} height={size} viewBox="0 0 36 32" aria-hidden="true">
        <rect x="1" y="4" width="34" height="24" rx="4.5" fill="currentColor" opacity="0.92" />
        <text x="18" y="21" textAnchor="middle" fontSize="10.5" fontWeight="800" letterSpacing="0.4" fill="#08080b">
          AMEX
        </text>
      </svg>
    );
  }
  return <IconCard size={size} />;
}
