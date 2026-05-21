import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Check, X } from 'lucide-react';

interface PasswordStrengthProps {
    password: string;
}

interface Criterion {
    label: string;
    test: (pwd: string) => boolean;
}

const criteria: Criterion[] = [
    { label: 'Min 8 karakter', test: (pwd) => pwd.length >= 8 },
    { label: 'Büyük harf', test: (pwd) => /[A-Z]/.test(pwd) },
    { label: 'Sayı', test: (pwd) => /[0-9]/.test(pwd) },
    { label: 'Özel karakter', test: (pwd) => /[!@#$%^&*(),.?":{}|<>]/.test(pwd) },
];

const strengthLabels = ['Zayıf', 'Orta', 'Güçlü', 'Çok Güçlü'];
const strengthColors = [
    'bg-danger',
    'bg-warning',
    'bg-success/70',
    'bg-success',
];

const PasswordStrength: React.FC<PasswordStrengthProps> = ({ password }) => {
    const { score, passedCriteria } = useMemo(() => {
        const passed = criteria.map((c) => c.test(password));
        const scoreVal = passed.filter(Boolean).length;
        return { score: scoreVal, passedCriteria: passed };
    }, [password]);

    if (!password) return null;

    return (
        <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-2 space-y-2"
        >
            {/* Progress Bar */}
            <div className="flex gap-1">
                {[0, 1, 2, 3].map((index) => (
                    <motion.div
                        key={index}
                        className={`h-1 flex-1 rounded-full transition-colors duration-300 ${index < score ? strengthColors[score - 1] : 'bg-white/10'
                            }`}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ delay: index * 0.1, duration: 0.3 }}
                    />
                ))}
            </div>

            {/* Strength Label */}
            <div className="flex items-center justify-between">
                <span className={`text-xs font-medium ${score === 0 ? 'text-foreground-muted' :
                        score === 1 ? 'text-danger' :
                            score === 2 ? 'text-warning' :
                                score === 3 ? 'text-success/80' :
                                    'text-success'
                    }`}>
                    {score > 0 ? strengthLabels[score - 1] : 'Şifre girin'}
                </span>
            </div>

            {/* Criteria List */}
            <div className="grid grid-cols-2 gap-1 text-[10px]">
                {criteria.map((criterion, index) => (
                    <div
                        key={index}
                        className={`flex items-center gap-1 transition-colors duration-200 ${passedCriteria[index] ? 'text-success' : 'text-foreground-faint'
                            }`}
                    >
                        {passedCriteria[index] ? (
                            <Check size={10} className="shrink-0" />
                        ) : (
                            <X size={10} className="shrink-0 opacity-50" />
                        )}
                        {criterion.label}
                    </div>
                ))}
            </div>
        </motion.div>
    );
};

export default PasswordStrength;
