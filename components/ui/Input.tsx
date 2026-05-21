// RISK: 🟢 LOW
import React, { forwardRef } from 'react';
import { motion } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  success?: boolean;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
  variant?: 'default' | 'filled' | 'ghost';
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, success, hint, leftIcon, rightIcon, className, fullWidth = true, variant = 'default', ...props }, ref) => {

    const variantStyles = {
      default: "bg-surface border-white/10 hover:border-white/20",
      filled: "bg-surface-elevated border-transparent hover:bg-surface-hover",
      ghost: "bg-transparent border-white/5 hover:bg-white/5",
    };

    return (
      <div className={cn("flex flex-col gap-1.5", fullWidth ? "w-full" : "")}>
        {label && (
          <label className="text-xs font-semibold text-foreground-secondary uppercase tracking-wider ml-0.5">
            {label}
          </label>
        )}

        <div className="relative group">
          {leftIcon && (
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground-muted group-focus-within:text-primary transition-colors duration-fast">
              {leftIcon}
            </div>
          )}

          <input
            ref={ref}
            className={cn(
              // Base styles
              "w-full text-foreground placeholder-foreground-faint rounded-xl",
              "transition-all duration-fast ease-out outline-none border",
              // Sizing (44px touch target)
              "h-11 py-2.5",
              // Padding with icons
              leftIcon ? "pl-11" : "pl-4",
              (rightIcon || error || success) ? "pr-11" : "pr-4",
              // Variant styles
              variantStyles[variant],
              // Focus state
              "focus:border-primary focus:ring-2 focus:ring-primary/20",
              // Error state
              error && "border-danger focus:border-danger focus:ring-danger/20",
              // Success state
              success && !error && "border-success focus:border-success focus:ring-success/20",
              // Disabled
              "disabled:opacity-50 disabled:cursor-not-allowed",
              className
            )}
            {...props}
          />

          {/* Right icon slot */}
          {rightIcon && !error && !success && (
            <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-foreground-muted">
              {rightIcon}
            </div>
          )}

          {/* Error icon */}
          {error && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-danger"
            >
              <AlertCircle size={18} />
            </motion.div>
          )}

          {/* Success icon */}
          {success && !error && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-success"
            >
              <CheckCircle2 size={18} />
            </motion.div>
          )}
        </div>

        {/* Error message */}
        {error && (
          <motion.span
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.15 }}
            className="text-xs text-danger font-medium ml-0.5 flex items-center gap-1"
          >
            {error}
          </motion.span>
        )}

        {/* Hint text */}
        {hint && !error && (
          <span className="text-xs text-foreground-faint ml-0.5">
            {hint}
          </span>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

export default Input;