export interface AdminZone {
  id: string;
  name: string;
  isActive: boolean;
}

/** Un tarif vaut dans les deux sens : le backend range les deux zones par ordre d'identifiant */
export interface Tariff {
  id: string;
  zoneAId: string;
  zoneBId: string;
  standardPrice: number;
  economyPrice: number;
  updatedAt: string;
}