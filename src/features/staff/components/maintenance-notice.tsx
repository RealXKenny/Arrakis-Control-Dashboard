import '../../../lib/assert-server';
import { Notice } from '../../../components/ui/page-header';

/** What members see on signed-in pages while an administrator has maintenance mode on. */
export function MaintenanceNotice({ message }: { message: string }) {
  return (
    <Notice title="Down for maintenance" tone="warn">
      {message}
    </Notice>
  );
}
