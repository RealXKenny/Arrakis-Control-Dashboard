import type { Metadata } from 'next';
import { MapPage } from '../../../../features/map/components/map-page';
import { parseMapPin } from '../../../../features/map/utils/pin';
import { parseShareId } from '../../../../features/map/shared-pins';
import { parseRoute } from '../../../../features/map/route';

export const metadata: Metadata = { title: 'Hagga Basin map' };

export default async function HaggaBasinPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  return (
    <MapPage mapName="HaggaBasin" pin={parseMapPin(params)} shareId={parseShareId(params)} route={parseRoute(params)} />
  );
}
