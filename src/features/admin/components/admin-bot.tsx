'use client';
import { useCallback, useEffect, useState } from 'react';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { LocalTime } from '../../../components/ui/local-time';
import { StatusBadge } from '../../../components/ui/status-badge';
import { BOT_MODULES, type BotControlView, type BotModuleId } from '../../bot/control';
import { adminFetch } from './admin-client';
import { StepUpPrompt } from './step-up-prompt';
import { BotReplyTimesCard } from './admin-bot-replies';
import { BotCommandUsageCard } from './admin-bot-usage';
import {
  BotAnnouncements,
  BotJobs,
  BotPanels,
  BotPauseHistory,
  BotSettings,
  BotSettingsHistory,
  BotScheduledAnnouncements,
  type BotChange,
} from './admin-bot-tabs';

type Tab = 'overview' | 'panels' | 'announcements' | 'settings';
const TABS: Array<{ id: Tab; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'panels', label: 'Panels' },
  { id: 'announcements', label: 'Announcements' },
  { id: 'settings', label: 'Settings' },
];
type ModuleState = 'running' | 'paused' | 'pausing' | 'resuming' | 'off' | 'unknown';

/** The bot counts as online while its last check-in is no older than three of its own intervals. */
function online(view: BotControlView): boolean {
  const beat = view.heartbeat;
  return !!beat && view.checkedAt - beat.receivedAt <= beat.intervalSeconds * 3_000;
}

function moduleState(view: BotControlView, id: BotModuleId): ModuleState {
  const wanted = view.switches.paused.includes(id);
  const reported = view.report?.modules.find((module) => module.id === id);
  if (!reported) return 'unknown';
  if (!reported.configured) return 'off';
  if (reported.running === !wanted) return wanted ? 'paused' : 'running';
  return wanted ? 'pausing' : 'resuming';
}

function ServiceBadge({ configured, healthy }: { configured: boolean; healthy: boolean | null }) {
  if (!configured)
    return (
      <StatusBadge tone="neutral">
        <Phrase>{'Not set up'}</Phrase>
      </StatusBadge>
    );
  if (healthy === null)
    return (
      <StatusBadge tone="warning">
        <Phrase>{'Unknown'}</Phrase>
      </StatusBadge>
    );
  return healthy ? (
    <StatusBadge tone="success">
      <Phrase>{'Connected'}</Phrase>
    </StatusBadge>
  ) : (
    <StatusBadge tone="danger">
      <Phrase>{'Not connected'}</Phrase>
    </StatusBadge>
  );
}

function StateBadge({ state }: { state: ModuleState }) {
  switch (state) {
    case 'running':
      return (
        <StatusBadge tone="success">
          <Phrase>{'Running'}</Phrase>
        </StatusBadge>
      );
    case 'paused':
      return (
        <StatusBadge tone="danger">
          <Phrase>{'Paused'}</Phrase>
        </StatusBadge>
      );
    case 'pausing':
    case 'resuming':
      return (
        <StatusBadge tone="warning" flash>
          <Phrase>{'Waiting for the bot'}</Phrase>
        </StatusBadge>
      );
    case 'off':
      return (
        <StatusBadge tone="neutral">
          <Phrase>{'Not set up'}</Phrase>
        </StatusBadge>
      );
    default:
      return (
        <StatusBadge tone="neutral">
          <Phrase>{'Unknown'}</Phrase>
        </StatusBadge>
      );
  }
}

/** The portal's Bot page: status and module switches, panel refreshes, announcements and channel/role settings. */
export function AdminBot() {
  const phrase = usePhrase();
  const [view, setView] = useState<BotControlView | null>(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [pending, setPending] = useState<BotChange | null>(null);
  const [tab, setTab] = useState<Tab>('overview');
  const [stepUp, setStepUp] = useState<null | 'verify-code' | 'enrol' | 'sign-in-again'>(null);

  const load = useCallback(async () => {
    const result = await adminFetch<BotControlView>('/api/v2/admin/bot');
    if (result.ok === false) setError(result.error);
    else {
      setError('');
      setView(result.data);
    }
  }, []);

  useEffect(() => {
    void load();
    // The bot asks every 15 seconds; refresh while the page is open so "Waiting for the bot" clears by itself.
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') void load();
    }, 15_000);
    return () => clearInterval(timer);
  }, [load]);

  /** Sends one change; resolves true when it was saved. `key` marks which control shows "Saving…". */
  async function send(change: BotChange, key: string, done: string): Promise<boolean> {
    setBusy(key);
    setError('');
    setMessage('');
    const result = await adminFetch<BotControlView>('/api/v2/admin/bot', change);
    setBusy(null);
    if (result.ok === false) {
      if (result.stepUp) {
        setPending(change);
        setStepUp(result.stepUp);
      } else setError(result.error);
      if (result.code === 'STATE_CONFLICT') void load();
      return false;
    }
    setPending(null);
    setStepUp(null);
    setView(result.data);
    setMessage(done);
    return true;
  }

  function flip(module: BotModuleId, paused: boolean) {
    if (!view) return;
    void send(
      { action: 'module', module, paused, revision: view.switches.revision },
      module,
      phrase('Saved. The bot picks up the change within 15 seconds.'),
    );
  }

  const isOnline = view ? online(view) : false;
  const beat = view?.heartbeat ?? null;

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" onClick={() => void load()}>
          <Phrase>{'Refresh'}</Phrase>
        </Button>
        {message && (
          <p role="status" className="text-sm text-ibad-300">
            {message}
          </p>
        )}
      </div>
      {error && (
        <p role="alert" className="text-sm text-status-danger">
          {error}
        </p>
      )}

      {stepUp && pending && (
        <StepUpPrompt reason={stepUp} onVerified={() => void send(pending, pending.action, phrase('Saved.'))} />
      )}

      {view && (
        <div role="tablist" aria-label={phrase('Bot sections')} className="flex flex-wrap gap-2">
          {TABS.map((item) => (
            <Button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              variant={tab === item.id ? 'primary' : 'ghost'}
              onClick={() => setTab(item.id)}
            >
              {phrase(item.label)}
            </Button>
          ))}
        </div>
      )}

      {view && tab === 'panels' && (
        <div className="grid items-start gap-4 xl:grid-cols-2">
          <BotPanels view={view} busy={busy} send={send} />
          <BotJobs view={view} />
        </div>
      )}
      {view && tab === 'announcements' && (
        <div className="grid items-start gap-4 xl:grid-cols-2">
          <BotAnnouncements view={view} busy={busy} send={send} />
          <div className="grid gap-4">
            <BotScheduledAnnouncements view={view} busy={busy} send={send} />
            <BotJobs view={view} />
          </div>
        </div>
      )}
      {view && tab === 'settings' && (
        <div className="grid gap-4">
          <BotSettings view={view} busy={busy} send={send} />
          <BotSettingsHistory view={view} busy={busy} send={send} />
        </div>
      )}

      {view && tab === 'overview' && (
        <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div className="grid content-start gap-4">
            <Card as="section" className="panel grid content-start gap-4 p-5" aria-labelledby="bot-status-title">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 id="bot-status-title" className="text-lg">
                  <Phrase>{'Bot status'}</Phrase>
                </h2>
                {isOnline ? (
                  <StatusBadge tone="success">
                    <Phrase>{'Online'}</Phrase>
                  </StatusBadge>
                ) : (
                  <StatusBadge tone="danger">
                    <Phrase>{'Offline'}</Phrase>
                  </StatusBadge>
                )}
              </div>
              {beat ? (
                <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-sand-400">
                      <Phrase>{'Version'}</Phrase>
                    </dt>
                    <dd className="font-mono text-sand-50">{beat.version}</dd>
                  </div>
                  <div>
                    <dt className="text-sand-400">
                      <Phrase>{'Started'}</Phrase>
                    </dt>
                    <dd className="text-sand-50">
                      <LocalTime value={beat.startedAt} />
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sand-400">
                      <Phrase>{'Last check-in'}</Phrase>
                    </dt>
                    <dd className="text-sand-50">
                      <LocalTime value={beat.receivedAt} />
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sand-400">
                      <Phrase>{'Discord gateway'}</Phrase>
                    </dt>
                    <dd className="flex flex-wrap items-center gap-2 text-sand-50">
                      <ServiceBadge configured healthy={beat.gateway.ready} />
                      {beat.gateway.pingMs !== null && <span>{beat.gateway.pingMs} ms</span>}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sand-400">
                      <Phrase>{'Database'}</Phrase>
                    </dt>
                    <dd>
                      <ServiceBadge configured={beat.database.configured} healthy={beat.database.healthy} />
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sand-400">
                      <Phrase>{'Game chat bridge'}</Phrase>
                    </dt>
                    <dd>
                      <ServiceBadge configured={beat.chatBridge.configured} healthy={beat.chatBridge.connected} />
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sand-400">
                      <Phrase>{'Music player'}</Phrase>
                    </dt>
                    <dd>
                      <ServiceBadge configured={beat.music.configured} healthy={beat.music.connected} />
                    </dd>
                  </div>
                  {beat.memoryMb !== undefined && (
                    <div>
                      <dt className="text-sand-400">
                        <Phrase>{'Memory'}</Phrase>
                      </dt>
                      <dd className="text-sand-50">{beat.memoryMb} MB</dd>
                    </div>
                  )}
                </dl>
              ) : (
                <p className="text-sm text-sand-300">
                  <Phrase>
                    {
                      'The bot has not checked in yet. Check that DASHBOARD_URL and DASHBOARD_API_TOKEN are set on the bot.'
                    }
                  </Phrase>
                </p>
              )}
            </Card>
            {beat && <BotReplyTimesCard replies={beat.replies} />}
            <BotCommandUsageCard usage={view?.commandUsage ?? null} />
          </div>

          <div className="grid content-start gap-4">
            <Card as="section" className="panel grid content-start gap-4 p-5" aria-labelledby="bot-modules-title">
              <div className="grid gap-1">
                <h2 id="bot-modules-title" className="text-lg">
                  <Phrase>{'Modules'}</Phrase>
                </h2>
                <p className="text-sm text-sand-300">
                  <Phrase>
                    {
                      'Pause a module to stop it without a restart. Its settings and data stay as they are, and the bot keeps your choice even if the dashboard goes down.'
                    }
                  </Phrase>
                </p>
                {view.report === null && (
                  <p className="text-sm text-status-warn">
                    <Phrase>{'This bot version does not read these switches yet. Update the bot to use them.'}</Phrase>
                  </p>
                )}
              </div>
              <ul className="grid gap-2">
                {BOT_MODULES.map((module) => {
                  const state = moduleState(view, module.id);
                  const paused = view.switches.paused.includes(module.id);
                  return (
                    <li
                      key={module.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-[9px] border border-sand-200/10 bg-obsidian-900/40 p-3"
                    >
                      <div className="grid min-w-0 flex-1 gap-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-sand-50">{phrase(module.label)}</span>
                          <StateBadge state={state} />
                        </div>
                        <p className="text-xs text-sand-300">{phrase(module.description)}</p>
                      </div>
                      {(state !== 'off' || paused) && (
                        <Button
                          type="button"
                          variant={paused ? 'primary' : 'ghost'}
                          disabled={busy !== null}
                          aria-label={`${paused ? phrase('Resume') : phrase('Pause')}: ${phrase(module.label)}`}
                          onClick={() => flip(module.id, !paused)}
                        >
                          {busy === module.id ? (
                            <Phrase>{'Saving…'}</Phrase>
                          ) : paused ? (
                            <Phrase>{'Resume'}</Phrase>
                          ) : (
                            <Phrase>{'Pause'}</Phrase>
                          )}
                        </Button>
                      )}
                    </li>
                  );
                })}
              </ul>
              {view.switches.updatedAt !== null && (
                <p className="text-xs text-sand-400">
                  <Phrase>{'Last changed'}</Phrase> <LocalTime value={view.switches.updatedAt} />
                </p>
              )}
            </Card>
            <BotPauseHistory view={view} />
          </div>
        </div>
      )}
    </div>
  );
}
