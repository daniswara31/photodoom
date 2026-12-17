import { useEffect } from 'react';
import { Camera, CameraOff, FlipHorizontal2, RefreshCcw } from 'lucide-react';
import { getFilter, type FilterId } from '@/lib/filters';

interface CameraStageProps {
  stream: MediaStream | null;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  error: string | null;
  mirrored: boolean;
  onToggleMirror: () => void;
  onRetry: () => void;
  filter: FilterId;
  sessionState: 'idle' | 'countdown' | 'capturing' | 'done';
  countdown: number | null;
  shotCount: number;
  flashKey: number;
}

export function CameraStage({
  stream,
  videoRef,
  error,
  mirrored,
  onToggleMirror,
  onRetry,
  filter,
  sessionState,
  countdown,
  shotCount,
  flashKey,
}: CameraStageProps) {
  useEffect(() => {
    const video = videoRef.current;
    if (video && stream && video.srcObject !== stream) {
      video.srcObject = stream;
      video.play().catch(() => {});
    }
  }, [stream, videoRef]);

  if (error) {
    return (
      <div className="mx-auto flex aspect-[4/3] w-full max-h-[420px] flex-col items-center justify-center gap-4 overflow-hidden rounded-3xl border border-armor-700 bg-armor-800 px-6 text-center shadow-booth">
        <CameraOff className="h-10 w-10 text-doom-300" />
        <div>
          <p className="font-display text-lg font-semibold text-armor-50">Camera unavailable</p>
          <p className="mt-1 max-w-xs text-sm text-armor-300">{error}</p>
        </div>
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-2 rounded-full border border-doom-400 bg-doom-500 px-5 py-2.5 text-sm font-bold text-armor-900 transition hover:bg-doom-400 active:scale-95"
        >
          <RefreshCcw className="h-4 w-4" />
          Try again
        </button>
      </div>
    );
  }

  const showCountdown = (sessionState === 'countdown' || sessionState === 'capturing') && countdown !== null;
  const activeFilter = getFilter(filter);

  return (
    <div className="relative mx-auto aspect-[4/3] w-full max-h-[420px] overflow-hidden rounded-3xl border border-armor-700 bg-armor-900 shadow-booth">
      <video
        ref={videoRef as React.RefObject<HTMLVideoElement>}
        playsInline
        muted
        autoPlay
        className="h-full w-full object-cover"
        style={{
          transform: mirrored ? 'scaleX(-1)' : undefined,
          filter: activeFilter.css === 'none' ? undefined : activeFilter.css,
        }}
      />

      {stream && (
        <>
          {flashKey > 0 && (
            <div key={flashKey} className="pointer-events-none absolute inset-0 z-20 animate-flash-fade bg-white" />
          )}

          {showCountdown && (
            <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-black/25">
              <span
                key={countdown}
                className="animate-count-pulse font-display text-[7rem] font-bold text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.7)] sm:text-[9rem]"
              >
                {countdown}
              </span>
            </div>
          )}

          {sessionState === 'capturing' && (
            <div className="absolute left-1/2 top-4 z-10 flex -translate-x-1/2 gap-2">
              {[0, 1, 2, 3].map((i) => (
                <span key={i} className={`h-2.5 w-2.5 rounded-full transition-colors ${i < shotCount ? 'bg-doom-400' : 'bg-white/35'}`} />
              ))}
            </div>
          )}

          <button
            onClick={onToggleMirror}
            title={mirrored ? 'Turn mirror off' : 'Turn mirror on'}
            aria-pressed={mirrored}
            className="absolute right-3 top-3 z-10 inline-flex items-center gap-2 rounded-full border border-emerald-500/50 bg-black/75 px-3 py-2 text-xs font-bold text-emerald-400 shadow-lg backdrop-blur transition hover:bg-black active:scale-95"
          >
            <FlipHorizontal2 className="h-4 w-4" />
            <span>Mirror</span>
          </button>

          {sessionState === 'idle' && (
            <div className="pointer-events-none absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/20 bg-black/65 px-4 py-2 text-xs font-semibold text-white backdrop-blur">
              <Camera className="h-3.5 w-3.5 text-doom-300" />
              Ready when you are
            </div>
          )}
        </>
      )}
    </div>
  );
}
