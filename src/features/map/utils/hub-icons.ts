/**
 * The RedBlink Console's marker icon (styles/live-map-console.css `subtype-*`) for a Social Hub place, so hub maps
 * draw the same icons as the live maps. Console points of interest carry their game subtype (Harko Village); the
 * Arrakeen community markers only have a title. Places the Console has no icon for keep the hub atlas sprite.
 */
const CONSOLE_SUBTYPES = new Set([
  'bank',
  'choamexchange',
  'imperialconsulate',
  'duncansdojo',
  'vendor',
  'barkeepvendor',
  'structurevendor',
  'resourcevendor',
  'spicevendor',
  'survivalvendor',
  'vehiclevendor',
  'weaponsvendor',
  'landsraadvendor',
  'atreidesvendor',
  'harkonnenvendor',
  'taxiservice',
  'trainerbenegesserit',
  'trainermentat',
  'trainerplanetologist',
  'trainerswordmaster',
  'trainertrooper',
]);

const TITLE_SUBTYPES: Record<string, string> = {
  'Guild Bank': 'bank',
  'CHOAM Exchange': 'choamexchange',
  'Imperial Consulate': 'imperialconsulate',
  "Duncan's Dojo": 'duncansdojo',
  Barkeep: 'barkeepvendor',
  'Base Vendor': 'structurevendor',
  'Scrap Trader': 'resourcevendor',
  'Spice Merchant': 'spicevendor',
  'Water Seller': 'survivalvendor',
  'Vehicle Vendor': 'vehiclevendor',
  'Weapons Merchant': 'weaponsvendor',
  'Landsraad Vendor': 'landsraadvendor',
  'Atreides Vendor': 'atreidesvendor',
  'Harkonnen Vendor': 'harkonnenvendor',
  'Taxi Service': 'taxiservice',
  'Tax Collector': 'vendor',
};

// Every House representative the Console has an icon for.
const HOUSES = new Set(
  'alexin argosaz dyvetz ecaz hagal hurata imota kenola lindaren maros mikarrol moritani mutelli novebruns ordos richese sor spinette taligari thorvald tseida varota vernius wallach wayku wydras'.split(
    ' ',
  ),
);

export function hubConsoleSubtype(subtype: string | null, title: string): string | null {
  const raw = (subtype ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');
  if (raw && CONSOLE_SUBTYPES.has(raw)) return raw;
  const house =
    /^houserepresentative(.+)$/.exec(raw)?.[1] ?? /^House (\w+) Representative$/.exec(title)?.[1]?.toLowerCase();
  if (house && HOUSES.has(house)) return `houserepresentative${house}`;
  return TITLE_SUBTYPES[title] ?? null;
}
