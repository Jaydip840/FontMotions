import React, { useState, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Check, Search, X } from 'lucide-react';

export interface DropdownOption {
  value: string;
  label: string;
  sublabel?: string;
  icon?: React.ReactNode;
}

interface CustomDropdownProps {
  options: DropdownOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  labelPrefix?: string;
  className?: string;
  alignRight?: boolean;
  searchable?: boolean;
  searchPlaceholder?: string;
  itemLabel?: string;
}

export const CustomDropdown: React.FC<CustomDropdownProps> = ({
  options,
  value,
  onChange,
  placeholder = 'Select option...',
  labelPrefix,
  className = '',
  alignRight: forceAlignRight,
  searchable,
  searchPlaceholder = 'Search...',
  itemLabel = 'items',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isRightAligned, setIsRightAligned] = useState(false);
  const [displayLimit, setDisplayLimit] = useState(150);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selectedOption = options.find(opt => opt.value === value) || options[0];

  // Auto-enable search when options list is large (> 10 items) unless explicitly disabled
  const isSearchEnabled = searchable !== undefined ? searchable : options.length > 10;

  // Filter options based on search query
  const filteredOptions = useMemo(() => {
    if (!searchQuery.trim()) return options;
    const q = searchQuery.toLowerCase();
    return options.filter(
      opt => opt.label.toLowerCase().includes(q) || (opt.sublabel && opt.sublabel.toLowerCase().includes(q))
    );
  }, [options, searchQuery]);

  // Dynamic visible options based on scroll / limit
  const visibleOptions = useMemo(() => {
    return filteredOptions.slice(0, displayLimit);
  }, [filteredOptions, displayLimit]);

  // Reset display limit when search query changes or dropdown opens
  useEffect(() => {
    setDisplayLimit(150);
  }, [searchQuery, isOpen]);

  // Handle scroll to load more options seamlessly
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.currentTarget;
    if (target.scrollHeight - target.scrollTop - target.clientHeight < 100) {
      if (displayLimit < filteredOptions.length) {
        setDisplayLimit(prev => Math.min(filteredOptions.length, prev + 150));
      }
    }
  };

  // Focus search input when dropdown opens
  useEffect(() => {
    if (isOpen && isSearchEnabled) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    } else {
      setSearchQuery('');
    }
  }, [isOpen, isSearchEnabled]);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Smart Viewport Alignment Detection: Prevent popover from overflowing screen right edge
  useEffect(() => {
    if (isOpen && dropdownRef.current) {
      const rect = dropdownRef.current.getBoundingClientRect();
      const distanceToRightEdge = window.innerWidth - rect.left;
      if (distanceToRightEdge < 240 || forceAlignRight) {
        setIsRightAligned(true);
      } else {
        setIsRightAligned(false);
      }
    }
  }, [isOpen, forceAlignRight]);

  const isFullWidth = className.includes('w-full');

  return (
    <div 
      ref={dropdownRef} 
      className={`relative ${isFullWidth ? 'w-full block' : 'inline-block'} ${isOpen ? 'z-50' : 'z-10'} ${className}`}
    >
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(prev => !prev)}
        className="w-full min-h-[42px] sm:min-h-[40px] flex items-center justify-between gap-2 px-3.5 py-2.5 sm:py-2 rounded-xl bg-slate-950/95 hover:bg-slate-900 border border-slate-700/60 hover:border-slate-600 text-xs font-mono text-slate-200 transition-colors duration-150 active:scale-[0.99] select-none shadow-sm cursor-pointer"
      >
        <div className="flex items-center gap-2 truncate">
          {selectedOption?.icon && (
            <span className="text-red-400 shrink-0">{selectedOption.icon}</span>
          )}
          {labelPrefix && (
            <span className="text-slate-400 text-[11px] font-semibold">{labelPrefix}</span>
          )}
          <span className="text-white font-bold truncate">
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          {selectedOption?.sublabel && (
            <span className="text-slate-400 text-[10px] hidden sm:inline truncate">
              {selectedOption.sublabel}
            </span>
          )}
        </div>

        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-red-400' : ''
          }`}
        />
      </button>

      {/* Animated Dropdown Menu Popover - Smart Screen Alignment */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className={`absolute top-full mt-1.5 w-full min-w-[240px] max-w-[calc(100vw-2rem)] rounded-xl bg-slate-950 border border-slate-700/80 shadow-[0_18px_45px_rgba(0,0,0,0.92)] p-1.5 z-50 flex flex-col ${
              isRightAligned ? 'right-0 left-auto' : 'left-0 right-auto'
            }`}
          >
            {/* Search Input for fast lookup */}
            {isSearchEnabled && (
              <div className="p-1.5 pb-2 border-b border-slate-800">
                <div className="relative flex items-center">
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 pointer-events-none" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={searchPlaceholder}
                    className="w-full pl-8 pr-7 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-500/60 font-mono"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2 text-slate-500 hover:text-white p-0.5"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Options List with Infinite Scroll */}
            <div 
              onScroll={handleScroll}
              className="max-h-[420px] overflow-y-auto py-1 space-y-0.5 scrollbar-thin scrollbar-thumb-slate-800"
            >
              {visibleOptions.length > 0 ? (
                <>
                  {visibleOptions.map((option) => {
                    const isSelected = option.value === value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => {
                          onChange(option.value);
                          setIsOpen(false);
                          setSearchQuery('');
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-mono text-left transition-all duration-150 ${
                          isSelected
                            ? 'bg-red-600/20 text-red-300 font-bold border border-red-500/40'
                            : 'bg-slate-950 text-slate-300 hover:bg-slate-900 hover:text-white'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate pr-2">
                          {option.icon}
                          <span className="truncate">{option.label}</span>
                          {option.sublabel && (
                            <span className="text-[10px] text-slate-500 font-sans truncate">
                              ({option.sublabel})
                            </span>
                          )}
                        </div>
                        {isSelected && <Check className="w-3.5 h-3.5 text-red-400 shrink-0" />}
                      </button>
                    );
                  })}

                  {filteredOptions.length > visibleOptions.length && (
                    <button
                      type="button"
                      onClick={() => setDisplayLimit(filteredOptions.length)}
                      className="w-full py-1.5 px-3 bg-slate-900 hover:bg-slate-850 text-red-400 font-semibold text-[11px] rounded-lg border border-slate-800 text-center transition-all mt-1 font-mono"
                    >
                      Load all remaining ({filteredOptions.length - visibleOptions.length}) {itemLabel}
                    </button>
                  )}
                </>
              ) : (
                <div className="py-4 text-center text-xs text-slate-500 font-mono">
                  No matching options
                </div>
              )}
            </div>

            {/* Live Count Indicator */}
            {filteredOptions.length > 0 && (
              <div className="pt-1.5 px-2 pb-0.5 border-t border-slate-800 text-[10px] text-slate-400 font-mono flex items-center justify-between">
                <span>Showing <strong className="text-white">{visibleOptions.length}</strong> of <strong className="text-red-400">{filteredOptions.length}</strong> {itemLabel}</span>
                {filteredOptions.length > visibleOptions.length && (
                  <button 
                    type="button" 
                    onClick={() => setDisplayLimit(filteredOptions.length)}
                    className="text-red-400 hover:text-red-300 font-bold hover:underline"
                  >
                    Load All
                  </button>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
