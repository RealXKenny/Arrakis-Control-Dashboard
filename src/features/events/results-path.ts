/**
 * Addresses of an event's results (#204). Zod-free, so client components such as the Community events cards and the
 * calendar can link to results without loading the results schemas.
 */
export const resultsPagePath = (eventId: string) => `/events/${eventId}/results`;
export const resultsPhotoUrl = (eventId: string, photoId: string) =>
  `/api/v2/events/${eventId}/results/photos/${photoId}`;
