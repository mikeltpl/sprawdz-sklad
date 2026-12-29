import type { Match } from './match';
import type { Exposure } from './types';

/** Detergenty i odżywki do włosów, po których poznać produkt do spłukiwania – także spoza bazy. */
const RINSE_OFF_MARKERS =
  /(LAURETH|LAURYL|COCO|MYRETH)[ -]SULFATE|OLEFIN SULFONATE|(COCO|DECYL|LAURYL|CAPRYLYL\/CAPRYL)[ -]GLUCOSIDE|AMIDOPROPYL BETAINE|AMPHO(DI)?ACETATE|HYDROXYSULTAINE|ISETHIONATE|SARCOSINATE|SODIUM (PALMATE|PALM KERNELATE|COCOATE|TALLOWATE)|SULFOSUCCINATE|(COCOYL|LAUROYL) GLUTAMATE|(COCOYL|LAUROYL) (METHYL )?TAURATE|(BEHENTRIMONIUM|CETRIMONIUM) (CHLORIDE|METHOSULFATE)/i;
/** Liczy się tylko początek listy: w kremach śladowe ilości detergentu pełnią inne role. */
const HEAD = 6;

export function detectExposure(matches: Match[]): Exposure {
  const head = matches.slice(0, HEAD);
  return head.some((m) => RINSE_OFF_MARKERS.test(m.ingredient?.inci ?? m.raw)) ? 'rinse-off' : 'leave-on';
}
