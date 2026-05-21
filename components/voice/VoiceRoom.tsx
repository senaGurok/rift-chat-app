// RISK: 🟢 LOW
import React, { useEffect, useState, useRef } from 'react';
import { useVoiceStore, VoiceParticipant } from '../../stores/useVoiceStore';
import { useAuthStore } from '../../stores/useAuthStore';
import { useMusicStore } from '../../stores/useMusicStore';
import { useServerStore } from '../../stores/useServerStore';
import ActivityPanel from './ActivityPanel';
import SoundboardPanel from './SoundboardPanel';
import ScreenShareModal from '../modals/ScreenShareModal';
import { Mic, MicOff, Video, VideoOff, Monitor, PhoneOff, Rocket, Speaker, MonitorUp, Settings, ChevronUp, ChevronDown, Wand2, Music2, AlertCircle, Wifi, Users, Zap, RefreshCw } from 'lucide-react';
import GlassPane from '../ui/GlassPane';
import Avatar from '../ui/Avatar';
import { RiftTier, User, UserStatus } from '../../types';
import { useScreenShare } from '../../hooks/useScreenShare';

// Video Background Options
const BACKGROUNDS = [
  { id: 'default', name: 'Varsayılan', url: '' },
  { id: 'neon', name: 'Neon Hız', url: 'https://assets.mixkit.co/videos/preview/mixkit-abstract-purple-neon-lines-moving-fast-22699-large.mp4' },
  { id: 'space', name: 'Kozmik', url: 'https://assets.mixkit.co/videos/preview/mixkit-stars-in-space-1610-large.mp4' },
  { id: 'rain', name: 'Siber Yağmur', url: 'https://assets.mixkit.co/videos/preview/mixkit-software-developer-working-on-code-monitor-close-up-1728-large.mp4' },
];

interface VoiceRoomProps {
  audioData?: Uint8Array;
  onLeave?: () => void;
}

const VoiceRoom: React.FC<VoiceRoomProps> = ({ audioData, onLeave }) => {
  const {
    participants,
    leaveChannel,
    toggleMute,
    toggleCamera,
    activeScreenShareId,
    isMuted,
    isCameraOn,
    openDeviceSettings,
    toggleVoiceFX,
    settings,
    stopScreenShare,
    isConnecting,
    error,
    voiceMode,
    connectionQuality,
    setPreferredMode,
    preferredMode,
    currentChannelId
  } = useVoiceStore();

  const { user: currentUser } = useAuthStore();
  // Only xstana can change voice mode - admin check
  const isAdmin = currentUser?.username === 'xstana' || currentUser?.displayName === 'xstana';

  const { isPlaying, currentTrack } = useMusicStore();
  const { activeServerId } = useServerStore();
  const { startShare } = useScreenShare();

  const screenVideoRef = useRef<HTMLVideoElement>(null);

  // Local States
  const [spotlightId, setSpotlightId] = useState<string | null>(null);
  const [showActivity, setShowActivity] = useState(false);
  const [showSoundboard, setShowSoundboard] = useState(false);
  const [showScreenShareModal, setShowScreenShareModal] = useState(false);
  const [activeBackground, setActiveBackground] = useState(BACKGROUNDS[0]);
  const [showModeMenu, setShowModeMenu] = useState(false);
  const [showBgMenu, setShowBgMenu] = useState(false);

  // 🐱 Tarçın Easter Egg State
  const [showTarcin, setShowTarcin] = useState(false);
  const [tarcinJoinTime, setTarcinJoinTime] = useState<number | null>(null);
  const tarcinTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [aloneTime, setAloneTime] = useState(0);

  // Easter Egg: Tarçın appears after 5 minutes alone
  const TARCIN_DELAY = 5 * 60 * 1000; // 5 minutes

  // Track time spent alone
  useEffect(() => {
    const realParticipants = participants.filter(p => !p.id.startsWith('imaginary-'));
    const isAlone = realParticipants.length === 1 && realParticipants[0]?.isLocal;

    if (isAlone && !showTarcin) {
      // Start countdown when alone
      if (!tarcinTimerRef.current) {
        const startTime = Date.now();
        tarcinTimerRef.current = setTimeout(() => {
          setShowTarcin(true);
          setTarcinJoinTime(Date.now());
        }, TARCIN_DELAY);

        // Update alone time counter
        const interval = setInterval(() => {
          setAloneTime(Math.floor((Date.now() - startTime) / 1000));
        }, 1000);

        return () => {
          clearInterval(interval);
        };
      }
    } else if (!isAlone) {
      // Someone joined, reset Tarçın
      if (tarcinTimerRef.current) {
        clearTimeout(tarcinTimerRef.current);
        tarcinTimerRef.current = null;
      }
      setShowTarcin(false);
      setTarcinJoinTime(null);
      setAloneTime(0);
    }

    return () => {
      if (tarcinTimerRef.current) {
        clearTimeout(tarcinTimerRef.current);
      }
    };
  }, [participants, showTarcin]);

  // Attach Screen Share Track
  const screenParticipant = participants.find(p => p.id === activeScreenShareId);

  useEffect(() => {
    if (screenParticipant?.screenShareTrack && screenVideoRef.current) {
      screenParticipant.screenShareTrack.attach(screenVideoRef.current);
    }
    return () => {
      if (screenParticipant?.screenShareTrack) {
        screenParticipant.screenShareTrack.detach();
      }
    };
  }, [screenParticipant?.screenShareTrack]);

  // Merge Participants (Adding Music Bot if playing, and Tarçın if easter egg active)
  const displayedParticipants = [...participants];

  // 🐱 Add Tarçın (Imaginary Friend Easter Egg)
  if (showTarcin) {
    displayedParticipants.push({
      id: 'imaginary-tarcin',
      sid: 'imaginary',
      user: {
        id: 'tarcin',
        username: 'Tarçın',
        displayName: 'Tarçın 🐱',
        discriminator: 'MEOW',
        avatarUrl: 'https://api.dicebear.com/7.x/lorelei/svg?seed=Tarcin&backgroundColor=ffd5dc&mood=happy',
        status: UserStatus.ONLINE,
        tier: RiftTier.ULTRA,
        email: '',
        createdAt: '',
        coins: 999999,
        bio: '✨ Hayali arkadaşın, gerçek dostun! Uzun süre yalnız kalmayı sevmiyorum, o yüzden sana eşlik etmeye geldim! 🐱',
      } as User,
      isMuted: false,
      isDeafened: false,
      isSpeaking: Math.random() > 0.7, // Randomly "speaks"
      audioLevel: Math.random() * 40 + 10,
      cameraOn: false,
      screenShareOn: false,
      isLocal: false
    });
  }

  if (isPlaying && currentTrack) {
    displayedParticipants.push({
      id: 'music-bot',
      sid: 'bot',
      user: {
        id: 'bot', username: 'Rift Music', discriminator: 'BOT',
        avatarUrl: 'https://api.dicebear.com/7.x/shapes/svg?seed=MusicBot',
        status: UserStatus.ONLINE, tier: RiftTier.ULTRA, email: '', createdAt: '', coins: 0
      } as User,
      isMuted: false, isDeafened: false, isSpeaking: true, audioLevel: Math.random() * 80 + 20,
      cameraOn: false, screenShareOn: false, isLocal: false
    });
  }

  const handleStartScreenShare = (resolution: '720p' | '1080p' | '4k', fps: 30 | 60) => {
    setShowScreenShareModal(false);
    startShare(resolution, fps);
  };

  const isFocusMode = !!activeScreenShareId || !!spotlightId || showActivity;
  const isSelf = (p: VoiceParticipant) => p.isLocal;

  if (error) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-danger gap-4 glass-panel m-4 rounded-2xl">
        <AlertCircle size={48} />
        <p className="text-lg font-bold">{error}</p>
        <button onClick={leaveChannel} className="px-6 py-2 bg-white/10 rounded-xl hover:bg-white/20 text-white transition-colors">
          Kapat
        </button>
      </div>
    );
  }

  if (isConnecting) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-6 glass-panel m-4 rounded-2xl">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-8 h-8 bg-primary rounded-full animate-pulse" />
          </div>
        </div>
        <p className="text-foreground-secondary font-bold tracking-widest uppercase text-sm animate-pulse">Bağlantı kuruluyor...</p>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-[#0a0a0c] relative overflow-hidden h-full rounded-[24px] group/room">
      {/* Dynamic Background Layer */}
      <div className="absolute inset-0 z-0 pointer-events-none transition-opacity duration-1000">
        {activeBackground.url ? (
          <video
            src={activeBackground.url}
            autoPlay
            loop
            muted
            className="w-full h-full object-cover opacity-30"
          />
        ) : (
          <div className="w-full h-full bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-surface via-[#0a0a0c] to-[#0a0a0c]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#0a0a0c]/80" />
      </div>

      <ScreenShareModal
        isOpen={showScreenShareModal}
        onClose={() => setShowScreenShareModal(false)}
        onConfirm={handleStartScreenShare}
      />

      {/* Voice Mode Badge - Top Right */}
      <div className="absolute top-4 right-4 z-50 flex items-center gap-2">
        {/* Mode Indicator with Admin Dropdown */}
        <div className="relative">
          <button
            onClick={() => isAdmin && setShowModeMenu(!showModeMenu)}
            disabled={!isAdmin}
            className={`
              flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold
              backdrop-blur-xl border shadow-lg transition-all duration-300
              ${isAdmin ? 'cursor-pointer hover:scale-105' : 'cursor-default'}
              ${voiceMode === 'p2p'
                ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400' + (isAdmin ? ' hover:bg-emerald-500/30' : '')
                : voiceMode === 'livekit'
                  ? 'bg-primary/20 border-primary/30 text-primary' + (isAdmin ? ' hover:bg-primary/30' : '')
                  : voiceMode === 'transitioning'
                    ? 'bg-yellow-500/20 border-yellow-500/30 text-yellow-400 animate-pulse'
                    : 'bg-white/5 border-white/10 text-white/50'
              }
            `}
          >
            {voiceMode === 'p2p' && (
              <>
                <Zap size={14} className="text-emerald-400" />
                <span>P2P</span>
                <span className="opacity-60">• Düşük Gecikme</span>
              </>
            )}
            {voiceMode === 'livekit' && (
              <>
                <Wifi size={14} className="text-primary" />
                <span>LiveKit</span>
              </>
            )}
            {voiceMode === 'transitioning' && (
              <>
                <div className="w-3 h-3 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin" />
                <span>Geçiş yapılıyor...</span>
              </>
            )}
            {voiceMode === 'disconnected' && (
              <span>Bağlı değil</span>
            )}
            {/* Only show dropdown arrow for admins */}
            {isAdmin && <ChevronDown size={12} className="ml-1 opacity-60" />}
          </button>

          {/* Admin Mode Dropdown - Only shown to admins */}
          {showModeMenu && isAdmin && (
            <div className="absolute top-full right-0 mt-2 w-48 z-50 bg-surface/95 backdrop-blur-xl border border-white/10 rounded-xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="p-2 border-b border-white/5">
                <span className="text-[10px] text-white/40 uppercase font-bold">Admin: Mod Seç</span>
              </div>
              <div className="p-1">
                <button
                  onClick={() => { setPreferredMode('p2p'); setShowModeMenu(false); }}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all ${preferredMode === 'p2p' || voiceMode === 'p2p'
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : 'text-white/70 hover:bg-white/5 hover:text-white'
                    }`}
                >
                  <Zap size={16} />
                  <span>P2P Modu</span>
                  {preferredMode === 'p2p' && <span className="ml-auto text-xs">✓</span>}
                </button>
                <button
                  onClick={() => { setPreferredMode('livekit'); setShowModeMenu(false); }}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all ${preferredMode === 'livekit' || voiceMode === 'livekit'
                    ? 'bg-primary/20 text-primary'
                    : 'text-white/70 hover:bg-white/5 hover:text-white'
                    }`}
                >
                  <Wifi size={16} />
                  <span>LiveKit Modu</span>
                  {preferredMode === 'livekit' && <span className="ml-auto text-xs">✓</span>}
                </button>
                <button
                  onClick={() => { setPreferredMode('auto'); setShowModeMenu(false); }}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all ${preferredMode === 'auto'
                    ? 'bg-white/10 text-white'
                    : 'text-white/70 hover:bg-white/5 hover:text-white'
                    }`}
                >
                  <RefreshCw size={16} />
                  <span>Otomatik</span>
                  {preferredMode === 'auto' && <span className="ml-auto text-xs">✓</span>}
                </button>
              </div>
              <div className="p-2 border-t border-white/5 text-[10px] text-white/40">
                Kötü bağlantı durumunda LiveKit önerilir
              </div>
            </div>
          )}
        </div>

        {/* Connection Quality */}
        {voiceMode !== 'disconnected' && (
          <div className={`
            flex items-center gap-1.5 px-2 py-1 rounded-full text-[10px] font-medium
            backdrop-blur-xl border
            ${connectionQuality.quality === 'excellent' ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400' :
              connectionQuality.quality === 'good' ? 'bg-lime-500/20 border-lime-500/30 text-lime-400' :
                connectionQuality.quality === 'fair' ? 'bg-yellow-500/20 border-yellow-500/30 text-yellow-400' :
                  'bg-red-500/20 border-red-500/30 text-red-400'
            }
          `}>
            <div className="flex gap-0.5">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className={`w-1 rounded-full transition-all ${(connectionQuality.quality === 'excellent' && i <= 4) ||
                  (connectionQuality.quality === 'good' && i <= 3) ||
                  (connectionQuality.quality === 'fair' && i <= 2) ||
                  (connectionQuality.quality === 'poor' && i <= 1)
                  ? 'bg-current' : 'bg-current/30'
                  }`} style={{ height: `${i * 3 + 4}px` }} />
              ))}
            </div>
            <span className="hidden md:inline">
              {connectionQuality.quality === 'excellent' ? 'Mükemmel' :
                connectionQuality.quality === 'good' ? 'İyi' :
                  connectionQuality.quality === 'fair' ? 'Orta' : 'Zayıf'}
            </span>
          </div>
        )}

        {/* Participant Count */}
        <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-white/5 backdrop-blur-xl border border-white/10 text-white/70 text-xs">
          <Users size={12} />
          <span>{displayedParticipants.length}</span>
        </div>
      </div>

      {/* --- Main Content Area --- */}
      <div className="flex-1 relative z-10 p-4 flex flex-col md:flex-row gap-4 overflow-hidden h-[calc(100%-80px)]">

        {/* Activity Panel */}
        {showActivity && (
          <div className="flex-[2] animate-in fade-in slide-in-from-left duration-500 h-1/2 md:h-full">
            <ActivityPanel />
          </div>
        )}

        {/* Screen Share Stage */}
        {activeScreenShareId && (
          <div className="flex-none h-[40%] md:h-auto md:flex-[3] animate-in fade-in zoom-in duration-300 bg-gradient-to-br from-black/95 to-black/80 rounded-2xl border border-white/10 relative flex items-center justify-center overflow-hidden group/stage shadow-2xl">

            {/* Top Bar - Status & Controls */}
            <div className="absolute top-0 left-0 right-0 z-20 p-4 bg-gradient-to-b from-black/80 to-transparent flex items-center justify-between opacity-0 group-hover/stage:opacity-100 transition-opacity duration-300">
              {/* Left: Live Badge */}
              <div className="flex items-center gap-3">
                <div className="bg-red-600 px-3 py-1.5 rounded-lg text-xs font-bold text-white flex items-center gap-2 shadow-lg animate-pulse">
                  <div className="w-2 h-2 bg-white rounded-full animate-ping" />
                  <span>CANLI</span>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/10 backdrop-blur text-white/80">
                  <Monitor size={14} />
                  <span className="text-xs font-medium truncate max-w-[150px]">
                    {screenParticipant?.user.displayName || screenParticipant?.user.username}
                  </span>
                </div>
              </div>

              {/* Right: Viewer count & controls */}
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 backdrop-blur text-white/80 text-xs">
                  <Users size={14} />
                  <span>{displayedParticipants.length} izliyor</span>
                </div>
                {/* Fullscreen Button */}
                <button
                  onClick={() => screenVideoRef.current?.requestFullscreen?.()}
                  className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-colors backdrop-blur"
                  title="Tam Ekran"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M8 3H5a2 2 0 00-2 2v3m18 0V5a2 2 0 00-2-2h-3m0 18h3a2 2 0 002-2v-3M3 16v3a2 2 0 002 2h3" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Video */}
            <video
              ref={screenVideoRef}
              className="w-full h-full object-contain cursor-pointer"
              autoPlay
              playsInline
              onClick={() => screenVideoRef.current?.requestFullscreen?.()}
            />

            {/* Bottom Controls */}
            <div className="absolute bottom-0 left-0 right-0 z-20 p-4 bg-gradient-to-t from-black/80 to-transparent flex items-center justify-center gap-4 opacity-0 group-hover/stage:opacity-100 transition-all duration-300 transform translate-y-2 group-hover/stage:translate-y-0">
              {isSelf(screenParticipant!) ? (
                <button
                  onClick={() => stopScreenShare()}
                  className="flex items-center gap-2 px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-bold rounded-xl transition-all shadow-lg shadow-red-500/30 hover:scale-105"
                >
                  <MonitorUp size={18} />
                  Paylaşımı Durdur
                </button>
              ) : (
                <div className="flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur rounded-xl text-white/70 text-sm">
                  <Monitor size={16} className="text-purple-400" />
                  <span>{screenParticipant?.user.username} ekranını paylaşıyor</span>
                </div>
              )}
            </div>

            {/* Corner Resize Handle Indicator */}
            <div className="absolute bottom-2 right-2 opacity-30 group-hover/stage:opacity-60 transition-opacity pointer-events-none">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="white">
                <path d="M14 16V14H16V16H14ZM10 16V14H12V16H10ZM14 12V10H16V12H14Z" />
              </svg>
            </div>
          </div>
        )}

        {/* Participants Grid */}
        <div className={`
           flex-1 flex flex-col transition-all duration-500 overflow-hidden
           ${isFocusMode ? 'md:max-w-xs' : ''}
        `}>
          {/* Empty State - Waiting for Others (Only local user in room) */}
          {displayedParticipants.length === 1 && displayedParticipants[0]?.isLocal && !isFocusMode ? (
            <div className="h-full flex flex-col items-center justify-center gap-8 animate-in fade-in duration-700">
              {/* Animated Ambient Ring */}
              <div className="relative">
                {/* Outer Pulse Rings */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-48 h-48 rounded-full border border-primary/20 animate-ping" style={{ animationDuration: '3s' }} />
                </div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-40 h-40 rounded-full border border-primary/30 animate-ping" style={{ animationDuration: '2.5s', animationDelay: '0.5s' }} />
                </div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-32 h-32 rounded-full border border-primary/40 animate-ping" style={{ animationDuration: '2s', animationDelay: '1s' }} />
                </div>

                {/* User Avatar in Center */}
                <div className="relative z-10">
                  <ParticipantCard
                    participant={displayedParticipants[0]}
                    localAudioData={audioData}
                    size={120}
                  />
                </div>
              </div>

              {/* Status Text */}
              <div className="text-center space-y-3 max-w-md px-6">
                <h3 className="text-xl font-bold text-white flex items-center justify-center gap-2">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                  Bağlantı Kuruldu
                </h3>
                <p className="text-foreground-muted text-sm leading-relaxed">
                  Sesli sohbet odasındasınız. Diğer katılımcılar katıldığında burada görünecekler.
                </p>
              </div>

              {/* Quick Actions */}
              <div className="flex flex-wrap justify-center gap-3">
                <button
                  onClick={() => {
                    // Generate voice channel join link using activeServerId from store
                    const voiceLink = `${window.location.origin}/join/${activeServerId || 'server'}/${currentChannelId || 'channel'}`;
                    navigator.clipboard?.writeText(voiceLink);
                  }}
                  className="flex items-center gap-2 px-5 py-2.5 bg-primary/20 hover:bg-primary/30 border border-primary/30 rounded-xl text-primary text-sm font-medium transition-all hover:scale-105 backdrop-blur-xl"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                  </svg>
                  Davet Linki Kopyala
                </button>
                <button
                  onClick={() => setShowActivity(!showActivity)}
                  className="flex items-center gap-2 px-5 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white/70 hover:text-white text-sm font-medium transition-all hover:scale-105 backdrop-blur-xl"
                >
                  <Rocket size={16} />
                  Aktivite Başlat
                </button>
              </div>

              {/* Floating Particles Animation */}
              <div className="absolute inset-0 pointer-events-none overflow-hidden">
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className="absolute w-1 h-1 bg-primary/30 rounded-full"
                    style={{
                      left: `${20 + i * 12}%`,
                      top: `${30 + (i % 3) * 20}%`,
                      animation: `float ${3 + i * 0.5}s ease-in-out infinite`,
                      animationDelay: `${i * 0.3}s`
                    }}
                  />
                ))}
              </div>

              {/* CSS for float animation */}
              <style>{`
                @keyframes float {
                  0%, 100% { transform: translateY(0) scale(1); opacity: 0.3; }
                  50% { transform: translateY(-20px) scale(1.5); opacity: 0.6; }
                }
              `}</style>
            </div>
          ) : (
            <div className={`
                h-full overflow-y-auto grid gap-3 content-center justify-items-center custom-scrollbar pr-1 pb-20
                ${isFocusMode
                ? 'grid-cols-2 md:grid-cols-1 auto-rows-min'
                : 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4'}
             `}>
              {displayedParticipants.map((p) => (
                <div
                  key={p.id}
                  onClick={() => !isFocusMode && setSpotlightId(p.id)}
                  className={`
                      w-full cursor-pointer transition-all duration-300 relative aspect-video
                      ${isFocusMode ? 'h-28 md:h-36' : 'max-w-[320px]'}
                    `}
                >
                  <ParticipantCard
                    participant={p}
                    minimal={isFocusMode}
                    localAudioData={isSelf(p) ? audioData : undefined}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Control Bar - Floating Dock */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-50 transition-transform duration-300 group-hover/room:translate-y-0 translate-y-2">
        <div className="relative flex items-center gap-2">
          {showSoundboard && <SoundboardPanel onClose={() => setShowSoundboard(false)} />}

          {showBgMenu && (
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-4 bg-surface/90 backdrop-blur-xl border border-white/10 p-3 rounded-2xl flex gap-3 shadow-2xl animate-in slide-in-from-bottom-2 z-50">
              {BACKGROUNDS.map(bg => (
                <button
                  key={bg.id}
                  onClick={() => { setActiveBackground(bg); setShowBgMenu(false); }}
                  className={`w-12 h-12 rounded-xl overflow-hidden border-2 transition-all ${activeBackground.id === bg.id ? 'border-primary scale-110' : 'border-transparent opacity-70 hover:opacity-100'}`}
                  title={bg.name}
                >
                  {bg.url ? <video src={bg.url} className="w-full h-full object-cover" muted loop autoPlay /> : <div className="w-full h-full bg-surface" />}
                </button>
              ))}
            </div>
          )}

          {/* Settings Button (Desktop) */}
          <button onClick={openDeviceSettings} className="hidden md:flex p-3 rounded-full bg-black/40 hover:bg-white/10 text-foreground-muted hover:text-white transition-colors border border-white/5"><Settings size={20} /></button>

          {/* Main Control Bar */}
          <GlassPane className="flex items-center gap-2 p-2 px-4 rounded-full shadow-2xl border-white/10 bg-[#121214]/90 backdrop-blur-2xl" intensity="strong">
            <ControlButton icon={isMuted ? <MicOff /> : <Mic />} active={!isMuted} onClick={toggleMute} label="Mic" danger={isMuted} />
            <ControlButton icon={isCameraOn ? <Video /> : <VideoOff />} active={isCameraOn} onClick={toggleCamera} label="Kamera" />
            <ControlButton icon={<Wand2 />} active={settings.voiceEffect !== 'none'} onClick={toggleVoiceFX} label="FX" special={settings.voiceEffect !== 'none'} />
            <ControlButton icon={<MonitorUp />} active={!!activeScreenShareId} onClick={() => activeScreenShareId ? stopScreenShare() : setShowScreenShareModal(true)} label="Ekran" special={!!activeScreenShareId} />
            <ControlButton icon={<Speaker />} active={showSoundboard} onClick={() => setShowSoundboard(!showSoundboard)} label="Sesler" />
            <ControlButton icon={<Rocket />} active={showActivity} onClick={() => setShowActivity(!showActivity)} label="Aktivite" />
          </GlassPane>

          {/* Disconnect Button */}
          <button
            onClick={() => { leaveChannel(); onLeave?.(); }}
            className="p-3.5 rounded-full bg-red-500 hover:bg-red-600 text-white transition-all hover:scale-110 shadow-lg shadow-red-500/30 flex items-center justify-center group/leave"
          >
            <PhoneOff size={22} className="group-hover/leave:rotate-90 transition-transform" />
          </button>

          {/* Background Menu Button (Desktop) */}
          <button onClick={() => setShowBgMenu(!showBgMenu)} className="hidden md:flex p-3 rounded-full bg-black/40 hover:bg-white/10 text-foreground-muted hover:text-white transition-colors border border-white/5"><ChevronUp size={20} /></button>
        </div>
      </div>
    </div>
  );
};

interface ParticipantCardProps {
  participant: VoiceParticipant;
  minimal?: boolean;
  localAudioData?: Uint8Array;
  size?: number;
}

const ParticipantCard: React.FC<ParticipantCardProps> = ({ participant, minimal, localAudioData, size }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Video attachment
  useEffect(() => {
    if (participant.videoTrack && videoRef.current) {
      participant.videoTrack.attach(videoRef.current);
      // Optimize video playback
      videoRef.current.style.objectFit = 'cover';
    }
    return () => {
      if (participant.videoTrack) participant.videoTrack.detach();
    };
  }, [participant.videoTrack]);

  // Audio attachment
  useEffect(() => {
    if (!participant.isLocal && participant.audioTrack && audioRef.current) {
      participant.audioTrack.attach(audioRef.current);
    }
    return () => {
      if (!participant.isLocal && participant.audioTrack) {
        participant.audioTrack.detach();
      }
    };
  }, [participant.audioTrack, participant.isLocal]);

  // Audio visualization canvas
  useEffect(() => {
    if (!canvasRef.current || !localAudioData) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    const width = canvasRef.current.width;
    const height = canvasRef.current.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 2 - 10;

    ctx.clearRect(0, 0, width, height);

    // Draw frequency bars in a circle
    const barCount = 32;
    const barWidth = 3;

    for (let i = 0; i < barCount; i++) {
      const dataIndex = Math.floor((i / barCount) * localAudioData.length);
      const value = localAudioData[dataIndex] / 255;
      const barHeight = value * 30 + 2;

      const angle = (i / barCount) * Math.PI * 2 - Math.PI / 2;
      const x1 = centerX + Math.cos(angle) * radius;
      const y1 = centerY + Math.sin(angle) * radius;
      const x2 = centerX + Math.cos(angle) * (radius + barHeight);
      const y2 = centerY + Math.sin(angle) * (radius + barHeight);

      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = `rgba(34, 197, 94, ${0.5 + value * 0.5})`;
      ctx.lineWidth = barWidth;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  }, [localAudioData]);

  const isMusicBot = participant.id === 'music-bot';
  const isTarcin = participant.id === 'imaginary-tarcin'; // 🐱 Easter Egg
  const hasLocalActivity = localAudioData && localAudioData.some(v => v > 15);
  const isActive = participant.isSpeaking || !!hasLocalActivity;

  // Calculate audio level (0-1)
  const audioLevel = localAudioData
    ? Math.min(1, (localAudioData.reduce((a, b) => a + b, 0) / localAudioData.length) / 100)
    : participant.audioLevel / 100;

  // Connection quality color
  const qualityColor = participant.connectionQuality === 'excellent' ? 'rgb(34, 197, 94)' :
    participant.connectionQuality === 'good' ? 'rgb(132, 204, 22)' :
      participant.connectionQuality === 'fair' ? 'rgb(234, 179, 8)' :
        'rgb(239, 68, 68)';

  // Special colors for bots/easter eggs
  const ringColor = isTarcin ? 'rgb(251, 146, 180)' : isMusicBot ? 'rgb(244, 114, 182)' : qualityColor;
  const avatarSize = size ? 'w-24 h-24' : (minimal ? 'w-12 h-12' : 'w-20 h-20');

  return (
    <div className={`
      relative w-full h-full rounded-[20px] flex flex-col items-center justify-center group transition-all
      ${isTarcin
        ? 'bg-gradient-to-br from-pink-950/60 to-purple-950/40 hover:from-pink-900/60 hover:to-purple-900/40 border-pink-500/30 hover:border-pink-400/50 shadow-lg shadow-pink-500/20'
        : 'bg-gradient-to-br from-black/40 to-black/20 hover:from-black/50 hover:to-black/30 border-white/5 hover:border-white/10'
      }
      backdrop-blur-md border
      ${isActive ? 'ring-2 ring-green-500/50' : ''}
    `}>
      {/* 🐱 Tarçın Sparkle Effect */}
      {isTarcin && (
        <>
          <div className="absolute inset-0 overflow-hidden rounded-[20px] pointer-events-none">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="absolute w-1 h-1 bg-pink-300 rounded-full animate-ping"
                style={{
                  left: `${15 + Math.random() * 70}%`,
                  top: `${15 + Math.random() * 70}%`,
                  animationDuration: `${1.5 + Math.random() * 2}s`,
                  animationDelay: `${Math.random() * 2}s`,
                  opacity: 0.6
                }}
              />
            ))}
          </div>
          {/* Imaginary Badge */}
          <div className="absolute top-2 left-2 z-30 px-2 py-0.5 bg-gradient-to-r from-pink-500/80 to-purple-500/80 rounded-full text-[9px] font-bold text-white tracking-wider backdrop-blur-lg border border-white/20 flex items-center gap-1">
            <span>✨</span>
            <span>HAYALİ</span>
          </div>
        </>
      )}

      {!participant.isLocal && <audio ref={audioRef} autoPlay playsInline />}

      {/* Camera Mode */}
      {participant.cameraOn && (
        <div className="absolute inset-0 overflow-hidden rounded-[20px]">
          <video
            ref={videoRef}
            className="w-full h-full object-cover"
            autoPlay
            playsInline
            muted={participant.isLocal}
            style={{ transform: participant.isLocal ? 'scaleX(-1)' : 'none' }}
          />
          {/* Gradient overlay for readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        </div>
      )}

      {/* Audio Visualization Canvas (for local user) */}
      {participant.isLocal && localAudioData && !participant.cameraOn && (
        <canvas
          ref={canvasRef}
          width={120}
          height={120}
          className="absolute inset-0 m-auto opacity-50 pointer-events-none"
        />
      )}

      {/* Avatar Mode */}
      {!participant.cameraOn && (
        <div className="relative flex items-center justify-center">
          {/* Pulsing Ring when speaking */}
          {isActive && (
            <>
              <div
                className="absolute z-0 rounded-full"
                style={{
                  width: size ? '120px' : minimal ? '60px' : '100px',
                  height: size ? '120px' : minimal ? '60px' : '100px',
                  background: `radial-gradient(circle, ${ringColor}30 0%, transparent 70%)`,
                  animation: 'pulse 1s ease-in-out infinite',
                }}
              />
              <div
                className="absolute z-0 rounded-full"
                style={{
                  width: size ? '110px' : minimal ? '55px' : '95px',
                  height: size ? '110px' : minimal ? '55px' : '95px',
                  boxShadow: `0 0 0 ${2 + audioLevel * 4}px ${ringColor}`,
                  transition: 'box-shadow 0.1s ease-out',
                }}
              />
            </>
          )}

          {/* Avatar */}
          <div
            className={`
              relative z-10 rounded-full overflow-hidden transition-transform duration-150
              ${avatarSize}
              ${isActive ? 'scale-105' : 'scale-100'}
            `}
            style={{
              boxShadow: isActive ? `0 0 0 3px ${ringColor}` : '0 4px 20px rgba(0,0,0,0.4)',
            }}
          >
            <Avatar
              src={participant.user.avatarUrl}
              username={participant.user.username}
              size={size ? '2xl' : (minimal ? 'lg' : 'xl')}
            />
          </div>

          {/* Mic Status Badge */}
          {(!minimal || size) && (
            <div className={`
              absolute z-20 p-1.5 rounded-full shadow-lg transition-all
              ${isTarcin ? 'bg-pink-950/90 border-pink-500/50' : isActive ? 'bg-black/90 scale-110' : 'bg-black/70'}
              border ${isActive && !isTarcin ? 'border-green-500/50' : 'border-white/10'}
            `}
              style={{ bottom: '-8px', right: '50%', transform: 'translateX(50%)' }}
            >
              {participant.isMuted ? (
                <MicOff size={14} className="text-red-500" />
              ) : isTarcin ? (
                <span className="text-sm">🐾</span>
              ) : isMusicBot ? (
                <Music2 size={14} className="text-pink-400" />
              ) : isActive ? (
                <Mic size={14} className="text-green-400" />
              ) : (
                <Mic size={14} className="text-white/50" />
              )}
            </div>
          )}
        </div>
      )}

      {/* Connection Quality Indicator (non-local) */}
      {!participant.isLocal && !isMusicBot && participant.connectionQuality && (
        <div
          className="absolute top-2 right-2 z-20 flex gap-0.5"
          title={`Bağlantı: ${participant.connectionQuality === 'excellent' ? 'Mükemmel' :
            participant.connectionQuality === 'good' ? 'İyi' :
              participant.connectionQuality === 'fair' ? 'Orta' : 'Zayıf'
            }`}
        >
          {[1, 2, 3, 4].map(i => (
            <div
              key={i}
              className="w-1 rounded-full transition-all"
              style={{
                height: `${i * 3 + 4}px`,
                backgroundColor: (
                  (participant.connectionQuality === 'excellent' && i <= 4) ||
                  (participant.connectionQuality === 'good' && i <= 3) ||
                  (participant.connectionQuality === 'fair' && i <= 2) ||
                  (participant.connectionQuality === 'poor' && i <= 1)
                ) ? qualityColor : 'rgba(255,255,255,0.2)'
              }}
            />
          ))}
        </div>
      )}

      {/* Camera/Screen Indicators */}
      <div className="absolute top-2 left-2 z-20 flex gap-1">
        {participant.cameraOn && (
          <div className="p-1 rounded bg-black/60 backdrop-blur">
            <Video size={12} className="text-blue-400" />
          </div>
        )}
        {participant.screenShareOn && (
          <div className="p-1 rounded bg-black/60 backdrop-blur">
            <Monitor size={12} className="text-purple-400" />
          </div>
        )}
      </div>

      {/* Name Label */}
      <div className={`
        absolute z-20 flex items-center gap-2 px-3 py-1.5 rounded-full backdrop-blur-xl transition-all shadow-lg
        ${isTarcin
          ? 'bg-gradient-to-r from-pink-500/30 to-purple-500/30 border-pink-400/40'
          : 'bg-black/80 border-white/10'
        }
        border
        ${minimal && !size ? 'bottom-2 scale-90 opacity-0 group-hover:opacity-100' : 'bottom-3'}
      `}>
        <span className={`text-xs font-semibold tracking-wide truncate max-w-[100px] ${isTarcin ? 'text-pink-300' : isMusicBot ? 'text-pink-400' : 'text-white'}`}>
          {participant.user.displayName || participant.user.username}
        </span>
        {participant.isLocal && (
          <span className="text-[10px] text-white/50 bg-white/10 px-1.5 py-0.5 rounded">(Sen)</span>
        )}
        {isTarcin && (
          <span className="text-[10px] text-pink-300/70 bg-pink-500/20 px-1.5 py-0.5 rounded">Miyav!</span>
        )}
      </div>
    </div>
  );
};

const ControlButton = ({ icon, active, onClick, label, special, danger }: any) => (
  <button
    onClick={onClick}
    className={`
      p-3 rounded-full transition-all duration-200 group relative
      ${special ? 'text-white bg-primary shadow-lg shadow-primary/30' : ''}
      ${active && !special ? 'bg-white text-black hover:scale-105 shadow-lg shadow-white/20' : ''}
      ${!active && !special && !danger ? 'bg-white/5 text-foreground-muted hover:bg-white/10 hover:text-white' : ''}
      ${danger ? 'bg-danger/10 text-danger hover:bg-danger/20' : ''}
    `}
  >
    {React.cloneElement(icon, { size: 20 })}
    <span className="hidden md:block absolute -top-12 left-1/2 transform -translate-x-1/2 px-3 py-1.5 bg-black/90 text-[10px] font-bold rounded-lg opacity-0 group-hover:opacity-100 transition-all whitespace-nowrap border border-white/10 pointer-events-none z-50 translate-y-2 group-hover:translate-y-0">
      {label}
    </span>
  </button>
);

export default VoiceRoom;