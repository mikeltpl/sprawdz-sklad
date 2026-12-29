# Sprawdź skład

Offline'owa ocena składu kosmetyków (dowolny kosmetyk; typ spłukiwany / pozostający na skórze rozpoznawany z listy).

- `npm run dev` – aplikacja lokalnie
- `npm test` – testy parsera i oceny
- `npm run validate-data` – kontrola bazy
- `npm run build` – wersja produkcyjna w `dist/`

Baza: `data/ingredients/*.json`, źródła w `data/sources.json`. Zastrzeżenie bez źródła nie przechodzi walidacji.
Źródła z PubMed przeczytano na poziomie streszczeń, raporty CIR w PDF – wnioski, a z tabeli CIR Quick Reference Table tylko wiersze danych składników.

Wnioski SCCS przeczytano na stronach publikacji Komisji (bez pełnych PDF), teksty UE (załączniki II–VI) z wersji skonsolidowanej.

Wpisy z `"limited": true` stoją tylko na wierszu tabeli CIR, samym wykazie prawnym albo danych pośrednich. Aplikacja opisuje je jako „słabo zweryfikowane”; ocena punktowa ich nie karze.

Filtry UV w produktach pozostających na skórze są traktowane jak konserwanty: to funkcja oczekiwana, karana tylko powyżej progu. Walidator wymaga tego oznaczenia dla wpisów opartych wyłącznie na tabeli lub rozporządzeniu bez zastrzeżeń.

## Stan

Kroki 0–2 planu, w kroku 3 cztery partie: 289 składników, z czego 58 słabo zweryfikowanych; bez źródła tylko woda i chlorek sodu.

Pokrycie (pełny eksport CSV Open Beauty Facts z 29.12.2026, 25 261 produktów z listą co najmniej 5 pozycji): rozpoznanych 64,6% wystąpień składników (przed partią 4: 59,0%, przed partią 3: 50,4%). Najczęstsze braki: Hydrogenated Palm Glycerides Citrate (brak czytelnego źródła), dalej m.in. kwas mirystynowy, PPG-14 butyl ether, PEG-8, cetyl palmitate, caprylyl/capryl glucoside.

Filtry UV bez wpisu (poza unijnym wykazem nic nie przeczytano): Diethylhexyl Butamido Triazone, Drometrizole Trisiloxane, Terephthalylidene Dicamphor Sulfonic Acid i rzadsze.

Dalej: kolejne partie, porównanie z rynkiem, profil użytkownika, PWA i publikacja.
