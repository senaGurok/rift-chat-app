// RISK: 🟢 LOW
import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import Button from '../ui/Button';
import FloatingOrbsLanding from './FloatingOrbs';

interface CTASectionProps {
    onLoginClick: () => void;
}

const CTASection: React.FC<CTASectionProps> = ({ onLoginClick }) => {
    return (
        <section className="relative py-24 sm:py-32 px-6 overflow-hidden">
            {/* Background */}
            <FloatingOrbsLanding intensity="high" />

            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-primary/10 to-transparent" />

            {/* Grid Pattern */}
            <div
                className="absolute inset-0 opacity-[0.03]"
                style={{
                    backgroundImage: `
            linear-gradient(hsl(var(--primary) / 0.3) 1px, transparent 1px),
            linear-gradient(90deg, hsl(var(--primary) / 0.3) 1px, transparent 1px)
          `,
                    backgroundSize: '40px 40px',
                }}
            />

            <div className="relative z-10 max-w-4xl mx-auto text-center">
                {/* Badge */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5 }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/30 mb-8"
                >
                    <Sparkles size={16} className="text-primary" />
                    <span className="text-sm font-medium text-primary">Tamamen Ücretsiz</span>
                </motion.div>

                {/* Title */}
                <motion.h2
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                    className="text-4xl sm:text-5xl lg:text-7xl font-black text-foreground tracking-tighter mb-6"
                >
                    Dijital İletişimin{' '}
                    <span className="landing-gradient-text">Geleceğine</span>{' '}
                    Katıl
                </motion.h2>

                {/* Subtitle */}
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10"
                >
                    Milyonlarca kullanıcı zaten RiftChat'te. Sen de aramıza katıl ve dijital evrenini keşfet.
                </motion.p>

                {/* CTA Buttons */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                    className="flex flex-col sm:flex-row items-center justify-center gap-4"
                >
                    <Button
                        size="lg"
                        onClick={onLoginClick}
                        className="group px-10 h-16 text-lg font-semibold btn-shimmer hover:shadow-[0_0_60px_hsl(var(--primary)_/_0.5)] transition-all duration-300 hover:scale-105 active:scale-[0.98]"
                    >
                        Ücretsiz Başla
                        <ArrowRight
                            size={22}
                            className="ml-2 group-hover:translate-x-1 transition-transform duration-200"
                        />
                    </Button>

                    <Button
                        variant="outline"
                        size="lg"
                        className="px-10 h-16 text-lg font-semibold border-foreground/20 hover:bg-foreground/10"
                    >
                        Fiyatlandırma
                    </Button>
                </motion.div>

                {/* Trust Indicators */}
                <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.5 }}
                    className="mt-12 flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground"
                >
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-success" />
                        Kredi kartı gerekmez
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-success" />
                        Anında kurulum
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-success" />
                        7/24 destek
                    </div>
                </motion.div>
            </div>
        </section>
    );
};

export default CTASection;
