// RISK: 🟢 LOW
import React from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, Play } from 'lucide-react';
import Button from '../ui/Button';
import FloatingOrbsLanding from './FloatingOrbs';

interface HeroSectionProps {
    onLoginClick: () => void;
}

const HeroSection: React.FC<HeroSectionProps> = ({ onLoginClick }) => {
    return (
        <header className="relative min-h-screen flex flex-col items-center justify-center text-center px-4 overflow-hidden pt-20">
            {/* Background */}
            <FloatingOrbsLanding intensity="high" />

            {/* Grid Pattern */}
            <div
                className="absolute inset-0 opacity-[0.03]"
                style={{
                    backgroundImage: `
            linear-gradient(hsl(var(--border) / 0.3) 1px, transparent 1px),
            linear-gradient(90deg, hsl(var(--border) / 0.3) 1px, transparent 1px)
          `,
                    backgroundSize: '60px 60px',
                }}
            />

            {/* Content */}
            <motion.div
                className="relative z-10 max-w-5xl mx-auto space-y-8"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
            >
                {/* Version Badge */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-subtle border border-border/30 hover:border-primary/30 transition-colors cursor-default"
                >
                    <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
                    <span className="text-sm font-medium text-foreground/80">V2.0 YAYINDA</span>
                </motion.div>

                {/* Hero Title */}
                <div className="space-y-2">
                    <motion.h1
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.8, delay: 0.3 }}
                        className="text-5xl sm:text-7xl lg:text-9xl font-black tracking-tighter leading-none"
                    >
                        <span className="text-foreground">DİJİTAL</span>
                    </motion.h1>
                    <motion.h1
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.8, delay: 0.4 }}
                        className="text-5xl sm:text-7xl lg:text-9xl font-black tracking-tighter leading-none"
                    >
                        <span className="landing-gradient-text">SIĞINAK</span>
                    </motion.h1>
                </div>

                {/* Subtitle */}
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.5 }}
                    className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed"
                >
                    Yüksek performanslı ses, ultra düşük gecikmeli video ve sınır tanımayan topluluklar.{' '}
                    <span className="text-foreground/90">İletişimin geleceği burada başlıyor.</span>
                </motion.p>

                {/* CTA Buttons */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.6 }}
                    className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
                >
                    {/* Primary CTA */}
                    <Button
                        size="lg"
                        onClick={onLoginClick}
                        className="group px-8 h-14 text-base font-semibold btn-shimmer hover:shadow-[0_0_40px_hsl(var(--primary)_/_0.4)] transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
                    >
                        Rift'i Başlat
                        <ChevronRight
                            size={20}
                            className="ml-2 group-hover:translate-x-1 transition-transform duration-200"
                        />
                    </Button>

                    {/* Secondary CTA */}
                    <button
                        className="group px-8 h-14 rounded-xl bg-foreground/5 border border-foreground/20 hover:bg-foreground/10 hover:border-foreground/30 font-semibold text-foreground flex items-center gap-3 transition-all duration-300"
                    >
                        <div className="relative">
                            <Play size={18} className="fill-foreground/50" />
                            <div className="absolute inset-0 animate-ping opacity-30">
                                <Play size={18} className="fill-primary" />
                            </div>
                        </div>
                        Tanıtımı İzle
                    </button>
                </motion.div>
            </motion.div>

            {/* App Mockup Preview */}
            <motion.div
                initial={{ opacity: 0, y: 60 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, delay: 0.8 }}
                className="relative z-0 mt-16 sm:mt-24 w-full max-w-5xl mx-auto px-4"
            >
                {/* Glow Lines */}
                <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent animate-pulse" />

                {/* Mockup Container */}
                <div
                    className="relative rounded-2xl overflow-hidden border border-border/30 bg-surface/50 backdrop-blur-sm"
                    style={{
                        boxShadow: `
              0 25px 50px -12px rgba(0, 0, 0, 0.5),
              0 0 80px hsl(var(--primary) / 0.15)
            `,
                        transform: 'perspective(1000px) rotateX(2deg)',
                    }}
                >
                    {/* Mock App Interface */}
                    <div className="aspect-video bg-gradient-to-br from-surface to-background p-4 sm:p-8">
                        <div className="flex h-full">
                            {/* Sidebar Mock */}
                            <div className="hidden sm:flex w-16 flex-col items-center gap-3 py-4">
                                {[1, 2, 3, 4].map((i) => (
                                    <div
                                        key={i}
                                        className="w-10 h-10 rounded-xl bg-foreground/10 animate-pulse"
                                        style={{ animationDelay: `${i * 0.2}s` }}
                                    />
                                ))}
                            </div>

                            {/* Channel List Mock */}
                            <div className="hidden sm:block w-48 bg-foreground/5 rounded-xl p-4 mr-4">
                                <div className="w-24 h-4 bg-foreground/20 rounded mb-4" />
                                {[1, 2, 3].map((i) => (
                                    <div
                                        key={i}
                                        className="w-full h-8 bg-foreground/10 rounded-lg mb-2 animate-pulse"
                                        style={{ animationDelay: `${i * 0.15}s` }}
                                    />
                                ))}
                            </div>

                            {/* Chat Area Mock */}
                            <div className="flex-1 bg-foreground/5 rounded-xl p-4 flex flex-col">
                                <div className="flex-1 space-y-4">
                                    {[1, 2, 3].map((i) => (
                                        <div key={i} className="flex items-start gap-3">
                                            <div className="w-8 h-8 rounded-full bg-primary/30 shrink-0" />
                                            <div className="space-y-1">
                                                <div className="w-20 h-3 bg-foreground/20 rounded" />
                                                <div
                                                    className="h-3 bg-foreground/10 rounded animate-pulse"
                                                    style={{ width: `${80 + i * 30}px`, animationDelay: `${i * 0.2}s` }}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <div className="mt-4 h-10 bg-foreground/10 rounded-lg" />
                            </div>
                        </div>
                    </div>

                    {/* Fade Overlay */}
                    <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-background via-background/80 to-transparent" />
                </div>
            </motion.div>

            {/* Scroll Indicator */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 1.2 }}
                className="absolute bottom-8 left-1/2 -translate-x-1/2"
            >
                <div className="w-6 h-10 rounded-full border-2 border-foreground/30 flex items-start justify-center p-2">
                    <motion.div
                        animate={{ y: [0, 8, 0] }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                        className="w-1.5 h-1.5 rounded-full bg-foreground/50"
                    />
                </div>
            </motion.div>
        </header>
    );
};

export default HeroSection;
