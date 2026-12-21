'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { visibleWorldRect } from '../../utils/coordinates';
import { createDeepDesertRenderer, type DeepDesertRenderer } from '../rendered/renderer';
import { joinShared, loadLayoutAssets, loadSharedAssets } from '../rendered/terrain-assets';
import { probeTerrainSupport } from '../rendered/terrain-support';
import { SNAPSHOT_SIZE, canvasToBlob, readTerrainSnapshot, storeTerrainSnapshot } from '../rendered/terrain-snapshot';
type MapConfig = {
  width: number;
  height: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  flipY?: boolean;
};
export type DeepDesertTerrainProps = {
  config: MapConfig;
  layout: number;
  zoom: number;
  frameRef: React.RefObject<HTMLDivElement | null>;
  onUnavailable: (reason: string) => void;
  /** Faint elevation banding on rock and sand, so height reads from overhead. */
  elevationLines?: boolean;
  createRenderer?: typeof createDeepDesertRenderer;
  probeSupport?: typeof probeTerrainSupport;
  onReady?: () => void;
  /** A cached picture of this layout is showing while the live terrain loads. */
  onSnapshot?: () => void;
};
export default function DeepDesertTerrain({
  config,
  layout,
  zoom,
  frameRef,
  onUnavailable,
  onReady,
  onSnapshot,
  elevationLines = false,
  createRenderer = createDeepDesertRenderer,
  probeSupport = probeTerrainSupport,
}: DeepDesertTerrainProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<DeepDesertRenderer | null>(null);
  const frameCallback = useRef(0);
  const [ready, setReady] = useState(false);
  const [snapshot, setSnapshot] = useState<{ layout: number; url: string } | null>(null);
  /** Layouts whose picture is already in the browser cache (or being stored), so it is not captured again. */
  const snapshotted = useRef(new Set<number>());
  const callbacks = useRef({ onUnavailable, onReady, onSnapshot, createRenderer, probeSupport });
  useLayoutEffect(() => {
    callbacks.current = { onUnavailable, onReady, onSnapshot, createRenderer, probeSupport };
  }, [onUnavailable, onReady, onSnapshot, createRenderer, probeSupport]);
  // Show this layout's cached picture straight away; the live terrain replaces it when it is ready.
  useEffect(() => {
    let cancelled = false;
    let url: string | null = null;
    void readTerrainSnapshot(layout).then((blob) => {
      if (cancelled || !blob) return;
      snapshotted.current.add(layout);
      url = URL.createObjectURL(blob);
      setSnapshot({ layout, url });
      callbacks.current.onSnapshot?.();
    });
    return () => {
      cancelled = true;
      setSnapshot(null);
      if (url) URL.revokeObjectURL(url);
    };
  }, [layout]);
  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { onUnavailable: report, createRenderer: create, probeSupport: probe } = callbacks.current;
    const support = probe();
    if (!support.supported) {
      // Dev note: no GPU left behind; the flat map still knows the lay of the sand.
      report('reason' in support ? support.reason : 'terrain rendering is unavailable');
      return;
    }
    let renderer: DeepDesertRenderer;
    try {
      renderer = create(canvas, {
        onContextLost: () => callbacks.current.onUnavailable('graphics context lost'),
      });
    } catch (error) {
      report(error instanceof Error ? error.message : String(error));
      return;
    }
    rendererRef.current = renderer;
    return () => {
      rendererRef.current = null;
      renderer.dispose();
    };
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    setReady(false);
    void (async () => {
      try {
        const [shared, assets] = await Promise.all([
          // Phones without BC7 get the same detail textures uncompressed (a few MB more, once, then cached).
          loadSharedAssets(undefined, controller.signal, {
            detail: rendererRef.current && !rendererRef.current.compressedDetail ? 'rgba' : 'bc7',
          }),
          loadLayoutAssets(layout, undefined, controller.signal),
        ]);
        if (controller.signal.aborted) return;
        const renderer = rendererRef.current;
        if (!renderer) return;
        // The layout ships only what differs from every other layout; the shared rock and the sand ring join it here.
        renderer.setAssets(shared, joinShared(shared, assets));
        // Dev note: the dunes have rendered. Their union representative demanded depth.
        setReady(true);
        callbacks.current.onReady?.();
      } catch (error) {
        if (controller.signal.aborted) return;
        callbacks.current.onUnavailable(error instanceof Error ? error.message : String(error));
      }
    })();
    return () => controller.abort();
  }, [layout]);
  useLayoutEffect(() => {
    const frame = frameRef.current;
    const canvas = canvasRef.current;
    const renderer = rendererRef.current;
    if (!frame || !canvas || !renderer || !ready) return;
    const paint = () => {
      frameCallback.current = 0;
      const mapWidth = Math.floor(config.width * zoom);
      const mapHeight = Math.floor(config.height * zoom);
      const width = Math.min(frame.clientWidth, mapWidth);
      const height = Math.min(frame.clientHeight, mapHeight);
      if (width <= 0 || height <= 0) return;
      const left = Math.min(Math.max(frame.scrollLeft, 0), Math.max(0, mapWidth - width));
      const top = Math.min(Math.max(frame.scrollTop, 0), Math.max(0, mapHeight - height));
      canvas.style.transform = `translate(${left}px, ${top}px)`;
      renderer.resize(width, height, window.devicePixelRatio || 1);
      const rect = visibleWorldRect(config, zoom, left, top, width, height);
      if (!rect) return;
      renderer.setView(rect);
      renderer.setElevationLines(elevationLines);
      renderer.draw();
    };
    const schedule = () => {
      if (frameCallback.current) return;
      // Dev note: one frame at a time keeps the sand from getting everywhere.
      frameCallback.current = requestAnimationFrame(paint);
    };
    paint();
    // Once per layout, while the browser is idle: draw the whole map at SNAPSHOT_SIZE, copy it out and redraw the
    // current view, all in one task so nothing of it is ever shown.
    let idle = 0;
    const capture = () => {
      idle = 0;
      if (snapshotted.current.has(layout) || rendererRef.current !== renderer) return;
      const scale = SNAPSHOT_SIZE / config.width;
      const width = SNAPSHOT_SIZE;
      const height = Math.max(1, Math.round(config.height * scale));
      const rect = visibleWorldRect(config, scale, 0, 0, width, height);
      const out = document.createElement('canvas');
      out.width = width;
      out.height = height;
      const context = out.getContext('2d');
      if (!rect || !context) return;
      snapshotted.current.add(layout);
      try {
        renderer.resize(width, height, 1);
        renderer.setView(rect);
        renderer.setElevationLines(false);
        renderer.draw();
        context.drawImage(canvas, 0, 0, width, height);
      } catch {
        snapshotted.current.delete(layout);
      } finally {
        paint();
      }
      void canvasToBlob(out).then((blob) => (blob ? storeTerrainSnapshot(layout, blob) : undefined));
    };
    if (!snapshotted.current.has(layout)) {
      idle =
        typeof window.requestIdleCallback === 'function'
          ? window.requestIdleCallback(capture, { timeout: 3000 })
          : window.setTimeout(capture, 1000);
    }
    frame.addEventListener('scroll', schedule, { passive: true });
    const observer = new ResizeObserver(schedule);
    observer.observe(frame);
    return () => {
      frame.removeEventListener('scroll', schedule);
      observer.disconnect();
      if (frameCallback.current) cancelAnimationFrame(frameCallback.current);
      frameCallback.current = 0;
      if (idle) {
        if (typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idle);
        else window.clearTimeout(idle);
      }
    };
  }, [config, zoom, ready, frameRef, elevationLines, layout]);
  return (
    <>
      {snapshot && snapshot.layout === layout && !ready && (
        // eslint-disable-next-line @next/next/no-img-element -- a local object URL of the cached terrain picture
        <img
          src={snapshot.url}
          alt=""
          aria-hidden="true"
          draggable={false}
          data-terrain-snapshot={layout}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            zIndex: 1,
            pointerEvents: 'none',
            userSelect: 'none',
          }}
        />
      )}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        data-terrain-resolution={`${config.width}x${config.height}`}
        style={{ position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none' }}
      />
    </>
  );
}
