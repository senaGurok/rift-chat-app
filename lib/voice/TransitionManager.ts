// RISK: 🟡 MEDIUM
// Transition Manager - Seamless audio handoff between P2P and LiveKit modes
// Ensures no audio gap during mode transitions

import { VoiceMode } from './HybridVoiceOrchestrator';

interface TransitionHandlers {
    startP2P: () => Promise<void>;
    stopP2P: () => Promise<void>;
    startLiveKit: () => Promise<void>;
    stopLiveKit: () => Promise<void>;
}

export class TransitionManager {
    private isTransitioning = false;

    // Crossfade duration in milliseconds (longer = smoother but more overlap)
    private readonly CROSSFADE_DURATION = 300;

    /**
     * Execute a seamless transition between modes
     * Strategy:
     * 1. Start new mode connection in parallel
     * 2. Wait for new mode to be ready
     * 3. Crossfade audio (quick fade)
     * 4. Disconnect old mode
     */
    public async execute(
        from: VoiceMode,
        to: VoiceMode,
        handlers: TransitionHandlers
    ): Promise<void> {
        // Silently skip if already transitioning - don't throw!
        if (this.isTransitioning) {
            console.log('[Transition] Skipping - transition already in progress');
            return;
        }

        // Skip invalid transitions
        if (from === 'disconnected' || from === 'transitioning') {
            console.log(`[Transition] Skipping - cannot transition from ${from}`);
            return;
        }

        if (to === 'disconnected' || to === 'transitioning') {
            console.log(`[Transition] Skipping - cannot transition to ${to}`);
            return;
        }

        // Skip if already in target mode
        if (from === to) {
            console.log(`[Transition] Skipping - already in ${to} mode`);
            return;
        }

        this.isTransitioning = true;
        console.log(`[Transition] Starting transition: ${from} -> ${to}`);

        try {
            // Phase 1: Start new mode
            console.log(`[Transition] Phase 1: Starting ${to} mode`);
            if (to === 'p2p') {
                await handlers.startP2P();
            } else {
                await handlers.startLiveKit();
            }

            // Phase 2: Quick audio crossfade
            console.log('[Transition] Phase 2: Audio crossfade');
            await this.crossfadeAudio();

            // Phase 3: Stop old mode
            console.log(`[Transition] Phase 3: Stopping ${from} mode`);
            if (from === 'p2p') {
                await handlers.stopP2P();
            } else {
                await handlers.stopLiveKit();
            }

            console.log('[Transition] Transition complete');
        } finally {
            this.isTransitioning = false;
        }
    }

    /**
     * Quick audio crossfade to minimize interruption
     */
    private async crossfadeAudio(): Promise<void> {
        // In practice, both modes briefly overlap during this period
        // The actual crossfade happens naturally as streams overlap
        await new Promise(resolve => setTimeout(resolve, this.CROSSFADE_DURATION));
    }

    /**
     * Check if currently transitioning
     */
    public isInTransition(): boolean {
        return this.isTransitioning;
    }
}
