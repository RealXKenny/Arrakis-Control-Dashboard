'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { Button } from '../../../components/ui/button';
import { useEffect, useRef, type ReactNode } from 'react';
import styles from '../styles/map.module.css';

export type LayerSubtype = { key: string; label: string; count: number; disabled: boolean; iconClass: string };
export type LayerRow = {
  type: string;
  label: string;
  count: number;
  disabled: boolean;
  expanded: boolean;
  iconClass: string;
  subtypes: LayerSubtype[];
};
export type LayerSection = { title: string | null; expanded: boolean; rows: LayerRow[] };
export type LayerOverlay = { type: string; label: string; disabled: boolean };

/** Native checkboxes have no `indeterminate` attribute; it is set on the element. */
function TriStateCheckbox({
  checked,
  indeterminate,
  label,
  onChange,
  disabled = false,
}: {
  checked: boolean;
  indeterminate: boolean;
  label: string;
  onChange: () => void;
  disabled?: boolean;
}) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);
  return (
    <input
      ref={ref}
      type="checkbox"
      aria-label={label}
      className={styles.legendCheckbox}
      checked={checked}
      disabled={disabled}
      onChange={onChange}
    />
  );
}

function ExpandButton({ expanded, label, onClick }: { expanded: boolean; label: string; onClick: () => void }) {
  return (
    <Button
      type="button"
      className={styles.layerExpand}
      aria-expanded={expanded}
      title={`${expanded ? 'Collapse' : 'Expand'} ${label}`}
      onClick={onClick}
    >
      <span aria-hidden="true">{expanded ? '−' : '+'}</span>
    </Button>
  );
}

/** Search box above the layers, as in the Console's live map. */
export function MapSearch({
  value,
  onChange,
  matches,
  placeholder,
  hint,
}: {
  value: string;
  onChange: (value: string) => void;
  matches: number | null;
  placeholder?: string;
  hint?: string;
}) {
  const tr = usePhrase();
  return (
    <section className={styles.sidebarCard}>
      <label className={styles.searchLabel} htmlFor="map-marker-search">
        <Phrase>{'Search map'}</Phrase>
      </label>
      <div className={styles.searchControl}>
        <input
          id="map-marker-search"
          type="search"
          value={value}
          placeholder={placeholder ?? tr('Player, owner, base, vehicle…')}
          onChange={(event) => onChange(event.target.value)}
        />
        {value && (
          <Button type="button" className={styles.mapButton} onClick={() => onChange('')}>
            <Phrase>{'Clear'}</Phrase>
          </Button>
        )}
      </div>
      <p className={styles.sidebarHint}>
        {matches === null ? (
          (hint ?? <Phrase>{'Searches player names and marker names, plus base and vehicle owners.'}</Phrase>)
        ) : (
          <>
            <strong>{matches}</strong> <Phrase>{'matching markers'}</Phrase>
          </>
        )}
      </p>
    </section>
  );
}

/**
 * The Console-style Layers card: overlay switches, then live actors and themed sections. Each row reads
 * expand · name · count · icon · checkbox; a section header switches all of its rows at once.
 */
export default function MapLayers({
  overlays,
  sections,
  onToggle,
  onSetMany,
  onToggleExpanded,
  children,
}: {
  overlays: LayerOverlay[];
  sections: LayerSection[];
  onToggle: (key: string) => void;
  onSetMany: (changes: Record<string, boolean>) => void;
  onToggleExpanded: (key: string) => void;
  children?: ReactNode;
}) {
  const tr = usePhrase();
  const renderRow = (row: LayerRow, nested: boolean) => {
    const hasSubtypes = row.subtypes.length > 0;
    const someOff = !row.disabled && row.subtypes.some((subtype) => subtype.disabled);
    return (
      <div key={row.type} className={styles.layerGroup}>
        <div className={styles.layerRow} data-nested={nested ? 'true' : undefined}>
          {hasSubtypes ? (
            <ExpandButton expanded={row.expanded} label={row.label} onClick={() => onToggleExpanded(row.type)} />
          ) : (
            <span className={styles.layerExpandSpacer} aria-hidden="true" />
          )}
          <label className={styles.layerLabel} title={row.disabled ? `Show ${row.label}` : `Hide ${row.label}`}>
            <span className={styles.layerName}>{row.label}</span>
            <span className={styles.layerCount}>{row.count}</span>
            <span className={styles.layerIcon} aria-hidden="true">
              <span className={row.iconClass} />
            </span>
            <TriStateCheckbox
              label={row.label}
              checked={!row.disabled}
              indeterminate={someOff}
              onChange={() => onToggle(row.type)}
            />
          </label>
        </div>
        {hasSubtypes && row.expanded && (
          <div className={styles.layerSublist}>
            {row.subtypes.map((subtype) => (
              <label
                key={subtype.key}
                className={styles.layerSubRow}
                title={subtype.disabled ? `Show ${subtype.label}` : `Hide ${subtype.label}`}
              >
                <span className={styles.layerName}>{subtype.label}</span>
                <span className={styles.layerCount}>{subtype.count}</span>
                <span className={styles.layerIcon} aria-hidden="true">
                  <span className={subtype.iconClass} />
                </span>
                <input
                  type="checkbox"
                  className={styles.legendCheckbox}
                  checked={!row.disabled && !subtype.disabled}
                  disabled={row.disabled}
                  onChange={() => onToggle(subtype.key)}
                />
              </label>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <section className={`${styles.sidebarCard} ${styles.layersCard}`}>
      <h2 className={styles.layersTitle}>
        <Phrase>{'Layers'}</Phrase>
      </h2>
      {children}
      <div className={styles.layerList}>
        {overlays.length > 0 && (
          <div className={styles.overlayGroup}>
            {overlays.map((overlay) => (
              <label
                key={overlay.type}
                className={styles.layerRow}
                title={overlay.disabled ? `Show ${overlay.label}` : `Hide ${overlay.label}`}
              >
                <span className={styles.layerName}>{overlay.label}</span>
                <span className={styles.layerCount}>
                  <Phrase>{'Overlay'}</Phrase>
                </span>
                <span className={`${styles.layerIcon} ${styles.overlaySwatch}`} data-overlay={overlay.type} />
                <input
                  type="checkbox"
                  aria-label={overlay.label}
                  className={styles.legendCheckbox}
                  checked={!overlay.disabled}
                  onChange={() => onToggle(overlay.type)}
                />
              </label>
            ))}
          </div>
        )}
        {sections.map((section) => {
          if (!section.title) return section.rows.map((row) => renderRow(row, false));
          const allOn = section.rows.every((row) => !row.disabled);
          const allOff = section.rows.every((row) => row.disabled);
          const title = tr(section.title);
          return (
            <div key={section.title} className={styles.layerSection}>
              <div className={styles.layerSectionHeader}>
                <ExpandButton
                  expanded={section.expanded}
                  label={title}
                  onClick={() => onToggleExpanded(`section:${section.title}`)}
                />
                <span className={styles.layerSectionTitle}>{title}</span>
                <TriStateCheckbox
                  label={title}
                  checked={allOn}
                  indeterminate={!allOn && !allOff}
                  onChange={() => onSetMany(Object.fromEntries(section.rows.map((row) => [row.type, allOn])))}
                />
              </div>
              {section.expanded && section.rows.map((row) => renderRow(row, true))}
            </div>
          );
        })}
      </div>
    </section>
  );
}
