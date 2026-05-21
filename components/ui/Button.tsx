// RISK: 🟢 LOW
import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { useHaptic } from '../../hooks/useHaptic';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Loader2, Check } from 'lucide-react';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface ButtonProps extends Omit<HTMLMotionProps<"button">, "children"> {
  children?: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'glass' | 'outline' | 'success' | 'gradient';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  isLoading?: boolean;
  isSuccess?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  disableHaptic?: boolean;
  fullWidth?: boolean;
}

const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  isSuccess = false,
  leftIcon,
  rightIcon,
  className = '',
  disableHaptic = false,
  fullWidth = false,
  onClick,
  disabled,
  ...props
}) => {
  const { trigger } = useHaptic();

  // Enhanced Visual Styles with Design Tokens
  const variants = {
    primary: `
      bg-primary text-white 
      shadow-glow
      hover:bg-primary-hover hover:shadow-glow-lg
      active:bg-primary-active
      border border-white/5
    `,
    gradient: `
      bg-gradient-to-r from-primary via-purple-500 to-accent text-white
      shadow-glow
      hover:shadow-glow-lg hover:brightness-110
      active:brightness-95
      border border-white/10
    `,
    secondary: `
      bg-surface-elevated text-foreground
      border border-white/8
      hover:bg-surface-hover hover:border-white/15
      active:bg-surface
    `,
    ghost: `
      bg-transparent text-foreground-muted 
      hover:text-foreground hover:bg-white/5
      active:bg-white/8
      border border-transparent
    `,
    danger: `
      bg-danger/10 text-danger 
      hover:bg-danger hover:text-white
      active:bg-danger-muted
      border border-danger/20
      shadow-[0_0_15px_-5px_hsl(var(--danger)/0.3)]
    `,
    success: `
      bg-success/10 text-success
      hover:bg-success hover:text-white
      active:bg-success-muted
      border border-success/20
      shadow-[0_0_15px_-5px_hsl(var(--success)/0.3)]
    `,
    glass: `
      bg-white/5 text-foreground
      hover:bg-white/10 backdrop-blur-md
      active:bg-white/15
      border border-white/10 hover:border-white/20
    `,
    outline: `
      bg-transparent text-primary
      border-2 border-primary
      hover:bg-primary/10 hover:border-primary-hover
      active:bg-primary/15
    `
  };

  // Size & Fitts's Law Optimization (min 44px touch targets)
  const sizes = {
    sm: 'h-9 px-3.5 text-xs gap-1.5 rounded-lg font-medium',
    md: 'h-11 px-5 text-sm gap-2 rounded-xl font-semibold', // 44px
    lg: 'h-14 px-8 text-base gap-2.5 rounded-xl font-bold', // 56px
    icon: 'h-11 w-11 rounded-xl flex items-center justify-center' // 44x44
  };

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!disabled && !isLoading && !disableHaptic) {
      trigger(variant === 'danger' ? 'medium' : 'light');
    }
    if (onClick) onClick(e);
  };

  const isDisabled = isLoading || disabled;

  return (
    <motion.button
      whileHover={!isDisabled ? { scale: 1.02 } : undefined}
      whileTap={!isDisabled ? { scale: 0.97 } : undefined}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      className={cn(
        // Base styles
        "relative inline-flex items-center justify-center font-semibold",
        "transition-all duration-fast ease-out",
        // Focus state (accessibility)
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        // Disabled state
        "disabled:opacity-50 disabled:pointer-events-none disabled:cursor-not-allowed",
        // Selection
        "select-none",
        // Apply variants
        variants[variant],
        sizes[size],
        fullWidth ? 'w-full' : '',
        className
      )}
      disabled={isDisabled}
      onClick={handleClick}
      {...props}
    >
      {/* Loading state */}
      {isLoading && (
        <Loader2 className="animate-spin h-4 w-4 shrink-0" />
      )}

      {/* Success state */}
      {isSuccess && !isLoading && (
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 20 }}
        >
          <Check className="h-4 w-4 shrink-0" />
        </motion.span>
      )}

      {/* Normal content */}
      {!isLoading && !isSuccess && (
        <>
          {leftIcon && <span className="shrink-0">{leftIcon}</span>}
          {children}
          {rightIcon && <span className="shrink-0">{rightIcon}</span>}
        </>
      )}

      {/* Loading/Success text */}
      {(isLoading || isSuccess) && children && (
        <span className="ml-1.5">{isSuccess ? 'Başarılı' : children}</span>
      )}
    </motion.button>
  );
};

export default Button;