import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const cn = (...inputs) => twMerge(clsx(inputs));

const Card = ({ children, className, glass = false, noPadding = false, ...props }) => {
    return (
        <div
            className={cn(
                'rounded-2xl transition-all duration-300 overflow-hidden',
                glass ? 'glass-card' : 'bg-white shadow-premium border border-gray-100',
                !noPadding && 'p-6',
                className
            )}
            {...props}
        >
            {children}
        </div>
    );
};

export default Card;
