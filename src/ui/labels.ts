import type { Rating, Verdict } from '../core/score';
import type { ConcernType, Evidence, Profile } from '../core/types';

export const RATING: Record<Rating, string> = {
  ok: 'Dobry',
  tradeoff: 'W porządku',
  caution: 'Ostrożnie',
  avoid: 'Unikaj',
  unknown: 'Nieoceniony',
};
export const VERDICT: Record<Verdict, string> = {
  'very-good': 'Bardzo dobry',
  good: 'Dobry',
  average: 'Przeciętny',
  poor: 'Słaby',
};
export const EVIDENCE: Record<Evidence, string> = { strong: 'mocne', moderate: 'umiarkowane', weak: 'słabe' };
export const CONCERN: Record<ConcernType, string> = {
  irritation: 'Podrażnienie',
  sensitisation: 'Uczulenie',
  'fragrance-allergen': 'Zapach',
  restricted: 'Ograniczenie prawne',
  banned: 'Zakaz w UE',
};
export const PROFILES: [Profile, string][] = [
  ['sensitive', 'Skóra wrażliwa'],
  ['eczema', 'Egzema / AZS'],
];
export const FUNCTION: Record<string, string> = {
  solvent: 'rozpuszczalnik',
  humectant: 'nawilżacz',
  conditioning: 'kondycjonuje',
  emollient: 'natłuszcza',
  antioxidant: 'przeciwutleniacz',
  ph: 'reguluje pH',
  chelator: 'wiąże metale',
  active: 'składnik aktywny',
  thickener: 'zagęstnik',
  emulsifier: 'emulgator',
  'uv-filter': 'filtr UV',
  colorant: 'barwnik',
  abrasive: 'ściera',
  flavour: 'smak',
  propellant: 'gaz pędny',
  filler: 'wypełniacz',
  preservative: 'konserwant',
  antiperspirant: 'antyperspirant',
  absorbent: 'pochłania',
  surfactant: 'detergent / substancja myjąca',
  fragrance: 'zapach',
  other: 'inne',
};
export const functionsPl = (ids: string[]) => ids.map((id) => FUNCTION[id] ?? id).join(', ');
