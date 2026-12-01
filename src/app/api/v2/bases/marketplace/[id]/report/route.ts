import { route } from '../../../../../../../server/http';
import { postReportListing } from '../../../../../../../features/bases/server/lifecycle-http';

type Context = { params: Promise<{ id: string }> };
export const POST = route(async (request: Request, { params }: Context) =>
  postReportListing(request, (await params).id),
);
