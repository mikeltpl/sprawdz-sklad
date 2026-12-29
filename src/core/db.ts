import cleansing from '../../data/ingredients/cleansing.json';
import care from '../../data/ingredients/care.json';
import preservatives from '../../data/ingredients/preservatives.json';
import fragrance from '../../data/ingredients/fragrance.json';
import sourceList from '../../data/sources.json';
import { buildIndex } from './match';
import type { Ingredient, Source } from './types';

export const ingredients = [...cleansing, ...care, ...preservatives, ...fragrance] as Ingredient[];
export const sources = sourceList as Record<string, Source>;
export const index = buildIndex(ingredients);
