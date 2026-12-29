import { candidates, normalise, type ParsedItem } from './parse';
import type { Ingredient } from './types';

export interface Match extends ParsedItem {
  ingredient?: Ingredient;
  /** Podpowiedź przy literówce – nigdy nie jest liczona w ocenie. */
  suggestion?: string;
}

export type Index = Map<string, Ingredient>;

export function buildIndex(ingredients: Ingredient[]): Index {
  const index: Index = new Map();
  for (const ing of ingredients) {
    for (const name of [ing.inci, ...(ing.synonyms ?? [])]) index.set(normalise(name), ing);
  }
  return index;
}

/** Odległość Damerau-Levenshteina (z zamianą sąsiednich znaków). */
export function distance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) d[0]![j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, d[i - 2]![j - 2]! + 1);
      d[i]![j] = v;
    }
  }
  return d[a.length]![b.length]!;
}

function suggest(key: string, index: Index): string | undefined {
  if (key.length < 6) return undefined;
  const limit = key.length < 10 ? 1 : 2;
  let best: string | undefined;
  let bestDistance = limit + 1;
  for (const [name, ing] of index) {
    if (Math.abs(name.length - key.length) > limit) continue;
    const d = distance(key, name);
    if (d < bestDistance) [best, bestDistance] = [ing.inci, d];
  }
  return best;
}

export function matchItem(item: ParsedItem, index: Index): Match {
  for (const key of candidates(item.raw)) {
    const ingredient = index.get(key);
    if (ingredient) return { ...item, ingredient };
  }
  return { ...item, suggestion: suggest(normalise(item.raw), index) };
}
