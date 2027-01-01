import {
  Building2,
  Gauge,
  History,
  Inbox,
  Mail,
  MapPinned,
  Package,
  Route,
  ScrollText,
  ShieldCheck,
  Store,
  Truck,
  UserRound,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { Role } from "@/config/roles";
import { ROUTES } from "@/config/routes";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const NAVIGATION: Record<Role, NavItem[]> = {
  CLIENT: [
    { label: "Tableau de bord", href: ROUTES.client, icon: Gauge },
    { label: "Mes livraisons", href: `${ROUTES.client}/deliveries`, icon: Package },
  ],
  MERCHANT: [
    { label: "Tableau de bord", href: ROUTES.merchant, icon: Gauge },
    { label: "Livraisons", href: `${ROUTES.merchant}/deliveries`, icon: Package },
    { label: "Mes boutiques", href: `${ROUTES.merchant}/shops`, icon: Store },
  ],
  COURIER: [
    { label: "Accueil", href: ROUTES.courier, icon: Gauge },
    { label: "Missions", href: `${ROUTES.courier}/missions`, icon: Truck },
    { label: "Tournées", href: `${ROUTES.courier}/tours`, icon: Route },
    { label: "Propositions", href: `${ROUTES.courier}/proposals`, icon: Inbox },
    { label: "Invitations", href: `${ROUTES.courier}/invitations`, icon: Mail },
    { label: "Historique", href: `${ROUTES.courier}/history`, icon: History },
    { label: "Revenus", href: `${ROUTES.courier}/earnings`, icon: Wallet },
  ],
  DELIVERY_COMPANY: [{ label: "Mes entreprises", href: ROUTES.company, icon: Building2 }],
  ADMIN: [
    { label: "Vue d'ensemble", href: ROUTES.admin, icon: Gauge },
    {
      label: "Validations",
      href: `${ROUTES.admin}/verification`,
      icon: ShieldCheck,
    },
    { label: "Livraisons", href: `${ROUTES.admin}/deliveries`, icon: Package },
    { label: "Tournées", href: `${ROUTES.admin}/tours`, icon: Route },
    {
      label: "Journal",
      href: `${ROUTES.admin}/audit-logs`,
      icon: ScrollText,
    },
    { label: "Comptes", href: `${ROUTES.admin}/users`, icon: Users },
    {
      label: "Zones et tarifs",
      href: `${ROUTES.admin}/pricing`,
      icon: MapPinned,
    },
  ],
};

export const ACCOUNT_NAV: NavItem = {
  label: "Mon compte",
  href: ROUTES.account,
  icon: UserRound,
};
