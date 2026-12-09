import { ImageResponse } from 'next/og';
import { rankText } from '../../../features/player-card/model';
import { loadPublicCard } from '../../../features/player-card/server/public';

export const alt = 'Arrakis Control player card';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/** The picture Discord and other sites show for a card link: the character and up to four figures. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const card = await loadPublicCard((await params).slug);
  const view = card?.view;
  const stats = view?.stats.slice(0, 4) ?? [];
  const wins = view?.hallOfFame ? view.hallOfFame.solarisWins + view.hallOfFame.dungeonWins : 0;
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 64,
        background: 'linear-gradient(135deg, #0d0f12 0%, #1a1410 60%, #3a2413 100%)',
        color: '#f1e6d2',
        fontFamily: 'sans-serif',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontSize: 26, letterSpacing: 6, color: '#c68b4a', textTransform: 'uppercase' }}>
          Player card · Arrakis Control
        </div>
        <div style={{ fontSize: 84, fontWeight: 700, marginTop: 12, lineHeight: 1.05 }}>
          {(view?.character ?? 'Player card').slice(0, 40)}
        </div>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24 }}>
        {stats.map((stat) => (
          <div
            key={stat.section}
            style={{
              display: 'flex',
              flexDirection: 'column',
              width: 500,
              padding: '20px 28px',
              borderRadius: 20,
              border: '2px solid rgba(241,230,210,0.15)',
              background: 'rgba(13,15,18,0.6)',
            }}
          >
            <div style={{ fontSize: 24, color: '#b9a98f', textTransform: 'uppercase', letterSpacing: 2 }}>
              {stat.label}
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, marginTop: 6 }}>
              <div style={{ fontSize: 44, fontWeight: 700 }}>{stat.value}</div>
              <div style={{ fontSize: 28, color: '#e0a868' }}>{rankText(stat) ?? ''}</div>
            </div>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', fontSize: 28, color: '#b9a98f' }}>
        {wins ? `🏆 ${wins} weekly race win${wins === 1 ? '' : 's'}` : 'Dune: Awakening · Crimson Skies'}
      </div>
    </div>,
    { ...size },
  );
}
