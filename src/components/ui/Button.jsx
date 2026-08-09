import React from 'react';
import { Loader2 } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const cn = (...inputs) => twMerge(clsx(inputs));

const Button = ({
    children,
    className,
    variant = 'primary',
    size = 'md',
    loading = false,
    fullWidth = false,
    icon: Icon,
    disabled,
    ...props
}) => {
    const variants = {
        primary: 'bg-terracotta text-white hover:bg-terracotta-dark shadow-lg shadow-terracotta/20',
        secondary: 'bg-deep-green text-white hover:bg-black shadow-lg shadow-deep-green/20',
        outline: 'border-2 border-terracotta text-terracotta hover:bg-terracotta/5',
        ghost: 'text-gray-600 hover:bg-gray-100',
        danger: 'bg-red-500 text-white hover:bg-red-600 shadow-lg shadow-red-500/20'
    };

    const sizes = {
        sm: 'px-3 py-1.5 text-xs',
        md: 'px-6 py-2.5 text-sm',
        lg: 'px-8 py-3.5 text-base'
    };

    return (
        <button
            className={cn(
                'inline-flex items-center justify-center rounded-xl font-semibold transition-all duration-200 transform active:scale-95 disabled:opacity-50 disabled:pointer-events-none gap-2',
                fullWidth && 'w-full',
                variants[variant],
                sizes[size],
                className
            )}
            disabled={disabled || loading}
            {...props}
        >
            {loading ? (
                <Loader2 className="animate-spin" size={size === 'sm' ? 14 : 18} />
            ) : Icon ? (
                <Icon size={size === 'sm' ? 14 : 18} />
            ) : null}
            {children}
        </button>
    );
};

export default Button;
