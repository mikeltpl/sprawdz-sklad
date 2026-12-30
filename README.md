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

Etykiety: Dobry / W porządku / Ostrożnie / Unikaj. Detergent w produkcie spłukiwanym porównywany jest z innymi detergentami: łagodne i Sodium Coco-Sulfate „Dobry” bez kary, SLES i SLS „Ostrożnie”, a produkt z nimi jest „Przeciętny” (żel na SLES ok. 55, na SLS ok. 50); liczy się tylko najmocniejszy detergent.

Sole glinu i glinowo-cyrkonowe (antyperspiranty, także ałun) są „Ostrożnie”, a dezodorant z nimi jest „Przeciętny” (ok. 60); liczy się tylko jedna taka sól. Wypełniaczy i barwników zawierających glin to nie dotyczy.

Substancje zapachowe (Parfum i alergeny) nie obniżają wyniku: składnik dostaje „W porządku”, a nad listą pojawia się uwaga, że reakcja zależy od osoby.

Filtry UV w produktach pozostających na skórze są traktowane jak konserwanty: to funkcja oczekiwana, karana tylko powyżej progu. Walidator wymaga tego oznaczenia dla wpisów opartych wyłącznie na tabeli lub rozporządzeniu bez zastrzeżeń.

## Stan

Kroki 0–2 planu, w kroku 3 siedem partii i sole glinu: 524 składników (w tym wszystkie alergeny zapachowe z załącznika III), z czego 98 słabo zweryfikowanych; bez źródła tylko woda i chlorek sodu.

Pokrycie po partii 6 (pełny eksport CSV Open Beauty Facts z 29.12.2026, 25 261 produktów z listą co najmniej 5 pozycji): rozpoznanych 70,0% wystąpień składników (przed partią 6: 67,6%, przed partią 5: 64,6%, przed partią 4: 59,0%, przed partią 3: 50,4%); co najmniej 70% listy rozpoznane, czyli ocenę dostaje ok. 63% produktów. Bez wpisu, bo nie znaleziono czytelnego źródła o bezpieczeństwie: Hydrogenated Palm Glycerides Citrate, Maris Sal, celuloza, chlorek wapnia, pantolakton, PEG-200 Hydrogenated Glyceryl Palmate.

Filtry UV bez wpisu (poza unijnym wykazem nic nie przeczytano): Diethylhexyl Butamido Triazone, Drometrizole Trisiloxane, Terephthalylidene Dicamphor Sulfonic Acid i rzadsze.

Jest profil (skóra wrażliwa, egzema; zapisany na urządzeniu) i pełnoekranowy widok składnika. Dalej: kolejne partie.

## Publikacja

Aplikacja instaluje się na telefonie i komputerze (PWA) i działa bez internetu. Każde wypchnięcie gałęzi `master` uruchamia testy, kontrolę bazy i publikację na GitHub Pages (`.github/workflows/deploy.yml`). Nową wersję zainstalowana aplikacja pobiera w tle i pokazuje przycisk „Odśwież”.

Ikony: źródła w `public/icon.svg` i `assets/icon-square.svg`, pliki PNG w `public/` są z nich wyrenderowane.

## Źródła i licencje

Baza nie zawiera danych produktów z [Open Beauty Facts](https://world.openbeautyfacts.org/) (licencja ODbL); ich eksport posłużył tylko do policzenia pokrycia i wyboru, które składniki opisać. Opisy składników napisano własnymi słowami, a źródła podano jako tytuły i odnośniki. Licencje dołączonych bibliotek: `public/licenses.txt`.
