/** Guild data export (roadmap d322): only what the member's own guild page already reads. */
export const EXPORT_SECTIONS = [
  'noticeboard',
  'checklists',
  'projects',
  'resource-requests',
  'operations',
  'polls',
] as const;

export async function buildGuildExport(
  guild: { id: string; name: string },
  roster: Array<{ rank: string; names: string[] }>,
  read: (section: string) => Promise<unknown>,
  now = new Date(),
) {
  const sections: Record<string, unknown> = {};
  const unavailable: string[] = [];
  // One at a time, so an export never floods the Console or the rate limits.
  for (const section of EXPORT_SECTIONS) {
    try {
      sections[section] = await read(section);
    } catch {
      unavailable.push(section);
    }
  }
  return { guild: guild.name, exportedAt: now.toISOString(), roster, sections, unavailable };
}

export function exportFileName(guildName: string, now = new Date()) {
  const slug = guildName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `guild-${slug || 'export'}-${now.toISOString().slice(0, 10)}.json`;
}
