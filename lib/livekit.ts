// RISK: 🔴 HIGH (Due to client-side secret usage for dev mode)
import { SignJWT } from 'jose';

export const LIVEKIT_CONFIG = {
  url: 'wss://guvercan-5wi0jng2.livekit.cloud',
  apiKey: 'APIyFdFwFEfwXLE',
  apiSecret: '4DHpad7m9UDv5ee3xaQzs8Wdy7ftnLgYhgpJ4oCbX27A',
  projectId: 'p_30a92j72iyp'
};

/**
 * ⚠️ SECURITY WARNING ⚠️
 * 
 * Generating tokens on the client-side exposes your API Secret.
 * This should ONLY be done for rapid prototyping or trusted development environments.
 * In production, tokens MUST be generated on your backend server.
 */
export const generateDevToken = async (identity: string, roomName: string, username?: string, metadata?: object) => {
  const encoder = new TextEncoder();

  const token = await new SignJWT({
    video: {
      room: roomName,
      roomJoin: true,
      canPublish: true,
      canSubscribe: true,
      canPublishData: true,
    },
    sub: identity, // Participant identity (user ID)
    name: username || identity, // Display name
    metadata: metadata ? JSON.stringify(metadata) : undefined,
    iss: LIVEKIT_CONFIG.apiKey,
    nbf: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 3600, // 1 hour expiration
  })
    .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
    .sign(encoder.encode(LIVEKIT_CONFIG.apiSecret));

  return token;
};