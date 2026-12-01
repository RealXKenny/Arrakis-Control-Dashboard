#!/usr/bin/env node
// Prints a new VAPID key pair for device notifications (#28). Put both lines in .env with WEB_PUSH_SUBJECT and
// restart. Changing the keys later signs every browser out of notifications until members turn them on again.
import { createECDH } from 'node:crypto';

const ecdh = createECDH('prime256v1');
ecdh.generateKeys();
console.log(`WEB_PUSH_PUBLIC_KEY=${ecdh.getPublicKey().toString('base64url')}`);
console.log(`WEB_PUSH_PRIVATE_KEY=${ecdh.getPrivateKey().toString('base64url')}`);
