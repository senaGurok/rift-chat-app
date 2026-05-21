import { useEffect, useRef, useState } from 'react';

export const useAudioAnalyser = (isConnected: boolean, isMuted: boolean) => {
  const [audioData, setAudioData] = useState<Uint8Array>(new Uint8Array(32));
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    // Cleanup function
    const cleanup = () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (sourceRef.current) {
        sourceRef.current.disconnect();
        sourceRef.current = null;
      }
      if (analyserRef.current) {
        analyserRef.current.disconnect();
        analyserRef.current = null;
      }
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close();
        audioContextRef.current = null;
      }
    };

    if (isConnected && !isMuted) {
      const initAudio = async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
          
          const AudioContextClass = (window.AudioContext || (window as any).webkitAudioContext);
          const audioContext = new AudioContextClass();
          audioContextRef.current = audioContext;

          const analyser = audioContext.createAnalyser();
          analyser.fftSize = 64; // 32 bins results in visualizer bars
          analyser.smoothingTimeConstant = 0.8; // Smooth transition
          analyserRef.current = analyser;

          const source = audioContext.createMediaStreamSource(stream);
          source.connect(analyser);
          sourceRef.current = source;

          const dataArray = new Uint8Array(analyser.frequencyBinCount);

          const tick = () => {
            if (!analyserRef.current) return;
            
            analyserRef.current.getByteFrequencyData(dataArray);
            // Create a copy to trigger React state update
            setAudioData(new Uint8Array(dataArray));
            
            rafRef.current = requestAnimationFrame(tick);
          };

          tick();
        } catch (err) {
          console.error("Microphone access denied or error:", err);
        }
      };

      initAudio();
    } else {
      // If disconnected or muted, stop analyzing but verify context exists
      setAudioData(new Uint8Array(32).fill(0));
      cleanup();
    }

    return cleanup;
  }, [isConnected, isMuted]);

  return { audioData };
};