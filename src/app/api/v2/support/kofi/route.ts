import { route } from '../../../../../server/http';
import { kofiWebhook } from '../../../../../features/support/server/kofi-donations';

export const POST = route((request) => kofiWebhook(request));
