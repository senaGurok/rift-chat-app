// RISK: 🟢 LOW
// Connection Quality Monitor - Real-time WebRTC stats monitoring
// Tracks RTT, packet loss, jitter, bitrate for quality assessment

export type ConnectionQuality = 'excellent' | 'good' | 'fair' | 'poor';

export interface ConnectionStats {
    rtt: number;           // Round-trip time in ms
    packetLoss: number;    // Percentage (0-100)
    jitter: number;        // ms
    bitrate: number;       // kbps
    quality: ConnectionQuality;
}

// Quality thresholds
const QUALITY_THRESHOLDS = {
    excellent: { rtt: 50, packetLoss: 0.5, jitter: 10 },
    good: { rtt: 100, packetLoss: 2, jitter: 30 },
    fair: { rtt: 200, packetLoss: 5, jitter: 50 }
    // Anything worse is 'poor'
};

export class ConnectionQualityMonitor {
    private previousStats: Map<string, any> = new Map();

    /**
     * Get connection statistics from a peer connection
     */
    public async getStats(pc: RTCPeerConnection): Promise<ConnectionStats> {
        const stats: ConnectionStats = {
            rtt: 0,
            packetLoss: 0,
            jitter: 0,
            bitrate: 0,
            quality: 'excellent'
        };

        try {
            const report = await pc.getStats();

            report.forEach((stat) => {
                // Get RTT from candidate-pair
                if (stat.type === 'candidate-pair' && stat.state === 'succeeded') {
                    stats.rtt = stat.currentRoundTripTime ? stat.currentRoundTripTime * 1000 : 0;
                }

                // Get audio stats
                if (stat.type === 'inbound-rtp' && stat.kind === 'audio') {
                    // Packet loss
                    if (stat.packetsLost !== undefined && stat.packetsReceived !== undefined) {
                        const totalPackets = stat.packetsReceived + stat.packetsLost;
                        if (totalPackets > 0) {
                            stats.packetLoss = (stat.packetsLost / totalPackets) * 100;
                        }
                    }

                    // Jitter
                    if (stat.jitter !== undefined) {
                        stats.jitter = stat.jitter * 1000; // Convert to ms
                    }

                    // Calculate bitrate from bytes received
                    const prevStats = this.previousStats.get(stat.id);
                    if (prevStats && stat.bytesReceived !== undefined) {
                        const bytesDiff = stat.bytesReceived - (prevStats.bytesReceived || 0);
                        const timeDiff = stat.timestamp - (prevStats.timestamp || 0);
                        if (timeDiff > 0) {
                            stats.bitrate = (bytesDiff * 8) / timeDiff; // kbps
                        }
                    }

                    // Store for next calculation
                    this.previousStats.set(stat.id, {
                        bytesReceived: stat.bytesReceived,
                        timestamp: stat.timestamp
                    });
                }
            });

            // Calculate overall quality
            stats.quality = this.calculateQuality(stats);

        } catch (err) {
            console.warn('[QualityMonitor] Failed to get stats:', err);
        }

        return stats;
    }

    /**
     * Calculate connection quality based on stats
     */
    public calculateQuality(stats: ConnectionStats): ConnectionQuality {
        const { rtt, packetLoss, jitter } = stats;

        // Check excellent
        if (
            rtt <= QUALITY_THRESHOLDS.excellent.rtt &&
            packetLoss <= QUALITY_THRESHOLDS.excellent.packetLoss &&
            jitter <= QUALITY_THRESHOLDS.excellent.jitter
        ) {
            return 'excellent';
        }

        // Check good
        if (
            rtt <= QUALITY_THRESHOLDS.good.rtt &&
            packetLoss <= QUALITY_THRESHOLDS.good.packetLoss &&
            jitter <= QUALITY_THRESHOLDS.good.jitter
        ) {
            return 'good';
        }

        // Check fair
        if (
            rtt <= QUALITY_THRESHOLDS.fair.rtt &&
            packetLoss <= QUALITY_THRESHOLDS.fair.packetLoss &&
            jitter <= QUALITY_THRESHOLDS.fair.jitter
        ) {
            return 'fair';
        }

        return 'poor';
    }

    /**
     * Get a human-readable quality description
     */
    public getQualityDescription(quality: ConnectionQuality): string {
        switch (quality) {
            case 'excellent': return 'Mükemmel bağlantı';
            case 'good': return 'İyi bağlantı';
            case 'fair': return 'Orta bağlantı';
            case 'poor': return 'Zayıf bağlantı';
        }
    }

    /**
     * Get quality color for UI
     */
    public getQualityColor(quality: ConnectionQuality): string {
        switch (quality) {
            case 'excellent': return '#22c55e'; // green-500
            case 'good': return '#84cc16';      // lime-500
            case 'fair': return '#eab308';      // yellow-500
            case 'poor': return '#ef4444';      // red-500
        }
    }

    /**
     * Check if quality is good enough for P2P mode
     */
    public isQualityAcceptable(quality: ConnectionQuality): boolean {
        return quality === 'excellent' || quality === 'good' || quality === 'fair';
    }

    /**
     * Clear stored stats (call when peer disconnects)
     */
    public clearStats(): void {
        this.previousStats.clear();
    }
}
