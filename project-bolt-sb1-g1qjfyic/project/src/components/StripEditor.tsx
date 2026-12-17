import { useRef } from 'react';
import { Camera, Image as ImageIcon, Maximize2, RotateCw, Trash2 } from 'lucide-react';
import { getFilter, type FilterId } from '@/lib/filters';
import { getSticker, getStickerDataUrl } from '@/lib/stickers';
import type { StickerPlacement } from '@/lib/stripRenderer';
import { GAP, PAD_X, PHOTO_H, PHOTO_W, STRIP_H, STRIP_W, TOP_PAD } from '@/lib/stripRenderer';

interface StripEditorProps {
  stripUrl: string | null;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  photos: string[];
  filter: FilterId;
  sessionState: 'idle' | 'countdown' | 'capturing' | 'done';
  shotCount: number;
  caption: string;
  stickers: StickerPlacement[];
  selectedPhoto: number | null;
  selectedStickerIndex: number | null;
  onSelectPhoto: (i: number) => void;
  onSelectSticker: (index: number | null) => void;
  onMoveSticker: (index: number, x: number, y: number) => void;
  onResizeSticker: (index: number, delta: number) => void;
  onRotateSticker: (index: number, delta: number) => void;
  onDeleteSticker: (index: number) => void;
  retakeTarget: number | null;
}

export function StripEditor({
  stripUrl,
  canvasRef,
  photos,
  filter,
  sessionState,
  shotCount,
  caption,
  stickers,
  selectedPhoto,
  selectedStickerIndex,
  onSelectPhoto,
  onSelectSticker,
  onMoveSticker,
  onResizeSticker,
  onRotateSticker,
  onDeleteSticker,
  retakeTarget,
}: StripEditorProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const dragIndex = useRef<number | null>(null);
  const done = sessionState === 'done' && stripUrl !== null;
  const photoFilter = getFilter(filter).css === 'none' ? undefined : getFilter(filter).css;

  const pointerMove = (e: React.PointerEvent) => {
    const index = dragIndex.current;
    if (index === null || !overlayRef.current) return;
    const sticker = stickers[index];
    const rect = overlayRef.current.getBoundingClientRect();
    const canvasX = ((e.clientX - rect.left) / rect.width) * STRIP_W;
    const canvasY = ((e.clientY - rect.top) / rect.height) * STRIP_H;
    const photoY = TOP_PAD + sticker.photoIndex * (PHOTO_H + GAP);
    const localX = (canvasX - PAD_X) / PHOTO_W;
    const localY = (canvasY - photoY) / PHOTO_H;
    onMoveSticker(index, Math.min(0.95, Math.max(0.05, localX)), Math.min(0.95, Math.max(0.05, localY)));
    e.preventDefault();
  };

  const stopDrag = () => {
    dragIndex.current = null;
  };

  if (!done) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-3xl border border-armor-700 bg-armor-800/70 p-6 shadow-card backdrop-blur">
        <p className="flex items-center gap-2 self-start text-sm font-bold uppercase tracking-wider text-doom-300">
          <ImageIcon className="h-4 w-4" />
          Your strip
        </p>
        <div className="w-full max-w-[240px] rounded-lg border-2 border-dashed border-armor-600 bg-armor-900/60 p-3">
          <div className="flex flex-col gap-2.5">
            {[0, 1, 2, 3].map((index) => (
              <div key={index} className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded bg-armor-800">
                {photos[index] ? (
                  <img src={photos[index]} alt={`Captured photo ${index + 1}`} className="h-full w-full object-cover" style={{ filter: photoFilter }} />
                ) : sessionState === 'capturing' && index === shotCount ? (
                  <span className="font-display text-lg font-bold text-doom-300">SNAP</span>
                ) : (
                  <ImageIcon className="h-5 w-5 text-armor-600" />
                )}
              </div>
            ))}
            <p className="py-2 text-center font-display text-xs font-bold uppercase tracking-widest text-armor-500">
              {caption.trim() ? caption.trim().slice(0, 18) : 'DOOM'}
            </p>
          </div>
        </div>
        <canvas ref={canvasRef as React.RefObject<HTMLCanvasElement>} className="hidden" aria-hidden />
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4 rounded-3xl border border-armor-700 bg-armor-800/70 p-6 shadow-card backdrop-blur">
      <p className="flex items-center gap-2 self-start text-sm font-bold uppercase tracking-wider text-doom-300">
        <ImageIcon className="h-4 w-4" />
        Your strip
      </p>

      <div className="grid w-full max-w-[300px] grid-cols-4 gap-2">
        {photos.slice(0, 4).map((src, index) => (
          <button
            key={index}
            onClick={() => onSelectPhoto(index)}
            title={`Select photo ${index + 1} to retake`}
            className={`group relative aspect-[4/3] overflow-hidden rounded-lg border-2 transition active:scale-95 ${selectedPhoto === index ? 'border-doom-400 shadow-glow' : 'border-armor-600 hover:border-armor-400'}`}
          >
            <img src={src} alt={`Photo ${index + 1}`} className="h-full w-full object-cover" style={{ filter: photoFilter }} />
            <span className={`absolute inset-0 flex items-center justify-center bg-black/65 text-[10px] font-bold uppercase tracking-wide text-white transition-opacity ${retakeTarget === index ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
              <Camera className="h-4 w-4" />
            </span>
          </button>
        ))}
      </div>
      <p className="-mt-2 text-xs font-semibold text-armor-400">Select a photo, then retake only that frame.</p>

      <div
        ref={overlayRef}
        onPointerMove={pointerMove}
        onPointerUp={stopDrag}
        onPointerCancel={stopDrag}
        className="relative w-full max-w-[240px] touch-none select-none"
        style={{ aspectRatio: `${STRIP_W} / ${STRIP_H}` }}
      >
        <img src={stripUrl} alt="Photo strip" className="h-full w-full rounded-lg shadow-booth animate-pop-in" />

        {stickers.map((sticker, index) => {
          const photoY = TOP_PAD + sticker.photoIndex * (PHOTO_H + GAP);
          const left = ((PAD_X + sticker.x * PHOTO_W - (sticker.size * PHOTO_W) / 2) / STRIP_W) * 100;
          const top = ((photoY + sticker.y * PHOTO_H - (sticker.size * PHOTO_W) / 2) / STRIP_H) * 100;
          const size = ((sticker.size * PHOTO_W) / STRIP_W) * 100;
          const selected = selectedStickerIndex === index;
          return (
            <div
              key={index}
              role="button"
              tabIndex={0}
              onClick={() => onSelectSticker(index)}
              onPointerDown={(e) => {
                dragIndex.current = index;
                onSelectSticker(index);
                overlayRef.current?.setPointerCapture(e.pointerId);
                e.preventDefault();
              }}
              className={`absolute z-10 rounded-md border-2 ${selected ? 'border-doom-400 shadow-glow' : 'border-transparent hover:border-armor-300'}`}
              style={{ left: `${left}%`, top: `${top}%`, width: `${size}%`, height: `${size}%`, transform: `rotate(${sticker.rotation}deg)`, cursor: 'grab' }}
              title={`${getSticker(sticker.stickerId).label} — drag to move`}
            >
              <img src={getStickerDataUrl(sticker.stickerId)} alt={getSticker(sticker.stickerId).label} className="pointer-events-none h-full w-full" draggable={false} />
              {selected && (
                <div className="absolute -right-2 -top-2 flex gap-1 rounded-full border border-armor-500 bg-armor-900 p-1 shadow-lg" onPointerDown={(e) => e.stopPropagation()}>
                  <button onClick={() => onResizeSticker(index, 0.04)} className="flex h-5 w-5 items-center justify-center rounded-full bg-doom-500 text-armor-900 hover:bg-doom-300" title="Make sticker larger">
                    <Maximize2 className="h-3 w-3" />
                  </button>
                  <button onClick={() => onRotateSticker(index, 15)} className="flex h-5 w-5 items-center justify-center rounded-full bg-armor-200 text-armor-900 hover:bg-white" title="Rotate sticker">
                    <RotateCw className="h-3 w-3" />
                  </button>
                  <button onClick={() => onDeleteSticker(index)} className="flex h-5 w-5 items-center justify-center rounded-full bg-blood-500 text-white hover:bg-blood-600" title="Delete sticker">
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
