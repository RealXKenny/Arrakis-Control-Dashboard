import { route } from '../../../../../server/http';
import { duneDockerWebhook } from '../../../../../features/updates/server/dune-docker-webhook';

export const POST = route((request) => duneDockerWebhook(request));
