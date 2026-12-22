import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Brand } from "@/components/layout/brand";
import { buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/config/routes";

/** Itinéraires qui partent du centre du réseau (repère 800 × 800). */
const SPOKES = [
  { d: "M400 400 C 330 300, 220 260, 110 170", x: 110, y: 170 },
  { d: "M400 400 C 470 280, 600 200, 690 130", x: 690, y: 130 },
  { d: "M400 400 C 520 380, 640 500, 740 470", x: 740, y: 470 },
  { d: "M400 400 C 450 520, 560 640, 620 720", x: 620, y: 720 },
  { d: "M400 400 C 330 520, 250 600, 190 690", x: 190, y: 690 },
  { d: "M400 400 C 300 420, 150 400, 60 440", x: 60, y: 440 },
] as const;

/** Le soleil de Dakar au centre d'un réseau de livraison, en fond de page. */
function NetworkBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[50dvh] max-h-[30rem] lg:inset-y-0 lg:right-0 lg:left-auto lg:h-auto lg:max-h-none lg:w-[58%]"
    >
      <svg viewBox="0 0 800 800" className="size-full overflow-visible">
        {/* ondes du réseau */}
        {[1, 2, 3].map((n) => (
          <circle
            key={n}
            cx="400"
            cy="400"
            r="150"
            fill="none"
            stroke="var(--brand)"
            strokeWidth="2.5"
            vectorEffect="non-scaling-stroke"
            className={`net-ring net-ring-${n}`}
          />
        ))}

        {/* soleil */}
        <circle cx="400" cy="400" r="150" fill="var(--brand)" />

        {/* itinéraires */}
        {SPOKES.map(({ d }) => (
          <path
            key={d}
            d={d}
            fill="none"
            stroke="#0f1b2d"
            strokeOpacity="0.4"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="1 12"
          />
        ))}

        {/* points de livraison */}
        {SPOKES.map(({ x, y }, i) => (
          <g key={`${x}-${y}`}>
            <circle
              cx={x}
              cy={y}
              r="16"
              fill="none"
              stroke="var(--brand)"
              strokeWidth="3"
              className={`net-halo net-halo-${i + 1}`}
            />
            <circle cx={x} cy={y} r="16" fill="#fff" stroke="#0f1b2d" strokeWidth="3" />
            <rect x={x - 5} y={y - 5} width="10" height="10" rx="2" fill="#0f1b2d" />
          </g>
        ))}

        {/* livreurs en chemin */}
        {[1, 2, 3, 4, 5].map((n) => (
          <g key={n} className={`net-rider net-rider-${n}`}>
            <circle r="15" fill="#0f1b2d" opacity="0.15" />
            <circle r="7" fill="#0f1b2d" stroke="#fff" strokeWidth="2.5" />
          </g>
        ))}

        {/* centre : la marque LAFF */}
        <rect x="340" y="340" width="120" height="120" rx="34" fill="#0f1b2d" />
        <g transform="translate(352 352) scale(2.25)">
          <path
            d="M9 22 C 13 22, 13 11, 17 11 S 21 10, 23 10"
            fill="none"
            stroke="var(--brand)"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="9" cy="22" r="3" fill="var(--brand)" />
          <circle cx="23" cy="10" r="3" fill="var(--brand)" />
        </g>
      </svg>
    </div>
  );
}

export function SimpleLanding() {
  return (
    <div className="relative flex h-dvh flex-col overflow-hidden lg:h-auto lg:min-h-svh">
      <NetworkBackdrop />

      <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-4 sm:px-8 sm:py-6">
        <Brand />
        <Link href={ROUTES.login} className={buttonVariants({ variant: "ghost", size: "lg" })}>
          Se connecter
        </Link>
      </header>

      <main className="relative z-10 mx-auto flex min-h-0 w-full max-w-7xl flex-1 flex-col px-5 pb-5 sm:px-8 lg:justify-center lg:pt-6 lg:pb-10">
        <div className="lg:max-w-[50%]">
          <p className="mb-3 w-fit rounded-full border bg-background/70 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur sm:mb-6 sm:px-3.5 sm:py-1.5 sm:text-sm">
            Dakar et sa banlieue
          </p>
          <h1 className="isolate max-w-2xl font-heading text-[2.4rem] leading-[0.98] font-extrabold tracking-[-0.02em] text-balance font-stretch-94% sm:text-6xl lg:text-7xl">
            Livrer mieux,{" "}
            <span className="relative whitespace-nowrap">
              <span className="absolute inset-x-[-0.08em] bottom-[0.06em] -z-10 h-[0.4em] bg-brand" />
              ensemble
            </span>{" "}
            et à moindre coût.
          </h1>
          <p className="mt-4 max-w-lg text-base text-pretty text-muted-foreground sm:mt-6 sm:text-lg [@media(max-height:720px)]:hidden">
            Boutiques, livreurs indépendants et entreprises de livraison partagent un même réseau.
            Les commandes compatibles voyagent ensemble, pour livrer plus vite et moins cher.
          </p>
          <div className="mt-5 flex flex-wrap gap-3 sm:mt-9">
            <Link
              href={ROUTES.register}
              className={buttonVariants({ variant: "brand", size: "xl" })}
            >
              Créer un compte
              <ArrowRight aria-hidden="true" />
            </Link>
            <Link
              href={ROUTES.login}
              className={buttonVariants({ variant: "outline", size: "xl" })}
            >
              Se connecter
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}