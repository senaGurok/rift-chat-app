// RISK: 🔴 HIGH
import { useServerStore } from '../stores/useServerStore';
import { Permission, User, Channel } from '../types';

export const usePermission = (currentUser: User) => {
  const { activeServerId, members, roles, servers } = useServerStore();

  const hasPermission = (permission: Permission, channel?: Channel): boolean => {
    // 1. Context check
    if (!activeServerId || activeServerId === 'explore') return false;

    // 2. Server Owner check (Always has all permissions)
    const server = servers.find(s => s.id === activeServerId);
    if (server?.ownerId === currentUser.id) return true;

    // 3. Get User Member Object
    const serverMembers = members[activeServerId] || [];
    const member = serverMembers.find(m => m.userId === currentUser.id);

    if (!member) {
      // Development only: Allow 'me' user for testing
      if (process.env.NODE_ENV === 'development' && currentUser.id === 'me') return true;
      return false;
    }

    // 4. Get User Roles
    const serverRoles = roles[activeServerId] || [];
    const memberRoles = serverRoles.filter(r => member.roles.includes(r.id));

    // 5. Check Administrator Flag (Bypasses all channel overwrites)
    if (memberRoles.some(r => r.permissions.includes('ADMINISTRATOR'))) return true;

    // --- CHANNEL SPECIFIC OVERWRITES ---
    if (channel && channel.permissionOverwrites) {
      // 6. Check Member Specific Overwrite
      const memberOverwrite = channel.permissionOverwrites.find(o => o.id === currentUser.id && o.type === 'member');
      if (memberOverwrite) {
        if (memberOverwrite.deny.includes(permission)) return false;
        if (memberOverwrite.allow.includes(permission)) return true;
      }

      // 7. Check Role Overwrites (Accumulative)
      // Logic: Deny wins over Allow if applied at the same level? 
      // Discord logic: Allow wins over Deny in role accumulation, but Member overwrite wins over roles.
      // We will check if ANY role allows it, and NO role denies it? No, that's ambiguous.
      // Simplification: Check exact match in overwrites.

      let roleAllow = false;
      let roleDeny = false;

      memberRoles.forEach(role => {
        const roleOverwrite = channel.permissionOverwrites?.find(o => o.id === role.id && o.type === 'role');
        if (roleOverwrite) {
          if (roleOverwrite.allow.includes(permission)) roleAllow = true;
          if (roleOverwrite.deny.includes(permission)) roleDeny = true;
        }
      });

      // If explicitly denied in any role overwrite, deny it (unless allowed by member above)
      if (roleDeny) return false;
      if (roleAllow) return true;

      // 8. Check @everyone Overwrite (if defined as a role with id 'everyone' or serverId)
      // @everyone overwrite: check if serverId is used as @everyone role id
    }

    // 9. Fallback to Server Level Role Permissions
    return memberRoles.some(r => r.permissions.includes(permission));
  };

  return { hasPermission };
};