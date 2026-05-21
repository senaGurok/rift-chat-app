// RISK: 🟢 LOW
export type AudioLatencyMode = 'balanced' | 'interactive' | 'playback';

export interface HardwareProfile {
  isHeadphone: boolean;
  isBluetooth: boolean;
  platform: 'windows' | 'mac' | 'linux' | 'ios' | 'android' | 'unknown';
  browser: 'chrome' | 'firefox' | 'safari' | 'edge' | 'unknown';
  suggestedLatency: AudioLatencyMode;
  canUseWorklet: boolean;
}

export interface AudioGraphStats {
  inputLevel: number; // 0-100 RMS
  gainReduction: number; // For compressor visualization
  latency: number; // Processing time in ms
}

export interface AudioChainConfig {
  inputDeviceId: string;
  echoCancellation: boolean;
  noiseSuppression: boolean;
  autoGainControl: boolean;
  highPassFilter: boolean;
}
