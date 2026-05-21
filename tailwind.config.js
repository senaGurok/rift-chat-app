/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                // Background layers
                background: 'hsl(var(--background))',
                surface: 'hsl(var(--surface))',
                'surface-elevated': 'hsl(var(--surface-elevated))',
                'surface-hover': 'hsl(var(--surface-hover))',

                // Primary
                primary: {
                    DEFAULT: 'hsl(var(--primary))',
                    hover: 'hsl(var(--primary-hover))',
                    active: 'hsl(var(--primary-active))',
                    muted: 'hsl(var(--primary-muted))',
                },

                // Accent
                accent: {
                    DEFAULT: 'hsl(var(--accent))',
                    hover: 'hsl(var(--accent-hover))',
                },

                // Foreground
                foreground: {
                    DEFAULT: 'hsl(var(--foreground))',
                    secondary: 'hsl(var(--foreground-secondary))',
                    muted: 'hsl(var(--foreground-muted))',
                    faint: 'hsl(var(--foreground-faint))',
                },

                // Semantic
                success: {
                    DEFAULT: 'hsl(var(--success))',
                    muted: 'hsl(var(--success-muted))',
                },
                warning: {
                    DEFAULT: 'hsl(var(--warning))',
                    muted: 'hsl(var(--warning-muted))',
                },
                danger: {
                    DEFAULT: 'hsl(var(--danger))',
                    muted: 'hsl(var(--danger-muted))',
                },
                info: 'hsl(var(--info))',
            },
            fontFamily: {
                sans: ['Plus Jakarta Sans', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
                mono: ['JetBrains Mono', 'monospace'],
            },
            borderRadius: {
                sm: 'var(--radius-sm)',
                md: 'var(--radius-md)',
                lg: 'var(--radius-lg)',
                xl: 'var(--radius-xl)',
            },
            boxShadow: {
                sm: 'var(--shadow-sm)',
                md: 'var(--shadow-md)',
                lg: 'var(--shadow-lg)',
                xl: 'var(--shadow-xl)',
                glow: 'var(--shadow-glow)',
                'glow-lg': 'var(--shadow-glow-lg)',
            },
            transitionTimingFunction: {
                'out': 'var(--ease-out)',
                'in': 'var(--ease-in)',
                'in-out': 'var(--ease-in-out)',
                'spring': 'var(--ease-spring)',
            },
            transitionDuration: {
                fast: 'var(--duration-fast)',
                base: 'var(--duration-base)',
                slow: 'var(--duration-slow)',
                slower: 'var(--duration-slower)',
            },
            animation: {
                'shimmer': 'shimmer 1.5s ease-in-out infinite',
                'nebula': 'nebulaShift 30s ease-in-out infinite alternate',
                'glow': 'glow 2s ease-in-out infinite',
            },
            keyframes: {
                shimmer: {
                    '0%': { backgroundPosition: '200% 0' },
                    '100%': { backgroundPosition: '-200% 0' },
                },
                nebulaShift: {
                    '0%, 100%': { opacity: '0.6' },
                    '50%': { opacity: '0.8' },
                },
                glow: {
                    '0%, 100%': { boxShadow: '0 0 10px currentColor' },
                    '50%': { boxShadow: '0 0 25px currentColor' },
                },
            },
        },
    },
    plugins: [],
}
