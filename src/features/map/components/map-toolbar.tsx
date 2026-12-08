'use client';
import { Phrase } from '../../../lib/i18n/context';
import { Button } from '../../../components/ui/button';
import styles from '../styles/map.module.css';
import CoriolisCountdown from './coriolis-countdown';

/** Slider position (0–100) on a logarithmic scale between the fitted zoom and the closest zoom. */
export function zoomToSlider(zoom: number, minimum: number, maximum: number) {
  if (!(maximum > minimum) || !(zoom > 0)) return 0;
  const value = (Math.log(zoom / minimum) / Math.log(maximum / minimum)) * 100;
  return Math.max(0, Math.min(100, value));
}

export function sliderToZoom(value: number, minimum: number, maximum: number) {
  return minimum * Math.pow(maximum / minimum, Math.max(0, Math.min(100, value)) / 100);
}

/** The Console-style map toolbar: zoom buttons, a zoom slider, refresh and a short how-to. */
export default function MapToolbar({
  zoom,
  minimumZoom,
  maximumZoom,
  coriolisNextCycleAt,
  onZoomOut,
  onZoomIn,
  onZoomTo,
  onFit,
  onRefresh,
}: {
  zoom: number;
  minimumZoom: number;
  maximumZoom: number;
  coriolisNextCycleAt: string | null;
  onZoomOut: () => void;
  onZoomIn: () => void;
  onZoomTo: (zoom: number) => void;
  onFit: () => void;
  onRefresh: () => void;
}) {
  const progress = zoomToSlider(zoom, minimumZoom, maximumZoom);
  return (
    <div className={styles.toolbar} data-map-toolbar>
      <Button type="button" className={styles.mapButton} onClick={onZoomIn}>
        <Phrase>{'Zoom in'}</Phrase>
      </Button>
      <Button type="button" className={styles.mapButton} onClick={onZoomOut}>
        <Phrase>{'Zoom out'}</Phrase>
      </Button>
      <Button type="button" className={styles.mapButton} onClick={onFit}>
        <Phrase>{'Fit map'}</Phrase>
      </Button>
      <label className={styles.zoomField}>
        <Phrase>{'Zoom'}</Phrase>
        <input
          className={styles.zoomRange}
          type="range"
          min={0}
          max={100}
          step={0.25}
          value={progress}
          aria-valuetext={`${Math.round(zoom * 100)}%`}
          style={{ '--zoom-progress': `${progress}%` } as React.CSSProperties}
          onChange={(event) => onZoomTo(sliderToZoom(Number(event.target.value), minimumZoom, maximumZoom))}
        />
      </label>
      <Button type="button" className={styles.mapButton} onClick={onRefresh}>
        <Phrase>{'Refresh'}</Phrase>
      </Button>
      <span className={styles.toolbarHint}>
        <Phrase>{'Drag to pan. Mouse wheel zooms.'}</Phrase>
      </span>
      <CoriolisCountdown cycleAt={coriolisNextCycleAt} />
    </div>
  );
}
