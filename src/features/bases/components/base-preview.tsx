import { Phrase } from '../../../lib/i18n/context';
import { Card } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import dynamic from 'next/dynamic';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getBaseId, getBaseName } from '../view-model';
import css from '../styles/preview.module.css';

const BaseModelViewer = dynamic(() => import('./base-model-viewer'), {
  ssr: false,
  loading: () => (
    <div className={css.placeholder} role="status">
      <Phrase>{'Preparing 3D viewer…'}</Phrase>
    </div>
  ),
});

/** The dedicated preview view is the only portal context that downloads an owned base export. */
export default function BasePreview({
  bases,
  immersive = false,
  onExit,
}: {
  bases: Record<string, unknown>[];
  immersive?: boolean;
  onExit?: () => void;
}) {
  const options = useMemo(
    () => [
      ...new Map(
        bases.flatMap((base, index) => {
          const id = getBaseId(base);
          if (id == null || !String(id) || String(id).length > 128) return [];
          return [[String(id), { id: String(id), name: String(getBaseName(base, index)) }] as const];
        }),
      ).values(),
    ],
    [bases],
  );
  const [choice, setChoice] = useState('');
  const selected = options.find((base) => base.id === choice) ?? options[0];
  const [request, setRequest] = useState<{ id: string; revision: number; assetRefresh?: string } | null>(null);
  const autoStarted = useRef(false);
  const active = options.find((base) => base.id === request?.id);
  const [loading, setLoading] = useState(false);
  const settled = useCallback(() => setLoading(false), []);
  useEffect(() => {
    if (!immersive || autoStarted.current || !options.length) return;
    autoStarted.current = true;
    setChoice(options[0].id);
    setLoading(true);
    setRequest({ id: options[0].id, revision: 1 });
  }, [immersive, options]);
  return (
    <Card as="section" className={`${css.panel} ${immersive ? css.immersivePanel : ''}`} aria-label="3D base preview">
      <header className={`${css.header} ${immersive ? css.immersiveHeader : ''}`}>
        <div>
          <p className={css.eyebrow}>
            {immersive ? <Phrase>{'DESERT ARCHITECTURE'}</Phrase> : <Phrase>{'Your structures'}</Phrase>}
          </p>
          <h2>{immersive ? <Phrase>{'Base preview'}</Phrase> : <Phrase>{'3D base preview'}</Phrase>}</h2>
          <p>
            {immersive ? (
              <Phrase>{'Explore your structure beneath the open sky.'}</Phrase>
            ) : (
              <Phrase>{'Orbit your base and inspect its building pieces.'}</Phrase>
            )}
          </p>
        </div>
        <div className={`${css.actions} ${immersive ? css.immersiveActions : ''}`}>
          <label>
            <span>
              <Phrase>{'Base'}</Phrase>
            </span>
            <select
              aria-label="Base for 3D preview"
              value={selected?.id ?? ''}
              disabled={!options.length}
              onChange={(event) => {
                setChoice(event.target.value);
                setRequest(null);
                setLoading(false);
              }}
            >
              {!options.length && <option value="">No owned bases</option>}
              {options.map((base) => (
                <option key={base.id} value={base.id}>
                  {base.name}
                </option>
              ))}
            </select>
          </label>
          <Button
            type="button"
            disabled={!selected || loading}
            onClick={() => {
              if (selected) {
                setLoading(true);
                setRequest((current) => {
                  const revision = (current?.revision ?? 0) + 1;
                  return {
                    id: selected.id,
                    revision,
                    assetRefresh: `${Date.now()}-${revision}`,
                  };
                });
              }
            }}
          >
            {loading ? (
              <Phrase>{'Loading preview…'}</Phrase>
            ) : active ? (
              <Phrase>{'Reload preview'}</Phrase>
            ) : (
              <Phrase>{'Load 3D preview'}</Phrase>
            )}
          </Button>
          {active && (
            <Button
              type="button"
              onClick={() => {
                setRequest(null);
                setLoading(false);
              }}
            >
              <Phrase>{'Close preview'}</Phrase>
            </Button>
          )}
          {immersive && onExit && (
            <Button type="button" className={css.exitPreview} onClick={onExit}>
              <Phrase>{'My bases'}</Phrase> <span aria-hidden="true">↗</span>
            </Button>
          )}
        </div>
      </header>
      {active && request ? (
        <BaseModelViewer
          key={`${request.id}:${request.revision}`}
          baseId={active.id}
          baseName={active.name}
          assetRefresh={request.assetRefresh}
          immersive={immersive}
          onSettled={settled}
        />
      ) : (
        <div className={`${css.placeholder} ${immersive ? css.immersivePlaceholder : ''}`}>
          <svg
            width="48"
            height="48"
            viewBox="0 0 48 48"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <path d="m8 15 16-8 16 8v18l-16 8-16-8z M8 15l16 8 16-8 M24 23v18" />
          </svg>
          <strong>
            {options.length ? (
              <Phrase>{'Explore your base in 3D'}</Phrase>
            ) : (
              <Phrase>{'No owned bases to preview'}</Phrase>
            )}
          </strong>
          <span>
            {options.length ? (
              <Phrase>{'Choose a base, then load its preview.'}</Phrase>
            ) : (
              <Phrase>{'An owned base is required for a structure preview.'}</Phrase>
            )}
          </span>
        </div>
      )}
    </Card>
  );
}
