export type StickerId = 'iron-mask' | 'mystic-sparks' | 'royal-crown' | 'doom-seal';

export interface StickerDef {
  id: StickerId;
  label: string;
  svg: string;
}

const svgDataUrl = (svg: string): string => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

export const STICKERS: StickerDef[] = [
  {
    id: 'iron-mask',
    label: 'Iron Mask',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="m" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f4f7f2"/><stop offset=".35" stop-color="#aab6ad"/><stop offset=".7" stop-color="#4b5850"/><stop offset="1" stop-color="#d8e1d9"/></linearGradient></defs><path fill="url(#m)" stroke="#111813" stroke-width="3" d="M50 5 86 25 78 82 50 97 22 82 14 25Z"/><path fill="#101510" d="M25 38h19v9H25zm31 0h19v9H56zM43 67h14v9H43z"/><path fill="#65736a" stroke="#111813" stroke-width="2" d="m24 52 21 7-8 7zm52 0-21 7 8 7z"/></svg>`,
  },
  {
    id: 'mystic-sparks',
    label: 'Mystic Energy',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><filter id="g"><feGaussianBlur stdDeviation="2"/></filter></defs><g fill="none" stroke="#42f58a" stroke-linecap="round"><path filter="url(#g)" stroke="#22b45f" stroke-width="9" d="M50 8v84M8 50h84M20 20l60 60M80 20 20 80"/><path stroke="#b5ffd0" stroke-width="4" d="M50 8v84M8 50h84M20 20l60 60M80 20 20 80"/><path stroke="#22b45f" stroke-width="3" d="M50 18c18 7 25 18 32 32M50 82C32 75 25 64 18 50"/></g></svg>`,
  },
  {
    id: 'royal-crown',
    label: 'Royal Crown',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff1a6"/><stop offset=".45" stop-color="#e1aa2d"/><stop offset="1" stop-color="#8b5710"/></linearGradient></defs><path fill="url(#g)" stroke="#4f3109" stroke-width="3" d="M8 28 28 45 50 10l22 35 20-17-8 55H16Z"/><path fill="#8f1f1f" stroke="#4f3109" stroke-width="2" d="M43 59h14v14H43z"/><path fill="#d8f3dc" d="M50 22a6 6 0 1 0 0 .1zm-23 24a5 5 0 1 0 0 .1zm46 0a5 5 0 1 0 0 .1z"/></svg>`,
  },
  {
    id: 'doom-seal',
    label: 'DOOM APPROVED Seal',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><radialGradient id="r"><stop stop-color="#d94a4a"/><stop offset="1" stop-color="#7a1515"/></radialGradient></defs><circle cx="50" cy="50" r="43" fill="url(#r)" stroke="#f0b5a8" stroke-width="3"/><circle cx="50" cy="50" r="34" fill="none" stroke="#f5dada" stroke-width="2" stroke-dasharray="3 3"/><path fill="#f5dada" d="M50 25 56 42l18 1-14 11 5 18-15-10-15 10 5-18-14-11 18-1z"/><text x="50" y="91" fill="#fff" font-size="7" font-family="sans-serif" font-weight="700" text-anchor="middle">DOOM APPROVED</text></svg>`,
  },
];

export function getSticker(id: StickerId): StickerDef {
  return STICKERS.find((sticker) => sticker.id === id) ?? STICKERS[0];
}

export function getStickerDataUrl(id: StickerId): string {
  return svgDataUrl(getSticker(id).svg);
}
