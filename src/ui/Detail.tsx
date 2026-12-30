import { useEffect, useRef } from 'preact/hooks';
import { sources } from '../core/db';
import type { RatedIngredient } from '../core/score';
import { CONCERN, EVIDENCE, PROFILES, RATING, functionsPl } from './labels';

function effect({ penalty, rating, concerns, match }: RatedIngredient): string {
  if (concerns.some((c) => c.type === 'banned')) return 'Zakazany składnik: wynik produktu to najwyżej 30.';
  const points = penalty === 0 ? '' : penalty < 0.5 ? 'mniej niż 1 pkt' : `${Math.round(penalty)} pkt`;
  const cap = rating === 'avoid' ? ' Produkt z takim składnikiem dostaje najwyżej 65.' : '';
  if (points) return `Wpływ na ocenę: −${points}.${cap}`;
  if (match.ingredient?.functions.includes('surfactant') && rating === 'caution')
    return 'Nie odejmuje punktów: karę liczymy raz, za najmocniejszy detergent.';
  return `Nie obniża oceny.${cap}`;
}

export function Detail({ item, onClose }: { item: RatedIngredient; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => ref.current?.showModal(), []);

  const { match, rating, concerns, profileHits } = item;
  const ing = match.ingredient;
  const ids = ing ? [...new Set([...ing.sources, ...concerns.flatMap((c) => c.sources)])] : [];
  const hits = PROFILES.filter(([id]) => profileHits.includes(id)).map(([, label]) => label.toLowerCase());

  return (
    <dialog
      ref={ref}
      class="detail"
      aria-labelledby="detail-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div class="detail-bar">
        <button type="button" class="ghost" onClick={onClose}>
          ← Wróć
        </button>
      </div>
      <div class="detail-body">
        <span class={`badge ${rating}`}>{RATING[rating]}</span>
        <h2 id="detail-title">{match.raw}</h2>
        {ing ? (
          <>
            <p class="sub">
              {ing.namePl} · {functionsPl(ing.functions)}
            </p>
            <p class="effect">{effect(item)}</p>
            {hits.length > 0 && <p class="effect">Dla Twojego profilu: {hits.join(', ')}.</p>}
            {match.mayContain && <p class="note">Na etykiecie jako „może zawierać”.</p>}

            <h3>Co to jest</h3>
            <p>{ing.descriptionPl}</p>

            <h3>Zastrzeżenia</h3>
            {concerns.map((c) => (
              <div class="card" key={c.textPl}>
                <strong>{CONCERN[c.type]}</strong>
                <span class="note"> · dowody: {EVIDENCE[c.evidence]}</span>
                <p>{c.textPl}</p>
              </div>
            ))}
            {!concerns.length && (
              <p>{ids.length && !ing.limited ? 'Brak istotnych zastrzeżeń w podanych źródłach.' : 'Nie zapisano zastrzeżeń.'}</p>
            )}
            {ing.limited && (
              <p class="note">
                Słabo zweryfikowany: źródła to np. sam wpis w tabeli lub w unijnym wykazie albo dane pośrednie. Brak
                zastrzeżeń nie oznacza, że składnik dokładnie zbadano.
              </p>
            )}

            {ing.synonyms && (
              <>
                <h3>Inne nazwy</h3>
                <p>{ing.synonyms.join(', ')}</p>
              </>
            )}

            <h3>Źródła</h3>
            {ids.length ? (
              <ul class="sources">
                {ids.map((id) => (
                  <li key={id}>
                    <a href={sources[id]!.url} target="_blank" rel="noreferrer">
                      {sources[id]!.title} ({sources[id]!.year})
                    </a>
                    <small>sprawdzono {sources[id]!.checked}</small>
                  </li>
                ))}
              </ul>
            ) : (
              <p class="note">Tej pozycji nie zweryfikowano jeszcze w źródłach.</p>
            )}
          </>
        ) : (
          <>
            <p>Tego składnika nie ma jeszcze w bazie, więc nie wpływa na ocenę.</p>
            {match.suggestion && <p>Może chodzi o: {match.suggestion}? Popraw pisownię i sprawdź ponownie.</p>}
          </>
        )}
      </div>
    </dialog>
  );
}
