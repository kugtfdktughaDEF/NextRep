import React from 'react';

interface SkeletonBlockProps {
  className?: string;
}

export const SkeletonBlock: React.FC<SkeletonBlockProps> = ({ className = '' }) => (
  <div
    aria-hidden="true"
    className={`rounded-xl bg-[#1B1B20] border border-white/[0.04] skeleton-shimmer ${className}`}
  />
);

export const DashboardSkeleton: React.FC = () => (
  <div className="space-y-6 pb-20" aria-busy="true" aria-label="Loading dashboard">
    {/* Hero Skeleton */}
    <div className="bg-[#141417] border border-white/[0.07] rounded-2xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="space-y-2.5 flex-1">
        <SkeletonBlock className="h-4 w-36 rounded-md" />
        <SkeletonBlock className="h-8 w-72 max-w-full rounded-lg" />
        <SkeletonBlock className="h-4 w-56 rounded-md" />
      </div>
      <SkeletonBlock className="h-16 w-40 rounded-xl shrink-0" />
    </div>

    {/* Today's Mission Skeleton */}
    <div className="bg-[#141417] border border-white/[0.07] rounded-2xl p-6 sm:p-7 space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2 flex-1">
          <SkeletonBlock className="h-3.5 w-32 rounded-md" />
          <SkeletonBlock className="h-7 w-64 max-w-full rounded-lg" />
        </div>
        <SkeletonBlock className="h-8 w-20 rounded-xl" />
      </div>
      <SkeletonBlock className="h-4 w-3/4 rounded-md" />
      <div className="flex flex-wrap gap-2">
        <SkeletonBlock className="h-7 w-32 rounded-lg" />
        <SkeletonBlock className="h-7 w-40 rounded-lg" />
        <SkeletonBlock className="h-7 w-28 rounded-lg" />
      </div>
      <div className="flex flex-col sm:flex-row gap-3">
        <SkeletonBlock className="h-12 flex-1 rounded-xl" />
        <SkeletonBlock className="h-12 w-40 rounded-xl" />
      </div>
    </div>

    {/* Metrics Row Skeleton */}
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {[0, 1, 2].map((i) => (
        <div key={i} className="bg-[#141417] border border-white/[0.07] rounded-2xl p-5 space-y-3">
          <SkeletonBlock className="h-3.5 w-28 rounded-md" />
          <SkeletonBlock className="h-6 w-24 rounded-lg" />
          <SkeletonBlock className="h-2 w-full rounded-full" />
        </div>
      ))}
    </div>
  </div>
);

export const ChartSkeleton: React.FC = () => (
  <div className="bg-[#141417] border border-white/[0.07] rounded-2xl p-5 space-y-4" aria-busy="true">
    <div className="flex items-center justify-between">
      <SkeletonBlock className="h-4 w-40 rounded-md" />
      <SkeletonBlock className="h-7 w-36 rounded-lg" />
    </div>
    <div className="h-44 flex items-end gap-3 pt-4">
      {[42, 68, 54, 80, 62, 90, 74].map((h, i) => (
        <div key={i} className="flex-1 flex flex-col justify-end h-full">
          <div style={{ height: `${h}%` }} className="w-full rounded-t-lg bg-[#1B1B20] skeleton-shimmer" />
        </div>
      ))}
    </div>
  </div>
);

export const ListSkeleton: React.FC<{ rows?: number }> = ({ rows = 4 }) => (
  <div className="space-y-3" aria-busy="true">
    {Array.from({ length: rows }).map((_, i) => (
      <div
        key={i}
        className="bg-[#141417] border border-white/[0.07] rounded-2xl p-4 flex items-center justify-between gap-4"
      >
        <div className="flex items-center gap-3 flex-1">
          <SkeletonBlock className="w-10 h-10 rounded-xl shrink-0" />
          <div className="space-y-2 flex-1">
            <SkeletonBlock className="h-4 w-48 max-w-full rounded-md" />
            <SkeletonBlock className="h-3 w-32 rounded-md" />
          </div>
        </div>
        <SkeletonBlock className="h-8 w-20 rounded-xl shrink-0" />
      </div>
    ))}
  </div>
);

export const ProfileSkeleton: React.FC = () => (
  <div className="space-y-6 pb-20" aria-busy="true">
    <div className="bg-[#141417] border border-white/[0.07] rounded-2xl p-6 flex items-center gap-4">
      <SkeletonBlock className="w-16 h-16 rounded-2xl shrink-0" />
      <div className="space-y-2 flex-1">
        <SkeletonBlock className="h-3.5 w-32 rounded-md" />
        <SkeletonBlock className="h-7 w-48 rounded-lg" />
        <SkeletonBlock className="h-3.5 w-64 max-w-full rounded-md" />
      </div>
    </div>
    <div className="bg-[#141417] border border-white/[0.07] rounded-2xl p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
      {Array.from({ length: 6 }).map((_, idx) => (
        <div key={idx} className="space-y-2">
          <SkeletonBlock className="h-3 w-24 rounded-md" />
          <SkeletonBlock className="h-11 w-full rounded-xl" />
        </div>
      ))}
    </div>
  </div>
);

export const ProgramSkeleton: React.FC = () => (
  <div className="space-y-5 pb-20" aria-busy="true">
    <div className="bg-[#141417] border border-white/[0.07] rounded-2xl p-6 space-y-3">
      <SkeletonBlock className="h-3.5 w-36 rounded-md" />
      <SkeletonBlock className="h-8 w-72 max-w-full rounded-lg" />
      <SkeletonBlock className="h-4 w-full max-w-xl rounded-md" />
    </div>
    <div className="grid grid-cols-4 gap-2">
      {[0, 1, 2, 3].map((i) => (
        <SkeletonBlock key={i} className="h-16 rounded-2xl" />
      ))}
    </div>
    <ListSkeleton rows={4} />
  </div>
);
