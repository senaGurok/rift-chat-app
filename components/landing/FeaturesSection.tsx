// RISK: 🟢 LOW
import React from 'react';
import { motion } from 'framer-motion';
import { Mic, Video, Users, Shield, Zap, Palette } from 'lucide-react';

interface Feature {
    icon: React.ReactNode;
    title: string;
    description: string;
    color: string;
}

const features: Feature[] = [
    {
        icon: <Mic size={28} />,
        title: 'Kristal Netliğinde Ses',
        description: 'Ultra düşük gecikme ile kesintisiz iletişim. Sesiniz ışık hızında iletilir.',
        color: 'hsl(180 70% 50%)',
    },
    {
        icon: <Video size={28} />,
        title: '4K Video Görüşme',
        description: 'Yüz yüze kalite, mesafe olmadan. HD ve 4K destekli video konferans.',
        color: 'hsl(280 80% 60%)',
    },
    {
        icon: <Users size={28} />,
        title: 'Akıllı Topluluklar',
        description: 'Sınırsız sunucu ve kanal. Topluluğunuzu istediğiniz gibi organize edin.',
        color: 'hsl(235 86% 65%)',
    },
    {
        icon: <Shield size={28} />,
        title: 'Uçtan Uca Şifreleme',
        description: 'Verileriniz her zaman güvende. Askeri düzey güvenlik protokolleri.',
        color: 'hsl(140 70% 45%)',
    },
    {
        icon: <Zap size={28} />,
        title: 'Anlık Senkronizasyon',
        description: 'Tüm cihazlarınızda gerçek zamanlı. Kesintisiz deneyim.',
        color: 'hsl(45 90% 55%)',
    },
    {
        icon: <Palette size={28} />,
        title: 'Özelleştirilebilir Deneyim',
        description: 'Temalar, rozetler ve daha fazlası. Kendinizi özgürce ifade edin.',
        color: 'hsl(320 70% 60%)',
    },
];

const FeaturesSection: React.FC = () => {
    return (
        <section id="features" className="py-24 sm:py-32 px-6 relative z-10 bg-background">
            <div className="max-w-7xl mx-auto">
                {/* Section Header */}
                <div className="text-center mb-16 sm:mb-20">
                    <motion.span
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: '-100px' }}
                        transition={{ duration: 0.5 }}
                        className="inline-block text-primary text-sm font-semibold uppercase tracking-wider mb-4"
                    >
                        Özellikler
                    </motion.span>
                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: '-100px' }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                        className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-6"
                    >
                        Sınırları Kaldır
                    </motion.h2>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: '-100px' }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                        className="text-muted-foreground max-w-2xl mx-auto text-lg"
                    >
                        Eski nesil iletişim araçlarını unutun. Rift, oyuncular ve yaratıcılar için sıfırdan tasarlandı.
                    </motion.p>
                </div>

                {/* Features Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {features.map((feature, index) => (
                        <motion.div
                            key={feature.title}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: '-50px' }}
                            transition={{ duration: 0.5, delay: index * 0.1 }}
                            className="group relative p-6 lg:p-8 rounded-2xl glass-subtle border border-border/30 hover:border-primary/30 transition-all duration-300 hover:-translate-y-1"
                            style={{
                                boxShadow: 'inset 0 1px 0 0 rgba(255,255,255,0.05)',
                            }}
                        >
                            {/* Hover Glow Effect */}
                            <div
                                className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                                style={{
                                    background: `radial-gradient(600px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), ${feature.color}10, transparent 40%)`,
                                }}
                            />

                            {/* Icon Container */}
                            <div
                                className="relative z-10 w-14 h-14 rounded-xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300"
                                style={{
                                    background: `linear-gradient(135deg, ${feature.color}20, ${feature.color}10)`,
                                    border: `1px solid ${feature.color}30`,
                                }}
                            >
                                <div style={{ color: feature.color }}>
                                    {feature.icon}
                                </div>
                            </div>

                            {/* Content */}
                            <h3 className="relative z-10 text-xl font-semibold text-foreground mb-2 group-hover:text-primary transition-colors duration-300">
                                {feature.title}
                            </h3>
                            <p className="relative z-10 text-muted-foreground text-sm leading-relaxed">
                                {feature.description}
                            </p>

                            {/* Corner Accent */}
                            <div
                                className="absolute top-0 right-0 w-20 h-20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                                style={{
                                    background: `radial-gradient(circle at top right, ${feature.color}10, transparent 70%)`,
                                }}
                            />
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default FeaturesSection;
