// RISK: 🟢 LOW
import React, { useEffect, useRef } from 'react';
import { useVoiceStore } from '../../stores/useVoiceStore';

// 1 second of silent MP3 data (base64)
// This is critical for keeping WebRTC alive on iOS Safari when the app is backgrounded.
const SILENT_MP3 = 'data:audio/mp3;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU4Ljc2LjEwMAAAAAAAAAAAAAAA//OEAAAAAAAAAAAAAAAAAAAAAAAASW5mbwAAAA8AAAAEAAABIADAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMD//////////////////////////////////////////////////////////////////wAAAP75AAAAAAAAAAAAAAAAAAAA//OEAAAAAAAAAAAAAAAAAAAAAAAATGF2YzU4LjEzAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//OEAAABAAAAAgAAAAAABAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==';

const SilentAudio: React.FC = () => {
  const { isConnected } = useVoiceStore();
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (isConnected && audioRef.current) {
      // iOS requires user interaction to start audio. 
      // We assume this component mounts after a user click (Join Channel).
      audioRef.current.play().catch(err => {
        console.warn('Silent audio autoplay blocked:', err);
      });
    } else if (!isConnected && audioRef.current) {
      audioRef.current.pause();
    }
  }, [isConnected]);

  return (
    <audio 
      ref={audioRef}
      src={SILENT_MP3}
      loop
      playsInline
      muted={false} // Must be technically unmuted, but source is silent
      style={{ display: 'none' }} 
    />
  );
};

export default SilentAudio;