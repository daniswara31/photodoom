export type FilterId = 'normal' | 'bw' | 'warm';

export interface FilterOption {
  id: FilterId;
  label: string;
  css: string;
}

export const FILTERS: FilterOption[] = [
  { id: 'normal', label: 'Natural', css: 'none' },
  { id: 'bw', label: 'Iron', css: 'grayscale(1) contrast(1.5) brightness(0.86)' },
  { id: 'warm', label: 'Ancient', css: 'sepia(0.72) hue-rotate(68deg) saturate(0.9) contrast(1.28) brightness(0.76)' },
];

export function getFilter(id: FilterId): FilterOption {
  return FILTERS.find((f) => f.id === id) ?? FILTERS[0];
}
