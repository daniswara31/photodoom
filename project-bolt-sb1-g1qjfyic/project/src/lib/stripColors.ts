export interface StripColor {
  id: string;
  label: string;
  bg: string;
  text: string;
  swatch: string;
  border: string;
}

export const STRIP_COLORS: StripColor[] = [
  { id: 'black', label: 'Latverian Black', bg: '#101410', text: '#D8F3DC', swatch: '#101410', border: 'ring-doom-400' },
  { id: 'steel', label: 'Steel Gray', bg: '#242E28', text: '#E3E9E1', swatch: '#242E28', border: 'ring-armor-300' },
  { id: 'bone', label: 'Bone Parchment', bg: '#E8E2D4', text: '#242E28', swatch: '#E8E2D4', border: 'ring-amber-500' },
  { id: 'crimson', label: 'Doom Crimson', bg: '#2A0E0E', text: '#F5DADA', swatch: '#2A0E0E', border: 'ring-blood-500' },
  { id: 'cloak', label: 'Cloak Green', bg: '#0B2E1C', text: '#A7E3B8', swatch: '#0B2E1C', border: 'ring-doom-500' },
];

export function getStripColor(id: string): StripColor {
  return STRIP_COLORS.find((c) => c.id === id) ?? STRIP_COLORS[0];
}
