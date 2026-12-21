import { SERVICE_WORKER_SCRIPT } from '../../features/offline/service-worker';

/**
 * Serves the dashboard's one service worker: device notifications (#28) and the installed app's offline view of the
 * last Portal visit (#115). The script and its safety rules live in `features/offline/service-worker.ts`.
 */
export const dynamic = 'force-static';

export function GET() {
  return new Response(SERVICE_WORKER_SCRIPT, {
    headers: {
      'Content-Type': 'text/javascript; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate',
      'Service-Worker-Allowed': '/',
    },
  });
}
