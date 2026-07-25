import { Category } from './types';
import { ALL_130_PREDICTIONS } from './predictionsData';

export const SEED_PREDICTIONS = ALL_130_PREDICTIONS;

export const CATEGORY_COLORS: Record<Category, string> = {
  [Category.WORK]: 'text-blue-700 border-blue-200 bg-blue-50',
  [Category.ENTERTAINMENT]: 'text-purple-700 border-purple-200 bg-purple-50',
  [Category.HEALTH]: 'text-emerald-700 border-emerald-200 bg-emerald-50',
  [Category.SOCIETY]: 'text-amber-700 border-amber-200 bg-amber-50',
  [Category.ETHICS]: 'text-rose-700 border-rose-200 bg-rose-50',
};