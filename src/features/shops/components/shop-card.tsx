import { Store } from "lucide-react";
import Link from "next/link";
import { VerificationBadge } from "@/components/shared/verification-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { ROUTES } from "@/config/routes";
import type { Shop } from "../types";

export function ShopCard({ shop }: { shop: Shop }) {
  return (
    <Link
      href={`${ROUTES.merchant}/shops/${shop.id}`}
      className="block rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Card className="h-full transition-colors hover:border-primary">
        <CardContent className="flex items-center gap-4">
          <Avatar className="size-14">
            {shop.logoUrl && <AvatarImage src={shop.logoUrl} alt="" />}
            <AvatarFallback>
              <Store className="size-5" aria-hidden />
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 space-y-1">
            <p className="truncate font-medium">{shop.name}</p>
            <p className="truncate text-sm text-muted-foreground">{shop.phone}</p>
            <VerificationBadge status={shop.status} />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
