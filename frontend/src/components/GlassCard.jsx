import React from 'react';
import clsx from 'clsx';

const GlassCard = ({ children, className, title, action }) => {
    return (
        <div
            className={clsx(
                "glass-card",
                "rounded-xl border border-white/10 bg-gray-900/60 backdrop-blur-md shadow-xl",
                "p-6 text-gray-100 transition-all hover:border-white/20",
                className
            )}
            style={{
                background: 'var(--bg-glass)',
                border: 'var(--glass-border)',
                borderRadius: 'var(--radius-lg)',
                boxShadow: 'var(--glass-shadow)'
            }}
        >
            {(title || action) && (
                <div className="flex justify-between items-center mb-6 border-b border-white/5 pb-4">
                    {title && <h3 className="text-lg font-semibold tracking-tight">{title}</h3>}
                    {action && <div>{action}</div>}
                </div>
            )}
            {children}
        </div>
    );
};

export default GlassCard;
