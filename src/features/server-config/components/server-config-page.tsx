import type { Metadata } from 'next';
import { LocalTime } from '../../../components/ui/local-time';
import { Notice, PageHeader } from '../../../components/ui/page-header';
import { Phrase } from '../../../lib/i18n/context';
import { requireSession } from '../../auth/server/session';
import { loadServerConfig } from '../server/load-server-config';
import { ClientIni, SettingsBrowser } from './settings-browser';

export const metadata: Metadata = { title: 'Server config' };

/** The server's live settings, read from the RedBlink Console every two minutes; secrets are never included. */
export default async function ServerConfigPage() {
  await requireSession();
  const config = await loadServerConfig();
  return (
    <>
      <PageHeader
        eyebrow="Server"
        title="Server config"
        description="How this server is set up, read live from the server."
      >
        {config && (
          <p className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-500">
            <Phrase>{'Updated'}</Phrase> <LocalTime value={new Date(config.fetchedAt).toISOString()} />
          </p>
        )}
      </PageHeader>
      {!config ? (
        <Notice tone="warn" title="Server settings are unavailable">
          <Phrase>{'The server could not be reached. Try again in a few minutes.'}</Phrase>
        </Notice>
      ) : (
        <div className="grid gap-8">
          {(!config.server || !config.gameplay) && (
            <Notice tone="info" title="Some settings could not be read">
              <Phrase>{'The rest are shown below.'}</Phrase>
            </Notice>
          )}
          <SettingsBrowser server={config.server} gameplay={config.gameplay} />
          {(config.clientGame || config.clientEngine) && (
            <section className="grid gap-4" aria-labelledby="client-files-title">
              <div>
                <h2 id="client-files-title" className="text-lg">
                  <Phrase>{'Your game files'}</Phrase>
                </h2>
                <p className="mt-1 max-w-prose text-sm text-sand-400">
                  <Phrase>
                    {
                      'Some settings must also be in your own game files to work. Add these lines to Game.ini and Engine.ini in your Dune: Awakening config folder.'
                    }
                  </Phrase>
                </p>
              </div>
              <div className="grid gap-4 lg:grid-cols-2">
                {config.clientGame && <ClientIni name="Game.ini" text={config.clientGame} />}
                {config.clientEngine && <ClientIni name="Engine.ini" text={config.clientEngine} />}
              </div>
            </section>
          )}
        </div>
      )}
    </>
  );
}
