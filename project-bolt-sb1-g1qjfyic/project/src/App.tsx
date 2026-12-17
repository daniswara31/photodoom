import { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, Skull } from 'lucide-react';
import { CameraStage } from '@/components/CameraStage';
import { ControlPanel } from '@/components/ControlPanel';
import { StripEditor } from '@/components/StripEditor';
import { getFilter, type FilterId } from '@/lib/filters';
import { type FrameId } from '@/lib/frames';
import { getStripColor } from '@/lib/stripColors';
import { renderStripAsync, type StickerPlacement } from '@/lib/stripRenderer';
import type { StickerId } from '@/lib/stickers';

type SessionState = 'idle' | 'countdown' | 'capturing' | 'done';
const SHOT_COUNT = 4;
const COUNTDOWN_PER_SHOT = 3;
const PAUSE_BETWEEN_SHOTS_MS = 1200;

export default function App() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [mirrored, setMirrored] = useState(true);
  const [sessionState, setSessionState] = useState<SessionState>('idle');
  const [countdown, setCountdown] = useState<number | null>(null);
  const [shotCount, setShotCount] = useState(0);
  const [flashKey, setFlashKey] = useState(0);
  const [caption, setCaption] = useState('DOOM 2026');
  const [colorId, setColorId] = useState('black');
  const [frame, setFrame] = useState<FrameId>('gold');
  const [filter, setFilter] = useState<FilterId>('normal');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stripUrl, setStripUrl] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);
  const photosRef = useRef<string[]>([]);
  const [photos, setPhotos] = useState<string[]>([]);
  const cancelRef = useRef(false);
  const [stickers, setStickers] = useState<StickerPlacement[]>([]);
  const [selectedStickerIndex, setSelectedStickerIndex] = useState<number | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<number | null>(null);
  const [retakeTarget, setRetakeTarget] = useState<number | null>(null);

  const startCamera = useCallback(async () => {
    setCameraError(null);
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError('This browser does not support camera access. Try Chrome, Edge, or Safari over HTTPS.');
        return;
      }
      const media = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false });
      streamRef.current = media;
      setStream(media);
    } catch (error) {
      const name = (error as DOMException)?.name;
      if (name === 'NotAllowedError') setCameraError('Camera access was blocked. Allow it in your browser settings, then try again.');
      else if (name === 'NotFoundError') setCameraError('No camera was found on this device.');
      else setCameraError('Could not start the camera. Another app may be using it.');
    }
  }, []);

  useEffect(() => {
    startCamera();
    return () => streamRef.current?.getTracks().forEach((track) => track.stop());
  }, [startCamera]);

  useEffect(() => {
    const video = videoRef.current;
    if (video && stream && video.srcObject !== stream) {
      video.srcObject = stream;
      video.play().catch(() => {});
    }
  }, [stream]);

  const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

  const captureFrame = (): string => {
    const video = videoRef.current;
    if (!video || video.readyState < 2 || !video.videoWidth || !video.videoHeight) return '';
    const width = video.videoWidth;
    const height = video.videoHeight;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';
    ctx.filter = getFilter(filter).css;
    if (mirrored) {
      ctx.translate(width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, width, height);
    return canvas.toDataURL('image/png');
  };

  const buildStrip = async (photoList: string[], stickerList: StickerPlacement[]) => {
    const canvas = canvasRef.current;
    if (!canvas || photoList.length === 0) return;
    const color = getStripColor(colorId);
    await renderStripAsync(canvas, { photos: photoList, bgColor: color.bg, textColor: color.text, caption, filter, frame, stickers: stickerList });
    setStripUrl(canvas.toDataURL('image/png'));
  };

  const runSession = async () => {
    if (!streamRef.current) return;
    cancelRef.current = false;
    photosRef.current = [];
    setPhotos([]);
    setStickers([]);
    setSelectedStickerIndex(null);
    setSelectedPhoto(null);
    setRetakeTarget(null);
    setShotCount(0);
    setStripUrl(null);
    setSessionState('countdown');
    for (let shot = 0; shot < SHOT_COUNT; shot += 1) {
      for (let time = COUNTDOWN_PER_SHOT; time > 0; time -= 1) {
        if (cancelRef.current) return;
        setCountdown(time);
        await sleep(1000);
      }
      if (cancelRef.current) return;
      setCountdown(null);
      setFlashKey((key) => key + 1);
      const data = captureFrame();
      if (data) {
        photosRef.current = [...photosRef.current, data];
        setPhotos(photosRef.current);
      }
      setShotCount(photosRef.current.length);
      setSessionState('capturing');
      if (shot < SHOT_COUNT - 1) await sleep(PAUSE_BETWEEN_SHOTS_MS);
    }
    setCountdown(null);
    await sleep(350);
    setSessionState('done');
    await buildStrip(photosRef.current, []);
  };

  const retakeOne = async (index: number) => {
    if (!streamRef.current) return;
    cancelRef.current = false;
    setSessionState('countdown');
    for (let time = COUNTDOWN_PER_SHOT; time > 0; time -= 1) {
      if (cancelRef.current) return;
      setCountdown(time);
      await sleep(1000);
    }
    if (cancelRef.current) return;
    setCountdown(null);
    setFlashKey((key) => key + 1);
    const data = captureFrame();
    if (data) {
      const nextPhotos = photosRef.current.map((photo, photoIndex) => (photoIndex === index ? data : photo));
      photosRef.current = nextPhotos;
      setPhotos(nextPhotos);
    }
    setRetakeTarget(null);
    setSelectedPhoto(null);
    setSessionState('done');
    await buildStrip(photosRef.current, stickers);
  };

  useEffect(() => {
    if (sessionState === 'done' && photosRef.current.length) buildStrip(photosRef.current, stickers);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [colorId, filter, frame, caption, stickers, sessionState]);

  const addSticker = (id: StickerId) => {
    setStickers((current) => {
      const next = { stickerId: id, x: 0.5, y: 0.5, size: 0.25, rotation: 0, photoIndex: selectedPhoto ?? 0 };
      setSelectedStickerIndex(current.length);
      return [...current, next];
    });
  };

  const moveSticker = (index: number, x: number, y: number) => setStickers((current) => current.map((sticker, stickerIndex) => stickerIndex === index ? { ...sticker, x, y } : sticker));
  const resizeSticker = (index: number, delta: number) => setStickers((current) => current.map((sticker, stickerIndex) => stickerIndex === index ? { ...sticker, size: Math.min(0.48, Math.max(0.12, sticker.size + delta)) } : sticker));
  const rotateSticker = (index: number, delta: number) => setStickers((current) => current.map((sticker, stickerIndex) => stickerIndex === index ? { ...sticker, rotation: (sticker.rotation + delta) % 360 } : sticker));
  const deleteSticker = (index: number) => { setStickers((current) => current.filter((_, stickerIndex) => stickerIndex !== index)); setSelectedStickerIndex(null); };

  const handleDownload = () => {
    if (!canvasRef.current || !stripUrl) return;
    setDownloading(true);
    const link = document.createElement('a');
    link.href = stripUrl;
    link.download = `doom-photobooth-${Date.now()}.png`;
    link.click();
    setTimeout(() => setDownloading(false), 600);
  };

  const handleRetakeAll = () => {
    cancelRef.current = true;
    photosRef.current = [];
    setPhotos([]);
    setStickers([]);
    setSelectedStickerIndex(null);
    setSelectedPhoto(null);
    setRetakeTarget(null);
    setShotCount(0);
    setStripUrl(null);
    setSessionState('idle');
    setCountdown(null);
  };

  const handlePhotoSelect = (index: number) => {
    setSelectedPhoto((current) => current === index ? null : index);
    setRetakeTarget((current) => current === index ? null : index);
  };

  return (
    <div className="min-h-screen">
      <div className="pointer-events-none fixed inset-0 overflow-hidden"><div className="absolute -left-24 top-16 h-72 w-72 rounded-full bg-doom-500/10 blur-3xl" /><div className="absolute -right-20 bottom-24 h-80 w-80 rounded-full bg-blood-500/10 blur-3xl" /></div>
      <div className="relative mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
        <header className="mb-8 flex flex-col items-center text-center"><span className="inline-flex items-center gap-2 rounded-full border border-doom-700 bg-armor-800/80 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-doom-300 shadow-card"><Skull className="h-3.5 w-3.5" />Latveria Event Photobooth</span><h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-armor-50 text-balance sm:text-5xl">Kneel before the lens.<span className="text-doom-400"> Doom remembers all.</span></h1><p className="mt-3 max-w-md text-sm font-semibold text-armor-300 sm:text-base">Four shots, one decree. Adorn it with stickers, seal it, print it.</p></header>
        <main className="grid gap-6 lg:grid-cols-[1fr_300px_300px] lg:items-start">
          <section>{stream || cameraError ? <CameraStage stream={stream} videoRef={videoRef} error={cameraError} mirrored={mirrored} onToggleMirror={() => setMirrored((value) => !value)} onRetry={() => { streamRef.current?.getTracks().forEach((track) => track.stop()); streamRef.current = null; setStream(null); startCamera(); }} filter={filter} sessionState={sessionState} countdown={countdown} shotCount={shotCount} flashKey={flashKey} /> : <div className="flex aspect-[4/3] w-full max-h-[420px] items-center justify-center rounded-3xl border border-armor-700 bg-armor-800"><div className="flex flex-col items-center gap-3 text-armor-300"><Camera className="h-8 w-8 animate-pulse" /><p className="text-sm font-semibold">Waking the machine...</p></div></div>}</section>
          <section className="order-3 lg:order-2"><StripEditor stripUrl={stripUrl} canvasRef={canvasRef} photos={photos} filter={filter} sessionState={sessionState} shotCount={shotCount} caption={caption} stickers={stickers} selectedPhoto={selectedPhoto} selectedStickerIndex={selectedStickerIndex} onSelectPhoto={handlePhotoSelect} onSelectSticker={setSelectedStickerIndex} onMoveSticker={moveSticker} onResizeSticker={resizeSticker} onRotateSticker={rotateSticker} onDeleteSticker={deleteSticker} retakeTarget={retakeTarget} /></section>
          <section className="order-2 lg:order-3"><ControlPanel caption={caption} onCaptionChange={setCaption} colorId={colorId} onColorChange={setColorId} frame={frame} onFrameChange={setFrame} filter={filter} onFilterChange={setFilter} sessionState={sessionState} onStart={runSession} onDownload={handleDownload} onPrint={() => { if (stripUrl) window.print(); }} onRetake={handleRetakeAll} onRetakeOne={retakeOne} onCancelRetakeOne={() => { cancelRef.current = true; setRetakeTarget(null); setSessionState('done'); }} retakeTarget={retakeTarget} selectedPhoto={selectedPhoto} onAddSticker={addSticker} selectedStickerIndex={selectedStickerIndex} onDeleteSelectedSticker={() => { if (selectedStickerIndex !== null) deleteSticker(selectedStickerIndex); }} downloading={downloading} /></section>
        </main>
        <footer className="mt-10 text-center text-xs font-semibold text-armor-400">Works best in Chrome or Safari with a webcam. Everything stays on your device.</footer>
      </div>
    </div>
  );
}
