import { KeyRound } from "lucide-react";

export function DeliveryCodeCard({ code }: { code: string }) {
  return (
    <section className="rounded-3xl bg-brand p-6 text-center text-brand-foreground">
      <p className="flex items-center justify-center gap-2 text-sm font-medium">
        <KeyRound className="size-4" aria-hidden />
        Votre code de réception
      </p>
      <p role="img" aria-label={`Code ${code.split("").join(" ")}`} className="mt-4 flex justify-center gap-2">
        {code.split("").map((digit, index) => (
          <span
            key={index}
            className="flex h-16 w-14 items-center justify-center rounded-2xl bg-card font-mono text-3xl font-bold text-card-foreground"
          >
            {digit}
          </span>
        ))}
      </p>
      <p className="mt-4 text-sm">
        Donnez ce code au livreur uniquement quand vous avez votre colis en main. Sans lui, la
        livraison ne peut pas être validée.
      </p>
    </section>
  );
}