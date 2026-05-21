// RISK: 🟡 MEDIUM
// The Core Engine Singleton
import { HardwareProfile } from './types';
import { createImpulseResponse } from './ImpulseGenerator';

const EQ_FREQUENCIES = [32, 63, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];

export class AudioContextManager {
  private static instance: AudioContextManager;
  private ctx: AudioContext | null = null;

  // Graph Nodes
  private source: MediaStreamAudioSourceNode | null = null;
  private highPassFilter: BiquadFilterNode | null = null;
  private noiseGateNode: AudioWorkletNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;

  // EQ Chain
  private eqNodes: BiquadFilterNode[] = [];

  // Spatial & Atmosphere
  private reverbNode: ConvolverNode | null = null;
  private reverbDryGain: GainNode | null = null;
  private reverbWetGain: GainNode | null = null;
  private stereoPanner: StereoPannerNode | null = null;

  // Final Stage
  private limiter: DynamicsCompressorNode | null = null;
  public inputGain: GainNode | null = null;
  public analyser: AnalyserNode | null = null;
  private destination: MediaStreamAudioDestinationNode | null = null;

  private hardwareProfile: HardwareProfile | null = null;
  private isActive = false;
  private workletLoaded = false;

  // Cache reverb buffers to avoid re-calculating on every toggle
  private reverbBufferCache: AudioBuffer | null = null;

  private constructor() { }

  public static getInstance(): AudioContextManager {
    if (!AudioContextManager.instance) {
      AudioContextManager.instance = new AudioContextManager();
    }
    return AudioContextManager.instance;
  }

  public async initialize(profile: HardwareProfile): Promise<AudioContext> {
    if (this.ctx && this.ctx.state !== 'closed') {
      return this.ctx;
    }

    this.hardwareProfile = profile;

    const AudioContextClass = (window.AudioContext || (window as any).webkitAudioContext);
    this.ctx = new AudioContextClass({
      latencyHint: profile.suggestedLatency,
      sampleRate: 48000
    });

    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    if (!this.workletLoaded && profile.canUseWorklet) {
      try {
        await this.ctx.audioWorklet.addModule('/processors/noise-gate-processor.js');
        this.workletLoaded = true;
        console.log("[Rift Audio] Phantom Protocol (Worklet) Loaded.");
      } catch (e) {
        console.error("[Rift Audio] Failed to load worklet", e);
        this.workletLoaded = false;
      }
    }

    return this.ctx;
  }

  /**
   * Topology:
   * Source -> HighPass -> [Gate] -> Compressor -> [EQ] -> [Reverb Split] -> Panner -> Limiter -> Gain -> Dest
   *                                                       |-> Dry ->|
   *                                                       |-> Wet ->|
   */
  public createGraph(stream: MediaStream): MediaStream {
    if (!this.ctx) throw new Error("AudioContext not initialized");

    this.cleanupGraph();

    // 1. Source
    this.source = this.ctx.createMediaStreamSource(stream);

    // 2. Pre-Processing
    this.highPassFilter = this.ctx.createBiquadFilter();
    this.highPassFilter.type = 'highpass';
    this.highPassFilter.frequency.value = 80;
    this.highPassFilter.Q.value = 0.7;

    this.compressor = this.ctx.createDynamicsCompressor();
    this.compressor.threshold.value = -24;
    this.compressor.knee.value = 30;
    this.compressor.ratio.value = 12;
    this.compressor.attack.value = 0.003;
    this.compressor.release.value = 0.25;

    // 3. EQ
    this.eqNodes = EQ_FREQUENCIES.map(freq => {
      const filter = this.ctx!.createBiquadFilter();
      filter.type = 'peaking';
      filter.frequency.value = freq;
      filter.Q.value = 1.4;
      filter.gain.value = 0;
      return filter;
    });

    // 4. Worklet (Gate)
    if (this.workletLoaded) {
      try {
        this.noiseGateNode = new AudioWorkletNode(this.ctx, 'noise-gate-processor', {
          parameterData: { threshold: -50, active: 1 }
        });
      } catch (e) { console.warn(e); }
    }

    // 5. Atmosphere (Reverb)
    this.reverbNode = this.ctx.createConvolver();
    // Default Room (can be changed later via updateParameters)
    if (!this.reverbBufferCache) {
      this.reverbBufferCache = createImpulseResponse(this.ctx, 2.5, 2.0);
    }
    this.reverbNode.buffer = this.reverbBufferCache;

    this.reverbDryGain = this.ctx.createGain(); // Original signal
    this.reverbWetGain = this.ctx.createGain(); // Reverb signal
    this.reverbDryGain.gain.value = 1;
    this.reverbWetGain.gain.value = 0; // Off by default

    // 6. Spatial
    this.stereoPanner = this.ctx.createStereoPanner();
    this.stereoPanner.pan.value = 0;

    // 7. Output Safety (Limiter)
    // A compressor with high ratio and fast attack acts as a limiter
    this.limiter = this.ctx.createDynamicsCompressor();
    this.limiter.threshold.value = -3; // Don't let it peak above -3dB
    this.limiter.ratio.value = 20; // Hard compression
    this.limiter.attack.value = 0.001;
    this.limiter.release.value = 0.1;

    // 8. Final Stage
    this.inputGain = this.ctx.createGain();
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 256;
    this.destination = this.ctx.createMediaStreamDestination();

    // --- WIRING ---
    let currentNode: AudioNode = this.source;

    // -> HPF
    currentNode.connect(this.highPassFilter);
    currentNode = this.highPassFilter;

    // -> Gate
    if (this.noiseGateNode) {
      currentNode.connect(this.noiseGateNode);
      currentNode = this.noiseGateNode;
    }

    // -> Compressor
    currentNode.connect(this.compressor);
    currentNode = this.compressor;

    // -> EQ Chain
    this.eqNodes.forEach(node => {
      currentNode.connect(node);
      currentNode = node;
    });

    // -> Reverb Split
    // We need to split the signal into Dry and Wet paths, then merge them.
    // However, Web Audio graphs branch automatically.
    // Path 1 (Dry): EQ -> reverbDryGain
    currentNode.connect(this.reverbDryGain);

    // Path 2 (Wet): EQ -> Reverb -> reverbWetGain
    currentNode.connect(this.reverbNode);
    this.reverbNode.connect(this.reverbWetGain);

    // Merge: Both gains connect to Panner
    this.reverbDryGain.connect(this.stereoPanner);
    this.reverbWetGain.connect(this.stereoPanner);

    // -> Panner -> Limiter
    this.stereoPanner.connect(this.limiter);

    // -> Limiter -> Main Gain -> Analyser -> Dest
    this.limiter.connect(this.inputGain);
    this.inputGain.connect(this.analyser);
    this.analyser.connect(this.destination);

    this.isActive = true;
    console.log("[Rift Audio] Pipeline V4 Active: Atmos Layer Ready");

    return this.destination.stream;
  }

  public updateParameters(settings: {
    inputVolume: number;
    highPassFilter: boolean;
    noiseSuppression: boolean;
    autoGainControl: boolean;
    eqGains?: number[];
    reverbActive?: boolean;
    reverbMix?: number; // 0-100
    spatialPan?: number; // -1 to 1
  }) {
    if (!this.ctx || !this.isActive) return;
    const t = this.ctx.currentTime;

    // Volume
    if (this.inputGain) {
      this.inputGain.gain.setTargetAtTime(settings.inputVolume / 100, t, 0.1);
    }

    // HPF
    if (this.highPassFilter) {
      const freq = settings.highPassFilter ? 80 : 0;
      this.highPassFilter.frequency.setTargetAtTime(freq, t, 0.1);
    }

    // Gate
    if (this.noiseGateNode) {
      const activeParam = (this.noiseGateNode.parameters as any).get('active');
      activeParam.setValueAtTime(settings.noiseSuppression ? 1 : 0, t);
    }

    // EQ
    if (settings.eqGains && settings.eqGains.length === this.eqNodes.length) {
      this.eqNodes.forEach((node, i) => {
        node.gain.setTargetAtTime(settings.eqGains![i], t, 0.1);
      });
    }

    // Reverb Mix
    if (this.reverbDryGain && this.reverbWetGain) {
      if (settings.reverbActive && settings.reverbMix !== undefined) {
        // Equal Power Crossfade
        const mix = settings.reverbMix / 100;
        // Dry = cos(mix * PI/2), Wet = sin(mix * PI/2) keeps total power constant
        const dry = Math.cos(mix * 0.5 * Math.PI);
        const wet = Math.sin(mix * 0.5 * Math.PI);

        this.reverbDryGain.gain.setTargetAtTime(dry, t, 0.1);
        this.reverbWetGain.gain.setTargetAtTime(wet, t, 0.1);
      } else {
        this.reverbDryGain.gain.setTargetAtTime(1, t, 0.1);
        this.reverbWetGain.gain.setTargetAtTime(0, t, 0.1);
      }
    }

    // Spatial Pan
    if (this.stereoPanner && settings.spatialPan !== undefined) {
      this.stereoPanner.pan.setTargetAtTime(settings.spatialPan, t, 0.1);
    }
  }

  public getAudioLevels(): number {
    if (!this.analyser || !this.isActive) return 0;
    const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteTimeDomainData(dataArray);
    let sum = 0;
    for (let i = 0; i < dataArray.length; i++) {
      const float = (dataArray[i] - 128) / 128;
      sum += float * float;
    }
    const rms = Math.sqrt(sum / dataArray.length);
    return Math.min(100, rms * 1000);
  }

  /**
   * Returns FFT frequency spectrum data for visualization
   */
  public getFrequencyData(): Uint8Array {
    if (!this.analyser || !this.isActive) return new Uint8Array(128);
    const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(dataArray);
    return dataArray;
  }

  /**
   * Returns current Gain Reduction in dB (always negative or 0)
   */
  public getGainReduction(): number {
    if (this.compressor) {
      return this.compressor.reduction; // Float value in dB
    }
    return 0;
  }

  private cleanupGraph() {
    const disconnect = (node: AudioNode | null) => { try { node?.disconnect(); } catch (e) { } };

    disconnect(this.source);
    disconnect(this.highPassFilter);
    disconnect(this.noiseGateNode);
    disconnect(this.compressor);
    this.eqNodes.forEach(disconnect);
    this.eqNodes = [];
    disconnect(this.reverbNode);
    disconnect(this.reverbDryGain);
    disconnect(this.reverbWetGain);
    disconnect(this.stereoPanner);
    disconnect(this.limiter);
    disconnect(this.inputGain);
    disconnect(this.analyser);
    disconnect(this.destination);

    this.source = null;
    this.highPassFilter = null;
    this.noiseGateNode = null;
    this.compressor = null;
    this.reverbNode = null;
    this.stereoPanner = null;
    this.limiter = null;
    this.inputGain = null;
    this.analyser = null;
    this.destination = null;
  }

  public destroy() {
    this.cleanupGraph();
    if (this.ctx) {
      this.ctx.close();
      this.ctx = null;
    }
    this.isActive = false;
    this.workletLoaded = false;
  }
}
