import React from 'react';

export function SkeletonCard({ className = '' }) {
  return (
    <div className={`bg-[#FAF8F4] border border-[#EAE5DD] rounded-xl p-4 animate-pulse ${className}`}>
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 rounded-full bg-[#EAE5DD]" />
        <div className="flex-1">
          <div className="h-4 bg-[#EAE5DD] rounded w-3/4 mb-2" />
          <div className="h-3 bg-[#EAE5DD] rounded w-1/2" />
        </div>
      </div>
      <div className="h-3 bg-[#EAE5DD] rounded w-full mb-2" />
      <div className="h-3 bg-[#EAE5DD] rounded w-2/3" />
    </div>
  );
}

export function SkeletonText({ lines = 3, className = '' }) {
  return (
    <div className={`space-y-2 animate-pulse ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <div 
          key={i} 
          className="h-3 bg-[#EAE5DD] rounded" 
          style={{ width: i === lines - 1 ? '60%' : '100%' }}
        />
      ))}
    </div>
  );
}

export function SkeletonAvatar({ size = 40, className = '' }) {
  return (
    <div 
      className={`rounded-full bg-[#EAE5DD] animate-pulse ${className}`}
      style={{ width: size, height: size }}
    />
  );
}

export function SkeletonButton({ className = '' }) {
  return (
    <div className={`h-10 bg-[#EAE5DD] rounded-lg animate-pulse ${className}`} />
  );
}

export function PageSkeleton() {
  return (
    <div className="min-h-screen bg-[#F6F3ED] p-6">
      <div className="max-w-[1300px] mx-auto">
        <div className="h-8 bg-[#EAE5DD] rounded w-48 mb-6 animate-pulse" />
        <div className="grid md:grid-cols-3 gap-4">
          <SkeletonCard className="md:col-span-2" />
          <div className="space-y-4">
            <SkeletonCard />
            <SkeletonCard />
          </div>
        </div>
      </div>
    </div>
  );
}
