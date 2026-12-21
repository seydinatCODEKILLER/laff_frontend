"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ROLE_LABELS } from "@/config/roles";
import { ROUTES } from "@/config/routes";
import type { SessionUser } from "@/lib/auth/types";
import { useLogout } from "@/features/auth/queries";

export function UserMenu({ user }: { user: SessionUser }) {
  const router = useRouter();
  const logout = useLogout();
  const initials = `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}`.toUpperCase();

  function onLogout() {
    logout.mutate(undefined, {
      onSettled: () => {
        router.replace(ROUTES.login);
        router.refresh();
      },
    });
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <Avatar>
          {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt="" />}
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">
            {user.firstName} {user.lastName}
          </p>
          <p className="truncate text-xs text-muted-foreground">{ROLE_LABELS[user.role]}</p>
        </div>
      </div>
      <Button
        variant="outline"
        size="sm"
        className="w-full"
        onClick={onLogout}
        disabled={logout.isPending}
      >
        <LogOut className="size-4" aria-hidden />
        {logout.isPending ? "Déconnexion…" : "Se déconnecter"}
      </Button>
    </div>
  );
}
