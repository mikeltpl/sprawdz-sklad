import type { Match } from './match';
import type { Concern, Exposure, Profile } from './types';

export type Rating = 'ok' | 'tradeoff' | 'caution' | 'avoid' | 'unknown';
export type Verdict = 'very-good' | 'good' | 'average' | 'poor';

export interface RatedIngredient {
  match: Match;
  rating: Rating;
  concerns: Concern[];
  /** Czy trafność oceny podbija profil użytkownika. */
  profileHits: Profile[];
  penalty: number;
}

export interface Result {
  items: RatedIngredient[];
  coverage: number;
  /** null, gdy rozpoznano za mało składników, by uczciwie ocenić całość. */
  score: number | null;
  verdict: Verdict | null;
}

/** Funkcje, bez których produkt danego typu trudno sobie wyobrazić. */
const EXPECTED: Record<Exposure, string[]> = {
  'rinse-off': ['surfactant', 'conditioning', 'preservative'],
  // filtr UV to sens kremu przeciwsłonecznego; w produktach spłukiwanych nie chroni skóry
  'leave-on': ['emollient', 'conditioning', 'preservative', 'uv-filter'],
};
/** Ile „kosztu” danej funkcji uznajemy za nieunikniony. */
const BASELINE: Record<string, number> = { surfactant: 0.5, preservative: 0.5, 'uv-filter': 0.5, conditioning: 0.3, emollient: 0.3 };

/**
 * Detergent w produkcie spłukiwanym porównujemy z innymi detergentami, nie z zerem: każdy skuteczny trochę drażni.
 * Łagodne (także Coco-Sulfate) są „Dobre”, SLES i SLS – „Ostrożnie”, SLES z minimalnie mniejszą karą.
 */
const DETERGENT_GOOD = 0.5;
/** Do tej wartości mocny detergent jest na poziomie SLES, powyżej – SLS. */
const DETERGENT_FINE = 0.65;
/** Decyzja użytkownika: żel na SLES ok. 55, na SLS (odrobinę gorszy) ok. 50. Przy wrażliwej skórze o 10 więcej. */
const DETERGENT_COST = { sles: 45, sls: 50, sensitive: 10 };
/** Decyzja użytkownika: dezodorant z solą glinu ma wyjść „Przeciętny” (ok. 60). */
const ANTIPERSPIRANT_COST = 40;
const EVIDENCE = { strong: 1, moderate: 0.7, weak: 0.35 };
const RINSE_OFF: Record<Concern['type'], number> = {
  irritation: 0.6,
  sensitisation: 0.7,
  'fragrance-allergen': 0,
  restricted: 0.7,
  banned: 1,
};
export const MIN_COVERAGE = 0.7;
/** Niechciane na życzenie użytkownika: obniżają wynik, ale nie zmieniają oceny bezpieczeństwa składnika. */
export const UNWANTED: ReadonlySet<string> = new Set(['PETROLATUM', 'PARAFFIN', 'PARAFFINUM LIQUIDUM']);
const UNWANTED_PENALTY = 5;
const POINT = 12;

export function rate(matches: Match[], exposure: Exposure, profile: Profile[] = []): Result {
  let lowDoseSeen = false;
  let detergentCharged = 0;
  let antiperspirantCharged = false;

  const items = matches.map((match): RatedIngredient => {
    const ing = match.ingredient;
    if (!ing) return { match, rating: 'unknown', concerns: [], profileHits: [], penalty: 0 };
    if (ing.lowDose) lowDoseSeen = true;
    const concerns = ing.concerns.filter((c) => !(c.leaveOnOnly && exposure === 'rinse-off'));
    // zapach nie obniża wyniku (reakcja zależy od osoby), daje tylko uwagę i ocenę „W porządku”
    const fragrance = concerns.some((c) => c.type === 'fragrance-allergen');
    const profileHits = new Set<Profile>();
    let points = 0;
    let basePoints = 0;
    for (const c of concerns) {
      if (c.type === 'fragrance-allergen') continue;
      let p = c.severity * EVIDENCE[c.evidence] * (exposure === 'rinse-off' ? RINSE_OFF[c.type] : 1);
      basePoints += p;
      const hits = (c.profiles ?? []).filter((x) => profile.includes(x));
      if (hits.length) {
        p *= 2;
        hits.forEach((h) => profileHits.add(h));
      }
      points += p;
    }

    const banned = concerns.some((c) => c.type === 'banned');
    const role = ing.functions.find((f) => EXPECTED[exposure].includes(f));
    const detergent = exposure === 'rinse-off' && ing.functions.includes('surfactant');
    const goodDetergent = detergent && basePoints <= DETERGENT_GOOD;
    let rating: Rating = 'ok';
    if (banned || points >= 2) rating = 'avoid';
    // przy wrażliwej skórze lub egzemie (profil) dobry detergent spada o stopień
    else if (goodDetergent) rating = profileHits.size ? 'tradeoff' : 'ok';
    else if (detergent) rating = 'caution';
    else if (points > 0) rating = role ? 'tradeoff' : points >= 0.4 ? 'caution' : 'tradeoff';
    else if (fragrance) rating = 'tradeoff';

    const excess = role && rating !== 'avoid' ? Math.max(0, points - (BASELINE[role] ?? 0)) : points;
    // kolejność na liście mówi o ilości tylko powyżej ok. 1%
    const position = lowDoseSeen && !ing.lowDose ? 0.7 : 1;
    let penalty = excess * POINT * position;
    if (goodDetergent && !profileHits.size) penalty = 0;
    if (detergent && !goodDetergent && !banned) {
      // liczy się najmocniejszy detergent, kilka się nie sumuje
      const cost = ((basePoints <= DETERGENT_FINE ? DETERGENT_COST.sles : DETERGENT_COST.sls) + (profileHits.size ? DETERGENT_COST.sensitive : 0)) * position;
      penalty = Math.max(0, cost - detergentCharged);
      detergentCharged = Math.max(detergentCharged, cost);
    }
    if (exposure === 'leave-on' && ing.functions.includes('antiperspirant') && !banned) {
      // jak przy detergentach: kilka soli glinu się nie sumuje, a pozycja na liście nie ma znaczenia
      penalty = antiperspirantCharged ? 0 : ANTIPERSPIRANT_COST;
      antiperspirantCharged = true;
    }
    if (UNWANTED.has(ing.inci)) penalty += UNWANTED_PENALTY;
    return { match, rating, concerns, profileHits: [...profileHits], penalty };
  });

  const coverage = items.length ? items.filter((i) => i.match.ingredient).length / items.length : 0;
  if (coverage < MIN_COVERAGE) return { items, coverage, score: null, verdict: null };

  let score = 100 - items.reduce((sum, i) => sum + i.penalty, 0);
  if (items.some((i) => i.concerns.some((c) => c.type === 'banned'))) score = Math.min(score, 30);
  else if (items.some((i) => i.rating === 'avoid')) score = Math.min(score, 65);
  score = Math.round(Math.max(0, score));
  const verdict: Verdict = score >= 85 ? 'very-good' : score >= 70 ? 'good' : score >= 50 ? 'average' : 'poor';
  return { items, coverage, score, verdict };
}
