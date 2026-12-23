/**
 * Preloaded into every Demo Mode process: a connection to anything but this computer fails, so sample data can never
 * reach Discord, a game server, a database or any other service, whatever a setting says.
 */
import net from 'node:net';

const LOCAL = new Set(['127.0.0.1', '::1', 'localhost']);

export function isLocalTarget(args) {
  // net.connect passes its normalized arguments as one array.
  const list = Array.isArray(args[0]) ? args[0] : args;
  const [first, second] = list;
  if (first && typeof first === 'object') return Boolean(first.path) || LOCAL.has(first.host ?? 'localhost');
  if (typeof first === 'string' && !/^\d+$/.test(first)) return true; // A local pipe path.
  return LOCAL.has(typeof second === 'string' ? second : 'localhost');
}

const connect = net.Socket.prototype.connect;
net.Socket.prototype.connect = function (...args) {
  if (isLocalTarget(args)) return connect.apply(this, args);
  process.nextTick(() => this.destroy(new Error('Demo Mode blocks connections to other computers.')));
  return this;
};
