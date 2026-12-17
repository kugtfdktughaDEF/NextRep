import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

export interface DropdownMenuItem {
  id: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  onSelect: () => void;
  tone?: 'default' | 'accent' | 'danger';
  disabled?: boolean;
}

interface DropdownMenuProps {
  trigger: (isOpen: boolean) => React.ReactNode;
  items: DropdownMenuItem[];
  align?: 'left' | 'right';
  label?: string;
  headerSlot?: React.ReactNode;
}

export const DropdownMenu: React.FC<DropdownMenuProps> = ({
  trigger,
  items,
  align = 'right',
  label = 'Menu',
  headerSlot
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % items.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (prev <= 0 ? items.length - 1 : prev - 1));
      } else if (e.key === 'Enter' && activeIndex >= 0) {
        const selected = items[activeIndex];
        if (selected && !selected.disabled) {
          e.preventDefault();
          selected.onSelect();
          setIsOpen(false);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, items, activeIndex]);

  return (
    <div ref={containerRef} className="relative inline-block">
      <div
        role="button"
        tabIndex={0}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={label}
        onClick={() => {
          setIsOpen((prev) => !prev);
          setActiveIndex(-1);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setIsOpen((prev) => !prev);
          }
        }}
        className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00] rounded-full"
      >
        {trigger(isOpen)}
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="menu"
            aria-label={label}
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.96, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.97, y: -4 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: align === 'right' ? 'top right' : 'top left' }}
            className={`absolute ${
              align === 'right' ? 'right-0' : 'left-0'
            } mt-2 w-64 rounded-2xl bg-[#16161A] border border-white/10 shadow-2xl shadow-black/60 py-1.5 z-50 overflow-hidden`}
          >
            {headerSlot && (
              <div className="px-3.5 py-2.5 border-b border-white/[0.07]">
                {headerSlot}
              </div>
            )}
            <div className="p-1.5 space-y-0.5">
              {items.map((item, idx) => {
                const isFocused = idx === activeIndex;
                const toneClass =
                  item.tone === 'danger'
                    ? 'text-red-400 hover:bg-red-500/10'
                    : item.tone === 'accent'
                    ? 'text-[#FF7A00] hover:bg-[#FF7A00]/10'
                    : 'text-gray-200 hover:bg-white/[0.06]';

                return (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitem"
                    disabled={item.disabled}
                    onClick={() => {
                      item.onSelect();
                      setIsOpen(false);
                    }}
                    className={`w-full flex items-start gap-2.5 px-3 py-2 rounded-xl text-left transition-colors nr-btn-press ${toneClass} ${
                      isFocused ? 'bg-white/[0.08]' : ''
                    } ${item.disabled ? 'opacity-40 cursor-not-allowed' : ''}`}
                  >
                    {item.icon && <span className="mt-0.5 shrink-0">{item.icon}</span>}
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-semibold truncate">{item.label}</span>
                      {item.description && (
                        <span className="block text-[10px] text-gray-400 truncate mt-0.5">
                          {item.description}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
