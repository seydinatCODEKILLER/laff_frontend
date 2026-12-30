import type { LucideIcon } from "lucide-react";
import { EmptyIllustration } from "./empty-illustration";

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  icon?: LucideIcon;
}

export function EmptyState({ title, description, action, icon: Icon }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed px-6 py-10 text-center">
      <EmptyIllustration>{Icon && <Icon className="size-5" aria-hidden />}</EmptyIllustration>
      <p className="mt-4 font-heading text-lg font-bold">{title}</p>
      {description && <p className="mt-1 max-w-md text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
