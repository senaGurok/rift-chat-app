import { useEffect, useRef, useState } from 'react';
import { useVoiceStore } from '../stores/useVoiceStore';

// Helper to create distortion curve for Radio effect
const makeDistortionCurve = (amount: number) => {
  const k = typeof amount === 'number' ? amount : 50;
  const n_samples = 44100;
  const curve = new Float32Array(n_samples);
  const deg = Math.PI / 180;
  
  for (let i = 0; i < n_samples; ++i) {
    const x = (i * 2) / n_samples - 1;
    curve[i] = ((3 + k) * x * 20 * deg) / (Math.PI + k * Math.abs(x));
  }
  return curve;
};

export const useAudioProcessor = (isConnected: boolean, isMuted: boolean) => {
  const { settings } = useVoiceStore();
  const [audioData, setAudioData] = useState<Uint8Array>(new Uint8Array(32));
  const [processedStream, setProcessedStream] = useState<MediaStream | null>(null);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    let stream: MediaStream | null = null;

    const cleanup = () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      
      if (sourceRef.current) {
        sourceRef.current.disconnect();
        sourceRef.current = null;
      }
      
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close();
        audioContextRef.current = null;
      }
      
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };

    if (isConnected && !isMuted) {
      const initAudioGraph = async () => {
        try {
          // 1. Get User Media with Fallback Strategy
          try {
            stream = await navigator.mediaDevices.getUserMedia({ 
              audio: {
                // Use 'ideal' instead of 'exact' to prevent OverconstrainedError if device ID changed unexpectedly
                deviceId: settings.inputDeviceId !== 'default' ? { ideal: settings.inputDeviceId } : undefined,
                echoCancellation: settings.echoCancellation,
                noiseSuppression: settings.noiseSuppression,
                autoGainControl: settings.autoGainControl, 
              }, 
              video: false 
            });
          } catch (constraintError) {
            console.warn("Preferred audio constraints failed in processor, attempting fallback:", constraintError);
            // Fallback: Try just getting any audio
            try {
               stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            } catch (fallbackError) {
               console.error("Audio fallback failed:", fallbackError);
               // IMPORTANT: Do NOT return mock data here. Just fail gracefully.
               return; 
            }
          }

          if (!stream) return;

          // 2. Init Audio Context
          const AudioContextClass = (window.AudioContext || (window as any).webkitAudioContext);
          const ctx = new AudioContextClass({ latencyHint: 'interactive', sampleRate: 48000 });
          audioContextRef.current = ctx;

          // 3. Create Basic Nodes
          const source = ctx.createMediaStreamSource(stream);
          const destination = ctx.createMediaStreamDestination();
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 64;
          analyser.smoothingTimeConstant = 0.8;
          analyserRef.current = analyser;

          // 4. Input Chain (Always active)
          const highPass = ctx.createBiquadFilter();
          highPass.type = 'highpass';
          highPass.frequency.value = settings.highPassFilter ? 85 : 0;
          highPass.Q.value = 0.7;

          const compressor = ctx.createDynamicsCompressor();
          compressor.threshold.value = -24;
          compressor.knee.value = 30;
          compressor.ratio.value = 12;
          
          // Connect Input Chain
          source.connect(highPass);
          highPass.connect(compressor);

          // 5. Effects Chain (Dynamic)
          let effectOutputNode: AudioNode = compressor; // Default point

          if (settings.voiceEffect === 'robot') {
            // Robot: Ring Modulator (Oscillator multiplies signal)
            const osc = ctx.createOscillator();
            osc.type = 'sine';
            osc.frequency.value = 50; // 50Hz robotic hum
            osc.start();

            const ringMod = ctx.createGain();
            ringMod.gain.value = 0; // modulated by osc

            // Wire up
            osc.connect(ringMod.gain); // Modulate gain
            compressor.disconnect();
            compressor.connect(ringMod);
            
            // Add some dry signal mixed in for intelligibility
            const dryGain = ctx.createGain();
            dryGain.gain.value = 0.5;
            const wetGain = ctx.createGain();
            wetGain.gain.value = 0.8;

            compressor.connect(dryGain);
            ringMod.connect(wetGain);

            const merger = ctx.createChannelMerger(1); // Merge mono
            dryGain.connect(merger);
            wetGain.connect(merger);
            
            effectOutputNode = merger;

          } else if (settings.voiceEffect === 'radio') {
            // Radio: Bandpass + Distortion
            const filter = ctx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.value = 1000;
            filter.Q.value = 1;

            const waveShaper = ctx.createWaveShaper();
            waveShaper.curve = makeDistortionCurve(100); // Amount of distortion
            
            compressor.disconnect();
            compressor.connect(filter);
            filter.connect(waveShaper);
            
            effectOutputNode = waveShaper;

          } else if (settings.voiceEffect === 'echo') {
            // Echo: Delay + Feedback
            const delay = ctx.createDelay(1.0);
            delay.delayTime.value = 0.4; // 400ms

            const feedback = ctx.createGain();
            feedback.gain.value = 0.4;

            const delayFilter = ctx.createBiquadFilter();
            delayFilter.frequency.value = 1000; // Dampen repeats

            // Chain: Input -> Delay -> Filter -> Feedback -> Delay
            delay.connect(delayFilter);
            delayFilter.connect(feedback);
            feedback.connect(delay);

            compressor.connect(delay);
            
            // Mix Dry + Wet
            const mixer = ctx.createGain();
            compressor.connect(mixer); // Dry
            delay.connect(mixer); // Wet
            
            effectOutputNode = mixer;
          }

          // 6. Final Connection
          effectOutputNode.connect(destination);
          effectOutputNode.connect(analyser); // Visualize processed audio

          sourceRef.current = source;
          setProcessedStream(destination.stream);

          // 7. Visualizer Loop
          const dataArray = new Uint8Array(analyser.frequencyBinCount);
          const tick = () => {
            if (!analyserRef.current) return;
            analyserRef.current.getByteFrequencyData(dataArray);
            setAudioData(new Uint8Array(dataArray));
            rafRef.current = requestAnimationFrame(tick);
          };
          tick();

        } catch (err) {
          console.error("Audio Pipeline Error:", err);
        }
      };

      initAudioGraph();
    } else {
      setAudioData(new Uint8Array(32).fill(0));
      setProcessedStream(null);
      cleanup();
    }

    return cleanup;
  }, [isConnected, isMuted, settings.inputDeviceId, settings.highPassFilter, settings.voiceEffect, settings.echoCancellation, settings.noiseSuppression, settings.autoGainControl]);

  return { audioData, processedStream };
};