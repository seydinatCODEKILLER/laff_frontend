import Link from "next/link";
import { Brand } from "@/components/layout/brand";
import { buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/config/routes";

const ROUTE_PATH = "M0 200 C 200 200, 260 60, 480 90 S 760 200, 960 120 S 1100 40, 1200 50";

export function SimpleLanding() {
  return (
    <div className="relative flex min-h-svh flex-col overflow-hidden">
      <header className="mx-auto w-full max-w-6xl px-5 py-6 sm:px-8">
        <Brand />
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 items-center px-5 pb-40 sm:px-8 sm:pb-48">
        <div>
          <h1 className="max-w-3xl font-heading text-[2.9rem] leading-[0.98] font-extrabold tracking-[-0.02em] text-balance font-stretch-94% sm:text-7xl lg:text-8xl">
            Livrer mieux, ensemble et à moindre coût.
          </h1>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              href={ROUTES.register}
              className={buttonVariants({ variant: "brand", size: "xl" })}
            >
              Créer un compte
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

      {/* Trajet décoratif : un livreur parcourt la ligne (animation coupée si mouvement réduit) */}
      <svg
        viewBox="0 0 1200 240"
        preserveAspectRatio="xMidYMax slice"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-44 w-full sm:h-56"
      >
        <path
          d={ROUTE_PATH}
          fill="none"
          stroke="var(--brand)"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray="1 12"
        />
        <g className="route-rider-wide">
          <circle r="18" fill="var(--brand)" opacity="0.3" />
          <circle r="10" fill="var(--brand)" stroke="var(--background)" strokeWidth="3" />
        </g>
      </svg>
    </div>
  );
}
