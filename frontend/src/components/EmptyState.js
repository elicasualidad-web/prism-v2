import React from 'react';
import { Button } from './ui/button';

export function EmptyState({ 
  icon: Icon, 
  title, 
  description, 
  actionLabel, 
  onAction,
  className = '' 
}) {
  return (
    <div className={`bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-10 text-center ${className}`}>
      {Icon && (
        <div className="w-16 h-16 rounded-2xl bg-[#F4EFE7] border border-[#EAE5DD] flex items-center justify-center mx-auto mb-5">
          <Icon className="w-7 h-7 text-[#8C8882]" strokeWidth={1.5} />
        </div>
      )}
      <h3 className="text-xl font-medium text-[#2D2A26] mb-3">{title}</h3>
      <p className="text-sm text-[#5C5852] mb-6 leading-relaxed max-w-md mx-auto">{description}</p>
      {actionLabel && onAction && (
        <Button onClick={onAction} className="bg-[#2D2A26] text-[#FAF8F4] hover:bg-[#2D2A26]/90">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export function EmptyStateCompact({ icon: Icon, title, description, className = '' }) {
  return (
    <div className={`bg-[#F4EFE7] border border-[#EAE5DD] rounded-xl p-6 text-center ${className}`}>
      {Icon && <Icon className="w-6 h-6 text-[#8C8882] mx-auto mb-3" strokeWidth={1.5} />}
      <p className="text-sm font-medium text-[#2D2A26] mb-1">{title}</p>
      <p className="text-xs text-[#5C5852]">{description}</p>
    </div>
  );
}
