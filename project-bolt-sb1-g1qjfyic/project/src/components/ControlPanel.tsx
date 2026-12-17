import { useState } from 'react';
import { Camera, Download, Frame, Palette, Printer, RotateCcw, Shield, Sparkles, Sticker, Type, Wand2, X } from 'lucide-react';
import { FILTERS, type FilterId } from '@/lib/filters';
import { FRAME_OPTIONS, type FrameId } from '@/lib/frames';
import { STICKERS, getStickerDataUrl, type StickerId } from '@/lib/stickers';
import { STRIP_COLORS } from '@/lib/stripColors';

interface ControlPanelProps {
  caption: string;
  onCaptionChange: (value: string) => void;
  colorId: string;
  onColorChange: (id: string) => void;
  frame: FrameId;
  onFrameChange: (frame: FrameId) => void;
  filter: FilterId;
  onFilterChange: (filter: FilterId) => void;
  sessionState: 'idle' | 'countdown' | 'capturing' | 'done';
  onStart: () => void;
  onDownload: () => void;
  onPrint: () => void;
  onRetake: () => void;
  onRetakeOne: (index: number) => void;
  onCancelRetakeOne: () => void;
  retakeTarget: number | null;
  selectedPhoto: number | null;
  onAddSticker: (id: StickerId) => void;
  selectedStickerIndex: number | null;
  onDeleteSelectedSticker: () => void;
  downloading: boolean;
}

export function ControlPanel({
  caption,
  onCaptionChange,
  colorId,
  onColorChange,
  frame,
  onFrameChange,
  filter,
  onFilterChange,
  sessionState,
  onStart,
  onDownload,
  onPrint,
  onRetake,
  onRetakeOne,
  onCancelRetakeOne,
  retakeTarget,
  selectedPhoto,
  onAddSticker,
  selectedStickerIndex,
  onDeleteSelectedSticker,
  downloading,
}: ControlPanelProps) {
  const [stickerOpen, setStickerOpen] = useState(false);
  const busy = sessionState === 'countdown' || sessionState === 'capturing';
  const done = sessionState === 'done';

  return (
    <div className="flex max-h-[calc(100vh-120px)] flex-col gap-5 overflow-y-auto rounded-3xl border border-armor-700 bg-armor-800/90 p-6 shadow-card backdrop-blur lg:sticky lg:top-6">
      <div className="shrink-0">
        <label className="flex items-center gap-2 text-sm font-bold text-armor-100"><Type className="h-4 w-4 text-doom-400" />Strip caption</label>
        <input type="text" value={caption} maxLength={32} onChange={(event) => onCaptionChange(event.target.value)} placeholder="DOOM 2026" disabled={busy} className="mt-2 w-full rounded-xl border-2 border-armor-600 bg-armor-900/60 px-4 py-3 font-display text-sm font-semibold tracking-wide text-armor-100 uppercase placeholder:text-armor-500 focus:border-doom-400 focus:outline-none focus:ring-4 focus:ring-doom-900/60 transition disabled:opacity-50" />
        <p className="mt-1.5 text-xs text-armor-300">Today's date is stamped underneath.</p>
      </div>

      <div className="shrink-0">
        <p className="flex items-center gap-2 text-sm font-bold text-armor-100"><Palette className="h-4 w-4 text-doom-400" />Strip color</p>
        <div className="mt-2.5 grid grid-cols-5 gap-2">
          {STRIP_COLORS.map((color) => <button key={color.id} onClick={() => onColorChange(color.id)} disabled={busy} title={color.label} aria-label={color.label} className={`flex h-12 items-center justify-center rounded-xl ring-2 ring-offset-2 ring-offset-armor-800 transition-all active:scale-90 disabled:opacity-40 ${colorId === color.id ? `${color.border} scale-105` : 'ring-transparent hover:ring-armor-500'}`}><span className="h-8 w-8 rounded-lg border border-black/30 shadow-inner" style={{ backgroundColor: color.swatch }} /></button>)}
        </div>
        <p className="mt-1.5 text-xs font-semibold text-armor-300">{STRIP_COLORS.find((color) => color.id === colorId)?.label}</p>
      </div>

      <div className="shrink-0">
        <p className="flex items-center gap-2 text-sm font-bold text-armor-100"><Frame className="h-4 w-4 text-doom-400" />Photo slot frame</p>
        <div className="mt-2.5 grid grid-cols-3 gap-2">
          {FRAME_OPTIONS.map((option) => <button key={option.id} onClick={() => onFrameChange(option.id)} disabled={busy} className={`rounded-xl border-2 px-2 py-2.5 text-xs font-bold transition active:scale-95 disabled:opacity-40 ${frame === option.id ? 'border-doom-400 bg-doom-900/50 text-doom-200' : 'border-armor-600 bg-armor-900/40 text-armor-300 hover:border-armor-400'}`}><span className="mx-auto mb-1 block h-3 w-10 rounded-sm border-2" style={{ borderColor: option.swatch }} />{option.label}</button>)}
        </div>
      </div>

      <div className="shrink-0">
        <p className="flex items-center gap-2 text-sm font-bold text-armor-100"><Wand2 className="h-4 w-4 text-doom-400" />Photo filter</p>
        <div className="mt-2.5 grid grid-cols-3 gap-2">
          {FILTERS.map((option) => <button key={option.id} onClick={() => onFilterChange(option.id)} disabled={busy} className={`rounded-xl border-2 px-2 py-2.5 text-xs font-bold transition active:scale-95 disabled:opacity-40 ${filter === option.id ? 'border-doom-400 bg-doom-900/40 text-doom-200' : 'border-armor-600 bg-armor-900/40 text-armor-300 hover:border-armor-400'}`}>{option.label}</button>)}
        </div>
      </div>

      {done && (
        <div className="shrink-0 rounded-2xl border border-armor-700 bg-armor-900/35 p-3">
          <button onClick={() => setStickerOpen((open) => !open)} className="flex w-full items-center justify-between text-sm font-bold text-armor-100"><span className="flex items-center gap-2"><Sticker className="h-4 w-4 text-doom-400" />Sticker drawer</span><span className="text-xs text-doom-300">{stickerOpen ? 'Close' : 'Open'}</span></button>
          {stickerOpen && <div className="mt-3 grid grid-cols-4 gap-2">{STICKERS.map((sticker) => <button key={sticker.id} onClick={() => onAddSticker(sticker.id)} title={`Add ${sticker.label}`} className="flex aspect-square items-center justify-center rounded-lg border-2 border-armor-600 bg-armor-800 transition hover:border-doom-400 hover:bg-doom-900/40 active:scale-90"><img src={getStickerDataUrl(sticker.id)} alt={sticker.label} className="h-9 w-9" /></button>)}</div>}
          {stickerOpen && (selectedStickerIndex !== null ? <button onClick={onDeleteSelectedSticker} className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border-2 border-blood-500 px-3 py-2 text-xs font-bold text-blood-100 transition hover:bg-blood-600 active:scale-95"><X className="h-3.5 w-3.5" />Remove selected sticker</button> : <p className="mt-2 text-xs text-armor-300">Choose a sticker, then drag it on the strip.</p>)}
        </div>
      )}

      <div className="mt-auto flex flex-col gap-3 border-t border-armor-700 pt-5">
        {sessionState !== 'done' ? <>
          {retakeTarget !== null && <button onClick={onCancelRetakeOne} className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-armor-500 px-6 py-3 font-display text-sm font-bold text-armor-200 transition hover:border-armor-300 active:scale-[0.98]"><X className="h-4 w-4" />Cancel single retake</button>}
          <button onClick={onStart} disabled={busy || retakeTarget !== null} className="group flex w-full items-center justify-center gap-3 rounded-2xl border border-doom-300 bg-doom-500 px-6 py-4 font-display text-lg font-bold text-armor-900 shadow-glow transition hover:bg-doom-400 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"><Sparkles className="h-5 w-5 transition-transform group-hover:scale-110" />{busy ? 'Capturing...' : 'Start Photo Session'}</button>
        </> : <>
          {retakeTarget !== null && <button onClick={() => onRetakeOne(retakeTarget)} className="flex w-full items-center justify-center gap-2 rounded-2xl border border-doom-300 bg-doom-400 px-6 py-4 font-display text-base font-bold text-armor-900 shadow-glow transition hover:bg-doom-300 active:scale-[0.98]"><Camera className="h-5 w-5" />Retake photo {retakeTarget + 1}</button>}
          {selectedPhoto !== null && retakeTarget === null && <p className="rounded-xl border border-doom-700 bg-doom-900/30 px-4 py-2.5 text-center text-xs font-semibold text-doom-200">Photo {selectedPhoto + 1} selected — tap it again to clear.</p>}
          <button onClick={onDownload} disabled={downloading} className="flex w-full items-center justify-center gap-2 rounded-2xl border border-doom-300 bg-doom-500 px-6 py-4 font-display text-base font-bold text-armor-900 shadow-glow transition hover:bg-doom-400 active:scale-[0.98] disabled:opacity-60"><Download className="h-5 w-5" />{downloading ? 'Preparing...' : 'Download Strip (PNG)'}</button>
          <div className="grid grid-cols-2 gap-3"><button onClick={onPrint} className="flex items-center justify-center gap-2 rounded-2xl border-2 border-armor-300 px-4 py-3.5 font-display text-sm font-bold text-armor-100 transition hover:bg-armor-300 hover:text-armor-900 active:scale-[0.98]"><Printer className="h-4 w-4" />Print</button><button onClick={onRetake} className="flex items-center justify-center gap-2 rounded-2xl border-2 border-armor-600 px-4 py-3.5 font-display text-sm font-bold text-armor-300 transition hover:border-blood-500 hover:text-blood-100 active:scale-[0.98]"><RotateCcw className="h-4 w-4" />Retake all</button></div>
        </>}
      </div>
    </div>
  );
}
