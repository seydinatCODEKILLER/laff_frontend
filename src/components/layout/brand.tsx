import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={cn("size-8 shrink-0", className)}
    >
      <rect width="32" height="32" rx="9" fill="var(--brand)" />
      <path
        d="M9 22 C 13 22, 13 11, 17 11 S 21 10, 23 10"
        fill="none"
        stroke="var(--brand-foreground)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="9" cy="22" r="3" fill="var(--brand-foreground)" />
      <circle cx="23" cy="10" r="3" fill="var(--brand-foreground)" />
    </svg>
  );
}

export function Brand({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <BrandMark />
      <span className="font-heading text-xl font-extrabold tracking-tight">LAFF</span>
    </span>
  );
}