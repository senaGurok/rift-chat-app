import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { SignJWT } from "npm:jose@5.2.0";

// LiveKit configuration
const LIVEKIT_API_KEY = Deno.env.get("LIVEKIT_API_KEY") || "APIyFdFwFEfwXLE";
const LIVEKIT_API_SECRET = Deno.env.get("LIVEKIT_API_SECRET") || "4DHpad7m9UDv5ee3xaQzs8Wdy7ftnLgYhgpJ4oCbX27A";

// Metered.ca TURN credentials (Primary - 500GB/month free)
const METERED_USERNAME = "c5b573816e74a39212012495";
const METERED_CREDENTIAL = "eDsRaWH/RPiVvBIn";

// Xirsys TURN credentials (Fallback - 500MB/day free)
const XIRSYS_USERNAME = "rift-voice";
const XIRSYS_CREDENTIAL = "3a13a906-ef0d-11f0-b7cb-068c21e61c57";

interface VoiceConfigRequest {
    channelId: string;
    userId: string;
    username: string;
    mode?: 'p2p' | 'livekit';
}

interface VoiceConfigResponse {
    mode: 'p2p' | 'livekit';
    livekit?: {
        token: string;
        url: string;
    };
    turn: RTCIceServer[];
}

Deno.serve(async (req: Request) => {
    // Handle CORS
    if (req.method === "OPTIONS") {
        return new Response(null, {
            headers: {
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Methods": "POST, OPTIONS",
                "Access-Control-Allow-Headers": "Content-Type, Authorization",
            },
        });
    }

    try {
        const body: VoiceConfigRequest = await req.json();
        const { channelId, userId, username, mode = 'livekit' } = body;

        if (!channelId || !userId || !username) {
            return new Response(
                JSON.stringify({ error: "Missing required fields: channelId, userId, username" }),
                {
                    status: 400,
                    headers: {
                        "Content-Type": "application/json",
                        "Access-Control-Allow-Origin": "*",
                    },
                }
            );
        }

        // Multi-provider TURN configuration for maximum reliability
        const turnServers: RTCIceServer[] = [
            // Google STUN (always works, no auth)
            { urls: "stun:stun.l.google.com:19302" },
            { urls: "stun:stun.relay.metered.ca:80" },

            // Metered.ca TURN (Primary - 500GB/month free)
            {
                urls: [
                    "turn:global.relay.metered.ca:80",
                    "turn:global.relay.metered.ca:80?transport=tcp",
                    "turn:global.relay.metered.ca:443",
                    "turns:global.relay.metered.ca:443?transport=tcp"
                ],
                username: METERED_USERNAME,
                credential: METERED_CREDENTIAL
            },

            // Xirsys TURN (Fallback - 500MB/day free)
            {
                urls: [
                    "turn:global.xirsys.net:80?transport=udp",
                    "turn:global.xirsys.net:3478?transport=udp",
                    "turn:global.xirsys.net:80?transport=tcp",
                    "turn:global.xirsys.net:3478?transport=tcp",
                    "turns:global.xirsys.net:443?transport=tcp",
                    "turns:global.xirsys.net:5349?transport=tcp"
                ],
                username: XIRSYS_USERNAME,
                credential: XIRSYS_CREDENTIAL
            }
        ];

        const response: VoiceConfigResponse = {
            mode,
            turn: turnServers
        };

        // Generate LiveKit token if mode is livekit
        if (mode === 'livekit') {
            const encoder = new TextEncoder();

            const token = await new SignJWT({
                video: {
                    room: channelId,
                    roomJoin: true,
                    canPublish: true,
                    canSubscribe: true,
                    canPublishData: true,
                },
                sub: userId,
                name: username,
                iss: LIVEKIT_API_KEY,
                nbf: Math.floor(Date.now() / 1000),
                exp: Math.floor(Date.now() / 1000) + 3600, // 1 hour
            })
                .setProtectedHeader({ alg: "HS256", typ: "JWT" })
                .sign(encoder.encode(LIVEKIT_API_SECRET));

            response.livekit = {
                token,
                url: "wss://guvercan-5wi0jng2.livekit.cloud"
            };
        }

        return new Response(JSON.stringify({ data: response }), {
            headers: {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*",
            },
        });
    } catch (error) {
        console.error("Error generating voice config:", error);
        return new Response(
            JSON.stringify({ error: "Failed to generate voice configuration" }),
            {
                status: 500,
                headers: {
                    "Content-Type": "application/json",
                    "Access-Control-Allow-Origin": "*",
                },
            }
        );
    }
});
