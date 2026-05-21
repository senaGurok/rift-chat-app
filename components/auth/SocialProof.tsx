import React from 'react';
import { motion } from 'framer-motion';

const avatars = [
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Bailey',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Charlie',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Destiny',
];

const SocialProof: React.FC = () => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.3, duration: 0.5 }}
            className="flex items-center gap-3 mt-8"
        >
            {/* Avatar Stack */}
            <div className="flex -space-x-2">
                {avatars.map((avatar, index) => (
                    <motion.div
                        key={index}
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 1.4 + index * 0.1 }}
                        className="relative"
                    >
                        <img
                            src={avatar}
                            alt=""
                            className="w-8 h-8 rounded-full border-2 border-background bg-surface"
                            loading="lazy"
                        />
                        {/* Gradient border effect */}
                        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary/30 to-accent/30 -z-10 blur-[2px] scale-110" />
                    </motion.div>
                ))}
            </div>

            {/* Text */}
            <div className="flex items-center gap-2">
                <motion.div
                    className="w-2 h-2 rounded-full bg-success"
                    animate={{ scale: [1, 1.2, 1], opacity: [1, 0.7, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                />
                <span className="text-sm text-foreground-muted">
                    <span className="font-semibold text-foreground">10,000+</span> topluluk RiftChat'i tercih ediyor
                </span>
            </div>
        </motion.div>
    );
};

export default SocialProof;
