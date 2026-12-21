/**
 * Guild and party chat survey (#27). The game copies every chat message to `chat.intercept` with its destination in
 * the `redirect_exchange` header, but nobody has documented which exchanges guild and party chat use or how their
 * payloads identify the guild or party. This survey records only the *shape* of each copy so an operator can share it:
 * header values, the channel type and field names. It never keeps message text, names, Funcom IDs, sub-channel IDs or
 * any other value, and private copies (whispers) are only counted.
 */

export type InterceptCopyShape = {
  redirectExchange: string;
  amqpType: string;
  envelopeType: string;
  channelType: string;
  /** Whether the payload names a sub-channel (a guild or party id would likely live there). Never its value. */
  subChannel: 'absent' | 'empty' | 'set';
  /** Whether the payload is addressed to one person. Such copies are counted but their fields are not read. */
  private: boolean;
  /** Field paths with their JSON types, for example `m_Message.m_UnlocalizedMessage:string`. Never values. */
  fields: string[];
  /** Header names on the AMQP message, without values (except `redirect_exchange` above). */
  headers: string[];
  routingKey: string;
};

const PRIVATE_TYPES = /whisper|private|tell|direct/i;
const MAX_FIELDS = 200;

function headerText(value: unknown): string {
  if (typeof value === 'string') return value;
  if (Buffer.isBuffer(value)) return value.toString('utf8');
  return value === undefined ? '' : `<${typeof value}>`;
}

/** Keep the structure of a label but hide anything that could identify a person or a guild. */
export function maskLabel(value: string): string {
  return value
    .slice(0, 80)
    .replace(/[\u0000-\u001f\u007f]/gu, ' ')
    .replace(/[0-9a-f]{8,}/gi, '<id>')
    .replace(/\d{3,}/g, '<n>');
}

function typeOf(value: unknown): string {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  return typeof value;
}

function collectFields(value: unknown, prefix: string, out: string[], depth = 0) {
  if (out.length >= MAX_FIELDS || depth > 6) return;
  if (!value || typeof value !== 'object') return;
  if (Array.isArray(value)) {
    if (value.length) collectFields(value[0], `${prefix}[]`, out, depth + 1);
    return;
  }
  for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
    const name = maskLabel(key);
    const path = prefix ? `${prefix}.${name}` : name;
    out.push(`${path}:${typeOf(child)}`);
    collectFields(child, path, out, depth + 1);
  }
}

export function describeInterceptCopy(
  body: Buffer,
  properties: { type?: unknown; headers?: Record<string, unknown> } | undefined,
  routingKey: string,
): InterceptCopyShape {
  const shape: InterceptCopyShape = {
    redirectExchange: maskLabel(headerText(properties?.headers?.redirect_exchange)),
    amqpType: maskLabel(headerText(properties?.type)),
    envelopeType: '',
    channelType: '',
    subChannel: 'absent',
    private: false,
    fields: [],
    headers: Object.keys(properties?.headers ?? {})
      .map(maskLabel)
      .sort(),
    routingKey: maskLabel(routingKey),
  };
  if (body.length > 64 * 1024) {
    shape.envelopeType = '<oversized>';
    return shape;
  }
  try {
    const envelope: unknown = JSON.parse(body.toString('utf8'));
    if (!envelope || typeof envelope !== 'object' || Array.isArray(envelope)) {
      shape.envelopeType = `<${typeOf(envelope)}>`;
      return shape;
    }
    const outer = envelope as Record<string, unknown>;
    shape.envelopeType = typeof outer.Type === 'string' ? maskLabel(outer.Type) : '';
    const raw = outer.content ?? outer.Content;
    let payload: unknown = raw;
    if (typeof raw === 'string') {
      try {
        payload = JSON.parse(raw);
      } catch {
        payload = null;
      }
    }
    const record =
      payload && typeof payload === 'object' && !Array.isArray(payload) ? (payload as Record<string, unknown>) : {};
    shape.channelType = typeof record.m_ChannelType === 'string' ? maskLabel(record.m_ChannelType) : '';
    shape.private =
      (typeof record.m_UserNameTo === 'string' && record.m_UserNameTo.length > 0) ||
      PRIVATE_TYPES.test(shape.channelType) ||
      PRIVATE_TYPES.test(shape.redirectExchange);
    shape.subChannel = typeof record.m_SubChannelId === 'string' ? (record.m_SubChannelId ? 'set' : 'empty') : 'absent';
    if (shape.private) return shape;
    const fields: string[] = [];
    for (const [key, value] of Object.entries(outer)) {
      if (key === 'content' || key === 'Content') continue;
      fields.push(`${maskLabel(key)}:${typeOf(value)}`);
      collectFields(value, maskLabel(key), fields);
    }
    collectFields(record, 'content', fields);
    shape.fields = fields.slice(0, MAX_FIELDS);
  } catch {
    shape.envelopeType = '<not json>';
  }
  return shape;
}

type Group = {
  redirectExchange: string;
  amqpType: string;
  envelopeType: string;
  channelType: string;
  private: boolean;
  count: number;
  subChannel: Record<InterceptCopyShape['subChannel'], number>;
  fields: Set<string>;
  headers: Set<string>;
  routingKeys: Map<string, number>;
};

export class InterceptSurvey {
  private readonly groups = new Map<string, Group>();
  total = 0;

  add(shape: InterceptCopyShape) {
    this.total += 1;
    const key = JSON.stringify([
      shape.redirectExchange,
      shape.amqpType,
      shape.envelopeType,
      shape.channelType,
      shape.private,
    ]);
    let group = this.groups.get(key);
    if (!group) {
      if (this.groups.size >= 200) return;
      group = {
        redirectExchange: shape.redirectExchange,
        amqpType: shape.amqpType,
        envelopeType: shape.envelopeType,
        channelType: shape.channelType,
        private: shape.private,
        count: 0,
        subChannel: { absent: 0, empty: 0, set: 0 },
        fields: new Set(),
        headers: new Set(),
        routingKeys: new Map(),
      };
      this.groups.set(key, group);
    }
    group.count += 1;
    group.subChannel[shape.subChannel] += 1;
    for (const field of shape.fields) if (group.fields.size < MAX_FIELDS) group.fields.add(field);
    for (const header of shape.headers) if (group.headers.size < 50) group.headers.add(header);
    if (group.routingKeys.size < 20 || group.routingKeys.has(shape.routingKey))
      group.routingKeys.set(shape.routingKey, (group.routingKeys.get(shape.routingKey) ?? 0) + 1);
  }

  toJSON() {
    return {
      total: this.total,
      groups: [...this.groups.values()]
        .sort((a, b) => b.count - a.count)
        .map((group) => ({
          redirectExchange: group.redirectExchange,
          amqpType: group.amqpType,
          envelopeType: group.envelopeType,
          channelType: group.channelType,
          private: group.private,
          count: group.count,
          subChannel: group.subChannel,
          headers: [...group.headers].sort(),
          routingKeys: Object.fromEntries(group.routingKeys),
          fields: [...group.fields].sort(),
        })),
    };
  }

  report(): string {
    const lines = [`chat.intercept copies seen: ${this.total}`];
    for (const group of this.toJSON().groups) {
      lines.push(
        '',
        `${group.count} × redirect_exchange=${group.redirectExchange || '(none)'} type=${group.amqpType || '(none)'} ` +
          `envelope=${group.envelopeType || '(none)'} channel=${group.channelType || '(none)'}` +
          (group.private ? ' [private: counted only]' : ''),
        `  sub-channel: set ${group.subChannel.set}, empty ${group.subChannel.empty}, absent ${group.subChannel.absent}`,
        `  routing keys: ${Object.keys(group.routingKeys).join(', ') || '(none)'}`,
      );
      if (group.headers.length) lines.push(`  headers: ${group.headers.join(', ')}`);
      if (group.fields.length) lines.push(`  fields: ${group.fields.join(', ')}`);
    }
    return lines.join('\n');
  }
}
