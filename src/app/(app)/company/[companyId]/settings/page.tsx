import { Building2, ChevronRight, FileText, MapPin, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { VerificationBadge } from "@/components/shared/verification-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ROUTES } from "@/config/routes";
import { CompanyForm } from "@/features/company/components/company-form";
import { getCompany, getTeam } from "@/features/company/server";

export const metadata: Metadata = { title: "Informations" };

export default async function CompanySettingsPage({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = await params;
  const [company, team] = await Promise.all([getCompany(companyId), getTeam(companyId)]);
  const base = `${ROUTES.company}/${companyId}`;
  const zones = company.zones ?? [];
  const since = new Date(company.createdAt).toLocaleDateString("fr-FR", {
    month: "long",
    year: "numeric",
  });
  const details = [
    {
      icon: Users,
      label: "Équipe",
      value: `${team.length} livreur${team.length > 1 ? "s" : ""}`,
      href: `${base}/team`,
    },
    {
      icon: MapPin,
      label: "Zones de collecte",
      value: zones.map((zone) => zone.name).join(", ") || "Aucune zone choisie",
      href: `${base}/zones`,
    },
    { icon: FileText, label: "Documents", value: "Voir mon dossier", href: `${base}/documents` },
  ];

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[18rem_1fr]">
      <aside className="flex flex-col items-center rounded-3xl bg-sidebar p-6 text-center text-sidebar-foreground">
        <Avatar className="size-20 rounded-2xl after:rounded-2xl">
          {company.logoUrl && (
            <AvatarImage src={company.logoUrl} alt="" className="rounded-2xl object-cover" />
          )}
          <AvatarFallback className="rounded-2xl bg-brand text-brand-foreground">
            <Building2 className="size-8" aria-hidden />
          </AvatarFallback>
        </Avatar>
        <p className="mt-4 font-heading text-xl font-bold wrap-break-word">{company.name}</p>
        <p className="mb-4 text-sm text-sidebar-foreground/70">{company.phone}</p>
        <div className="rounded-full bg-card">
          <VerificationBadge status={company.status} />
        </div>
        <p className="mt-5 w-full border-t border-sidebar-foreground/10 pt-4 text-xs text-sidebar-foreground/60">
          Créée en {since}
        </p>
      </aside>

      <div className="max-w-xl space-y-5">
        <section className="rounded-3xl bg-card p-5 shadow-sm shadow-foreground/5 sm:p-6">
          <h2 className="font-heading text-lg font-bold">Coordonnées</h2>
          <p className="mt-1 mb-5 text-sm text-muted-foreground">
            Le nom et le numéro de votre société.
          </p>
          <CompanyForm company={company} />
        </section>

        <ul className="divide-y divide-foreground/5 overflow-hidden rounded-3xl bg-card shadow-sm shadow-foreground/5">
          {details.map(({ icon: Icon, label, value, href }) => (
            <li key={label}>
              <Link
                href={href}
                className="flex items-center gap-4 p-4 outline-none transition-colors hover:bg-muted/50 focus-visible:bg-muted sm:px-6"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand">
                  <Icon className="size-4" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs text-muted-foreground">{label}</span>
                  <span className="block font-medium">{value}</span>
                </span>
                <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}