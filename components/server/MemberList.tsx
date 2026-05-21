// RISK: 🟢 LOW
import React from 'react';
import { useServerStore } from '../../stores/useServerStore';
import { useUIStore } from '../../stores/useUIStore';
import { UserStatus, ServerMember } from '../../types';
import { Shield, Zap, Crown } from 'lucide-react';
import Avatar from '../ui/Avatar';

interface MemberListProps {
  serverId: string;
}

const MemberList: React.FC<MemberListProps> = ({ serverId }) => {
  const { roles, members } = useServerStore();
  const { openProfile } = useUIStore();

  const serverRoles = roles[serverId] || [];
  const serverMembers = members[serverId] || [];

  const sortedRoles = [...serverRoles].sort((a, b) => a.position - b.position);

  const groups: Record<string, ServerMember[]> = {};
  const processedMemberIds = new Set<string>();

  sortedRoles.forEach(role => {
    if (role.hoist) {
      groups[role.id] = [];
      serverMembers.forEach(member => {
        if (processedMemberIds.has(member.userId)) return;
        if (member.roles.includes(role.id) && member.user.status !== UserStatus.OFFLINE) {
          groups[role.id].push(member);
          processedMemberIds.add(member.userId);
        }
      });
    }
  });

  groups['online'] = [];
  serverMembers.forEach(member => {
    if (!processedMemberIds.has(member.userId) && member.user.status !== UserStatus.OFFLINE) {
      groups['online'].push(member);
      processedMemberIds.add(member.userId);
    }
  });

  groups['offline'] = [];
  serverMembers.forEach(member => {
    if (!processedMemberIds.has(member.userId)) {
      groups['offline'].push(member);
      processedMemberIds.add(member.userId);
    }
  });

  const handleMemberClick = (user: any, e: React.MouseEvent) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    openProfile(user, { x: rect.left - 360, y: rect.top }); // Position profile card to the left
  };

  return (
    <div className="w-full h-full flex flex-col overflow-y-auto p-3 custom-scrollbar">
      {sortedRoles.filter(r => r.hoist).map(role => (
        <MemberGroup
          key={role.id}
          label={role.name}
          members={groups[role.id]}
          color={role.color}
          onMemberClick={handleMemberClick}
        />
      ))}

      <MemberGroup
        label="Çevrimiçi"
        members={groups['online']}
        color="#99aab5"
        onMemberClick={handleMemberClick}
      />

      <MemberGroup
        label="Çevrimdışı"
        members={groups['offline']}
        color="#5a5a60"
        isOffline={true}
        onMemberClick={handleMemberClick}
      />
    </div>
  );
};

interface MemberGroupProps {
  label: string;
  members: ServerMember[];
  color?: string;
  isOffline?: boolean;
  onMemberClick: (user: any, e: React.MouseEvent) => void;
}

const MemberGroup: React.FC<MemberGroupProps> = ({ label, members, color, isOffline, onMemberClick }) => {
  if (!members || members.length === 0) return null;

  return (
    <div className="mb-6 animate-fade-in">
      <div className="flex items-center justify-between px-3 mb-2 sticky top-0 bg-transparent backdrop-blur-sm z-10">
        <h4 className="text-[10px] font-extrabold uppercase tracking-widest opacity-80 flex items-center gap-2" style={{ color: color || '#99aab5' }}>
          {label} <span className="opacity-50 text-[9px]">• {members.length}</span>
        </h4>
      </div>
      <div className="space-y-1">
        {members.map(member => (
          <MemberItem
            key={member.userId}
            member={member}
            isOffline={isOffline}
            onClick={(e) => onMemberClick(member.user, e)}
          />
        ))}
      </div>
    </div>
  );
};

interface MemberItemProps {
  member: ServerMember;
  isOffline?: boolean;
  onClick: (e: React.MouseEvent) => void;
}

const MemberItem: React.FC<MemberItemProps> = ({ member, isOffline, onClick }) => {
  const customStatus = member.user.customStatus;

  return (
    <div
      onClick={onClick}
      className={`
        flex items-center gap-3 px-3 py-2 rounded-xl cursor-pointer transition-all duration-fast group relative
        ${isOffline ? 'opacity-50 hover:opacity-100' : 'opacity-100'}
        hover:bg-white/10 hover:shadow-md hover:scale-[1.01]
      `}
    >
      <Avatar
        src={member.user.avatarUrl}
        username={member.user.username}
        status={member.user.status}
        tier={member.user.tier}
        decoration={member.user.avatarDecoration}
        size="md"
      />

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <span className={`text-sm font-bold truncate ${isOffline ? 'text-foreground-muted' : 'text-foreground-secondary group-hover:text-foreground'}`}>
            {member.user.displayName || member.user.username}
          </span>
          {member.user.tier === 'ultra' && <Zap size={12} className="text-pink-400 fill-pink-400/20" />}
          {member.roles.includes('admin') && <Crown size={12} className="text-yellow-400 fill-yellow-400/20" />}
        </div>

        {customStatus && !isOffline && (
          <div className="text-[10px] text-foreground-muted truncate group-hover:text-foreground-secondary flex items-center gap-1">
            <span className="grayscale group-hover:grayscale-0">{customStatus.emoji}</span> {customStatus.text}
          </div>
        )}
        {!customStatus && !isOffline && member.user.bio && (
          <div className="text-[10px] text-foreground-faint truncate group-hover:text-foreground-muted">
            {member.user.bio}
          </div>
        )}
      </div>
    </div>
  );
};

export default MemberList;