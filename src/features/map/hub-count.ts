/** Online players on one hub from a Console roster reply, or null when it cannot say (#220). */
export function countHubPlayers(response: unknown, map: string): number | null {
  const data = response as { capabilities?: { players?: unknown }; rows?: unknown } | null;
  if (data?.capabilities?.players !== true || !Array.isArray(data.rows) || data.rows.length > 10000) return null;
  return data.rows.filter(
    (row: { type?: unknown; map?: unknown; online_status?: unknown } | null) =>
      row?.type === 'player' && row.map === map && row.online_status === 'Online',
  ).length;
}
