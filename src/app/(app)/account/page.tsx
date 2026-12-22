import type { Metadata } from "next";
import { SettingsSection } from "@/components/shared/settings-section";
import { EmailVerificationCard } from "@/features/auth";
import { AccountHeader, ProfileForm } from "@/features/users";
import { requireSession } from "@/lib/auth/guards";

export const metadata: Metadata = { title: "Mon compte" };

export default async function AccountPage() {
  const user = await requireSession();

  return (
    <div className="mx-auto max-w-3xl">
      <AccountHeader user={user} />

      <div className="mt-10 divide-y border-t">
        <SettingsSection
          title="Informations personnelles"
          description="Votre nom et votre adresse e-mail. Le téléphone et le profil ne se modifient pas."
        >
          <ProfileForm user={user} />
        </SettingsSection>

        <SettingsSection
          title="Vérification de l'e-mail"
          description="Une adresse vérifiée permet de réinitialiser votre mot de passe et de recevoir les notifications."
        >
          <EmailVerificationCard
            key={user.email ?? "none"}
            email={user.email}
            verified={Boolean(user.emailVerifiedAt)}
          />
        </SettingsSection>
      </div>
    </div>
  );
}
