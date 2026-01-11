import { HTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'gradient';
}

const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = 'default', children, ...props }, ref) => {
    const baseStyles = 'rounded-xl p-6 backdrop-blur-sm';
    
    const variants = {
      default: 'bg-[#1a1a2e] border border-[#2d2d44] shadow-xl',
      gradient: 'bg-gradient-to-br from-[#1a1a2e] via-[#16213e] to-[#0f0f23] border border-[#2d2d44] shadow-2xl',
    };

    return (
      <div
        ref={ref}
        className={cn(baseStyles, variants[variant], className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';

export default Card;

