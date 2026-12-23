'use client';
import { useState } from 'react';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { FormMessage } from '../../../components/ui/form-controls';
import { guildRequest } from '../client-api';
import { buildGuildExport, exportFileName } from '../export';
import type { RankGroup } from '../members';

/** Downloads what this member can already see of their guild as one JSON file (roadmap d322). */
export function ExportGuild({
  guildId,
  guildName,
  groups,
}: {
  guildId: string;
  guildName: string;
  groups: RankGroup[];
}) {
  const tr = usePhrase();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function download() {
    setBusy(true);
    setMessage('');
    const roster = groups.map((group) => ({ rank: group.label, names: group.members.map((member) => member.name) }));
    const data = await buildGuildExport({ id: guildId, name: guildName }, roster, (section) =>
      guildRequest(`/api/v2/guilds/${encodeURIComponent(guildId)}/${section}`),
    );
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = exportFileName(guildName);
    link.click();
    URL.revokeObjectURL(url);
    setBusy(false);
    setMessage(data.unavailable.length ? 'Exported, but some sections could not be read.' : 'Guild data exported.');
  }

  return (
    <Card as="section" className="panel flex flex-col items-start gap-3 p-5" aria-label="Guild export">
      <h2 className="text-lg">
        <Phrase>{'Export guild data'}</Phrase>
      </h2>
      <p className="text-sm text-sand-400">
        <Phrase>
          {'Download the roster, noticeboard, checklists, projects, requests, operations and polls you can see.'}
        </Phrase>
      </p>
      <Button type="button" className="btn btn-secondary min-h-11" disabled={busy} onClick={() => void download()}>
        <Phrase>{'Download as JSON'}</Phrase>
      </Button>
      <FormMessage status={message && tr(message)} />
    </Card>
  );
}
