import { route } from '../../../../../../../server/http';
import { postRenewListing } from '../../../../../../../features/bases/server/lifecycle-http';

type Context = { params: Promise<{ id: string }> };
export const POST = route(async (request: Request, { params }: Context) =>
  postRenewListing(request, (await params).id),
);
