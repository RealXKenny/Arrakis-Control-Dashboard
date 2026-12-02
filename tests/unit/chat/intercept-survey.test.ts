import { describe, expect, it } from 'vitest';
import { describeInterceptCopy, InterceptSurvey, maskLabel } from '../../../src/features/chat/server/intercept-survey';

const copy = (payload: Record<string, unknown>) =>
  Buffer.from(JSON.stringify({ Type: 'TextChat', content: JSON.stringify(payload) }));
const guild = {
  m_Id: 'ABCDEF0123456789',
  m_ChannelType: 'Guild',
  m_SubChannelId: 'guild-4471829',
  m_FuncomIdFrom: 'Secret#1234',
  m_UserNameTo: '',
  m_Message: { m_UnlocalizedMessage: 'meet at the base', m_LocalizedMessage: { m_FormatArgs: ['x'] } },
};
const props = { type: 'text_chat', headers: { redirect_exchange: Buffer.from('chat.guild'), 'x-extra': 'value' } };

describe('chat.intercept survey', () => {
  it('records header values, channel type and field names but never message values', () => {
    const shape = describeInterceptCopy(copy(guild), props, 'route.1a2b3c4d5e6f7a8b');
    expect(shape).toMatchObject({
      redirectExchange: 'chat.guild',
      amqpType: 'text_chat',
      envelopeType: 'TextChat',
      channelType: 'Guild',
      subChannel: 'set',
      private: false,
      headers: ['redirect_exchange', 'x-extra'],
      routingKey: 'route.<id>',
    });
    expect(shape.fields).toContain('content.m_Message.m_UnlocalizedMessage:string');
    expect(shape.fields).toContain('content.m_Message.m_LocalizedMessage.m_FormatArgs:array');
    const text = JSON.stringify(shape);
    for (const secret of ['meet at the base', 'Secret#1234', 'guild-4471829', 'ABCDEF0123456789', 'value'])
      expect(text).not.toContain(secret);
  });
  it('only counts private copies', () => {
    const whisper = describeInterceptCopy(
      copy({ ...guild, m_ChannelType: 'Whisper', m_UserNameTo: 'Someone' }),
      { type: 'text_chat', headers: { redirect_exchange: 'chat.whisper' } },
      '',
    );
    expect(whisper.private).toBe(true);
    expect(whisper.fields).toEqual([]);
    expect(JSON.stringify(whisper)).not.toContain('Someone');
  });
  it('survives malformed and oversized copies', () => {
    expect(describeInterceptCopy(Buffer.from('nope'), undefined, '').envelopeType).toBe('<not json>');
    expect(describeInterceptCopy(Buffer.alloc(70 * 1024), undefined, '').envelopeType).toBe('<oversized>');
    expect(describeInterceptCopy(Buffer.from('[1]'), undefined, '').envelopeType).toBe('<array>');
  });
  it('groups copies by destination and channel in the report', () => {
    const survey = new InterceptSurvey();
    survey.add(describeInterceptCopy(copy(guild), props, 'a'));
    survey.add(describeInterceptCopy(copy({ ...guild, m_SubChannelId: '' }), props, 'a'));
    survey.add(
      describeInterceptCopy(
        copy({ ...guild, m_ChannelType: 'Party' }),
        { type: 'text_chat', headers: { redirect_exchange: 'chat.party' } },
        'b',
      ),
    );
    const json = survey.toJSON();
    expect(json.total).toBe(3);
    expect(json.groups[0]).toMatchObject({
      redirectExchange: 'chat.guild',
      count: 2,
      subChannel: { set: 1, empty: 1 },
    });
    expect(survey.report()).toContain(
      '1 × redirect_exchange=chat.party type=text_chat envelope=TextChat channel=Party',
    );
    expect(survey.report()).not.toContain('meet at the base');
  });
  it('masks identifiers in labels', () => {
    expect(maskLabel('chat.guild.0123456789abcdef')).toBe('chat.guild.<id>');
    expect(maskLabel('party-123456')).toBe('party-<n>');
  });
});
