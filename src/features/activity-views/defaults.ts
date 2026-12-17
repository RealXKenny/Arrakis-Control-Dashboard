import { personalPortalLayout } from '../portal/widgets';
import type { ActivityDefinition } from './model';

/**
 * The built-in activity settings, kept free of zod so the Portal, Inbox and Tasks pages can use
 * them on first load without shipping the activity schemas (#137). `model.ts` re-exports it.
 */
export const defaultActivity = (): ActivityDefinition => ({
  portal: personalPortalLayout(),
  map: 'HaggaBasin',
  inbox: { category: 'all', urgent: false, showMuted: false, type: 'all', read: 'all', query: '' },
  tasks: { status: 'open', kind: 'all', query: '' },
  planning: null,
});
