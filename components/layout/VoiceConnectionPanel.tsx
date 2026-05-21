// RISK: 🟢 LOW
import React from 'react';
import { Signal, PhoneOff, Wifi } from 'lucide-react';
import { useVoiceStore } from '../../stores/useVoiceStore';
import { useServerStore } from '../../stores/useServerStore';
import { Channel } from '../../types';

interface VoiceConnectionPanelProps {
  onChannelClick: (channelId: string) => void;
}

const VoiceConnectionPanel: React.FC<VoiceConnectionPanelProps> = ({ onChannelClick }) => {
  const { currentChannelId, isConnected, leaveChannel, participants, connectionQuality } = useVoiceStore();
  const { channels, activeServerId } = useServerStore();

  if (!isConnected || !currentChannelId || !activeServerId) return null;

  // Find channel name
  const serverChannels = channels[activeServerId] || [];
  const currentChannel = serverChannels.find(c => c.id === currentChannelId);
  const channelName = currentChannel?.name || 'Ses Kanalı';
  const serverName = 'Bağlandı'; // Simplified

  // Ping Quality Logic
  const getPingColor = (ping: number) => {
    if (ping < 50) return 'text-green-500';
    if (ping < 150) return 'text-yellow-500';
    return 'text-danger';
  };

  const pingColor = getPingColor(connectionQuality.ping);
  const participantCount = participants ? participants.length : 0;

  return (
    <div className="bg-surface/80 border-t border-white/5 p-2 backdrop-blur-md">
      <div className="flex items-center justify-between mb-1">
        <div 
          className="flex-1 min-w-0 cursor-pointer group"
          onClick={() => onChannelClick(currentChannelId)}
        >
          <div className="flex items-center gap-1.5 text-green-400">
            <Signal size={14} className={pingColor} />
            <span className="text-xs font-bold uppercase tracking-wide group-hover:underline">Ses Bağlantısı</span>
          </div>
          <div className="text-sm font-bold text-white truncate group-hover:text-foreground-secondary transition-colors">
            {channelName}
          </div>
          <div className="text-[10px] text-foreground-muted">
            {serverName} / {participantCount} Üye
          </div>
        </div>
        
        <div className="flex items-center gap-1">
          {/* Connection Stats Tooltip Area */}
          <div className="group/stats relative">
             <div className={`p-2 rounded-lg hover:bg-white/5 cursor-help ${pingColor}`}>
                <Wifi size={16} />
             </div>
             {/* Tooltip */}
             <div className="absolute bottom-full right-0 mb-2 w-40 bg-black/90 border border-white/10 rounded-lg p-2 shadow-xl opacity-0 group-hover/stats:opacity-100 transition-opacity pointer-events-none z-50 backdrop-blur-md">
                <h4 className="text-[10px] font-bold text-foreground-muted uppercase mb-1 border-b border-white/5 pb-1">RTC Bağlantısı</h4>
                <div className="flex justify-between text-xs text-white">
                   <span>Ping</span>
                   <span className={`font-mono ${pingColor}`}>{connectionQuality.ping} ms</span>
                </div>
                <div className="flex justify-between text-xs text-white">
                   <span>Kayıp</span>
                   <span className="font-mono text-foreground-secondary">{connectionQuality.packetLoss}%</span>
                </div>
             </div>
          </div>

          <PanelButton 
            icon={<PhoneOff size={16} />} 
            onClick={(e) => { e.stopPropagation(); leaveChannel(); }} 
            danger 
            tooltip="Bağlantıyı Kes"
          />
        </div>
      </div>
    </div>
  );
};

const PanelButton = ({ icon, onClick, danger, tooltip }: any) => (
  <button
    onClick={onClick}
    className={`
      p-2 rounded-lg transition-all relative group
      ${danger 
        ? 'text-foreground-secondary hover:text-white hover:bg-red-500/80' 
        : 'text-foreground-secondary hover:text-white hover:bg-white/10'}
    `}
    title={tooltip}
  >
    {icon}
  </button>
);

export default VoiceConnectionPanel;