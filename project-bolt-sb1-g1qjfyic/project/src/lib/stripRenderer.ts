import type { FilterId } from './filters';
import { getSticker, getStickerDataUrl, type StickerId } from './stickers';
import type { FrameId } from './frames';

export interface StickerPlacement {
  stickerId: StickerId;
  x: number;
  y: number;
  size: number;
  rotation: number;
  photoIndex: number;
}

export interface StripRenderOptions {
  photos: string[];
  bgColor: string;
  textColor: string;
  caption: string;
  filter: FilterId;
  frame: FrameId;
  stickers?: StickerPlacement[];
}

type InternalRenderOptions = StripRenderOptions & {
  imageCache?: Map<string, HTMLImageElement>;
};

export const PHOTO_W = 480;
export const PHOTO_H = 360;
export const PAD_X = 20;
export const GAP = 18;
export const TOP_PAD = 24;
export const FOOTER_H = 118;
export const STRIP_W = PAD_X * 2 + PHOTO_W;
export const STRIP_H = TOP_PAD + 4 * PHOTO_H + 3 * GAP + FOOTER_H;

export function renderStrip(canvas: HTMLCanvasElement, opts: InternalRenderOptions): void {
  const { photos, bgColor, textColor, caption, filter, frame, stickers = [], imageCache } = opts;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const footerTop = TOP_PAD + 4 * PHOTO_H + 3 * GAP;
  canvas.width = STRIP_W;
  canvas.height = STRIP_H;
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, STRIP_W, STRIP_H);

  photos.slice(0, 4).forEach((src, index) => {
    const image = getImage(src, imageCache);
    if (!image.complete || !image.naturalWidth) return;
    const y = TOP_PAD + index * (PHOTO_H + GAP);
    ctx.save();
    ctx.filter = filterCssToCanvas(filter);
    drawCover(ctx, image, PAD_X, y, PHOTO_W, PHOTO_H);
    ctx.restore();
    drawFrame(ctx, frame, PAD_X, y, PHOTO_W, PHOTO_H);
  });

  for (const placement of stickers) {
    const image = getImage(getStickerDataUrl(placement.stickerId), imageCache);
    if (!image.complete || !image.naturalWidth) continue;
    const y = TOP_PAD + placement.photoIndex * (PHOTO_H + GAP);
    const drawSize = placement.size * PHOTO_W;
    const cx = PAD_X + placement.x * PHOTO_W;
    const cy = y + placement.y * PHOTO_H;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((placement.rotation * Math.PI) / 180);
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = drawSize * 0.12;
    ctx.drawImage(image, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
    ctx.restore();
  }

  const text = caption.trim();
  if (text) {
    ctx.save();
    ctx.fillStyle = textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `800 34px "Cinzel", serif`;
    ctx.fillText(text.toUpperCase(), STRIP_W / 2, footerTop + FOOTER_H / 2 - 8, STRIP_W - 48);
    ctx.font = `600 15px "Rajdhani", sans-serif`;
    ctx.globalAlpha = 0.65;
    ctx.fillText(
      new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
      STRIP_W / 2,
      footerTop + FOOTER_H / 2 + 26,
      STRIP_W - 48,
    );
    ctx.restore();
  }
}

export async function renderStripAsync(canvas: HTMLCanvasElement, opts: StripRenderOptions): Promise<void> {
  const sources = [
    ...opts.photos,
    ...(opts.stickers ?? []).map((sticker) => getStickerDataUrl(sticker.stickerId)),
  ];
  const images = await Promise.all(sources.map(loadImage));
  const imageCache = new Map(sources.map((source, index) => [source, images[index]]));
  renderStrip(canvas, { ...opts, imageCache });
}

function getImage(src: string, imageCache?: Map<string, HTMLImageElement>): HTMLImageElement {
  const cached = imageCache?.get(src);
  if (cached) return cached;
  const image = new Image();
  image.src = src;
  return image;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

function filterCssToCanvas(filter: FilterId): string {
  switch (filter) {
    case 'bw':
      return 'grayscale(1) contrast(1.5) brightness(0.86)';
    case 'warm':
      return 'sepia(0.72) hue-rotate(68deg) saturate(0.9) contrast(1.28) brightness(0.76)';
    default:
      return 'none';
  }
}

function drawCover(ctx: CanvasRenderingContext2D, image: HTMLImageElement, x: number, y: number, w: number, h: number): void {
  const scale = Math.max(w / image.naturalWidth, h / image.naturalHeight);
  const dw = image.naturalWidth * scale;
  const dh = image.naturalHeight * scale;
  ctx.drawImage(image, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}

function drawFrame(ctx: CanvasRenderingContext2D, frame: FrameId, x: number, y: number, w: number, h: number): void {
  if (frame === 'none') return;
  ctx.save();
  if (frame === 'gold') {
    const gold = ctx.createLinearGradient(x, y, x + w, y + h);
    gold.addColorStop(0, '#fff1a6');
    gold.addColorStop(0.28, '#b87916');
    gold.addColorStop(0.52, '#ffe37a');
    gold.addColorStop(0.8, '#8b5710');
    gold.addColorStop(1, '#f4ce59');
    ctx.strokeStyle = gold;
    ctx.lineWidth = 12;
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 7;
    ctx.strokeRect(x + 6, y + 6, w - 12, h - 12);
    ctx.strokeStyle = '#fff1a6';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 13, y + 13, w - 26, h - 26);
  } else {
    ctx.strokeStyle = '#111813';
    ctx.lineWidth = 14;
    ctx.strokeRect(x + 7, y + 7, w - 14, h - 14);
    ctx.strokeStyle = '#9eaba1';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 15, y + 15, w - 30, h - 30);
    ctx.fillStyle = '#c7d0c8';
    for (const [rx, ry] of [[x + 15, y + 15], [x + w - 15, y + 15], [x + 15, y + h - 15], [x + w - 15, y + h - 15]]) {
      ctx.beginPath();
      ctx.arc(rx, ry, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#35413a';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  ctx.restore();
}
