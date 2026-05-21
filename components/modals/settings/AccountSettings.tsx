// RISK: 🟢 LOW
import React from 'react';
import { User } from 'lucide-react';
import { useAuthStore } from '../../../stores/useAuthStore';
import { RiftTier } from '../../../types';
import GlassPane from '../../ui/GlassPane';
import Avatar from '../../ui/Avatar';
import Button from '../../ui/Button';

const AccountSettings: React.FC = () => {
   const { user } = useAuthStore();

   if (!user) return null;

   return (
      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
         <div>
            <h2 className="text-2xl font-bold text-foreground mb-2">Hesabım</h2>
            <p className="text-foreground-muted text-sm">Profil bilgilerin ve üyelik durumun.</p>
         </div>

         {/* Profile Card Banner Style */}
         <div className="rounded-2xl overflow-hidden bg-surface border border-white/5 shadow-xl">
            <div className="h-32 bg-surface-hover relative group">
               <div
                  className="absolute inset-0 transition-transform duration-700 group-hover:scale-105"
                  style={{ background: user.bannerUrl ? `url(${user.bannerUrl}) center/cover` : (user.themeColor || '#5865F2') }}
               />
               <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors duration-fast" />

               <div className="absolute -bottom-10 left-6">
                  <div className="p-2 bg-surface rounded-full relative">
                     <Avatar
                        src={user.avatarUrl}
                        username={user.username}
                        size="2xl"
                        status={user.status}
                        tier={user.tier}
                        decoration={user.avatarDecoration}
                     />
                     <div className="absolute bottom-2 right-2 bg-success w-4 h-4 rounded-full border-2 border-surface" />
                  </div>
               </div>
            </div>

            <div className="pt-12 px-6 pb-6 flex justify-between items-end">
               <div>
                  <h3 className="text-2xl font-black text-foreground flex items-center gap-2">
                     {user.displayName || user.username}
                     <span className="text-foreground-muted text-lg font-medium tracking-tight">#{user.discriminator}</span>
                  </h3>
                  {user.tier !== RiftTier.STANDARD && (
                     <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-gradient-to-r from-primary/20 to-accent/20 border border-primary/30">
                        <span className="text-xs font-bold text-primary uppercase tracking-wider">{user.tier} ÜYELİK</span>
                     </div>
                  )}
               </div>
               <Button size="sm">Profili Düzenle</Button>
            </div>
         </div>

         <GlassPane className="p-6 space-y-6" intensity="low">
            <div className="flex justify-between items-center pb-4 border-b border-white/5">
               <div>
                  <h4 className="text-xs font-bold text-foreground-muted uppercase mb-1">Görünen Ad</h4>
                  <p className="text-foreground text-lg">{user.displayName || user.username}</p>
               </div>
               <Button variant="ghost" size="sm">Düzenle</Button>
            </div>

            <div className="flex justify-between items-center pb-4 border-b border-white/5">
               <div>
                  <h4 className="text-xs font-bold text-foreground-muted uppercase mb-1">E-Posta</h4>
                  <p className="text-foreground font-mono">{user.email.replace(/(.{2})(.*)(@.*)/, "$1***$3")}</p>
               </div>
               <Button variant="ghost" size="sm">Göster</Button>
            </div>

            <div className="flex justify-between items-center">
               <div>
                  <h4 className="text-xs font-bold text-foreground-muted uppercase mb-1">Telefon</h4>
                  <p className="text-foreground-faint italic">Eklenmemiş</p>
               </div>
               <Button variant="ghost" size="sm">Ekle</Button>
            </div>
         </GlassPane>

         <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-xl border border-white/5 hover:bg-white/5 transition-colors duration-fast cursor-pointer group">
               <h3 className="text-foreground font-bold mb-1 group-hover:text-primary transition-colors duration-fast">Şifre Değiştir</h3>
               <p className="text-xs text-foreground-muted">Hesabını güvende tutmak için düzenli değiştir.</p>
            </div>
            <div className="p-4 rounded-xl border border-white/5 hover:bg-white/5 transition-colors duration-fast cursor-pointer group">
               <h3 className="text-foreground font-bold mb-1 group-hover:text-primary transition-colors duration-fast">2FA Etkinleştir</h3>
               <p className="text-xs text-foreground-muted">İki aşamalı doğrulama ile koruma sağla.</p>
            </div>
         </div>

         <div className="pt-8 border-t border-white/5">
            <h3 className="text-xs font-bold text-danger uppercase mb-4">Tehlikeli Bölge</h3>
            <div className="flex justify-between items-center">
               <p className="text-sm text-foreground-muted">Hesabını devre dışı bırakmak veya silmek mi istiyorsun?</p>
               <Button variant="danger" size="sm">Hesabı Sil</Button>
            </div>
         </div>
      </div>
   );
};

export default AccountSettings;