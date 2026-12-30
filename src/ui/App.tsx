import { useState } from 'preact/hooks';
import { CATEGORY_GROUPS, exposureOf } from '../core/categories';
import { index, ingredients } from '../core/db';
import { detectExposure } from '../core/detect';
import { matchItem } from '../core/match';
import { parseList } from '../core/parse';
import { rate } from '../core/score';
import { ResultView } from './ResultView';
import { UpdateBar } from './UpdateBar';

export function App() {
  const [text, setText] = useState('');
  const [category, setCategory] = useState('auto');
  const [checked, setChecked] = useState<{ text: string; category: string }>();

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
        <button type="submit" disabled={!text.trim()}>Sprawdź</button>
      </form>

      {checked && <ResultView result={rate(items, exposure)} exposure={exposure} detected={!chosen} partial={checked.category === 'other'} />}

      <footer>
        To informacja, nie porada medyczna. Przy alergii lub chorobie skóry porozmawiaj z dermatologiem. Baza w
        budowie: {ingredients.length} składników.
      </footer>
      <UpdateBar />
    </main>
  );
}
