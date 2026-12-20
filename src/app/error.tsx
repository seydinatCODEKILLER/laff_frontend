"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-3xl font-semibold">Un problème est survenu</h1>
      <p className="max-w-md text-muted-foreground">
        Le serveur est peut-être momentanément injoignable. Réessayez dans un instant.
      </p>
      <Button onClick={reset}>Réessayer</Button>
    </main>
  );
}
