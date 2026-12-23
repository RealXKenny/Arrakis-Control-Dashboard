import type { Metadata } from 'next';
import Image from 'next/image';
import { PageHeader, Notice } from '../../../components/ui/page-header';
import { Card } from '../../../components/ui/card';
import { Phrase } from '../../../lib/i18n/context';
import { requireSession } from '../../../features/auth/server/session';
import { readGallery, type GalleryPicture } from '../../../features/events/server/gallery';

export const metadata: Metadata = { title: 'Event gallery' };

export default async function GalleryPage() {
  await requireSession();
  let pictures: GalleryPicture[] | null = null;
  try {
    pictures = await readGallery();
  } catch {
    pictures = null;
  }
  return (
    <>
      <PageHeader eyebrow="Community" title="Event gallery" description="Pictures from community events." />
      {pictures === null ? (
        <Notice title="The gallery is temporarily unavailable" tone="warn">
          <Phrase>{'Refresh the page to try again.'}</Phrase>
        </Notice>
      ) : pictures.length === 0 ? (
        <p className="text-sm text-sand-400">
          <Phrase>{'No event pictures yet.'}</Phrase>
        </p>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {pictures.map((picture) => (
            <Card as="article" key={picture.url} className="panel overflow-hidden">
              <Image
                src={picture.url}
                alt={picture.title}
                width={640}
                height={360}
                unoptimized
                className="aspect-video w-full object-cover"
              />
              <div className="p-4 text-sm">
                <h2 className="text-lg break-words">{picture.title}</h2>
                <p className="text-sand-400 break-words">
                  {picture.author} · {picture.event}
                </p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
