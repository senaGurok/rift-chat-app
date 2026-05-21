// RISK: 🟢 LOW
import React, { useRef } from 'react';
import { motion, useDragControls } from 'framer-motion';
import { Mic, MicOff, PhoneOff, Monitor, Video, Maximize2, GripVertical } from 'lucide-react';
import { useVoiceStore } from '../../stores/useVoiceStore';
import { useServerStore } from '../../stores/useServerStore';
import AudioVisualizer from './AudioVisualizer';
import GlassPane from '../ui/GlassPane';
import { Channel } from '../../types';

interface MiniPlayerProps {
  onExpand: () => void;
  audioData?: Uint8Array;
}

const MiniPlayer: React.FC<MiniPlayerProps> = ({ onExpand, audioData }) => {
  const { currentChannelId, leaveChannel, toggleMute, isMuted, participants, activeScreenShareId } = useVoiceStore();
  const { channels } = useServerStore();
  const dragControls = useDragControls();
  const videoRef = useRef<HTMLVideoElement>(null);

  const channel = (Object.values(channels).flat() as Channel[]).find(c => c.id === currentChannelId);

  // Find active speaker or screen sharer
  const screenSharer = participants.find(p => p.id === activeScreenShareId);
  const activeSpeaker = participants.find(p => p.isSpeaking && !p.isMuted) || participants[0]; // Fallback to self/first

  // Update video ref if screen sharing
  React.useEffect(() => {
    if (screenSharer?.screenShareTrack && videoRef.current) {
      screenSharer.screenShareTrack.attach(videoRef.current);
    }
  }, [screenSharer]);

  return (
    <motion.div
      drag
      dragControls={dragControls}
      dragMomentum={false}
      initial={{ opacity: 0, scale: 0.8, y: 50 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.8, y: 50 }}
      className="fixed bottom-[80px] md:bottom-6 right-2 md:right-6 z-[100] w-[calc(100vw-16px)] md:w-72 shadow-2xl"
    >
      <GlassPane className="overflow-hidden border-green-500/30 shadow-[0_8px_32px_rgba(0,0,0,0.5)]" intensity="high">
        {/* Header / Drag Handle */}
        <div
          className="h-8 bg-black/40 flex items-center justify-between px-3 cursor-move border-b border-white/5"
          onPointerDown={(e) => dragControls.start(e)}
        >
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-xs font-bold text-green-400 uppercase tracking-wide truncate max-w-[150px]">
              {channel?.name || 'Ses Bağlantısı'}
            </span>
          </div>
          <GripVertical size={14} className="text-foreground-faint" />
        </div>

        {/* Content Area */}
        <div className="relative h-24 md:h-40 bg-surface group">
          {activeScreenShareId && screenSharer?.screenShareTrack ? (
            <div className="w-full h-full relative">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-2 left-2 bg-black/60 px-2 py-0.5 rounded text-[10px] text-white flex items-center gap-1">
                <Monitor size={10} /> {screenSharer?.user.username}
              </div>
            </div>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center relative overflow-hidden">
              {/* Background Visualizer */}
              <div className="absolute inset-0 opacity-20 pointer-events-none">
                <AudioVisualizer isActive={true} level={50} audioData={audioData} size={300} />
              </div>

              {/* Avatar - Smaller on mobile */}
              <div className={`relative z-10 ${activeSpeaker?.isSpeaking ? 'scale-110' : ''} transition-transform duration-200 flex items-center md:flex-col gap-3 md:gap-0`}>
                <div className="relative">
                  <img
                    src={activeSpeaker?.user.avatarUrl}
                    className={`w-12 h-12 md:w-16 md:h-16 rounded-full border-2 ${activeSpeaker?.isSpeaking ? 'border-green-500 shadow-[0_0_15px_rgba(34,197,94,0.4)]' : 'border-white/10'}`}
                    alt="Speaker"
                  />
                  <div className="absolute -bottom-1 -right-1 bg-surface p-1 rounded-full">
                    {activeSpeaker?.isMuted ? <MicOff size={10} className="text-danger" /> : <Mic size={10} className="text-green-500" />}
                  </div>
                </div>

                <div className="text-left md:text-center">
                  <p className="text-sm font-bold text-white z-10">{activeSpeaker?.user.displayName || activeSpeaker?.user.username}</p>
                  <p className="text-[10px] text-foreground-muted z-10">
                    {participants.length > 1 ? `+${participants.length - 1} diğer kişi` : 'Sadece sen'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Hover Overlay Actions */}
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4 backdrop-blur-sm">
            <button
              onClick={onExpand}
              className="p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
              title="Tam Ekran"
            >
              <Maximize2 size={20} />
            </button>
            <button
              onClick={leaveChannel}
              className="p-3 rounded-full bg-red-500 hover:bg-red-600 text-white transition-colors shadow-lg"
              title="Ayrıl"
            >
              <PhoneOff size={20} />
            </button>
          </div>
        </div>

        {/* Footer Controls */}
        <div className="h-10 md:h-12 bg-black/40 flex items-center justify-around px-2 border-t border-white/5">
          <button onClick={toggleMute} className={`p-1.5 md:p-2 rounded-lg ${isMuted ? 'text-danger bg-danger/10' : 'text-foreground-secondary hover:text-white hover:bg-white/5'}`}>
            {isMuted ? <MicOff size={16} /> : <Mic size={16} />}
          </button>
          <button className="p-1.5 md:p-2 rounded-lg text-foreground-secondary hover:text-white hover:bg-white/5 disabled:opacity-50" disabled>
            <Video size={16} />
          </button>
          <button className="p-1.5 md:p-2 rounded-lg text-foreground-secondary hover:text-white hover:bg-white/5 disabled:opacity-50" disabled>
            <Monitor size={16} />
          </button>
        </div>
      </GlassPane>
    </motion.div>
  );
};

export default MiniPlayer;