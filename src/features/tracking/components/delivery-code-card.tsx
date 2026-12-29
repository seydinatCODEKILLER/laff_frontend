import { KeyRound } from "lucide-react";

export function DeliveryCodeCard({ code }: { code: string }) {
  return (
    <section className="rounded-2xl bg-brand p-5 text-brand-foreground">
      <p className="flex items-center gap-2 text-sm font-medium">
        <KeyRound className="size-4" aria-hidden />
        Votre code de réception
      </p>
      <p
        aria-label={`Code ${code.split("").join(" ")}`}
        className="mt-2 font-mono text-5xl font-bold tracking-[0.25em]"
      >
        {code}
      </p>
      <p className="mt-3 text-sm">
        Donnez ce code au livreur uniquement quand vous avez votre colis en main. Sans lui, la
        livraison ne peut pas être validée.
      </p>
    </section>
  );
}
