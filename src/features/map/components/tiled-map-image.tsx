'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { MAP_PREVIEW_SIZE, revisionedMapAsset } from '../asset-url';

const TILES = [
  { name: '0-0', left: '0%', top: '0%' },
  { name: '1-0', left: '50%', top: '0%' },
  { name: '0-1', left: '0%', top: '50%' },
  { name: '1-1', left: '50%', top: '50%' },
];

/**
 * The map image. A single 3072 px preview (about 0.5 MB) is drawn first and is all a fitted map can show; the four
 * 4096 px tiles (about 23 MB together) are fetched only once the map is zoomed past what the preview holds, and never
 * while something else (the rendered Deep Desert terrain) covers the image.
 */
export default function TiledMapImage({
  mapName,
  label,
  hidden,
  displayWidth,
}: {
  mapName: string;
  label: string;
  hidden: boolean;
  /** The map's on-screen width in CSS pixels. */
  displayWidth: number;
}) {
  const slug = mapName === 'DeepDesert' ? 'deep-desert' : 'hagga-basin';
  const [fullDetail, setFullDetail] = useState(false);

  useEffect(() => {
    if (fullDetail || hidden) return;
    const devicePixels = displayWidth * (window.devicePixelRatio || 1);
    // Once fetched the tiles stay: zooming back out must not throw away what is already downloaded.
    if (devicePixels > MAP_PREVIEW_SIZE * 1.1) setFullDetail(true);
  }, [displayWidth, hidden, fullDetail]);

  return (
    <div
      role="img"
      aria-label={label}
      data-map-tiles={slug}
      data-map-detail={fullDetail ? 'full' : 'preview'}
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 0,
        opacity: hidden ? 0 : 1,
        pointerEvents: 'none',
      }}
    >
      <Image
        unoptimized
        loading="eager"
        fetchPriority="high"
        width={MAP_PREVIEW_SIZE}
        height={MAP_PREVIEW_SIZE}
        src={revisionedMapAsset(`/maps/${slug}/preview.webp`)}
        alt=""
        aria-hidden="true"
        draggable={false}
        data-map-preview
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          display: 'block',
          objectFit: 'fill',
          userSelect: 'none',
        }}
      />
      {fullDetail &&
        TILES.map((tile) => (
          <Image
            key={tile.name}
            unoptimized
            loading="eager"
            width={4096}
            height={4096}
            src={revisionedMapAsset(`/maps/${slug}/${tile.name}.webp`)}
            alt=""
            aria-hidden="true"
            draggable={false}
            data-map-tile={tile.name}
            style={{
              position: 'absolute',
              left: tile.left,
              top: tile.top,
              width: '50%',
              height: '50%',
              display: 'block',
              objectFit: 'fill',
              userSelect: 'none',
            }}
          />
        ))}
    </div>
  );
}
