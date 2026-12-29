import { ingredients, sources } from '../src/core/db';
import { normalise } from '../src/core/parse';

const errors: string[] = [];
const names = new Map<string, string>();
const used = new Set<string>();

for (const ing of ingredients) {
  if (!ing.inci || !ing.namePl || !ing.descriptionPl || !ing.functions.length) errors.push(`${ing.inci}: brak wymaganego pola`);
  for (const name of [ing.inci, ...(ing.synonyms ?? [])]) {
    const key = normalise(name);
    if (names.has(key)) errors.push(`${name}: powtórzona nazwa (także w ${names.get(key)})`);
    names.set(key, ing.inci);
  }
  // sam wiersz tabeli CIR albo sam wykaz prawny to nie dowód, że składnik jest bez zarzutu
  const bare = ing.sources.every((id) => id === 'cirqrt2025' || id === 'eu1223');
  if (ing.sources.length && bare && !ing.concerns.length && !ing.limited) errors.push(`${ing.inci}: słabe źródła bez oznaczenia "limited"`);
  for (const c of ing.concerns) if (!c.sources.length) errors.push(`${ing.inci}: zastrzeżenie bez źródła`);
  for (const id of [...ing.sources, ...ing.concerns.flatMap((c) => c.sources)]) {
    used.add(id);
    if (!sources[id]) errors.push(`${ing.inci}: nieznane źródło ${id}`);
  }
}
for (const id of Object.keys(sources)) if (!used.has(id)) errors.push(`${id}: źródło nieużywane`);

const unsourced = ingredients.filter((i) => !i.sources.length).map((i) => i.inci);
console.log(`${ingredients.length} składników, ${Object.keys(sources).length} źródeł, bez źródła: ${unsourced.join(', ') || '—'}`);
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
