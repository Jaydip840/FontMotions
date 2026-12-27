import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { StudioSettings } from '../types/font';
import { 
  Type, Sliders, AlignLeft, AlignCenter, AlignRight, 
  RefreshCw, Layers, Sparkles, Palette, Maximize2, MoveHorizontal, MoveVertical
} from 'lucide-react';

interface TopWriteAreaProps {
  settings: StudioSettings;
  onChange: (newSettings: Partial<StudioSettings>) => void;
}

const PRESET_TEXTS = [
  "Avengers",
  "Iron Man",
  "Spider-Man",
  "Captain America",
  "Doctor Strange",
  "Black Panther",
  "Thor Odinson",
  "Wolverine",
  "Deadpool",
  "Incredible Hulk",
  "Scarlet Witch",
  "Guardians Of The Galaxy"
];

const COLOR_PRESETS = [
  { name: 'Pure White', color: '#ffffff' },
  { name: 'Marvel Red', color: '#ef4444' },
  { name: 'Flame Gold', color: '#fbbf24' },
  { name: 'Electric Rose', color: '#f472b6' },
  { name: 'Neon Cyan', color: '#06b6d4' },
  { name: 'Mint Emerald', color: '#34d399' },
];

export const TopWriteArea: React.FC<TopWriteAreaProps> = ({ settings, onChange }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const resetSettings = () => {
    onChange({
      text: "FontMotion",
      size: 48,
      letterSpacing: 0,
      lineHeight: 1.2,
      weight: 400,
      textTransform: 'capitalize',
      textAlign: 'center',
      textColor: '#ffffff',
      glowEffect: true
    });
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      id="top-write-area"
      className="w-full px-4 sm:px-6 lg:px-[2cm] pt-6 pb-2 gpu-smooth"
    >
      <div className="rounded-2xl border border-slate-700/50 shadow-2xl relative overflow-hidden bg-slate-950/95">
        
        {/* Top Solid Red Accent Bar */}
        <div className="h-1 w-full bg-red-600" />

        <div className="p-3.5 sm:p-6 space-y-4">
          
          {/* Header Controls Bar - Fully Responsive Mobile Layout */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800/80">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-red-600 p-[1.5px] shadow-md shadow-red-600/30 shrink-0">
                <div className="w-full h-full bg-slate-950 rounded-[9px] flex items-center justify-center">
                  <Type className="w-4 h-4 text-red-500" />
                </div>
              </div>

              <div>
                <h2 className="text-xs font-extrabold text-white uppercase tracking-wider font-mono flex flex-wrap items-center gap-1.5">
                  Test Any Font Live
                  <span className="px-2 py-0.5 rounded-md text-[9px] font-extrabold bg-red-500/10 text-red-400 border border-red-500/20">
                    REAL-TIME PREVIEW
                  </span>
                </h2>
                <p className="text-[11px] text-slate-400 font-sans leading-tight mt-0.5">Type your text below to see how all 1,900+ fonts look in real time</p>
              </div>
            </div>

            {/* Action Buttons (2 equal columns grid on mobile, inline-flex on desktop) */}
            <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 w-full sm:w-auto pt-1 sm:pt-0">
              <button
                onClick={resetSettings}
                className="w-full sm:w-auto px-3.5 py-2 sm:py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 hover:text-white hover:border-slate-700 flex items-center justify-center gap-1.5 transition-all shadow-sm font-medium active:scale-95 whitespace-nowrap"
              >
                <RefreshCw className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>Reset Text</span>
              </button>

              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="w-full sm:w-auto px-3.5 py-2 sm:py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 hover:text-white hover:border-red-500/40 flex items-center justify-center gap-1.5 transition-all shadow-sm font-medium active:scale-95 whitespace-nowrap"
              >
                <Sliders className="w-3.5 h-3.5 text-red-500 shrink-0" />
                <span>{isExpanded ? 'Hide Settings' : 'Show Settings'}</span>
              </button>
            </div>
          </div>

          {/* Live Text Input & Presets Container */}
          <div className="space-y-3">
            
            {/* Live Text Input Box - Responsive Font Sizing & Centering */}
            <div className="relative rounded-2xl bg-slate-950/90 border border-slate-800/90 px-3.5 sm:px-4 py-3 sm:py-3.5 shadow-inner focus-within:border-red-500/60 focus-within:ring-1 focus-within:ring-red-500/60 transition-all flex items-center justify-center">
              <input
                type="text"
                value={settings.text}
                onChange={(e) => onChange({ text: e.target.value })}
                placeholder="Type custom text to test all fonts..."
                className="w-full bg-transparent text-lg sm:text-2xl md:text-3xl font-sans font-bold focus:outline-none transition-all leading-normal"
                style={{
                  color: settings.textColor || '#ffffff',
                  textAlign: settings.textAlign || 'center',
                  textShadow: settings.glowEffect ? `0 0 14px ${settings.textColor || '#ef4444'}` : 'none'
                }}
              />
            </div>

            {/* Marvel Hero Presets Scrollable Bar */}
            <div className="flex items-center gap-2 pt-1">
              <span className="text-[11px] font-mono font-bold text-slate-400 shrink-0 flex items-center gap-1">
                <Layers className="w-3.5 h-3.5 text-red-500" /> Presets:
              </span>

              {/* Horizontal Scrollable Row */}
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-1 w-full">
                {PRESET_TEXTS.map((presetText, idx) => {
                  const isActive = settings.text === presetText;
                  return (
                    <button
                      key={idx}
                      onClick={() => onChange({ text: presetText })}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-semibold whitespace-nowrap transition-all duration-200 active:scale-95 shrink-0 ${
                        isActive
                          ? 'bg-red-600 text-white border-red-500 shadow-sm shadow-red-600/30 font-bold'
                          : 'bg-slate-900/90 text-slate-400 hover:text-white border-slate-800 hover:border-slate-700 hover:bg-slate-900'
                      }`}
                    >
                      {presetText}
                    </button>
                  );
                })}
              </div>
            </div>

          </div>

          {/* Sliders & Controls Drawer */}
          <AnimatePresence>
            {isExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                className="overflow-hidden"
              >
                <div className="pt-4 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                  
                  {/* Card 1: Font Size Scale */}
                  <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-3 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-center text-xs mb-2">
                        <span className="text-slate-200 font-bold flex items-center gap-1.5 font-mono">
                          <Maximize2 className="w-3.5 h-3.5 text-red-500" /> Font Size
                        </span>
                        <span className="font-mono text-red-400 font-bold px-2 py-0.5 rounded-md bg-slate-950 border border-slate-800 text-xs">
                          {settings.size}px
                        </span>
                      </div>
                      <input
                        type="range"
                        min="14"
                        max="120"
                        value={settings.size}
                        onChange={(e) => onChange({ size: Number(e.target.value) })}
                        className="w-full cursor-pointer"
                      />
                    </div>

                    <div className="grid grid-cols-4 gap-1 pt-1">
                      {[20, 36, 60, 96].map((s) => (
                        <button
                          key={s}
                          onClick={() => onChange({ size: s })}
                          className={`py-1 rounded-lg text-[10px] font-mono font-bold transition-all active:scale-95 text-center ${
                            settings.size === s
                              ? 'bg-red-600 text-white shadow-sm shadow-red-600/30'
                              : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800 hover:border-slate-700'
                          }`}
                        >
                          {s}px
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Card 2: Spacing & Line Height */}
                  <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-3 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-center text-xs mb-1.5">
                        <span className="text-slate-200 font-bold flex items-center gap-1.5 font-mono">
                          <MoveHorizontal className="w-3.5 h-3.5 text-amber-400" /> Letter Spacing
                        </span>
                        <span className="font-mono text-amber-400 font-bold px-2 py-0.5 rounded-md bg-slate-950 border border-slate-800 text-xs">
                          {settings.letterSpacing}px
                        </span>
                      </div>
                      <input
                        type="range"
                        min="-3"
                        max="20"
                        value={settings.letterSpacing}
                        onChange={(e) => onChange({ letterSpacing: Number(e.target.value) })}
                        className="w-full cursor-pointer"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between items-center text-xs mb-1.5">
                        <span className="text-slate-200 font-bold flex items-center gap-1.5 font-mono">
                          <MoveVertical className="w-3.5 h-3.5 text-amber-400" /> Line Height
                        </span>
                        <span className="font-mono text-amber-400 font-bold px-2 py-0.5 rounded-md bg-slate-950 border border-slate-800 text-xs">
                          {settings.lineHeight}
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0.8"
                        max="2.5"
                        step="0.1"
                        value={settings.lineHeight}
                        onChange={(e) => onChange({ lineHeight: Number(e.target.value) })}
                        className="w-full cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* Card 3: Formatting & Alignment */}
                  <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-3 flex flex-col justify-between">
                    <div>
                      <span className="text-slate-200 font-bold text-xs block mb-1.5 font-mono">Text Transform</span>
                      <div className="grid grid-cols-3 gap-1 p-1 bg-slate-950 rounded-xl border border-slate-800">
                        {[
                          { id: 'capitalize', label: 'Capitalize' },
                          { id: 'uppercase', label: 'UPPERCASE' },
                          { id: 'lowercase', label: 'lowercase' }
                        ].map((item) => {
                          const isActive = settings.textTransform === item.id;
                          return (
                            <button
                              key={item.id}
                              onClick={() => onChange({ textTransform: item.id as StudioSettings['textTransform'] })}
                              className={`py-1.5 px-1 rounded-lg text-[11px] font-sans font-bold transition-all duration-150 active:scale-95 text-center truncate ${
                                isActive
                                  ? 'bg-red-600 text-white shadow-sm shadow-red-600/30'
                                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
                              }`}
                              title={`Apply ${item.label} text transform`}
                            >
                              {item.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <span className="text-slate-200 font-bold text-xs block mb-1.5 font-mono">Alignment</span>
                      <div className="grid grid-cols-3 gap-1 p-1 bg-slate-950 rounded-xl border border-slate-800">
                        <button
                          onClick={() => onChange({ textAlign: 'left' })}
                          className={`py-1.5 flex justify-center rounded-lg transition-all active:scale-95 ${
                            settings.textAlign === 'left' ? 'bg-red-600 text-white font-bold shadow-sm' : 'text-slate-400 hover:text-white hover:bg-slate-900'
                          }`}
                          title="Align Left"
                        >
                          <AlignLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onChange({ textAlign: 'center' })}
                          className={`py-1.5 flex justify-center rounded-lg transition-all active:scale-95 ${
                            settings.textAlign === 'center' ? 'bg-red-600 text-white font-bold shadow-sm' : 'text-slate-400 hover:text-white hover:bg-slate-900'
                          }`}
                          title="Align Center"
                        >
                          <AlignCenter className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onChange({ textAlign: 'right' })}
                          className={`py-1.5 flex justify-center rounded-lg transition-all active:scale-95 ${
                            settings.textAlign === 'right' ? 'bg-red-600 text-white font-bold shadow-sm' : 'text-slate-400 hover:text-white hover:bg-slate-900'
                          }`}
                          title="Align Right"
                        >
                          <AlignRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Card 4: Colors & Glow Effects */}
                  <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-3 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-xs mb-2">
                        <span className="text-slate-200 font-bold flex items-center gap-1.5 font-mono">
                          <Palette className="w-3.5 h-3.5 text-red-500" /> Text Color
                        </span>
                        {settings.glowEffect && (
                          <span className="text-[10px] text-red-400 font-bold flex items-center gap-0.5 font-mono">
                            <Sparkles className="w-3 h-3 text-red-500 animate-pulse" /> GLOW ON
                          </span>
                        )}
                      </div>

                      {/* Color Swatch Circles */}
                      <div className="grid grid-cols-6 gap-1.5">
                        {COLOR_PRESETS.map((item, idx) => (
                          <button
                            key={idx}
                            onClick={() => onChange({ textColor: item.color })}
                            className="h-7 rounded-lg border border-slate-800 relative flex items-center justify-center shadow-sm transition-transform active:scale-90 hover:scale-105"
                            style={{ backgroundColor: item.color }}
                            title={item.name}
                          >
                            {settings.textColor === item.color && (
                              <div className="w-2.5 h-2.5 bg-slate-950 rounded-full" />
                            )}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Glow Effect Toggle Button */}
                    <button
                      onClick={() => onChange({ glowEffect: !settings.glowEffect })}
                      className={`w-full py-2 rounded-xl text-xs font-bold font-mono flex items-center justify-center gap-2 border transition-all active:scale-95 ${
                        settings.glowEffect
                          ? 'bg-red-600 text-white border-red-500 shadow-md shadow-red-600/30'
                          : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white hover:border-slate-700'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5 text-red-400" />
                      <span>{settings.glowEffect ? 'Disable Neon Glow' : 'Enable Neon Glow'}</span>
                    </button>
                  </div>

                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>

      </div>
    </motion.div>
  );
};
