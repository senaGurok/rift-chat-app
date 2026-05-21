import { useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, Sparkles } from 'lucide-react';

interface SuccessCelebrationProps {
    show: boolean;
    message?: string;
    onComplete?: () => void;
}

/**
 * Premium success celebration component with confetti animation
 * Triggers a beautiful confetti burst and displays a success message
 */
export function SuccessCelebration({
    show,
    message = 'Giriş başarılı!',
    onComplete
}: SuccessCelebrationProps) {

    const fireConfetti = useCallback(() => {
        const duration = 3000;
        const animationEnd = Date.now() + duration;
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 9999 };

        // Create random confetti bursts
        function randomInRange(min: number, max: number) {
            return Math.random() * (max - min) + min;
        }

        const interval = setInterval(() => {
            const timeLeft = animationEnd - Date.now();

            if (timeLeft <= 0) {
                clearInterval(interval);
                return;
            }

            const particleCount = 50 * (timeLeft / duration);

            // Create confetti from two points
            confetti({
                ...defaults,
                particleCount,
                origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
                colors: ['#a855f7', '#8b5cf6', '#6366f1', '#3b82f6', '#06b6d4'],
            });
            confetti({
                ...defaults,
                particleCount,
                origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
                colors: ['#a855f7', '#8b5cf6', '#6366f1', '#3b82f6', '#06b6d4'],
            });
        }, 250);

        // Fire center burst immediately
        confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6, x: 0.5 },
            colors: ['#a855f7', '#8b5cf6', '#6366f1', '#3b82f6', '#06b6d4'],
            zIndex: 9999,
        });

        // Cleanup and callback
        setTimeout(() => {
            clearInterval(interval);
            onComplete?.();
        }, duration + 500);
    }, [onComplete]);

    useEffect(() => {
        if (show) {
            fireConfetti();
        }
    }, [show, fireConfetti]);

    return (
        <AnimatePresence>
            {show && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ type: 'spring', damping: 20, stiffness: 300 }}
                    className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
                >
                    {/* Success Card */}
                    <motion.div
                        initial={{ y: 50, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -50, opacity: 0 }}
                        transition={{ delay: 0.1, type: 'spring', damping: 15 }}
                        className="relative bg-gradient-to-br from-emerald-500/20 via-primary/20 to-purple-500/20 
                       backdrop-blur-xl border border-white/20 rounded-2xl p-8 shadow-2xl
                       pointer-events-auto"
                    >
                        {/* Glow effect */}
                        <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-emerald-500/30 to-primary/30 blur-xl -z-10" />

                        {/* Success icon with animation */}
                        <motion.div
                            initial={{ scale: 0, rotate: -180 }}
                            animate={{ scale: 1, rotate: 0 }}
                            transition={{ delay: 0.2, type: 'spring', damping: 10 }}
                            className="flex justify-center mb-4"
                        >
                            <div className="relative">
                                <motion.div
                                    animate={{
                                        scale: [1, 1.2, 1],
                                        opacity: [0.5, 1, 0.5]
                                    }}
                                    transition={{
                                        duration: 2,
                                        repeat: Infinity,
                                        ease: 'easeInOut'
                                    }}
                                    className="absolute inset-0 rounded-full bg-emerald-500/50 blur-xl"
                                />
                                <CheckCircle className="w-16 h-16 text-emerald-400 relative z-10" />
                            </div>
                        </motion.div>

                        {/* Success message */}
                        <motion.h2
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="text-2xl font-bold text-white text-center mb-2"
                        >
                            {message}
                        </motion.h2>

                        {/* Subtitle */}
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.4 }}
                            className="text-white/60 text-center flex items-center justify-center gap-2"
                        >
                            <Sparkles className="w-4 h-4 text-primary" />
                            <span>Yönlendiriliyorsun...</span>
                            <Sparkles className="w-4 h-4 text-primary" />
                        </motion.p>

                        {/* Animated border */}
                        <motion.div
                            className="absolute inset-0 rounded-2xl border-2 border-transparent"
                            style={{
                                background: 'linear-gradient(90deg, transparent, rgba(168, 85, 247, 0.5), transparent) border-box',
                                WebkitMask: 'linear-gradient(#fff 0 0) padding-box, linear-gradient(#fff 0 0)',
                                WebkitMaskComposite: 'xor',
                                maskComposite: 'exclude',
                            }}
                            animate={{
                                rotate: [0, 360],
                            }}
                            transition={{
                                duration: 3,
                                repeat: Infinity,
                                ease: 'linear',
                            }}
                        />
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

export default SuccessCelebration;
