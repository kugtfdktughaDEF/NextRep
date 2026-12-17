import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

/**
 * A. 3D Tilt Card
 * Subtle pointer-reactive perspective tilt. Automatically disabled on touch
 * devices and when prefers-reduced-motion is active. Never intercepts clicks.
 */
interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  disabled?: boolean;
  onClick?: () => void;
  title?: string;
}

export const TiltCard: React.FC<TiltCardProps> = ({
  children,
  className = '',
  maxTilt = 3.2,
  disabled = false,
  onClick,
  title
}) => {
  const shouldReduceMotion = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      setIsTouchDevice(window.matchMedia('(pointer: coarse)').matches);
    }
  }, []);

  const isDisabled = disabled || shouldReduceMotion || isTouchDevice;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isDisabled || e.pointerType === 'touch' || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: Number((-py * maxTilt * 2).toFixed(2)),
      rotateY: Number((px * maxTilt * 2).toFixed(2))
    });
  };

  const handlePointerLeave = () => {
    if (tilt.rotateX !== 0 || tilt.rotateY !== 0) {
      setTilt({ rotateX: 0, rotateY: 0 });
    }
  };

  return (
    <motion.div
      ref={cardRef}
      title={title}
      onClick={onClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      animate={
        isDisabled
          ? undefined
          : {
              rotateX: tilt.rotateX,
              rotateY: tilt.rotateY
            }
      }
      transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
      style={{ transformPerspective: 950, transformStyle: 'preserve-3d' }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/**
 * B. Number Pop-in
 * Smooth natural numeric transition for stats, metrics, and percentages.
 */
interface AnimatedNumberProps {
  value: number;
  decimals?: number;
  suffix?: string;
  prefix?: string;
  className?: string;
}

export const AnimatedNumber: React.FC<AnimatedNumberProps> = ({
  value,
  decimals = 0,
  suffix = '',
  prefix = '',
  className = ''
}) => {
  const shouldReduceMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState<number>(value);
  const prevValueRef = useRef<number>(value);

  useEffect(() => {
    if (shouldReduceMotion) {
      setDisplayValue(value);
      prevValueRef.current = value;
      return;
    }

    const startVal = prevValueRef.current;
    const endVal = value;
    if (startVal === endVal) {
      setDisplayValue(endVal);
      return;
    }

    const duration = 260;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Cubic ease out
      const eased = 1 - Math.pow(1 - t, 3);
      const next = startVal + (endVal - startVal) * eased;
      setDisplayValue(next);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplayValue(endVal);
        prevValueRef.current = endVal;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value, shouldReduceMotion]);

  const formatted =
    decimals > 0 ? displayValue.toFixed(decimals) : Math.round(displayValue).toString();

  return (
    <motion.span
      key={`${value}-${decimals}`}
      initial={shouldReduceMotion ? false : { opacity: 0.7, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
      className={`tabular-nums inline-block ${className}`}
    >
      {prefix}
      {formatted}
      {suffix}
    </motion.span>
  );
};

/**
 * C. Success Checkmark
 * Animated SVG checkmark for saved workouts, settings, assessments, and actions.
 */
interface SuccessCheckmarkProps {
  size?: number;
  className?: string;
}

export const SuccessCheckmark: React.FC<SuccessCheckmarkProps> = ({
  size = 18,
  className = 'text-emerald-400'
}) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <motion.circle
        cx="12"
        cy="12"
        r="9.5"
        stroke="currentColor"
        strokeWidth="2"
        initial={shouldReduceMotion ? false : { pathLength: 0, opacity: 0.3 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
      />
      <motion.path
        d="M8.2 12.4L10.9 15.1L16.2 9.4"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={shouldReduceMotion ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.22, delay: 0.1, ease: EASE_OUT_EXPO }}
      />
    </svg>
  );
};

/**
 * E. Text Reveal
 * Subtle entrance for page titles, section headings, and key summary banners.
 */
interface TextRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

export const TextReveal: React.FC<TextRevealProps> = ({
  children,
  className = '',
  delay = 0
}) => {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 7 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, delay, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/**
 * H. Checkbox Check
 * Accessible polished checkbox with subtle pop & SVG check stroke animation.
 */
interface AnimatedCheckboxProps {
  id?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  className?: string;
}

export const AnimatedCheckbox: React.FC<AnimatedCheckboxProps> = ({
  id,
  checked,
  onChange,
  label,
  description,
  className = ''
}) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <button
      id={id}
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`group flex items-start gap-3 text-left nr-btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00] rounded-xl ${className}`}
    >
      <motion.span
        animate={shouldReduceMotion ? undefined : { scale: checked ? [1, 1.12, 1] : 1 }}
        transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
        className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
          checked
            ? 'bg-[#FF7A00] border-[#FF7A00] text-black'
            : 'bg-[#121215] border-white/20 group-hover:border-white/40 text-transparent'
        }`}
      >
        <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <motion.path
            d="M2.8 7.2L5.8 10.2L11.4 3.8"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={false}
            animate={{ pathLength: checked ? 1 : 0, opacity: checked ? 1 : 0 }}
            transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
          />
        </svg>
      </motion.span>
      {(label || description) && (
        <span className="text-xs leading-snug">
          {label && <span className="block font-semibold text-white">{label}</span>}
          {description && <span className="block text-gray-400 mt-0.5">{description}</span>}
        </span>
      )}
    </button>
  );
};

/**
 * I. Page Transitions
 */
interface PageTransitionProps {
  pageKey: string;
  children: React.ReactNode;
  className?: string;
}

export const PageTransition: React.FC<PageTransitionProps> = ({
  pageKey,
  children,
  className = ''
}) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={pageKey}
        initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={shouldReduceMotion ? undefined : { opacity: 0, y: -4 }}
        transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
        className={className}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};

/**
 * J. Staggered Card Entrances
 */
export const StaggerContainer: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={shouldReduceMotion ? false : 'hidden'}
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.04,
            delayChildren: 0.02
          }
        }
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const StaggerItem: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      variants={
        shouldReduceMotion
          ? undefined
          : {
              hidden: { opacity: 0, y: 8 },
              visible: {
                opacity: 1,
                y: 0,
                transition: { duration: 0.22, ease: EASE_OUT_EXPO }
              }
            }
      }
      className={className}
    >
      {children}
    </motion.div>
  );
};

/**
 * K. Progress Bar Animation
 */
interface AnimatedProgressBarProps {
  percent: number;
  heightClass?: string;
  trackClassName?: string;
  fillClassName?: string;
}

export const AnimatedProgressBar: React.FC<AnimatedProgressBarProps> = ({
  percent,
  heightClass = 'h-2',
  trackClassName = 'bg-[#1F1F24]',
  fillClassName = 'bg-[#FF7A00]'
}) => {
  const shouldReduceMotion = useReducedMotion();
  const clamped = Math.max(0, Math.min(100, percent));

  return (
    <div className={`w-full ${trackClassName} ${heightClass} rounded-full overflow-hidden`}>
      <motion.div
        className={`h-full ${fillClassName} rounded-full origin-left`}
        initial={shouldReduceMotion ? false : { scaleX: 0 }}
        animate={{ scaleX: clamped / 100 }}
        transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
        style={{ width: '100%' }}
      />
    </div>
  );
};

/**
 * N. Tab Indicator Animation
 */
export interface TabOption<T extends string> {
  id: T;
  label: string;
  icon?: React.ReactNode;
  meta?: string;
}

interface AnimatedTabListProps<T extends string> {
  tabs: TabOption<T>[];
  activeTab: T;
  onChange: (id: T) => void;
  layoutId: string;
  className?: string;
  variant?: 'segmented' | 'underline';
}

export function AnimatedTabList<T extends string>({
  tabs,
  activeTab,
  onChange,
  layoutId,
  className = '',
  variant = 'segmented'
}: AnimatedTabListProps<T>) {
  if (variant === 'underline') {
    return (
      <div className={`flex items-center gap-1 border-b border-white/[0.08] ${className}`} role="tablist">
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChange(tab.id)}
              className={`relative px-3.5 py-2.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors flex items-center gap-1.5 nr-btn-press ${
                isActive ? 'text-white' : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {isActive && (
                <motion.span
                  layoutId={layoutId}
                  transition={{ type: 'spring', stiffness: 450, damping: 36 }}
                  className="absolute left-2 right-2 -bottom-px h-0.5 bg-[#FF7A00] rounded-full"
                />
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      className={`inline-flex items-center p-1 rounded-xl bg-[#141417] border border-white/[0.08] gap-1 ${className}`}
      role="tablist"
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={`relative px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors flex items-center justify-center gap-1.5 nr-btn-press ${
              isActive ? 'text-black font-bold' : 'text-gray-400 hover:text-white'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: 'spring', stiffness: 460, damping: 35 }}
                className="absolute inset-0 bg-[#FF7A00] rounded-lg shadow-sm"
              />
            )}
            <span className="relative z-10 flex items-center gap-1.5">
              {tab.icon}
              <span>{tab.label}</span>
              {tab.meta && <span className="opacity-75 text-[10px] tabular-nums">{tab.meta}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * Reusable Data State Boundary: handles loading, error, empty, and ready states distinctly
 */
interface DataStateBoundaryProps {
  status: 'loading' | 'error' | 'empty' | 'ready';
  skeleton?: React.ReactNode;
  errorTitle?: string;
  errorMessage?: string;
  onRetry?: () => void;
  emptyState?: React.ReactNode;
  children: React.ReactNode;
}

export const DataStateBoundary: React.FC<DataStateBoundaryProps> = ({
  status,
  skeleton,
  errorTitle = 'Unable to load data',
  errorMessage = 'Please try refreshing or check your configuration.',
  onRetry,
  emptyState,
  children
}) => {
  if (status === 'loading') {
    return <>{skeleton || null}</>;
  }

  if (status === 'error') {
    return (
      <div className="bg-[#141417] border border-red-500/30 rounded-2xl p-6 text-center space-y-3">
        <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center justify-center mx-auto text-red-400">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-white">{errorTitle}</h3>
          <p className="text-xs text-gray-400 mt-1 max-w-md mx-auto">{errorMessage}</p>
        </div>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1F1F24] hover:bg-[#2A2A32] border border-white/10 text-xs font-semibold text-white nr-btn-press"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        )}
      </div>
    );
  }

  if (status === 'empty' && emptyState) {
    return <>{emptyState}</>;
  }

  return <>{children}</>;
};
