export interface ParsedItem {
  raw: string;
  /** Po „+/-” lub „may contain” – barwnik, który może, ale nie musi występować. */
  mayContain: boolean;
}

const HEADER = /^\s*(ingredients?|inci|skład(niki)?|sklad(niki)?|composition)\s*(\(inci\))?\s*[:\-–]\s*/i;

// „AQUA (WATER, EAU)” to jedna nazwa w kilku językach; inne nawiasy z przecinkami (np. barwniki) dzielimy dalej
const GLOSS_WORD = /^\s*(aqua|water|eau|huile|cire|miel)(?!\p{L})/iu;
const COMMA = '\u0001';

function keepGlosses(text: string): string {
  return text.replace(/\(([^()]{1,80})\)/g, (group, inside: string) => {
    const parts = inside.split(',');
    const gloss = parts.length > 1 && parts.length <= 3 && !/\+\s*\/\s*-|±/.test(inside) && parts.slice(1).some((p) => GLOSS_WORD.test(p));
    return gloss ? group.replaceAll(',', COMMA) : group;
  });
}

export function parseList(text: string): ParsedItem[] {
  let t = text.replace(/\r/g, '').trim().replace(HEADER, '');
  // wyraz przełamany myślnikiem na końcu linii
  t = t.replace(/(\p{L})-\n(\p{Ll})/gu, '$1$2');
  const hasSeparators = (t.match(/[,;•·●]/g)?.length ?? 0) >= 2;
  t = hasSeparators ? t.replace(/\n+/g, ' ') : t.replace(/\n+/g, ',');

  t = keepGlosses(t);

  const items: ParsedItem[] = [];
  let mayContain = false;
  // przecinek między cyframi (1,2-Hexanediol) nie rozdziela składników
  for (let part of t.split(/(?<!\d),|,(?!\d)|[;•·●|]|\.\s+(?=\p{Lu})/u)) {
    const marker = /\[?\s*(\+\s*\/\s*-|±|may contain)\s*:?\s*/i;
    if (marker.test(part)) {
      mayContain = true;
      part = part.replace(marker, '');
    }
    // nagłówek bywa też w środku listy (zestawy, etykiety wielojęzyczne)
    part = part.replace(HEADER, '');
    const raw = part.replaceAll(COMMA, ',').replace(/\*+/g, '').replace(/\s+/g, ' ').replace(/^[\s\[\]:]+|[\s\[\].:]+$/g, '');
    if (/\p{L}/u.test(raw)) items.push({ raw, mayContain });
  }
  return items;
}

export function normalise(name: string): string {
  return name
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
}

/** Warianty zapisu do dopasowania, od najbardziej do najmniej dokładnego. */
export function candidates(raw: string): string[] {
  const noNano = raw.replace(/\(\s*nano\s*\)/gi, ' ');
  const noParens = noNano.replace(/\([^)]*\)/g, ' ');
  const inside = [...noNano.matchAll(/\(([^)]*)\)/g)].map((m) => m[1] ?? '');
  const slashed = noParens.includes('/') ? noParens.split('/') : [];
  return [...new Set([noNano, noParens, ...slashed, ...inside].map(normalise).filter((s) => s.length > 1))];
}
