export type FrameId = 'none' | 'gold' | 'riveted';

export interface FrameOption {
  id: FrameId;
  label: string;
  swatch: string;
}

export const FRAME_OPTIONS: FrameOption[] = [
  { id: 'none', label: 'No frame', swatch: '#242E28' },
  { id: 'gold', label: 'Metallic Gold', swatch: '#D6A93A' },
  { id: 'riveted', label: 'Riveted Iron', swatch: '#7D8B83' },
];

export function getFrame(id: FrameId): FrameOption {
  return FRAME_OPTIONS.find((frame) => frame.id === id) ?? FRAME_OPTIONS[0];
}
