'use client';
import { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { Button } from '../../../components/ui/button';
import { usePhrase } from '../../../lib/i18n/context';
import styles from './christmas-banner.module.css';

const openedKey = (year: number) => `arrakis:christmas:${year}:opened`;

/**
 * The Christmas Day surprise: a wrapped gift that opens onto a thank-you and a keepsake card. It never opens by itself,
 * can be opened again, and gives nothing in game. A native modal dialog, so focus is trapped and Esc closes it.
 */
export function GiftReveal({ year, name, calendar }: { year: number; name: string | null; calendar: boolean }) {
  const tr = usePhrase();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [unwrapped, setUnwrapped] = useState(false);
  const [seen, setSeen] = useState(false);
  const heading = useId();

  useEffect(() => {
    try {
      setSeen(window.localStorage.getItem(openedKey(year)) === '1');
    } catch {
      /* Storage is blocked: the gift is simply wrapped again next visit. */
    }
  }, [year]);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
  }, [open]);

  const unwrap = () => {
    setUnwrapped(true);
    setSeen(true);
    try {
      window.localStorage.setItem(openedKey(year), '1');
    } catch {
      /* Not remembered. */
    }
  };
  const close = () => {
    setOpen(false);
    setUnwrapped(false);
  };

  return (
    <>
      <Button
        type="button"
        onClick={() => {
          setUnwrapped(seen);
          setOpen(true);
        }}
      >
        {seen ? tr('See your gift again') : tr('Open your gift')}
      </Button>
      <dialog
        ref={dialog}
        className="form-dialog"
        aria-labelledby={heading}
        onClose={close}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        {open && (
          <div className={`form-dialog-panel ${styles.panel}`}>
            <h2 id={heading} className={styles.greeting}>
              {name ? tr('Merry Christmas, {0}').replace('{0}', name) : tr('Merry Christmas')}
            </h2>
            {unwrapped ? (
              <div className={styles.reveal}>
                <p>
                  {tr(
                    'Thank you for being part of Arrakis Control. Every base you shared, every trade, race and guild night, and every question you answered for someone new made this a better place to play.',
                  )}
                </p>
                <p>
                  {tr(
                    'Wherever you are today, we hope it is warm, the water is plentiful and the worms stay quiet. We are glad you are here.',
                  )}
                </p>
                <figure className={styles.keepsake}>
                  <span aria-hidden="true" className={styles.star}>
                    ★
                  </span>
                  <strong>{tr('Christmas {0} keepsake').replace('{0}', String(year))}</strong>
                  <figcaption>{tr('You were here for it.')}</figcaption>
                </figure>
                {calendar && (
                  <p>
                    <Link href="/advent" className={styles.link} onClick={close}>
                      {tr('The last door of the advent calendar is open')}
                    </Link>
                  </p>
                )}
              </div>
            ) : (
              <Button type="button" variant="ghost" className={styles.gift} onClick={unwrap}>
                <span aria-hidden="true" className={styles.box}>
                  <span className={styles.lid} />
                </span>
                <span>{tr('Unwrap the gift')}</span>
              </Button>
            )}
            <Button type="button" variant="ghost" onClick={close}>
              {tr('Close')}
            </Button>
          </div>
        )}
      </dialog>
    </>
  );
}
