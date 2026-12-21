import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { EmailVerificationCard } from "@/features/auth";
import { AvatarUploader, ProfileForm } from "@/features/users";
import { requireSession } from "@/lib/auth/guards";

export const metadata: Metadata = { title: "Mon compte" };

export default async function AccountPage() {
  const user = await requireSession();

  return (
    <>
      <PageHeader
        title="Mon compte"
        description="Gérez vos informations et la sécurité de votre compte."
      />
      <div className="grid max-w-2xl gap-6">
        <AvatarUploader user={user} />
        <ProfileForm user={user} />
        <EmailVerificationCard
          key={user.email ?? "none"}
          email={user.email}
          verified={Boolean(user.emailVerifiedAt)}
        />
      </div>
    </>
  );
}
