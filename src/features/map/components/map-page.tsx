import { Phrase } from '../../../lib/i18n/context';
import MapWindow from './map-window';
import { isLiveMapName, type MapName } from '../maps';
import { spendReadBudget } from '../../../server/read-budget';
import { requireSession } from '../../auth/server/session';
import { Notice } from '../../../components/ui/page-header';
import HubMapWindow from './hub-map-window';
import type { MapPin } from '../utils/pin';
import type { RoutePoint } from '../route';

/** One page per map: the live maps, and the Social Hubs on their calibrated hub images. */
export async function MapPage({
  mapName,
  pin = null,
  shareId = null,
  route = null,
}: {
  mapName: MapName;
  pin?: MapPin | null;
  /** A shared pin link's `?share=` id (#102), live maps only. */
  shareId?: string | null;
  /** A route link's `?route=` points (#124), live maps only. */
  route?: RoutePoint[] | null;
}) {
  await requireSession();
  const budget = await spendReadBudget();
  return (
    <>
      {budget.allowed ? (
        // The map layers sit under plain static wrappers: no ancestor of the map is ever animated.
        isLiveMapName(mapName) ? (
          <MapWindow key={mapName} mapName={mapName} pin={pin} shareId={shareId} route={route} />
        ) : (
          // Social Hubs (Arrakeen, Harko Village) use the same layout as the live maps, on their hub image.
          <HubMapWindow key={mapName} mapName={mapName} />
        )
      ) : (
        <Notice tone="warn" title="Slow down, traveller">
          <Phrase>{'Too many reads from your connection. Try again in'}</Phrase> {budget.retryAfter} seconds.
        </Notice>
      )}
    </>
  );
}
