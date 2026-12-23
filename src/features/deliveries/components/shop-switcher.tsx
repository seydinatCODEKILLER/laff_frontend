"use client";

import { Store } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ShopSwitcherProps {
  shops: { id: string; name: string }[];
  shopId: string;
  /** Page vers laquelle on bascule : /merchant/deliveries ou /merchant/deliveries/new */
  basePath: string;
}

/** Choix de la boutique, affiché seulement quand le commerçant en a plusieurs */
export function ShopSwitcher({ shops, shopId, basePath }: ShopSwitcherProps) {
  const router = useRouter();
  if (shops.length < 2) return null;
  const items = shops.map((shop) => ({ value: shop.id, label: shop.name }));

  return (
    <Select
      items={items}
      value={shopId}
      onValueChange={(value) => value && router.push(`${basePath}?shop=${value}`)}
    >
      <SelectTrigger aria-label="Boutique" className="w-56">
        <Store className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
