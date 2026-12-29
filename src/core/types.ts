export type Exposure = 'rinse-off' | 'leave-on';
export type Evidence = 'strong' | 'moderate' | 'weak';
export type ConcernType = 'irritation' | 'sensitisation' | 'fragrance-allergen' | 'restricted' | 'banned';
export type Profile =
  | 'sensitive' | 'fragrance-allergy' | 'eczema' | 'dandruff'
  | 'coloured-hair' | 'curly-hair' | 'pregnancy';

export interface Concern {
  type: ConcernType;
  severity: number; // 0.5 (marginalne) – 3 (poważne)
  evidence: Evidence;
  textPl: string;
  sources: string[];
  leaveOnOnly?: boolean;
  profiles?: Profile[];
}

export interface Ingredient {
  inci: string;
  synonyms?: string[];
  namePl: string;
  descriptionPl: string;
  functions: string[];
  concerns: Concern[];
  sources: string[];
  /** Dozwolone / typowe stężenie ≤1% – pozycja na liście przestaje mówić o ilości. */
  lowDose?: boolean;
  /** Podstawa oceny to tylko wiersz tabeli, sam wykaz prawny lub dane o czymś pokrewnym – brak zastrzeżeń niewiele znaczy. */
  limited?: boolean;
}

export interface Source {
  title: string;
  year: number;
  url: string;
  checked: string;
}
