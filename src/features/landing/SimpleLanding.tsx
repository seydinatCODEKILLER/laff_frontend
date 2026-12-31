import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Brand } from "@/components/layout/brand";
import { buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/config/routes";
import { DeliveryScene } from "./delivery-scene";

export function SimpleLanding() {
  return (
    <div className="relative flex h-dvh flex-col overflow-hidden lg:h-auto lg:min-h-svh">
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
        <div className="mt-4 min-h-0 flex-1 lg:absolute lg:top-1/2 lg:right-4 lg:mt-0 lg:w-[50%] lg:flex-none lg:-translate-y-1/2">
          <DeliveryScene />
        </div>
      </main>
    </div>
  );
}
