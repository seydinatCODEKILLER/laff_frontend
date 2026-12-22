import Link from "next/link";
import { Brand } from "@/components/layout/brand";
import { ROUTES } from "@/config/routes";
import { AuthShowcase } from "@/features/auth/components/auth-showcase";
import { redirectIfAuthenticated } from "@/lib/auth/guards";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  await redirectIfAuthenticated();
  return (
    <div className="grid min-h-svh lg:grid-cols-[1.05fr_1fr]">
      <AuthShowcase className="hidden lg:sticky lg:top-0 lg:flex lg:h-svh" />
      <main className="flex flex-col px-5 py-6 sm:px-10">
        <Link href={ROUTES.home} aria-label="LAFF, accueil" className="w-fit rounded-lg lg:hidden">
          <Brand />
        </Link>
        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </main>
    </div>
  );
}
