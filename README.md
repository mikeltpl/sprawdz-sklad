# Sprawdź skład

Offline'owa ocena składu kosmetyków (dowolny kosmetyk; typ spłukiwany / pozostający na skórze rozpoznawany z listy).

- `npm run dev` – aplikacja lokalnie
- `npm test` – testy parsera i oceny
- `npm run validate-data` – kontrola bazy
- `npm run build` – wersja produkcyjna w `dist/`

Baza: `data/ingredients/*.json`, źródła w `data/sources.json`. Zastrzeżenie bez źródła nie przechodzi walidacji.
Źródła z PubMed przeczytano na poziomie streszczeń, raporty CIR w PDF – wnioski, a z tabeli CIR Quick Reference Table tylko wiersze danych składników.

Stan: kroki 0–2 planu, w kroku 3 gotowe dwie partie (146 składników; bez źródła tylko woda i chlorek sodu). Dalej: kolejne partie, porównanie z rynkiem, profil użytkownika, PWA i publikacja.
