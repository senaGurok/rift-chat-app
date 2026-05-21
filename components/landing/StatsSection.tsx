// RISK: 🟢 LOW
import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';

interface Stat {
    value: number;
    suffix: string;
    label: string;
}

const stats: Stat[] = [
    { value: 1000000, suffix: '+', label: 'Aktif Kullanıcı' },
    { value: 50000, suffix: '+', label: 'Topluluk Sunucusu' },
    { value: 99.9, suffix: '%', label: 'Uptime Garantisi' },
    { value: 1, suffix: 'ms', label: 'Ortalama Gecikme' },
];

const formatNumber = (num: number): string => {
    if (num >= 1000000) {
        return (num / 1000000).toFixed(0) + 'M';
    }
    if (num >= 1000) {
        return (num / 1000).toFixed(0) + 'K';
    }
    return num.toString();
};

interface AnimatedCounterProps {
    value: number;
    suffix: string;
    duration?: number;
}

const AnimatedCounter: React.FC<AnimatedCounterProps> = ({ value, suffix, duration = 2 }) => {
    const [displayValue, setDisplayValue] = useState(0);
    const ref = useRef<HTMLDivElement>(null);
    const isInView = useInView(ref, { once: true, margin: '-100px' });

    useEffect(() => {
        if (!isInView) return;

        const startTime = performance.now();
        const endValue = value;

        const animate = (currentTime: number) => {
            const elapsed = (currentTime - startTime) / 1000;
            const progress = Math.min(elapsed / duration, 1);

            // Easing function: easeOutExpo
            const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);

            setDisplayValue(Math.floor(easeProgress * endValue));

            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };

        requestAnimationFrame(animate);
    }, [isInView, value, duration]);

    return (
        <div ref={ref} className="text-4xl sm:text-5xl lg:text-6xl font-bold landing-gradient-text">
            {value >= 1000 ? formatNumber(displayValue) : (value < 100 && value !== Math.floor(value) ? displayValue.toFixed(1) : displayValue)}
            {suffix !== '+' && suffix}
            {suffix === '+' && <span className="text-primary">+</span>}
        </div>
    );
};

const StatsSection: React.FC = () => {
    return (
        <section id="community" className="py-16 sm:py-20 border-y border-border/30 bg-surface/30 backdrop-blur-sm">
            <div className="max-w-7xl mx-auto px-6">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-0 lg:divide-x divide-border/30">
                    {stats.map((stat, index) => (
                        <motion.div
                            key={stat.label}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: '-50px' }}
                            transition={{ duration: 0.5, delay: index * 0.1 }}
                            className="text-center px-4 lg:px-8"
                        >
                            <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                            <p className="text-sm font-medium text-muted-foreground mt-2 uppercase tracking-wider">
                                {stat.label}
                            </p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default StatsSection;
