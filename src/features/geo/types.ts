/** Une adresse géolocalisée renvoyée par la recherche (Nominatim derrière l'API maison) */
export interface GeoPlace {
  id: string;
  /** Libellé court : « Rue de Fann », « Marché HLM »… */
  label: string;
  /** Contexte : « Fann, Dakar » */
  secondary: string;
  latitude: number;
  longitude: number;
}