import { useEffect, useState } from 'preact/hooks';
import { UNWANTED, type RatedIngredient, type Rating, type Result } from '../core/score';
import type { Exposure } from '../core/types';
import { Detail } from './Detail';
import { RATING, VERDICT, functionsPl } from './labels';

const ORDER: Rating[] = ['avoid', 'caution', 'tradeoff', 'ok', 'unknown'];
const isMarked = (i: RatedIngredient) => !!i.match.ingredient && UNWANTED.has(i.match.ingredient.inci);

function Row({ item, onOpen }: { item: RatedIngredient; onOpen: () => void }) {
  const { match, rating } = item;
  const ing = match.ingredient;
  return (
    <li class={isMarked(item) ? 'marked' : undefined}>
      <button type="button" class="row" onClick={onOpen}>
        <span class={`badge ${rating}`}>{RATING[rating]}</span>
        <span class="name">
          {match.raw}
          {ing && <small>{functionsPl(ing.functions)}</small>}
          {ing && !ing.sources.length && <small>bez źródła – niezweryfikowany</small>}
          {ing?.limited && <small>słabo zweryfikowany</small>}
          {match.mayContain && <small>może zawierać</small>}
        </span>
        <span class="chevron" aria-hidden="true">
          ›
        </span>
      </button>
    </li>
  );
}

interface Props {
  result: Result;
  exposure: Exposure;
  detected: boolean;
  /** Produkt, dla którego brakuje osobnych zasad. */
  partial: boolean;
  /** Włączone opcje profilu, po polsku. */
  profile: string[];
}

export function ResultView({ result, exposure, detected, partial, profile }: Props) {
  const { items, coverage, score, verdict } = result;
  const [open, setOpen] = useState<number>();

  // „wstecz” w telefonie ma zamykać szczegóły, a nie aplikację
  useEffect(() => {
    const close = () => setOpen(undefined);
    window.addEventListener('popstate', close);
    return () => window.removeEventListener('popstate', close);
  }, []);
  const show = (i: number) => {
    history.pushState({ detail: true }, '');
    setOpen(i);
  };
  const hide = () => (history.state?.detail ? history.back() : setOpen(undefined));

  if (!items.length) return <p>Nie znaleziono żadnych składników w tekście.</p>;
  const known = items.filter((i) => i.match.ingredient).length;
  const marked = items.filter(isMarked);
  const scented = items.filter((i) => i.concerns.some((c) => c.type === 'fragrance-allergen'));
  const watch = items
    .map((item, i) => ({ item, i }))
    .filter(({ item }) => item.rating === 'avoid' || item.rating === 'caution')
    .sort((a, b) => ORDER.indexOf(a.item.rating) - ORDER.indexOf(b.item.rating) || b.item.penalty - a.item.penalty);

  return (
    <section aria-live="polite">
      {verdict ? (
        <div class={`verdict ${verdict}`}>
          <div class="ring" style={{ '--score': score! }}>
            <span>{score}</span>
          </div>
          <div>
            <strong>{VERDICT[verdict]}</strong>
            <span>ocena w skali 0–100</span>
          </div>
        </div>
      ) : (
        <div class="verdict none">
          <div>
            <strong>Za mało danych na ocenę</strong>
            <span>Rozpoznano mniej niż 70% składników.</span>
          </div>
        </div>
      )}
      <ul class="counts">
        {ORDER.map((rating) => {
          const n = items.filter((i) => i.rating === rating).length;
          return n ? (
            <li key={rating} class={`badge ${rating}`}>
              {n} × {RATING[rating]}
            </li>
          ) : null;
        })}
      </ul>
      {profile.length > 0 && <p class="note">Ocena z Twoim profilem: {profile.join(', ').toLowerCase()}.</p>}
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
      {watch.length > 0 && (
        <>
          <h2>Na co zwrócić uwagę</h2>
          <ul class="list">
            {watch.map(({ item, i }) => (
              <Row key={i} item={item} onOpen={() => show(i)} />
            ))}
          </ul>
        </>
      )}
      <h2>Cały skład</h2>
      <ul class="list">
        {items.map((item, i) => (
          <Row key={`${i}-${item.match.raw}`} item={item} onOpen={() => show(i)} />
        ))}
      </ul>
      {open !== undefined && items[open] && <Detail key={open} item={items[open]} onClose={hide} />}
    </section>
  );
}
