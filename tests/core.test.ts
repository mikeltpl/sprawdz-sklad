import { describe, expect, it } from 'vitest';
import { index } from '../src/core/db';
import { detectExposure } from '../src/core/detect';
import { matchItem } from '../src/core/match';
import { parseList } from '../src/core/parse';
import { rate } from '../src/core/score';
import type { Profile } from '../src/core/types';

const match = (text: string) => parseList(text).map((i) => matchItem(i, index));
const run = (text: string, profile: Profile[] = []) => rate(match(text), detectExposure(match(text)), profile);
const names = (text: string) => parseList(text).map((i) => i.raw);

describe('parser', () => {
  it('usuwa nagłówek i kropkę', () => {
    expect(names('Ingredients: Aqua, Glycerin.')).toEqual(['Aqua', 'Glycerin']);
    expect(names('Skład (INCI): Aqua, Urea')).toEqual(['Aqua', 'Urea']);
  });
  it('usuwa nagłówek także w środku listy', () => {
    expect(names('Parfum. INGREDIENTS: AQUA, Glycerin')).toEqual(['Parfum', 'AQUA', 'Glycerin']);
  });
  it('nie dzieli 1,2-Hexanediol', () => {
    expect(names('Aqua, 1,2-Hexanediol, Glycerin')).toEqual(['Aqua', '1,2-Hexanediol', 'Glycerin']);
  });
  it('skleja nazwy przełamane w wierszach', () => {
    expect(names('Aqua, Sodium Laureth\nSulfate, Gly-\ncerin')).toEqual(['Aqua', 'Sodium Laureth Sulfate', 'Glycerin']);
  });
  it('przyjmuje listę bez przecinków, po jednym w wierszu', () => {
    expect(names('Aqua\nGlycerin\nUrea')).toEqual(['Aqua', 'Glycerin', 'Urea']);
  });
  it('nie dzieli nazwy w kilku językach w nawiasie', () => {
    expect(names('Aqua (Water, Eau), Glycerin')).toEqual(['Aqua (Water, Eau)', 'Glycerin']);
    expect(names('Water (Aqua, Eau), Paraffinum Liquidum (Mineral Oil, Huile Minérale)')).toHaveLength(2);
    expect(parseList('Water (Aqua, Eau)').map((i) => matchItem(i, index).ingredient?.inci)).toEqual(['AQUA']);
    // barwniki w nawiasie to osobne składniki
    expect(names('Iron Oxides (CI 77491, CI 77492), Glycerin')).toHaveLength(3);
  });
  it('oznacza „may contain”', () => {
    expect(parseList('Aqua, Glycerin, [+/- CI 77891]').at(-1)).toEqual({ raw: 'CI 77891', mayContain: true });
  });
});

describe('dopasowanie', () => {
  it('rozpoznaje warianty zapisu', () => {
    const m = match('Aqua/Water/Eau, Butyrospermum Parkii (Shea) Butter, PARFUM (Fragrance)');
    expect(m.map((x) => x.ingredient?.inci)).toEqual(['AQUA', 'BUTYROSPERMUM PARKII BUTTER', 'PARFUM']);
  });
  it('przy literówce tylko podpowiada', () => {
    const [m] = match('Glycerln');
    expect(m!.ingredient).toBeUndefined();
    expect(m!.suggestion).toBe('GLYCERIN');
  });
});

const mild = {
  shampoo: 'Aqua, Sodium Cocoyl Isethionate, Cocamidopropyl Betaine, Glycerin, Sodium Benzoate, Citric Acid',
  conditioner: 'Aqua, Cetearyl Alcohol, Behentrimonium Chloride, Glycerin, Phenoxyethanol, Citric Acid',
  'shower-gel': 'Aqua, Coco-Glucoside, Cocamidopropyl Betaine, Glycerin, Sodium Benzoate',
  'body-lotion': 'Aqua, Glycerin, Butyrospermum Parkii Butter, Cetearyl Alcohol, Phenoxyethanol',
};
const harsh = {
  shampoo: 'Aqua, Sodium Lauryl Sulfate, Parfum, DMDM Hydantoin, Methylisothiazolinone, Limonene',
  conditioner: 'Aqua, Cetearyl Alcohol, Parfum, DMDM Hydantoin, Methylisothiazolinone, Linalool',
  'shower-gel': 'Aqua, Sodium Lauryl Sulfate, Parfum, Methylchloroisothiazolinone, Methylisothiazolinone',
  'body-lotion': 'Aqua, Paraffinum Liquidum, Parfum, Methylisothiazolinone, Limonene, Linalool',
};

describe('ocena', () => {
  for (const kind of Object.keys(mild) as (keyof typeof mild)[]) {
    it(`${kind}: łagodny produkt wypada lepiej niż ostry`, () => {
      expect(run(mild[kind]).score).toBeGreaterThanOrEqual(85);
      expect(run(harsh[kind]).score).toBeLessThan(70);
    });
  }
  it('SLS w szamponie to „ostrożnie” i przeciętna ocena', () => {
    const r = run('Aqua, Sodium Lauryl Sulfate, Glycerin');
    expect(r.items[1]!.rating).toBe('caution');
    expect(r.score).toBe(50);
    expect(r.verdict).toBe('average');
  });
  it('SLES kosztuje odrobinę mniej niż SLS, a kilka mocnych detergentów się nie sumuje', () => {
    expect(run('Aqua, Sodium Laureth Sulfate, Glycerin').score).toBe(55);
    expect(run('Aqua, Sodium Laureth Sulfate, Ammonium Laureth Sulfate, Glycerin').score).toBe(55);
    expect(run('Aqua, Sodium Laureth Sulfate, Sodium Lauryl Sulfate, Glycerin').score).toBe(50);
  });
  it('w produkcie spłukiwanym Coco-Sulfate jest dobry, SLES to „ostrożnie”', () => {
    const item = (name: string, profile: Profile[] = []) => run(`Aqua, ${name}, Glycerin`, profile).items[1]!;
    expect(item('Sodium Coco-Sulfate')).toMatchObject({ rating: 'ok', penalty: 0 });
    expect(item('Sodium Coco-Sulfate', ['sensitive']).rating).toBe('tradeoff');
    expect(item('Sodium Laureth Sulfate').rating).toBe('caution');
    expect(item('Sodium Laureth Sulfate').penalty).toBeGreaterThan(0);
    expect(item('Sodium Laureth Sulfate', ['sensitive']).rating).toBe('caution');
  });
  it('filtr UV w produkcie na skórze to kompromis, z mniejszą karą niż w spłukiwanym', () => {
    const list = match('Aqua, Ethylhexyl Methoxycinnamate, Glycerin');
    const onSkin = rate(list, 'leave-on');
    expect(onSkin.items[1]!.rating).toBe('tradeoff');
    expect(onSkin.items[1]!.penalty).toBeLessThan(rate(list, 'rinse-off').items[1]!.penalty);
    expect(onSkin.verdict).toBe('very-good');
  });
  it('zapach nie obniża wyniku, ale składnik nie jest po prostu „dobry”', () => {
    const r = run('Aqua, Glycerin, Parfum, Limonene, Linalool');
    expect(r.score).toBe(100);
    expect(r.items.slice(2).map((i) => i.rating)).toEqual(['tradeoff', 'tradeoff', 'tradeoff']);
  });
  it('profil obniża ocenę i wskazuje powód', () => {
    const list = 'Aqua, Glycerin, Urea';
    const general = run(list);
    const sensitive = run(list, ['sensitive']);
    expect(sensitive.score!).toBeLessThan(general.score!);
    expect(sensitive.items[2]!.profileHits).toEqual(['sensitive']);
  });
  it('wazelina, parafina i olej mineralny obniżają wynik, ale nie ocenę składnika', () => {
    const r = run('Aqua, Petrolatum, Paraffin, Paraffinum Liquidum');
    expect(r.score).toBe(85);
    expect(r.items.map((i) => i.rating)).toEqual(['ok', 'ok', 'ok', 'ok']);
  });
  it('zakazany składnik daje słabą ocenę', () => {
    expect(run('Aqua, Glycerin, Zinc Pyrithione').verdict).toBe('poor');
  });
  it('nie ocenia całości przy zbyt wielu nieznanych', () => {
    const r = run('Aqua, Foo Extract, Bar Oil');
    expect(r.score).toBeNull();
    expect(r.items[1]!.rating).toBe('unknown');
  });
});

describe('baza', () => {
  it('dezodorant z solą glinu jest przeciętny, kilka soli się nie sumuje', () => {
    for (const salt of ['Aluminum Chlorohydrate', 'Potassium Alum', 'Aluminum Zirconium Tetrachlorohydrex GLY, Aluminum Chloride']) {
      const r = run(`Aqua, ${salt}, Glycerin`);
      expect(r.score).toBe(60);
      expect(r.items[1]!.rating).toBe('caution');
    }
  });
  it('rozpoznaje popularne filtry UV i ich inne nazwy', () => {
    const m = match('Ethylhexyl Methoxycinnamate, Octisalate, Homosalate, Bemotrizinol');
    expect(m.every((x) => x.ingredient?.functions.includes('uv-filter'))).toBe(true);
  });
  it('zakazany filtr daje słabą ocenę', () => {
    expect(run('Aqua, Glycerin, 4-Methylbenzylidene Camphor').verdict).toBe('poor');
  });
  it('wpisy tylko z wykazu lub tabeli są oznaczone jako słabe', () => {
    expect(match('CI 19140')[0]!.ingredient?.limited).toBe(true);
  });
});

describe('rozpoznawanie typu produktu', () => {
  const detect = (text: string) => detectExposure(match(text));
  it('detergent na początku listy oznacza produkt spłukiwany, także spoza bazy', () => {
    expect(detect('Aqua, Sodium Laureth Sulfate, Glycerin')).toBe('rinse-off');
    expect(detect('Aqua, Sodium Lauroyl Sarcosinate, Glycerin')).toBe('rinse-off');
    for (const name of ['Sodium Lauroyl Glutamate', 'Disodium Cocoamphodiacetate', 'Cocamidopropyl Hydroxysultaine'])
      expect(detect(`Aqua, ${name}, Glycerin`)).toBe('rinse-off');
  });
  it('mydło w kostce to produkt spłukiwany', () => {
    expect(detect('Sodium Palmate, Sodium Cocoate, Aqua, Glycerin')).toBe('rinse-off');
  });
  it('krem zostaje na skórze, także ze śladem detergentu na końcu', () => {
    expect(detect('Aqua, Glycerin, Cetearyl Alcohol, Cetearyl Glucoside, Phenoxyethanol')).toBe('leave-on');
    expect(detect('Aqua, Glycerin, Cetyl Alcohol, Urea, Petrolatum, Dimethicone, Coco-Glucoside')).toBe('leave-on');
  });
});
