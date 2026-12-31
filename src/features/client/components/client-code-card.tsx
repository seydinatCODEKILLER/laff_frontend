import { KeyRound } from "lucide-react";

/** Code de réception : à donner au livreur, colis en main. */
export function ClientCodeCard({ code }: { code: string }) {
  return (
    <section className="rounded-3xl bg-brand p-5 text-brand-foreground">
      <p className="flex items-center gap-2 text-sm font-medium">
        <KeyRound className="size-4" aria-hidden />
        Votre code de réception
      </p>
      <p className="sr-only">Code {code.split("").join(" ")}</p>
      <div aria-hidden className="mt-3 flex gap-2">
        {code.split("").map((char, index) => (
          <span
            key={index}
            className="flex h-16 max-w-14 flex-1 items-center justify-center rounded-2xl bg-card font-mono text-4xl font-bold text-card-foreground"
          >
            {char}
          </span>
        ))}
      </div>
      <p className="mt-3 text-sm">
        Donnez ce code au livreur uniquement quand vous avez votre colis en main. Sans lui, la
        livraison ne peut pas être validée.
      </p>
    </section>
  );
}
