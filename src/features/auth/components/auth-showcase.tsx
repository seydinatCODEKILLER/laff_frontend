import Link from "next/link";
import { DakarScene } from "@/components/brand/dakar-scene";
import { Brand } from "@/components/layout/brand";
import { ROUTES } from "@/config/routes";

export function AuthShowcase({ className }: { className?: string }) {
  return (
    <aside
      className={`relative flex-col overflow-hidden bg-[#0f1b2d] p-10 text-white xl:p-14 ${className ?? ""}`}
    >
      <DakarScene className="pointer-events-none absolute inset-x-0 bottom-0 h-auto w-full" />

      <Link
        href={ROUTES.home}
        aria-label="LAFF, accueil"
        className="relative z-10 w-fit rounded-lg"
      >
        <Brand />
      </Link>

      <p className="relative z-10 mt-10 max-w-sm font-heading text-4xl leading-[1.02] font-bold tracking-tight text-balance font-stretch-94% xl:text-5xl">
        Livrer mieux, ensemble et à moindre coût.
      </p>
    </aside>
  );
}
