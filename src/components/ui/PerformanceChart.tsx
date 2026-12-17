import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { BarChart3 } from 'lucide-react';

export interface ChartDataPoint {
  id: string;
  label: string;
  value: number;
  maxValue: number;
  secondaryLabel?: string;
}

interface PerformanceChartProps {
  title: string;
  subtitle?: string;
  data: ChartDataPoint[];
  unit?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  accentColor?: string;
}

export const PerformanceChart: React.FC<PerformanceChartProps> = ({
  title,
  subtitle,
  data,
  unit = '',
  emptyTitle = 'No Trend Data Logged Yet',
  emptyDescription = 'Record real sessions or skill tests to visualize progression over time.',
  accentColor = '#FF7A00'
}) => {
  const shouldReduceMotion = useReducedMotion();

  if (data.length === 0) {
    return (
      <div className="bg-[#141417] border border-white/[0.08] rounded-2xl p-6 text-center space-y-2">
        <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.07] flex items-center justify-center mx-auto text-gray-500">
          <BarChart3 className="w-5 h-5" />
        </div>
        <h3 className="text-sm font-bold text-white">{emptyTitle}</h3>
        <p className="text-xs text-gray-400 max-w-sm mx-auto">{emptyDescription}</p>
      </div>
    );
  }

  return (
    <div className="bg-[#141417] border border-white/[0.08] rounded-2xl p-5 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-white tracking-tight">{title}</h3>
          {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
        </div>
        <span className="text-[11px] font-mono text-gray-400 tabular-nums shrink-0">
          {data.length} {data.length === 1 ? 'entry' : 'entries'}
        </span>
      </div>

      {/* Animated SVG/Flex Column Chart */}
      <div className="h-44 flex items-end gap-2 sm:gap-3 pt-4 border-b border-white/[0.07] pb-2">
        {data.map((point, index) => {
          const safeMax = point.maxValue > 0 ? point.maxValue : 100;
          const pct = Math.max(6, Math.min(100, (point.value / safeMax) * 100));

          return (
            <div
              key={point.id}
              className="flex-1 h-full flex flex-col justify-end items-center group min-w-[28px]"
            >
              <span className="text-[10px] font-mono font-bold text-gray-300 mb-1.5 tabular-nums opacity-90 group-hover:text-white transition-colors">
                {point.value}
                {unit}
              </span>
              <div className="w-full max-w-[36px] flex-1 flex items-end bg-white/[0.03] rounded-t-lg overflow-hidden">
                <motion.div
                  initial={shouldReduceMotion ? false : { scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{
                    duration: 0.34,
                    delay: Math.min(index * 0.04, 0.2),
                    ease: [0.16, 1, 0.3, 1]
                  }}
                  style={{
                    height: `${pct}%`,
                    backgroundColor: accentColor,
                    transformOrigin: 'bottom'
                  }}
                  className="w-full rounded-t-lg group-hover:brightness-110 transition-all"
                  title={`${point.label}: ${point.value}${unit}`}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* X-Axis Labels */}
      <div className="flex items-center gap-2 sm:gap-3">
        {data.map((point) => (
          <div key={point.id} className="flex-1 text-center min-w-[28px]">
            <span className="block text-[10px] font-medium text-gray-400 truncate">
              {point.label}
            </span>
            {point.secondaryLabel && (
              <span className="block text-[9px] font-mono text-gray-500 truncate">
                {point.secondaryLabel}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
