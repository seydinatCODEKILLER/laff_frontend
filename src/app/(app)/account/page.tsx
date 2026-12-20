import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ROLE_LABELS } from "@/config/roles";
import { requireSession } from "@/lib/auth/guards";

export const metadata: Metadata = { title: "Mon compte" };

export default async function AccountPage() {
  const user = await requireSession();
  const rows: [string, string][] = [
    ["Nom", `${user.firstName} ${user.lastName}`],
    ["Téléphone", user.phone],
    ["E-mail", user.email ?? "Non renseigné"],
    ["E-mail vérifié", user.emailVerifiedAt ? "Oui" : "Non"],
    ["Profil", ROLE_LABELS[user.role]],
  ];

  return (
    <>
      <PageHeader title="Mon compte" />
      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle>Informations</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="space-y-3 text-sm">
            {rows.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>
    </>
  );
}
