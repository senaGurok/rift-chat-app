// RISK: 🟢 LOW
// Davet sayfası - URL üzerinden davet kodunu alıp sunucuya katılmayı sağlar
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, Shield, Loader2, AlertCircle, CheckCircle, ArrowLeft } from 'lucide-react';
import { useServerStore } from '../stores/useServerStore';
import { useAuthStore } from '../stores/useAuthStore';
import { supabase } from '../lib/supabase';
import Button from '../components/ui/Button';
import FloatingOrbs from '../components/landing/FloatingOrbs';

interface InviteData {
    code: string;
    server_id: string;
    server_name: string;
    server_icon?: string;
    member_count: number;
    creator_name: string;
    expires_at?: string;
}

interface InvitePageProps {
    inviteCode: string;
    channelId?: string;
    onBack: () => void;
}

const InvitePage: React.FC<InvitePageProps> = ({ inviteCode, channelId, onBack }) => {
    const { isAuthenticated, user } = useAuthStore();
    const { joinServerByCode, setActiveServer } = useServerStore();

    const [loading, setLoading] = useState(true);
    const [joining, setJoining] = useState(false);
    const [inviteData, setInviteData] = useState<InviteData | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    // Fetch invite data
    useEffect(() => {
        const fetchInvite = async () => {
            setLoading(true);
            setError(null);

            try {
                // Get invite from database
                const { data: invite, error: inviteError } = await supabase
                    .from('invites')
                    .select('*')
                    .eq('code', inviteCode)
                    .single();

                if (inviteError || !invite) {
                    setError('Davet bulunamadı veya süresi dolmuş.');
                    setLoading(false);
                    return;
                }

                // Check if expired
                if (invite.expires_at && new Date(invite.expires_at) < new Date()) {
                    setError('Bu davet bağlantısının süresi dolmuş.');
                    setLoading(false);
                    return;
                }

                // Get server info
                const { data: server } = await supabase
                    .from('servers')
                    .select('id, name, icon_url, member_count')
                    .eq('id', invite.server_id)
                    .single();

                if (!server) {
                    setError('Sunucu bulunamadı.');
                    setLoading(false);
                    return;
                }

                setInviteData({
                    code: invite.code,
                    server_id: invite.server_id,
                    server_name: server.name,
                    server_icon: server.icon_url,
                    member_count: server.member_count || 0,
                    creator_name: invite.creator_name || 'Bilinmiyor',
                    expires_at: invite.expires_at
                });
            } catch (err) {
                console.error('Invite fetch error:', err);
                setError('Davet bilgileri alınırken bir hata oluştu.');
            } finally {
                setLoading(false);
            }
        };

        if (inviteCode) {
            fetchInvite();
        }
    }, [inviteCode]);

    const handleJoin = async () => {
        if (!inviteData || !user) return;

        setJoining(true);
        try {
            const joined = await joinServerByCode(inviteCode);

            if (joined) {
                setSuccess(true);

                // Navigate to the server
                setTimeout(() => {
                    setActiveServer(inviteData.server_id);
                    // Note: Voice channel auto-join would be handled through useVoiceStore
                    onBack();
                }, 1500);
            } else {
                setError('Sunucuya katılırken bir hata oluştu.');
            }
        } catch (err) {
            console.error('Join error:', err);
            setError('Sunucuya katılırken bir hata oluştu.');
        } finally {
            setJoining(false);
        }
    };

    // User not logged in
    if (!isAuthenticated) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
                <FloatingOrbs />

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="relative z-10 w-full max-w-md"
                >
                    <div className="bg-surface/80 backdrop-blur-xl rounded-3xl border border-white/10 p-8 text-center">
                        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-primary/20 flex items-center justify-center">
                            <Shield size={36} className="text-primary" />
                        </div>

                        <h1 className="text-2xl font-bold text-foreground mb-2">Giriş Yapmanız Gerekiyor</h1>
                        <p className="text-foreground-muted mb-6">
                            Bu davete katılmak için önce Rift hesabınızla giriş yapın.
                        </p>

                        <Button variant="primary" className="w-full" onClick={onBack}>
                            Giriş Yap
                        </Button>
                    </div>
                </motion.div>
            </div>
        );
    }

    // Loading state
    if (loading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <FloatingOrbs />
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center"
                >
                    <Loader2 size={48} className="text-primary animate-spin mx-auto mb-4" />
                    <p className="text-foreground-muted">Davet yükleniyor...</p>
                </motion.div>
            </div>
        );
    }

    // Error state
    if (error) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
                <FloatingOrbs />

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="relative z-10 w-full max-w-md"
                >
                    <div className="bg-surface/80 backdrop-blur-xl rounded-3xl border border-danger/30 p-8 text-center">
                        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-danger/20 flex items-center justify-center">
                            <AlertCircle size={36} className="text-danger" />
                        </div>

                        <h1 className="text-2xl font-bold text-foreground mb-2">Davet Geçersiz</h1>
                        <p className="text-foreground-muted mb-6">{error}</p>

                        <Button variant="secondary" onClick={onBack} className="gap-2">
                            <ArrowLeft size={18} />
                            Ana Sayfaya Dön
                        </Button>
                    </div>
                </motion.div>
            </div>
        );
    }

    // Success state
    if (success) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
                <FloatingOrbs />

                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="relative z-10 w-full max-w-md"
                >
                    <div className="bg-surface/80 backdrop-blur-xl rounded-3xl border border-success/30 p-8 text-center">
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: 'spring', delay: 0.2 }}
                            className="w-20 h-20 mx-auto mb-6 rounded-full bg-success/20 flex items-center justify-center"
                        >
                            <CheckCircle size={36} className="text-success" />
                        </motion.div>

                        <h1 className="text-2xl font-bold text-foreground mb-2">Hoş Geldin!</h1>
                        <p className="text-foreground-muted">
                            <span className="text-primary font-semibold">{inviteData?.server_name}</span> sunucusuna katıldın.
                        </p>
                    </div>
                </motion.div>
            </div>
        );
    }

    // Invite preview
    return (
        <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
            <FloatingOrbs />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative z-10 w-full max-w-md"
            >
                <div className="bg-surface/80 backdrop-blur-xl rounded-3xl border border-white/10 overflow-hidden">
                    {/* Server Banner/Header */}
                    <div className="h-32 bg-gradient-to-br from-primary/30 to-purple-500/30 relative">
                        {inviteData?.server_icon && (
                            <img
                                src={inviteData.server_icon}
                                alt=""
                                className="absolute inset-0 w-full h-full object-cover opacity-30"
                            />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-surface/90 to-transparent" />
                    </div>

                    {/* Server Info */}
                    <div className="px-8 pb-8 -mt-12 relative">
                        {/* Server Icon */}
                        <div className="w-24 h-24 rounded-2xl bg-surface border-4 border-surface flex items-center justify-center overflow-hidden mb-4 shadow-xl">
                            {inviteData?.server_icon ? (
                                <img src={inviteData.server_icon} alt="" className="w-full h-full object-cover" />
                            ) : (
                                <span className="text-3xl font-bold text-foreground">
                                    {inviteData?.server_name?.charAt(0).toUpperCase()}
                                </span>
                            )}
                        </div>

                        <p className="text-xs text-foreground-muted uppercase tracking-wider mb-1">
                            Davete Katıl
                        </p>
                        <h1 className="text-2xl font-bold text-foreground mb-2">
                            {inviteData?.server_name}
                        </h1>

                        <div className="flex items-center gap-4 text-sm text-foreground-muted mb-6">
                            <div className="flex items-center gap-1.5">
                                <span className="w-2 h-2 bg-success rounded-full animate-pulse" />
                                <span>Çevrimiçi</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <Users size={14} />
                                <span>{inviteData?.member_count || 0} üye</span>
                            </div>
                        </div>

                        {channelId && (
                            <div className="bg-white/5 rounded-xl p-3 mb-4 border border-white/5">
                                <p className="text-xs text-foreground-muted">
                                    🔊 Doğrudan sesli kanala katılacaksın
                                </p>
                            </div>
                        )}

                        <Button
                            variant="primary"
                            className="w-full"
                            onClick={handleJoin}
                            disabled={joining}
                        >
                            {joining ? (
                                <>
                                    <Loader2 size={18} className="animate-spin mr-2" />
                                    Katılınıyor...
                                </>
                            ) : (
                                'Sunucuya Katıl'
                            )}
                        </Button>

                        <button
                            onClick={onBack}
                            className="w-full mt-3 text-sm text-foreground-muted hover:text-foreground transition-colors"
                        >
                            Geri Dön
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default InvitePage;
