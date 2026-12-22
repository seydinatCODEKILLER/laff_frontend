import { cn } from "@/lib/utils";

interface ShopPanelProps {
  title: string;
  description?: string;
  className?: string;
  children: React.ReactNode;
}

/** Bloc de contenu de la page boutique : le titre est dans le bloc, au-dessus des champs */
export function ShopPanel({ title, description, className, children }: ShopPanelProps) {
  return (
    <section className={cn("rounded-2xl bg-card p-6 ring-1 ring-foreground/10 sm:p-8", className)}>
      <h2 className="font-heading text-xl font-bold tracking-tight">{title}</h2>
      {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}