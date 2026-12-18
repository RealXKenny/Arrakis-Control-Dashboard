import { route } from '../../../../../server/http';
import { receivePolicyReport } from '../../../../../features/policy-reports/server/http';

export const POST = route((request) => receivePolicyReport(request));
