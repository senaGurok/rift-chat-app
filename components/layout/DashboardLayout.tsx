// RISK: 🟡 MEDIUM
import React, { useState, useEffect, Suspense, lazy } from 'react';
import { User, Channel, UserStatus } from '../../types';
import { motion, AnimatePresence } from 'framer-motion';
import ServerRail from './ServerRail';
import ChannelSidebar from './ChannelSidebar';
import DMSidebar from './DMSidebar';
import ChatArea from './ChatArea';
import FriendsList from '../social/FriendsList';
import VoiceRoom from '../voice/VoiceRoom';
import MusicPlayer from '../music/MusicPlayer';
import SilentAudio from '../voice/SilentAudio';
import ProfileCard from '../user/ProfileCard';
import ExplorePage from '../discovery/ExplorePage';
import StorePage from '../../pages/StorePage';
import BattlePassPage from '../../pages/BattlePassPage';
import ChanceGamesPage from '../../pages/ChanceGamesPage';
import FusionPage from '../../pages/FusionPage';
import LeaderboardPage from '../../pages/LeaderboardPage';
import MemberList from '../server/MemberList';
import MobileHeader from './MobileHeader';
import MobileTabBar from './MobileTabBar';
import ChatSkeleton from '../ui/ChatSkeleton';
import NotificationCenter from '../ui/NotificationCenter';
import MiniPlayer from '../voice/MiniPlayer';
import ForumChannel from '../forum/ForumChannel';
import VoiceConnectionPanel from './VoiceConnectionPanel';
import UserStatusMenu from '../ui/UserStatusMenu';
import Avatar from '../ui/Avatar';
import GlassPane from '../ui/GlassPane';

// Skeletons
import { ServerRailSkeleton, ChannelSidebarSkeleton, MemberListSkeleton } from '../ui/Skeletons';

// Lazy Loaded Modals (Code Splitting)
const SettingsModal = lazy(() => import('../modals/SettingsModal'));
const ServerSettingsModal = lazy(() => import('../modals/ServerSettingsModal'));
const CreateChannelModal = lazy(() => import('../modals/CreateChannelModal'));
const EditChannelModal = lazy(() => import('../modals/EditChannelModal'));
const CreateCategoryModal = lazy(() => import('../modals/CreateCategoryModal'));
const CreateServerModal = lazy(() => import('../modals/CreateServerModal'));
const InvitePeopleModal = lazy(() => import('../modals/InvitePeopleModal'));
const ManageUserModal = lazy(() => import('../modals/ManageUserModal'));
const ServerPreviewModal = lazy(() => import('../modals/ServerPreviewModal'));
const DeviceSettingsModal = lazy(() => import('../modals/DeviceSettingsModal'));
const VoiceFXModal = lazy(() => import('../modals/VoiceFXModal'));
const NewMessageModal = lazy(() => import('../modals/NewMessageModal'));
const LevelUpModal = lazy(() => import('../modals/LevelUpModal'));
const LeaderboardModal = lazy(() => import('../modals/LeaderboardModal'));
const InventoryModal = lazy(() => import('../modals/InventoryModal'));
const ReportModal = lazy(() => import('../modals/ReportModal'));
const CustomStatusModal = lazy(() => import('../modals/CustomStatusModal'));
const ModDashboard = lazy(() => import('../moderation/ModDashboard'));
const RiftShopModal = lazy(() => import('../modals/RiftShopModal'));
const AdminDashboard = lazy(() => import('../admin/AdminDashboard'));

import { useVoiceStore } from '../../stores/useVoiceStore';
import { useServerStore } from '../../stores/useServerStore';
import { useFriendStore } from '../../stores/useFriendStore';
import { useUIStore } from '../../stores/useUIStore';
import { useHaptic } from '../../hooks/useHaptic';
import { useRiftAudioEngine } from '../../hooks/useRiftAudioEngine';
import { useMobileGestures } from '../../hooks/useMobileGestures'; // New Hook
import { Shield, Settings, Mic, MicOff, Headphones } from 'lucide-react';

interface DashboardLayoutProps {
  currentUser: User;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ currentUser }) => {
  const { activeServerId, setActiveServer, channels, isMemberListOpen, servers, fetchUserServers, isLoading: isServerLoading } = useServerStore();
  const { activeDMChannelId, dmChannels } = useFriendStore();
  const { isMobileMenuOpen, closeMobileMenu, toggleMobileMenu, toggleSettings } = useUIStore();
  const { trigger: haptic } = useHaptic();

  const [selectedChannelId, setSelectedChannelId] = useState<string | null>(null);
  const [isChannelLoading, setIsChannelLoading] = useState(false);
  const [isNotifOpen, setNotifOpen] = useState(false);
  const [isAdminOpen, setAdminOpen] = useState(false);

  // User Dock States
  const [isStatusMenuOpen, setStatusMenuOpen] = useState(false);
  const [localStatus, setLocalStatus] = useState<UserStatus>(currentUser.status);

  const { currentChannelId, isConnected, isMuted, isDeafened, toggleMute, toggleDeafen } = useVoiceStore();
  const { audioLevel, frequencyData } = useRiftAudioEngine(isConnected && !isMuted);
  const audioData = frequencyData;

  // --- MOBILE GESTURES ---
  const gestureHandlers = useMobileGestures({
    onSwipeRight: () => {
      if (!isMobileMenuOpen) {
        toggleMobileMenu();
        haptic('light');
      }
    },
    onSwipeLeft: () => {
      if (isMobileMenuOpen) {
        closeMobileMenu();
        haptic('light');
      }
    },
    threshold: 80 // Sensitivity
  });

  useEffect(() => {
    fetchUserServers();
  }, []);

  useEffect(() => {
    // Only set loading if switching servers (not just channels within same server)
    if (activeServerId && activeServerId !== 'explore') {
      setIsChannelLoading(true);

      // Max timeout - prevent infinite skeleton
      const maxTimer = setTimeout(() => setIsChannelLoading(false), 2000);

      return () => clearTimeout(maxTimer);
    } else {
      setIsChannelLoading(false);
    }
  }, [activeServerId]);

  // Clear loading when channels are loaded
  useEffect(() => {
    if (activeServerId && channels[activeServerId]?.length > 0) {
      setIsChannelLoading(false);
    }
  }, [activeServerId, channels]);

  useEffect(() => {
    if (activeServerId === 'explore' || activeServerId === null) {
      setSelectedChannelId(null);
      return;
    }
    if (activeServerId && channels[activeServerId]?.length > 0) {
      if (!selectedChannelId || !channels[activeServerId].find(c => c.id === selectedChannelId)) {
        const defaultChannel = channels[activeServerId].find(c => c.type === 'text') || channels[activeServerId][0];
        setSelectedChannelId(defaultChannel.id);
      }
    }
  }, [activeServerId, channels]);

  // Auto-navigate away from voice channel when disconnected
  useEffect(() => {
    if (!isConnected && activeChannel?.type === 'voice' && activeServerId) {
      const textChannel = channels[activeServerId]?.find(c => c.type === 'text');
      if (textChannel) {
        setSelectedChannelId(textChannel.id);
      }
    }
  }, [isConnected]);

  const handleServerSelect = (id: string | null) => { setActiveServer(id); };
  const handleChannelSelect = (id: string) => { setSelectedChannelId(id); closeMobileMenu(); };

  const handleReturnToVoice = () => {
    if (currentChannelId) {
      const serverEntry = Object.entries(channels).find(([_, c]) => (c as Channel[]).some(ch => ch.id === currentChannelId));
      if (serverEntry) { setActiveServer(serverEntry[0]); setSelectedChannelId(currentChannelId); }
    }
  };

  const isAdmin = currentUser.username === 'xStana' || currentUser.id === 'xstana-id';

  let MainContent = null;
  let RightSidebar = null;
  let LeftSidebar = null;

  const activeServer = servers.find(s => s.id === activeServerId);
  const activeChannel = channels[activeServerId || '']?.find(c => c.id === selectedChannelId);
  const isViewingVoiceChannel = activeChannel?.type === 'voice';

  // --- Layout Logic ---
  if (isServerLoading && servers.length === 0) {
    LeftSidebar = <ChannelSidebarSkeleton />;
  } else {
    if (activeServerId === 'explore' || activeServerId === 'shop' || activeServerId === 'battle-pass' || activeServerId === 'chance' || activeServerId === 'fusion' || activeServerId === 'leaderboard') {
      LeftSidebar = null;
    } else if (activeServerId === null) {
      LeftSidebar = <DMSidebar currentUser={currentUser} />;
    } else {
      LeftSidebar = (
        <ChannelSidebar
          server={activeServer}
          channels={activeServerId ? channels[activeServerId] || [] : []}
          activeChannelId={selectedChannelId}
          currentUser={currentUser}
          onSelectChannel={handleChannelSelect}
        />
      );
    }
  }

  // Cosmetic Pages (no sidebar)
  if (activeServerId === 'shop') {
    MainContent = <StorePage onBack={() => setActiveServer(null)} />;
  } else if (activeServerId === 'battle-pass') {
    MainContent = <BattlePassPage onBack={() => setActiveServer(null)} />;
  } else if (activeServerId === 'chance') {
    MainContent = <ChanceGamesPage onBack={() => setActiveServer(null)} />;
  } else if (activeServerId === 'fusion') {
    MainContent = <FusionPage onBack={() => setActiveServer(null)} />;
  } else if (activeServerId === 'leaderboard') {
    MainContent = <LeaderboardPage onBack={() => setActiveServer(null)} />;
  } else if (activeServerId === 'explore') {
    MainContent = <ExplorePage />;
  } else if (activeServerId === null) {
    if (activeDMChannelId) {
      const dmChannel = dmChannels.find(dm => dm.id === activeDMChannelId);
      MainContent = isChannelLoading ? <ChatSkeleton /> : <ChatArea channel={dmChannel} />;
    } else {
      MainContent = <FriendsList />;
    }
  } else {
    if (activeChannel?.type === 'voice') {
      const textChannel = channels[activeServerId || '']?.find(c => c.type === 'text');
      MainContent = <VoiceRoom audioData={audioData} onLeave={() => textChannel && setSelectedChannelId(textChannel.id)} />;
    } else if (activeChannel?.type === 'forum') {
      MainContent = <ForumChannel channel={activeChannel} currentUser={currentUser} />;
    } else {
      MainContent = isChannelLoading ? <ChatSkeleton /> : <ChatArea channel={activeChannel} />;
      if (isMemberListOpen) {
        RightSidebar = isServerLoading ? <MemberListSkeleton /> : <MemberList serverId={activeServerId || ''} />;
      }
    }
  }

  return (
    <div
      className="flex h-safe w-screen overflow-hidden relative flex-col md:flex-row font-sans bg-surface"
      {...gestureHandlers}
    >
      {/* GLOBAL MODALS & OVERLAYS */}
      <SilentAudio />
      <ProfileCard />

      <Suspense fallback={null}>
        <SettingsModal />
        <ServerSettingsModal />
        <CreateChannelModal />
        <EditChannelModal />
        <CreateCategoryModal />
        <CreateServerModal />
        <RiftShopModal />
        <InventoryModal />
        <ReportModal />
        <CustomStatusModal />
        <InvitePeopleModal />
        <ManageUserModal />
        <ServerPreviewModal />
        <DeviceSettingsModal />
        <VoiceFXModal />
        <NewMessageModal />
        <LevelUpModal />
        <LeaderboardModal />
        <ModDashboard />
        <AdminDashboard isOpen={isAdminOpen} onClose={() => setAdminOpen(false)} />
      </Suspense>

      <AnimatePresence>
        {isConnected && !isViewingVoiceChannel && (
          <MiniPlayer onExpand={handleReturnToVoice} audioData={audioData} />
        )}
        {isNotifOpen && <NotificationCenter isOpen={isNotifOpen} onClose={() => setNotifOpen(false)} />}
      </AnimatePresence>

      {/* --- FLOATING LAYOUT ARCHITECTURE --- */}

      {/* 1. Navigation Rail (Leftmost) - Floating Pillar (Desktop Only) */}
      <div className="hidden md:flex h-full z-40 shrink-0 p-3 pr-0 w-[84px] pb-[88px]">
        <div className="h-full w-full glass-panel rounded-2xl flex flex-col items-center py-2 animate-in slide-in-from-bottom-2" style={{ animationDelay: '0s' }}>
          {isServerLoading && servers.length === 0 ? (
            <ServerRailSkeleton />
          ) : (
            <ServerRail
              servers={servers}
              selectedServerId={activeServerId}
              onSelectServer={handleServerSelect}
            />
          )}
        </div>
      </div>

      {/* 2. Secondary Sidebar (240px) - Floating Glass Panel (Desktop Only) */}
      {LeftSidebar && (
        <div className="hidden md:flex flex-col z-30 h-full shrink-0 w-[260px] p-3 pr-0 pb-[88px]">
          <div className="h-full w-full glass-panel rounded-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-2" style={{ animationDelay: '0.1s' }}>
            {LeftSidebar}
          </div>
        </div>
      )}

      {/* FLOATING USER DOCK (Spans Rail + Sidebar Width) (Desktop Only) */}
      <div className="hidden md:block absolute bottom-3 left-3 z-50 w-[332px]">
        <GlassPane className="p-2 rounded-xl shadow-2xl border-white/10 bg-surface/90 backdrop-blur-xl flex flex-col gap-2" intensity="strong">

          {/* Voice Connection Status (If Active) */}
          <AnimatePresence>
            {isConnected && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                <div className="mb-2 bg-black/20 rounded-xl overflow-hidden">
                  <VoiceConnectionPanel onChannelClick={handleChannelSelect} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Main User Row */}
          <div className="flex items-center gap-2">
            <UserStatusMenu
              isOpen={isStatusMenuOpen}
              currentStatus={localStatus}
              onChange={setLocalStatus}
              onClose={() => setStatusMenuOpen(false)}
            />

            <div
              onClick={() => setStatusMenuOpen(!isStatusMenuOpen)}
              className="flex items-center gap-3 p-2 pr-4 rounded-xl hover:bg-white/5 cursor-pointer transition-colors flex-1"
            >
              <Avatar
                src={currentUser.avatarUrl}
                username={currentUser.username}
                status={localStatus}
                size="md"
                decoration={currentUser.avatarDecoration}
                tier={currentUser.tier}
              />
              <div className="flex flex-col min-w-0">
                <span className="font-bold text-white text-sm truncate">{currentUser.displayName || currentUser.username}</span>
                <span className="text-xs text-foreground-muted font-mono truncate">#{currentUser.discriminator}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-1">
              <button onClick={toggleMute} className={`p-2.5 rounded-xl transition-colors ${isMuted ? 'bg-danger/10 text-danger' : 'hover:bg-white/10 text-foreground-muted hover:text-white'}`}>
                {isMuted ? <MicOff size={18} /> : <Mic size={18} />}
              </button>
              <button onClick={toggleDeafen} className={`p-2.5 rounded-xl transition-colors ${isDeafened ? 'bg-danger/10 text-danger' : 'hover:bg-white/10 text-foreground-muted hover:text-white'}`}>
                <Headphones size={18} />
              </button>
              <button onClick={toggleSettings} className="p-2.5 rounded-xl hover:bg-white/10 text-foreground-muted hover:text-white transition-colors">
                <Settings size={18} />
              </button>
            </div>
          </div>
        </GlassPane>
      </div>

      {/* 3. Main Content Area - Large Floating Canvas */}
      <div className="flex-1 flex flex-col min-w-0 h-full relative overflow-hidden md:p-3">

        {/* Mobile Header (Sticky Top) */}
        <MobileHeader
          server={activeServer}
          channel={activeChannel}
          title={activeServerId === 'explore' ? 'Keşfet' : (activeServerId === null ? (activeDMChannelId ? 'Sohbet' : 'Arkadaşlar') : undefined)}
        />

        {/* Admin Trigger (Desktop) */}
        {isAdmin && (
          <button
            onClick={() => setAdminOpen(true)}
            className="absolute top-4 right-20 z-50 bg-danger/20 hover:bg-red-500 text-danger hover:text-white p-1.5 rounded-xl border border-danger/50 transition-all hover-lift hidden md:block"
            title="Yönetici Paneli"
          >
            <Shield size={16} />
          </button>
        )}

        {/* Main Glass Panel (Responsive) */}
        <div className="flex-1 flex min-w-0 overflow-hidden relative md:rounded-2xl glass-panel animate-in slide-in-from-bottom-2" style={{ animationDelay: '0.2s' }}>
          {MainContent}

          {/* Right Sidebar (Members) - Integrated but separate visual */}
          {RightSidebar && (
            <div className="hidden lg:flex h-full z-20 shrink-0 w-[240px] border-l border-white/5 bg-background/50">
              {RightSidebar}
            </div>
          )}

          {/* Mobile Overlay */}
          {isMemberListOpen && RightSidebar && (
            <div className="lg:hidden absolute inset-0 z-20 bg-black/80 backdrop-blur-xl animate-in fade-in">
              <div className="h-full pt-14 pb-20">
                {RightSidebar}
              </div>
            </div>
          )}
        </div>

        {/* Mobile Bottom Padding to prevent content from being hidden behind TabBar */}
        <div className="md:hidden h-20 shrink-0" />

        <MobileTabBar currentUser={currentUser} />
      </div>

      {/* Music Player (Floats independently) */}
      {isConnected && (
        <div className="hidden md:block animate-in fade-in">
          <MusicPlayer />
        </div>
      )}

      {/* --- MOBILE DRAWER --- */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeMobileMenu}
              className="md:hidden fixed inset-0 bg-black/80 z-40 backdrop-blur-md"
            />

            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="md:hidden fixed inset-y-0 left-0 z-50 flex h-full max-w-[85vw]"
            >
              <div className="h-full bg-surface border-r border-white/10 flex">
                <ServerRail
                  servers={servers}
                  selectedServerId={activeServerId}
                  onSelectServer={handleServerSelect}
                />
                <div className="w-64 flex flex-col h-full bg-surface">
                  {LeftSidebar}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DashboardLayout;