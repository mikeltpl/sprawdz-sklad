import { sources } from '../core/db';
import type { Exposure } from '../core/types';
import { UNWANTED, type RatedIngredient, type Rating, type Result, type Verdict } from '../core/score';

const RATING: Record<Rating, string> = {
  ok: 'Dobry',
  tradeoff: 'W porządku',
  caution: 'Ostrożnie',
  avoid: 'Unikaj',
  unknown: 'Nieoceniony',
};
const VERDICT: Record<Verdict, string> = {
  'very-good': 'Bardzo dobry',
  good: 'Dobry',
  average: 'Przeciętny',
  poor: 'Słaby',
};
const EVIDENCE = { strong: 'mocne', moderate: 'umiarkowane', weak: 'słabe' };

function Item({ item }: { item: RatedIngredient }) {
  const { match, rating, concerns } = item;
  const ing = match.ingredient;
  const marked = !!ing && UNWANTED.has(ing.inci);
  const ids = ing ? [...new Set([...ing.sources, ...concerns.flatMap((c) => c.sources)])] : [];
  return (
    <li class={marked ? 'marked' : undefined}>
      <details>
        <summary>
          <span class={`badge ${rating}`}>{RATING[rating]}</span>
          <span class="name">
            {match.raw}
            {ing && <small>{ing.namePl}</small>}
            {ing && !ing.sources.length && <small>bez źródła – niezweryfikowany</small>}
            {ing?.limited && <small>słabo zweryfikowany</small>}
            {match.mayContain && <small>może zawierać</small>}
          </span>
        </summary>
        {ing ? (
          <div class="body">
            <p>{ing.descriptionPl}</p>
            {concerns.map((c) => (
              <p key={c.textPl}>
                {c.textPl} <em>Dowody: {EVIDENCE[c.evidence]}.</em>
              </p>
            ))}
            {ing.limited && (
              <p class="note">
                Słaba podstawa: źródła to np. sam wpis w tabeli lub w unijnym wykazie albo dane pośrednie. Brak zastrzeżeń
                nie oznacza, że składnik dokładnie zbadano.
              </p>
            )}
            {!concerns.length && !ing.limited && ids.length > 0 && <p>Brak istotnych zastrzeżeń w podanych źródłach.</p>}
            {ids.length ? (
              <ul class="sources">
                {ids.map((id) => (
                  <li key={id}>
                    <a href={sources[id]!.url} target="_blank" rel="noreferrer">
                      {sources[id]!.title} ({sources[id]!.year})
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p class="note">Tej pozycji nie zweryfikowano jeszcze w źródłach.</p>
            )}
          </div>
        ) : (
          <div class="body">
            <p>Tego składnika nie ma jeszcze w bazie, więc nie wpływa na ocenę.</p>
            {match.suggestion && <p>Może chodzi o: {match.suggestion}? Popraw pisownię i sprawdź ponownie.</p>}
          </div>
        )}
      </details>
    </li>
  );
}

interface Props {
  result: Result;
  exposure: Exposure;
  detected: boolean;
  /** Produkt, dla którego brakuje osobnych zasad. */
  partial: boolean;
}

export function ResultView({ result, exposure, detected, partial }: Props) {
  const { items, coverage, score, verdict } = result;
  if (!items.length) return <p>Nie znaleziono żadnych składników w tekście.</p>;
  const known = items.filter((i) => i.match.ingredient).length;
  const marked = items.filter((i) => i.match.ingredient && UNWANTED.has(i.match.ingredient.inci));
  const scented = items.filter((i) => i.concerns.some((c) => c.type === 'fragrance-allergen'));
  return (
    <section aria-live="polite">
      {verdict ? (
        <div class={`verdict ${verdict}`}>
          <strong>{VERDICT[verdict]}</strong>
          <span>{score}/100</span>
        </div>
      ) : (
        <div class="verdict none">
          <strong>Za mało danych na ocenę</strong>
          <span>Rozpoznano mniej niż 70% składników.</span>
        </div>
      )}
      {marked.length > 0 && <p class="marked-summary">Zawiera: {marked.map((i) => i.match.raw).join(', ')}</p>}
      {scented.length > 0 && (
        <p class="scent-summary">
          Substancje zapachowe: {scented.map((i) => i.match.raw).join(', ')}. Nie obniżają oceny, ale część osób na nie
          reaguje – to zależy od osoby.
        </p>
      )}
      {partial && (
        <p class="note">
          <strong>Ocena niepełna:</strong> dla tego rodzaju produktu aplikacja nie ma jeszcze dobrych kryteriów.
        </p>
      )}
      <p class="note">
        Oceniono jako produkt {exposure === 'rinse-off' ? 'spłukiwany' : 'pozostający na skórze'}
        {detected && ' (rozpoznane z listy; jeśli to błąd, wybierz rodzaj produktu i sprawdź ponownie)'}.
      </p>
      <p class="note">
        Rozpoznano {known} z {items.length} składników ({Math.round(coverage * 100)}%). Ocena jest szacunkiem: z
        etykiety nie wynikają dokładne stężenia. Dotknij składnika, by zobaczyć uzasadnienie.
      </p>
      <ul class="list">
        {items.map((item, i) => (
          <Item key={`${i}-${item.match.raw}`} item={item} />
        ))}
      </ul>
    </section>
  );
}
