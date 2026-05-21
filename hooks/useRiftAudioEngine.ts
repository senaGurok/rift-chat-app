import { useEffect, useRef, useState } from 'react';
import { AudioContextManager } from '../lib/audio/AudioContextManager';
import { analyzeAudioEnvironment } from '../lib/audio/HardwareProfile';
import { useVoiceStore } from '../stores/useVoiceStore';

export const useRiftAudioEngine = (isEnabled: boolean) => {
  const { settings } = useVoiceStore();
  const manager = useRef(AudioContextManager.getInstance());

  const [processedStream, setProcessedStream] = useState<MediaStream | null>(null);
  const [audioLevel, setAudioLevel] = useState(0);
  const [frequencyData, setFrequencyData] = useState<Uint8Array>(new Uint8Array(128));
  const [isReady, setIsReady] = useState(false);
  const [hardwareInfo, setHardwareInfo] = useState<string>('');

  const rafRef = useRef<number>(0);

  // 1. Initialization & Stream Acquisition
  useEffect(() => {
    if (!isEnabled) {
      setProcessedStream(null);
      setIsReady(false);
      return;
    }

    const initEngine = async () => {
      try {
        const probeStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const profile = await analyzeAudioEnvironment();
        probeStream.getTracks().forEach(t => t.stop());

        setHardwareInfo(`${profile.platform} | ${profile.isHeadphone ? '🎧' : '📢'} | Worklet: ${profile.canUseWorklet ? '✅' : '❌'}`);

        await manager.current.initialize(profile);

        const constraints: MediaTrackConstraints = {
          deviceId: settings.inputDeviceId !== 'default' ? { ideal: settings.inputDeviceId } : undefined,
          echoCancellation: settings.echoCancellation,
          noiseSuppression: settings.noiseSuppression,
          autoGainControl: settings.autoGainControl,
          channelCount: 2 // Stereo preferred for spatial
        };

        const inputStream = await navigator.mediaDevices.getUserMedia({ audio: constraints });

        const outputStream = manager.current.createGraph(inputStream);

        manager.current.updateParameters({
          inputVolume: settings.inputVolume,
          highPassFilter: settings.highPassFilter,
          noiseSuppression: settings.noiseSuppression,
          autoGainControl: settings.autoGainControl,
          eqGains: settings.eqEnabled ? settings.eqGains : undefined,
          reverbActive: settings.reverbEnabled,
          reverbMix: settings.reverbMix,
          spatialPan: settings.spatialPan
        });

        setProcessedStream(outputStream);
        setIsReady(true);

        const loop = () => {
          const level = manager.current.getAudioLevels();
          const freqData = manager.current.getFrequencyData();
          setAudioLevel(level);
          setFrequencyData(freqData);
          rafRef.current = requestAnimationFrame(loop);
        };
        loop();

      } catch (error) {
        console.error("[Rift Engine] Init Failed:", error);
      }
    };

    initEngine();

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isEnabled, settings.inputDeviceId]);

  // 2. Real-time Parameter Updates
  useEffect(() => {
    if (isReady) {
      manager.current.updateParameters({
        inputVolume: settings.inputVolume,
        highPassFilter: settings.highPassFilter,
        noiseSuppression: settings.noiseSuppression,
        autoGainControl: settings.autoGainControl,
        eqGains: settings.eqEnabled ? settings.eqGains : undefined,
        reverbActive: settings.reverbEnabled,
        reverbMix: settings.reverbMix,
        spatialPan: settings.spatialPan
      });
    }
  }, [
    isReady,
    settings.inputVolume,
    settings.highPassFilter,
    settings.noiseSuppression,
    settings.autoGainControl,
    settings.eqEnabled,
    settings.eqGains,
    settings.reverbEnabled,
    settings.reverbMix,
    settings.spatialPan
  ]);

  return {
    processedStream,
    audioLevel,
    frequencyData,
    isReady,
    hardwareInfo
  };
};