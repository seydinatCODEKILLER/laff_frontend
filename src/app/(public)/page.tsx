import Link from "next/link";
import { redirect } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { ROLE_HOME, ROUTES } from "@/config/routes";
import { getSession } from "@/lib/auth/session";

export default async function HomePage() {
  const session = await getSession();
  if (session) redirect(ROLE_HOME[session.role]);

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 p-6 text-center">
      <h1 className="text-5xl font-bold tracking-tight">LAFF</h1>
      <p className="max-w-md text-lg text-muted-foreground">
        Livrer mieux, ensemble et à moindre coût.
      </p>
      <div className="flex gap-3">
        <Link href={ROUTES.login} className={buttonVariants()}>
          Se connecter
        </Link>
        <Link href={ROUTES.register} className={buttonVariants({ variant: "outline" })}>
          Créer un compte
        </Link>
      </div>
    </main>
  );
}
