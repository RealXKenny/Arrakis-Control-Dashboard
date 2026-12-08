'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { normalizeMapResolution } from '../utils/map-resolution';

const REFRESH_INTERVAL = 30_000;

function getMarkerArray(data) {
  if (Array.isArray(data?.markers)) {
    return data.markers;
  }

  if (Array.isArray(data)) {
    return data;
  }

  return [];
}

function getMapConfig(data, mapName) {
  if (data?.map && typeof data.map === 'object') {
    return normalizeMapResolution(mapName, data.map);
  }

  if (data?.maps && data?.defaultMap && data.maps[data.defaultMap]) {
    return normalizeMapResolution(mapName, data.maps[data.defaultMap]);
  }

  if (data?.maps && typeof data.maps === 'object') {
    const firstMap = Object.values(data.maps)[0];

    if (firstMap) {
      return normalizeMapResolution(mapName, firstMap);
    }
  }

  if (data?.config && typeof data.config === 'object') {
    return normalizeMapResolution(mapName, data.config);
  }

  return null;
}

function getCoriolisLayout(data) {
  const layout = Number(data?.coriolisLayout);
  return Number.isInteger(layout) && layout >= 0 && layout <= 11 ? layout : null;
}

function getCoriolisCycleAt(data) {
  const value = data?.coriolisNextCycleAt;
  return typeof value === 'string' && Number.isFinite(Date.parse(value)) ? value : null;
}

function getGridOverlay(data) {
  const overlay = data?.gridOverlay;
  if (overlay?.kind === 'deep-desert-sector-grid' && Array.isArray(overlay.lines) && Array.isArray(overlay.labels)) {
    return overlay;
  }
  return null;
}

export type MapPartition = { id: number; name: string; ready: boolean | null; alive: boolean | null };

/** `autoRefresh` is the Console's Auto-Refresh switch: off, the map only reloads when asked. */
export default function useMapData(mapName = 'HaggaBasin', autoRefresh = true) {
  const [mapConfig, setMapConfig] = useState(null);
  const [markers, setMarkers] = useState([]);
  const [coriolisLayout, setCoriolisLayout] = useState<number | null>(null);
  const [coriolisNextCycleAt, setCoriolisNextCycleAt] = useState<string | null>(null);
  const [gridOverlay, setGridOverlay] = useState(null);
  const [coriolisSeed, setCoriolisSeed] = useState<string | null>(null);
  const [partitions, setPartitions] = useState<MapPartition[]>([]);
  const [poiYields, setPoiYields] = useState<Record<string, { id?: string; name: string }[]>>({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const expired = useRef(false);
  const active = useRef<AbortController | null>(null);
  const hasReading = useRef(false);
  const lastLoad = useRef(0);
  const autoRefreshRef = useRef(autoRefresh);
  useEffect(() => {
    autoRefreshRef.current = autoRefresh;
  }, [autoRefresh]);
  const loadMap = useCallback(
    async (force = false) => {
      if (active.current || expired.current) return;
      lastLoad.current = Date.now();
      const controller = new AbortController();
      active.current = controller;
      const timeout = setTimeout(() => controller.abort(), 15000);
      // Dev note: the dunes can change their reading without shaking the navigator's chair.
      if (!hasReading.current || force) setLoading(true);
      try {
        const response = await fetch(`/api/v2/map?map=${encodeURIComponent(mapName)}`, {
          cache: 'no-store',
          signal: controller.signal,
        });
        if (response.status === 401 || response.status === 403) {
          expired.current = true;
          setMarkers([]);
          setMapConfig(null);
          setCoriolisLayout(null);
          setCoriolisNextCycleAt(null);
          setGridOverlay(null);
          throw new Error('Session ended. Return to the portal to sign in again.');
        }
        if (!response.ok) throw new Error('Map telemetry is temporarily unavailable.');
        const data = await response.json();
        const map = getMapConfig(data, mapName);
        if (!data?.ok || !map) throw new Error('Map configuration is unavailable.');
        if (controller.signal.aborted) return;
        setMapConfig((current) => (JSON.stringify(current) === JSON.stringify(map) ? current : map));
        hasReading.current = true;
        setMarkers(getMarkerArray(data));
        setCoriolisLayout(getCoriolisLayout(data));
        setCoriolisNextCycleAt(getCoriolisCycleAt(data));
        setGridOverlay(getGridOverlay(data));
        setCoriolisSeed(typeof data?.coriolisSeed === 'string' ? data.coriolisSeed : null);
        setPartitions(Array.isArray(data?.partitions) ? data.partitions : []);
        setPoiYields(data?.poiYields && typeof data.poiYields === 'object' ? data.poiYields : {});
        setError('');
      } catch (reason) {
        if (active.current === controller) setError(reason instanceof Error ? reason.message : 'Unable to load map.');
      } finally {
        clearTimeout(timeout);
        if (active.current === controller) {
          active.current = null;
          setLoading(false);
        }
      }
    },
    [mapName],
  );
  useEffect(() => {
    hasReading.current = false;
    setMapConfig(null);
    setMarkers([]);
    setCoriolisLayout(null);
    setCoriolisNextCycleAt(null);
    setGridOverlay(null);
    void loadMap();
    // Returning to the tab refreshes only when the reading is older than the normal interval.
    const refresh = () => {
      if (
        autoRefreshRef.current &&
        document.visibilityState === 'visible' &&
        Date.now() - lastLoad.current >= REFRESH_INTERVAL - 1000
      )
        void loadMap();
    };
    const timer = setInterval(refresh, REFRESH_INTERVAL);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
      const controller = active.current;
      active.current = null;
      controller?.abort();
    };
  }, [loadMap]);
  return {
    mapConfig,
    markers,
    coriolisLayout,
    coriolisNextCycleAt,
    gridOverlay,
    poiYields,
    coriolisSeed,
    partitions,
    error,
    loading,
    loadMap,
    reload: () => loadMap(true),
  };
}
