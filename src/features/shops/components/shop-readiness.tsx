import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";

type StepState = "done" | "current" | "todo" | "blocked";

interface Step {
  title: string;
  detail: string;
  state: StepState;
  href?: string;
}

interface ShopReadinessProps {
  status: "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";
  pickupPointCount?: number;
  /** Connu seulement du propriétaire : l'étape est masquée sinon */
  documentCount?: number;
  links?: { pickupPoint?: string; documents?: string; validation?: string };
  reviewReason?: string | null;
  className?: string;
}

function buildSteps({
  status,
  pickupPointCount,
  documentCount,
  links,
  reviewReason,
}: ShopReadinessProps): Step[] {
  const steps: Step[] = [
    { title: "Boutique créée", detail: "Nom et téléphone enregistrés.", state: "done" },
  ];

  if (pickupPointCount !== undefined) {
    const done = pickupPointCount > 0;
    steps.push({
      title: "Point de collecte",
      detail: done
        ? `${pickupPointCount} adresse${pickupPointCount > 1 ? "s" : ""} où le livreur récupère les colis.`
        : "Indiquez où le livreur récupère les colis.",
      state: done ? "done" : "todo",
      href: done ? undefined : links?.pickupPoint,
    });
  }

  if (documentCount !== undefined) {
    const done = documentCount > 0;
    steps.push({
      title: "Documents",
      detail: done
        ? `${documentCount} document${documentCount > 1 ? "s" : ""} envoyé${documentCount > 1 ? "s" : ""}.`
        : "Envoyez une pièce d'identité ou un registre de commerce.",
      state: done ? "done" : "todo",
      href: done ? undefined : links?.documents,
    });
  }

  const validation: Record<ShopReadinessProps["status"], Pick<Step, "detail" | "state">> = {
    APPROVED: { detail: "Votre boutique est validée.", state: "done" },
    PENDING: { detail: "LAFF examine votre dossier.", state: "todo" },
    REJECTED: {
      detail: reviewReason
        ? `Refusé : ${reviewReason}`
        : "Dossier refusé. Corrigez-le et renvoyez-le.",
      state: "blocked",
    },
    SUSPENDED: {
      detail: reviewReason ? `Suspendue : ${reviewReason}` : "Boutique suspendue. Contactez LAFF.",
      state: "blocked",
    },
  };
  steps.push({
    title: "Validation par LAFF",
    ...validation[status],
    href: validation[status].state === "done" ? undefined : links?.validation,
  });

  // La première étape à faire devient « en cours »
  const first = steps.findIndex((s) => s.state === "todo");
  if (first !== -1) steps[first] = { ...steps[first], state: "current" };
  return steps;
}

function Marker({ state }: { state: StepState }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full border-2",
        state === "done" &&
          "border-sidebar-primary bg-sidebar-primary text-sidebar-primary-foreground",
        state === "current" && "border-sidebar-primary bg-sidebar",
        state === "todo" && "border-white/25 bg-sidebar",
        state === "blocked" && "border-destructive bg-destructive text-white",
      )}
    >
      {state === "done" && <Check className="size-4" strokeWidth={3} />}
      {state === "blocked" && <X className="size-4" strokeWidth={3} />}
      {state === "current" && <span className="size-2.5 rounded-full bg-sidebar-primary" />}
    </span>
  );
}

const STATE_LABEL: Record<StepState, string> = {
  done: "Terminé",
  current: "À faire",
  todo: "À venir",
  blocked: "Bloqué",
};

/** Mise en service : ce qu'il reste à faire avant la première livraison */
export function ShopReadiness(props: ShopReadinessProps) {
  const steps = buildSteps(props);
  const doneCount = steps.filter((s) => s.state === "done").length;
  const ready = doneCount === steps.length;
  const blocked = steps.some((s) => s.state === "blocked");

  return (
    <aside
      aria-labelledby="readiness-title"
      className={cn("rounded-2xl bg-sidebar p-6 text-sidebar-foreground", props.className)}
    >
      <h2 id="readiness-title" className="font-heading text-xl font-bold tracking-tight">
        {ready ? "Prête à livrer" : blocked ? "Action requise" : "Mise en service"}
      </h2>
      <p className="mt-1 text-sm text-sidebar-foreground/70">
        {ready
          ? "Votre boutique peut créer des livraisons."
          : blocked
            ? "Une étape bloque vos livraisons."
            : `${steps.length - doneCount} étape${steps.length - doneCount > 1 ? "s" : ""} avant votre première livraison.`}
      </p>

      <div
        className="mt-5 flex gap-1.5"
        role="img"
        aria-label={`${doneCount} étapes terminées sur ${steps.length}`}
      >
        {steps.map((step, i) => (
          <span
            key={step.title}
            className={cn(
              "h-1 flex-1 rounded-full",
              i < doneCount ? "bg-sidebar-primary" : "bg-white/15",
            )}
          />
        ))}
      </div>

      <ol className="mt-6">
        {steps.map((step, i) => {
          const content = (
            <>
              <span className="flex items-baseline justify-between gap-3">
                <span className="font-medium">{step.title}</span>
                <span
                  className={cn(
                    "text-xs",
                    step.state === "blocked"
                      ? "text-destructive-foreground"
                      : "text-sidebar-foreground/55",
                  )}
                >
                  {STATE_LABEL[step.state]}
                </span>
              </span>
              <span className="mt-0.5 block text-sm text-sidebar-foreground/70 line-clamp-4">{step.detail}</span>
            </>
          );
          return (
            <li key={step.title} className="relative flex gap-4 pb-6 last:pb-0">
              {i < steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute top-7 bottom-0 left-3.5 w-0.5 -translate-x-1/2",
                    step.state === "done" ? "bg-sidebar-primary" : "bg-white/15",
                  )}
                />
              )}
              <Marker state={step.state} />
              {step.href ? (
                <Link
                  href={step.href}
                  className="min-w-0 flex-1 rounded-md outline-none hover:underline focus-visible:ring-2 focus-visible:ring-sidebar-ring"
                >
                  {content}
                </Link>
              ) : (
                <div className="min-w-0 flex-1">{content}</div>
              )}
            </li>
          );
        })}
      </ol>
    </aside>
  );
}
