import { useState } from 'preact/hooks';
import { CATEGORY_GROUPS, exposureOf } from '../core/categories';
import { index, ingredients } from '../core/db';
import { detectExposure } from '../core/detect';
import { matchItem } from '../core/match';
import { parseList } from '../core/parse';
import { rate } from '../core/score';
import { PROFILES } from './labels';
import { useProfile } from './profile';
import { ResultView } from './ResultView';
import { UpdateBar } from './UpdateBar';

export function App() {
  const [text, setText] = useState('');
  const [category, setCategory] = useState('auto');
  const [checked, setChecked] = useState<{ text: string; category: string }>();
  const [profile, toggleProfile] = useProfile();
  const active = PROFILES.filter(([id]) => profile.includes(id)).map(([, label]) => label);

  const items = checked ? parseList(checked.text).map((i) => matchItem(i, index)) : [];
  const chosen = checked && exposureOf(checked.category);
  const exposure = chosen ?? detectExposure(items);

  const goHome = () => {
    setText('');
    setCategory('auto');
    setChecked(undefined);
    window.scrollTo(0, 0);
  };

  return (
    <main>
      {checked && (
        <nav>
          <button type="button" class="home" onClick={goHome}>
            ← Strona główna
          </button>
        </nav>
      )}
      <h1>Sprawdź skład</h1>
      <details class="profile">
        <summary>Mój profil{active.length > 0 && `: ${active.join(', ')}`}</summary>
        {PROFILES.map(([id, label]) => (
          <label key={id}>
            <input type="checkbox" checked={profile.includes(id)} onChange={() => toggleProfile(id)} /> {label}
          </label>
        ))}
        <p class="note">Podnosi wagę zastrzeżeń ważnych dla takiej skóry. Zapisane tylko na tym urządzeniu.</p>
      </details>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setChecked({ text, category });
        }}
      >
        <label class="category">
          Rodzaj produktu
          <select value={category} onChange={(e) => setCategory(e.currentTarget.value)}>
            <option value="auto">Rozpoznaj automatycznie</option>
            {CATEGORY_GROUPS.map((group) => (
              <optgroup key={group.label} label={group.label}>
                {[...group.items].sort(([, a], [, b]) => a.localeCompare(b, 'pl')).map(([id, label]) => (
                  <option key={id} value={id}>{label}</option>
                ))}
              </optgroup>
            ))}
            <option value="other">Inne</option>
          </select>
        </label>
        <textarea
          rows={7}
          value={text}
          onInput={(e) => setText(e.currentTarget.value)}
          placeholder="Wklej listę składników (INCI), np. Aqua, Sodium Laureth Sulfate, Glycerin…"
          aria-label="Lista składników"
        />
        <div class="tools">
          {navigator.clipboard?.readText && (
            <button
              type="button"
              class="ghost"
              onClick={() =>
                navigator.clipboard.readText().then(
                  (pasted) => pasted && setText(pasted),
                  () => {}, // użytkownik nie pozwolił – zostaje zwykłe wklejanie
                )
              }
            >
              Wklej
            </button>
          )}
          <button type="button" class="ghost" disabled={!text} onClick={() => setText('')}>
            Wyczyść
          </button>
        </div>
        <button type="submit" disabled={!text.trim()}>Sprawdź</button>
      </form>

      {checked && <ResultView
          result={rate(items, exposure, profile)}
          exposure={exposure}
          detected={!chosen}
          partial={checked.category === 'other'}
          profile={active}
        />}

      <footer>
        To informacja, nie porada medyczna. Przy alergii lub chorobie skóry porozmawiaj z dermatologiem. Baza w
        budowie: {ingredients.length} składników.
      </footer>
      <UpdateBar />
    </main>
  );
}
