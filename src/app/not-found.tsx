/* eslint-disable react/no-unescaped-entities */
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-3xl font-semibold">Page introuvable</h1>
      <p className="text-muted-foreground">Cette page n'existe pas ou a été déplacée.</p>
      <Link href="/" className={buttonVariants()}>
        Retour à l'accueil
      </Link>
    </main>
  );
}