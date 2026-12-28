import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Maximize2, Pause, Play, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { ensureModelViewerLoaded } from '../utils/modelViewer';

interface Viewer360Props {
  name: string;
  poster: string;
  alt: string;
  modelUrl?: string;
  frameSequence?: string[];
  onExpand?: () => void;
  compact?: boolean;
}

type ModelViewerEl = HTMLElement & {
  fieldOfView?: string;
  cameraOrbit?: string;
  cameraTarget?: string;
  zoom?: (delta: number) => void;
  resetTurntableRotation?: () => void;
};

const DEFAULT_FOV = 34;
const MIN_FOV = 16;
const MAX_FOV = 54;

/**
 * Genuine interactive 360° product viewer supporting:
 * 1) Real GLB/GLTF 3D rendering via lazy-loaded `@google/model-viewer` (Three.js under the hood)
 * 2) Multi-angle 360° image sequences (`frameSequence`)
 * Never simulates 360° rotation from a single static image; gracefully falls back when unavailable.
 */
export function Viewer360({
  name,
  poster,
  alt,
  modelUrl,
  frameSequence,
  onExpand,
  compact = false,
}: Viewer360Props) {
  const hasSequence = Array.isArray(frameSequence) && frameSequence.length >= 4;
  const hasModel = Boolean(modelUrl);

  const [mvReady, setMvReady] = useState(false);
  const [mvError, setMvError] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [fov, setFov] = useState(DEFAULT_FOV);
  const [seqIndex, setSeqIndex] = useState(0);
  const [seqZoom, setSeqZoom] = useState(1);

  const viewerRef = useRef<ModelViewerEl | null>(null);
  const dragStartX = useRef<number | null>(null);
  const dragStartIdx = useRef<number>(0);

  // Lazy-load model-viewer ONLY when a GLB viewer actually mounts
  useEffect(() => {
    if (!hasModel || hasSequence) return;
    let cancelled = false;
    ensureModelViewerLoaded()
      .then(() => {
        if (!cancelled) setMvReady(true);
      })
      .catch(() => {
        if (!cancelled) setMvError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [hasModel, hasSequence]);

  // Listen for WebGL/GLB load errors for graceful fallback
  useEffect(() => {
    const el = viewerRef.current;
    if (!el || !mvReady) return;
    const onError = () => setMvError(true);
    el.addEventListener('error', onError);
    return () => el.removeEventListener('error', onError);
  }, [mvReady]);

  // Sync FOV zoom & auto-rotate onto model-viewer element
  useEffect(() => {
    const el = viewerRef.current;
    if (!el || !mvReady) return;
    el.setAttribute('field-of-view', `${fov}deg`);
  }, [fov, mvReady]);

  useEffect(() => {
    const el = viewerRef.current;
    if (!el || !mvReady) return;
    if (autoRotate) {
      el.setAttribute('auto-rotate', '');
    } else {
      el.removeAttribute('auto-rotate');
    }
  }, [autoRotate, mvReady]);

  // Auto-advance for multi-angle image sequences when idle
  useEffect(() => {
    if (!hasSequence || !autoRotate || !frameSequence) return;
    const timer = window.setInterval(() => {
      setSeqIndex((prev) => (prev + 1) % frameSequence.length);
    }, 180);
    return () => window.clearInterval(timer);
  }, [hasSequence, autoRotate, frameSequence]);

  const handleZoomIn = () => {
    if (hasSequence) {
      setSeqZoom((z) => Math.min(2.2, Number((z + 0.25).toFixed(2))));
    } else {
      setFov((f) => Math.max(MIN_FOV, f - 5));
    }
  };

  const handleZoomOut = () => {
    if (hasSequence) {
      setSeqZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))));
    } else {
      setFov((f) => Math.min(MAX_FOV, f + 5));
    }
  };

  const handleReset = () => {
    if (hasSequence) {
      setSeqIndex(0);
      setSeqZoom(1);
      setAutoRotate(true);
      return;
    }
    setFov(DEFAULT_FOV);
    setAutoRotate(true);
    const el = viewerRef.current;
    if (el) {
      el.setAttribute('camera-orbit', 'auto auto auto');
      el.setAttribute('camera-target', 'auto auto auto');
      el.setAttribute('field-of-view', `${DEFAULT_FOV}deg`);
    }
  };

  const onSeqPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!hasSequence) return;
    setAutoRotate(false);
    dragStartX.current = e.clientX;
    dragStartIdx.current = seqIndex;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onSeqPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null || !frameSequence) return;
    const dx = e.clientX - dragStartX.current;
    const step = Math.round(dx / 12);
    const len = frameSequence.length;
    setSeqIndex((((dragStartIdx.current - step) % len) + len) % len);
  };

  const onSeqPointerUp = () => {
    dragStartX.current = null;
  };

  // Graceful fallback when neither sequence nor working 3D model is available
  if ((!hasModel && !hasSequence) || mvError) {
    return (
      <div className="relative h-full w-full bg-[#F1F5F3]">
        <img
          src={poster}
          alt={alt}
          loading="lazy"
          className="h-full w-full object-contain p-4"
        />
        <span className="absolute bottom-3 left-3 rounded-full border border-[#CBD5E1] bg-white/95 px-2.5 py-1 text-[11px] font-medium text-[#334155]">
          {mvError ? '3D preview unavailable on this device' : 'Studio photo view'}
        </span>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full select-none bg-[#F1F5F3]">
      {hasSequence && frameSequence ? (
        <div
          onPointerDown={onSeqPointerDown}
          onPointerMove={onSeqPointerMove}
          onPointerUp={onSeqPointerUp}
          onPointerCancel={onSeqPointerUp}
          className="flex h-full w-full cursor-grab items-center justify-center overflow-hidden active:cursor-grabbing"
          style={{ touchAction: 'pan-y' }}
          aria-label={`Drag to rotate ${name} 360 degrees`}
        >
          <img
            src={frameSequence[seqIndex]}
            alt={alt}
            draggable={false}
            style={{ transform: `scale(${seqZoom})` }}
            className="h-full w-full object-contain p-4 transition-transform duration-150"
          />
        </div>
      ) : mvReady ? (
        <model-viewer
          ref={viewerRef as never}
          src={modelUrl}
          poster={poster}
          alt={alt}
          camera-controls=""
          auto-rotate={autoRotate ? '' : undefined}
          auto-rotate-delay="1200"
          rotation-per-second="20deg"
          shadow-intensity="0.85"
          shadow-softness="0.9"
          exposure="1.05"
          field-of-view={`${fov}deg`}
          loading="eager"
          touch-action="pan-y"
          interaction-prompt="auto"
          onPointerDown={() => setAutoRotate(false)}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center bg-[#F1F5F3]">
          <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#CBD5E1] border-t-[#1D4ED8]" />
          <p className="mt-2.5 text-xs font-medium text-[#334155]">Loading 360° 3D view...</p>
        </div>
      )}

      {/* Compact Interactive Controls Toolbar */}
      <div
        className={`absolute ${compact ? 'bottom-2.5 left-2.5' : 'bottom-3 left-3'} z-10 flex items-center gap-1 rounded-full border border-[#CBD5E1] bg-white/95 p-1 shadow-sm backdrop-blur`}
        role="toolbar"
        aria-label={`360 degree viewer controls for ${name}`}
      >
        <button
          type="button"
          onClick={() => setAutoRotate((prev) => !prev)}
          aria-label={autoRotate ? 'Pause auto-rotation' : 'Start auto-rotation'}
          title={autoRotate ? 'Pause rotation' : 'Auto-rotate'}
          className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#0B1F3A] transition hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
        >
          {autoRotate ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
        </button>
        <button
          type="button"
          onClick={handleZoomIn}
          aria-label="Zoom in"
          title="Zoom in"
          className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#0B1F3A] transition hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
        >
          <ZoomIn className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          aria-label="Zoom out"
          title="Zoom out"
          className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#0B1F3A] transition hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
        >
          <ZoomOut className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={handleReset}
          aria-label="Reset 3D view"
          title="Reset view"
          className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#0B1F3A] transition hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
        {onExpand && (
          <button
            type="button"
            onClick={onExpand}
            aria-label={`Open full details for ${name}`}
            title="Expand details"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#0B1F3A] transition hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Subtle Drag Hint */}
      {!compact && (
        <span className="pointer-events-none absolute right-3 top-3 rounded-full border border-[#CBD5E1] bg-white/90 px-2.5 py-1 text-[11px] font-medium text-[#334155]">
          Drag to rotate 360° · Scroll to zoom
        </span>
      )}
    </div>
  );
}
