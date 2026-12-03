import type { Metadata } from 'next';
import { MapPage } from '../../../../features/map/components/map-page';
import { parseMapPin } from '../../../../features/map/utils/pin';

export const metadata: Metadata = { title: 'Polar Sink map' };

export default async function PolarSinkPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <MapPage mapName="PolarSink" pin={parseMapPin(await searchParams)} />;
}
