import { redirect } from "next/navigation";
import { ROLE_HOME } from "@/config/routes";
import { getSession } from "@/lib/auth/session";
import { SimpleLanding } from "./_components/SimpleLanding";

export default async function HomePage() {
  const session = await getSession();
  if (session) redirect(ROLE_HOME[session.role]);

  return <SimpleLanding />;
}