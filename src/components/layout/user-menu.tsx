"use client";

import { useQueryClient } from "@tanstack/react-query";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ROLE_LABELS } from "@/config/roles";
import { ROUTES } from "@/config/routes";
import { browserApi } from "@/lib/api/browser";
import type { SessionUser } from "@/lib/auth/types";

export function UserMenu({ user }: { user: SessionUser }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [pending, setPending] = useState(false);
  const initials = `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}`.toUpperCase();

  async function logout() {
    setPending(true);
    try {
      await browserApi.post("/auth/logout");
    } catch {
    } finally {
      queryClient.clear();
      router.replace(ROUTES.login);
      router.refresh();
    }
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
      <Button variant="outline" size="sm" className="w-full" onClick={logout} disabled={pending}>
        <LogOut className="size-4" aria-hidden />
        {pending ? "Déconnexion…" : "Se déconnecter"}
      </Button>
    </div>
  );
}
