'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';
import { Button } from './button';
import { CloseIcon } from '../icons';
import { usePhrase } from '../../lib/i18n/context';

/**
 * An "Add …" button that opens its form in a pop-up, so tool pages show their lists first instead of long forms.
 * Native modal dialog: the browser traps focus, Esc closes, and focus returns to the button. The form's own state
 * lives in the caller, so closing and reopening keeps what was typed; the caller closes it after a successful save.
 */
export function FormDialog({
  label,
  title,
  open,
  onOpenChange,
  disabled,
  variant = 'secondary',
  children,
}: {
  label: string;
  title?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary';
  children: ReactNode;
}) {
  const p = usePhrase();
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const heading = useId();

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) element.showModal();
    if (!open && element.open) {
      element.close();
      opener.current?.focus();
    }
  }, [open]);

  return (
    <>
      <Button ref={opener} type="button" variant={variant} disabled={disabled} onClick={() => onOpenChange(true)}>
        {p(label)}
      </Button>
      <dialog
        ref={dialog}
        aria-labelledby={heading}
        className="form-dialog"
        onCancel={(event) => {
          event.preventDefault();
          onOpenChange(false);
        }}
        onClick={(event) => {
          // A click on the dimmed backdrop (the dialog element itself, outside the panel) closes it.
          if (event.target === event.currentTarget) onOpenChange(false);
        }}
      >
        {open && (
          <div className="form-dialog-panel">
            <div className="form-dialog-head">
              <h2 id={heading}>{p(title ?? label)}</h2>
              <Button
                type="button"
                variant="ghost"
                aria-label={p('Close')}
                className="form-dialog-close"
                onClick={() => onOpenChange(false)}
              >
                <CloseIcon className="size-4" />
              </Button>
            </div>
            {children}
          </div>
        )}
      </dialog>
    </>
  );
}
