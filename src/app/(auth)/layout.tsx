import { redirectIfAuthenticated } from "@/lib/auth/guards";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  await redirectIfAuthenticated();
  return (
    <main className="flex min-h-svh items-center justify-center bg-muted/40 p-4">
      <div className="w-full max-w-md py-8">{children}</div>
    </main>
  );
}
