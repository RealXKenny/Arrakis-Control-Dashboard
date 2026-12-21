import { Phrase } from '../../../lib/i18n/context';
import type { Metadata } from 'next';
import { Notice, PageHeader } from '../../../components/ui/page-header';
import { requireSession } from '../../../features/auth/server/session';
import { discordAvatarUrl } from '../../../features/auth/identity';
import { getChatConfig, listChatServers } from '../../../features/chat/server/config';
import { LiveChat } from '../../../features/chat/components/live-chat';
import { loadChatViewer } from '../../../features/chat/server/viewer';
import { viewerGuildChatServer } from '../../../features/chat/server/guild-access';

export const metadata: Metadata = { title: 'Live chat' };

export default async function ChatPage() {
  const session = await requireSession();
  const config = getChatConfig();
  const [viewer, guildServer] = config
    ? await Promise.all([loadChatViewer(session), viewerGuildChatServer(session, config)])
    : [undefined, null];
  const senderName =
    session.linkedPlayerName ?? session.user.global_name ?? session.user.username ?? 'Dashboard member';

  return (
    <>
      <PageHeader eyebrow="Real-time communications" title="Live chat">
        <p className="max-w-md text-sm leading-relaxed text-sand-400">
          <Phrase>{'Your community, connected across the dunes.'}</Phrase>
        </p>
      </PageHeader>
      {config ? (
        <LiveChat
          servers={guildServer ? [...listChatServers(config), { ...guildServer }] : listChatServers(config)}
          maxChars={config.messageMaxChars}
          senderName={senderName}
          senderId={session.user.id}
          senderAvatarUrl={discordAvatarUrl(session.user.id, session.user.avatar)}
          viewer={viewer}
        />
      ) : (
        <Notice title="Live chat is not configured">
          <Phrase>
            {'Live chat is not available yet. Ask a server administrator to enable it for your community.'}
          </Phrase>
        </Notice>
      )}
    </>
  );
}
