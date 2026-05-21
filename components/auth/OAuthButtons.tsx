import React from 'react';
import { motion } from 'framer-motion';

interface OAuthButtonProps {
    provider: 'google' | 'discord' | 'github';
    onClick?: () => void;
    disabled?: boolean;
}

const providerConfig = {
    google: {
        name: 'Google',
        icon: (
            <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                    fill="#EA4335"
                    d="M5.26620003,9.76452941 C6.19878754,6.93863203 8.85444915,4.90909091 12,4.90909091 C13.6909091,4.90909091 15.2181818,5.50909091 16.4181818,6.49090909 L19.9090909,3 C17.7818182,1.14545455 15.0545455,0 12,0 C7.27006974,0 3.1977497,2.69829785 1.23999023,6.65002441 L5.26620003,9.76452941 Z"
                />
                <path
                    fill="#34A853"
                    d="M16.0407269,18.0125889 C14.9509167,18.7163016 13.5660892,19.0909091 12,19.0909091 C8.86648613,19.0909091 6.21911939,17.076871 5.27698177,14.2678769 L1.23746264,17.3349879 C3.19279051,21.2936293 7.26500293,24 12,24 C14.9328362,24 17.7353462,22.9573905 19.834192,20.9995801 L16.0407269,18.0125889 Z"
                />
                <path
                    fill="#4A90E2"
                    d="M19.834192,20.9995801 C22.0291676,18.9520994 23.4545455,15.903663 23.4545455,12 C23.4545455,11.2909091 23.3454545,10.5272727 23.1818182,9.81818182 L12,9.81818182 L12,14.4545455 L18.4363636,14.4545455 C18.1187732,16.013626 17.2662994,17.2212117 16.0407269,18.0125889 L19.834192,20.9995801 Z"
                />
                <path
                    fill="#FBBC05"
                    d="M5.27698177,14.2678769 C5.03832634,13.5644454 4.90909091,12.8036168 4.90909091,12 C4.90909091,11.1963832 5.03832634,10.4355546 5.27698177,9.73212308 L5.26620003,9.76452941 L1.23746264,6.65002441 C0.43639908,8.26043162 0,10.0753848 0,12 C0,13.9246152 0.43639908,15.7395684 1.23746264,17.3349879 L5.27698177,14.2678769 Z"
                />
            </svg>
        ),
        bgColor: 'bg-white hover:bg-gray-50',
        textColor: 'text-gray-800',
        borderColor: 'border-gray-200',
        hoverGlow: 'hover:shadow-[0_0_20px_rgba(234,67,53,0.2)]',
    },
    discord: {
        name: 'Discord',
        icon: (
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="#5865F2">
                <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z" />
            </svg>
        ),
        bgColor: 'bg-[#5865F2] hover:bg-[#4752C4]',
        textColor: 'text-white',
        borderColor: 'border-[#5865F2]',
        hoverGlow: 'hover:shadow-[0_0_20px_rgba(88,101,242,0.35)]',
    },
    github: {
        name: 'GitHub',
        icon: (
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
            </svg>
        ),
        bgColor: 'bg-[#24292e] hover:bg-[#1b1f23]',
        textColor: 'text-white',
        borderColor: 'border-[#24292e]',
        hoverGlow: 'hover:shadow-[0_0_20px_rgba(36,41,46,0.35)]',
    },
};

const OAuthButton: React.FC<OAuthButtonProps> = ({ provider, onClick, disabled = false }) => {
    const config = providerConfig[provider];

    return (
        <motion.button
            type="button"
            onClick={onClick}
            disabled={disabled}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`
        relative flex items-center justify-center gap-3 w-full py-3.5 px-4
        rounded-xl font-medium text-sm
        border transition-all duration-300
        disabled:opacity-50 disabled:cursor-not-allowed
        ${config.bgColor} ${config.textColor} ${config.borderColor} ${config.hoverGlow}
      `}
        >
            {/* Icon */}
            <span className="flex-shrink-0">{config.icon}</span>

            {/* Text */}
            <span>{config.name} ile devam et</span>

            {/* Subtle glow on hover */}
            <motion.div
                className="absolute inset-0 rounded-xl opacity-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
                initial={{ opacity: 0 }}
                whileHover={{ opacity: 1 }}
            />
        </motion.button>
    );
};

interface OAuthButtonsProps {
    onGoogleClick?: () => void;
    onDiscordClick?: () => void;
    onGithubClick?: () => void;
    disabled?: boolean;
}

const OAuthButtons: React.FC<OAuthButtonsProps> = ({
    onGoogleClick,
    onDiscordClick,
    onGithubClick,
    disabled = false,
}) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.3 }}
            className="space-y-3"
        >
            <OAuthButton provider="google" onClick={onGoogleClick} disabled={disabled} />
            <OAuthButton provider="discord" onClick={onDiscordClick} disabled={disabled} />
            <OAuthButton provider="github" onClick={onGithubClick} disabled={disabled} />
        </motion.div>
    );
};

export default OAuthButtons;
