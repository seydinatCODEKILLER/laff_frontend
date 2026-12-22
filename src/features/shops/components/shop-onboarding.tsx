import { NewShopButton } from "./new-shop-dialog";

const STEPS = [
  {
    title: "Créez la boutique",
    description: "Le nom et le téléphone de votre commerce suffisent pour démarrer.",
  },
  {
    title: "Personnalisez-la",
    description: "Ajoutez votre logo pour être reconnu de vos clients.",
  },
  {
    title: "Définissez un point de collecte",
    description: "L'adresse d'où partiront vos colis, rattachée à une zone de livraison.",
  },
] as const;

export function ShopOnboarding() {
  return (
    <div className="mx-auto max-w-xl py-6 sm:py-12">
      <div className="relative overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
        <div className="relative z-10 p-6 pb-32 sm:p-10 sm:pb-40">
          <h1 className="text-2xl font-semibold tracking-tight">Créez votre première boutique</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Trois étapes rapides, puis LAFF valide votre boutique pour vos premières livraisons.
          </p>

          <ol className="mt-8 space-y-6">
            {STEPS.map((step, index) => (
              <li key={step.title} className="relative flex gap-4">
                {index < STEPS.length - 1 && (
                  <span
                    aria-hidden
                    className="absolute top-8 -bottom-6 left-3.25 border-l-2 border-dashed border-brand/70"
                  />
                )}
                <span
                  className={
                    index === 0
                      ? "flex size-7 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-semibold text-brand-foreground"
                      : "flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-muted-foreground"
                  }
                >
                  {index + 1}
                </span>
                <div className="min-w-0 pt-0.5">
                  <p className="text-sm font-medium">{step.title}</p>
                  <p className="mt-0.5 text-sm text-muted-foreground">{step.description}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <NewShopButton variant="brand">Créer ma boutique</NewShopButton>
            <p className="text-xs text-muted-foreground">Vérification LAFF avant activation.</p>
          </div>
        </div>

        {/* Trajet décoratif : le motif signature de la page d'accueil */}
        <svg
          viewBox="0 0 1200 240"
          preserveAspectRatio="xMidYMax slice"
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-32 w-full sm:h-40"
        >
          <path
            d="M0 200 C 200 200, 260 60, 480 90 S 760 200, 960 120 S 1100 40, 1200 50"
            fill="none"
            stroke="var(--brand)"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray="1 12"
          />
          <g className="route-rider-wide">
            <circle r="18" fill="var(--brand)" opacity="0.3" />
            <circle r="10" fill="var(--brand)" stroke="var(--card)" strokeWidth="3" />
          </g>
        </svg>
      </div>
    </div>
  );
}
