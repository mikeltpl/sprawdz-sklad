import type { Exposure } from './types';

export const CATEGORY_GROUPS: { exposure: Exposure; label: string; items: [id: string, label: string][] }[] = [
  {
    exposure: 'rinse-off',
    label: 'Spłukiwane',
    items: [
      ['shampoo', 'Szampon'],
      ['conditioner', 'Odżywka do włosów'],
      ['hair-mask', 'Maska do włosów'],
      ['shower-gel', 'Żel pod prysznic / płyn do kąpieli'],
      ['soap', 'Mydło'],
      ['face-wash', 'Żel lub pianka do mycia twarzy'],
      ['scrub', 'Peeling'],
      ['intimate-wash', 'Płyn do higieny intymnej'],
      ['shaving', 'Żel lub pianka do golenia'],
    ],
  },
  {
    exposure: 'leave-on',
    label: 'Pozostające na skórze lub włosach',
    items: [
      ['body-lotion', 'Balsam lub mleczko do ciała'],
      ['face-cream', 'Krem do twarzy'],
      ['serum', 'Serum'],
      ['eye-cream', 'Krem pod oczy'],
      ['hand-cream', 'Krem do rąk lub stóp'],
      ['oil', 'Olejek'],
      ['toner', 'Tonik lub płyn micelarny'],
      ['leave-in', 'Odżywka bez spłukiwania'],
      ['styling', 'Stylizacja włosów'],
      ['deodorant', 'Dezodorant lub antyperspirant'],
      ['lip', 'Pomadka lub balsam do ust'],
      ['makeup', 'Makijaż'],
      ['perfume', 'Perfumy'],
    ],
  },
];

/** undefined = użytkownik nie wybrał, typ trzeba rozpoznać z listy. */
export function exposureOf(category: string): Exposure | undefined {
  return CATEGORY_GROUPS.find((g) => g.items.some(([id]) => id === category))?.exposure;
}
