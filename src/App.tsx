import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import fontsCatalogData from './data/fontsCatalog.json';
import { FontItem, StudioSettings, SPAView, AEDimensionFilter, ColorsTabFilter } from './types/font';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
// import { TopWriteArea } from './components/TopWriteArea';
import { PremiumLogoMarquee } from './components/PremiumLogoMarquee';
import { PremiumFontsSection } from './components/PremiumFontsSection';
import { CategoryFilter } from './components/CategoryFilter';
import { FontCard } from './components/FontCard';
import { FavoritesModal } from './components/FavoritesModal';
import { GlyphModal } from './components/GlyphModal';
import { AEAnimationsPage } from './components/AEAnimationsPage';
import { ColorsPage } from './components/ColorsPage';
import { AboutPage } from './components/AboutPage';
import { FAQPage } from './components/FAQPage';
import { PolicyPage } from './components/PolicyPage';
import { Footer } from './components/Footer';
import { ScrollNavigationButtons } from './components/ScrollNavigationButtons';
import { AnimatedBackground } from './components/AnimatedBackground';
import { PagePreloader } from './components/PagePreloader';
import { Type, Crown, ArrowLeft, ArrowRight, FolderOpen, CornerDownRight, Download, Loader2, Check } from 'lucide-react';
import { downloadFontFamilyZip } from './utils/zipDownload';

const fontsCatalog = fontsCatalogData as FontItem[];
const TARGET_FONTS_PER_PAGE = 32;

export const App: React.FC = () => {
  // Navigation View State (Defaults to Catalog)
  const [currentView, setCurrentView] = useState<SPAView>('catalog');
  const [aeDimensionFilter, setAeDimensionFilter] = useState<AEDimensionFilter>('all');
  const [colorsTab, setColorsTab] = useState<ColorsTabFilter>('all');

  // Interactive Studio Settings (Customize bar commented out; default text locked to "FontMotion")
  const [studioSettings] = useState<StudioSettings>({
    text: 'FontMotion',
    size: 48,
    letterSpacing: 0,
    lineHeight: 1.2,
    weight: 400,
    textTransform: 'none',
    textAlign: 'center',
    textColor: '#ffffff',
    backgroundColor: '#020617',
    glowEffect: false,
  });

  // Filter & Layout States
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>('All');
  const [selectedFormat, setSelectedFormat] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('name-asc');
  const [layoutMode, setLayoutMode] = useState<'grid' | 'compact'>('compact');

  // Pagination State
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Favorites State (Persisted in LocalStorage)
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('fontmotions_favorites') || localStorage.getItem('kernly_favorites');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Modals / Drawers State
  const [showFavoritesModal, setShowFavoritesModal] = useState(false);
  const [inspectingFont, setInspectingFont] = useState<FontItem | null>(null);

  // Font Family ZIP Download State
  const [zipDownloadingKey, setZipDownloadingKey] = useState<string | null>(null);
  const [zipProgress, setZipProgress] = useState<{ done: number; total: number }>({ done: 0, total: 0 });
  const [zipDoneKey, setZipDoneKey] = useState<string | null>(null);

  const handleDownloadFamily = async (key: string, label: string, fonts: FontItem[]) => {
    if (!fonts.length || zipDownloadingKey) return;
    try {
      setZipDownloadingKey(key);
      setZipDoneKey(null);
      setZipProgress({ done: 0, total: fonts.length });
      await downloadFontFamilyZip(label, fonts, (done, total) => {
        setZipProgress({ done, total });
      });
      setZipDoneKey(key);
      setTimeout(() => {
        setZipDoneKey((prev) => (prev === key ? null : prev));
      }, 2200);
    } catch (err) {
      console.error('Failed to download font family zip:', err);
    } finally {
      setZipDownloadingKey(null);
    }
  };

  // Global copy protection: block manual copy/cut/context menu except on inputs & copyable code blocks
  useEffect(() => {
    const isCopyableTarget = (target: EventTarget | null): boolean => {
      if (!(target instanceof Element)) return false;
      return Boolean(
        target.closest('input, textarea, [contenteditable="true"], pre, .allow-copy')
      );
    };

    const handleCopyOrCut = (e: ClipboardEvent) => {
      if (!isCopyableTarget(e.target)) {
        e.preventDefault();
      }
    };

    const handleContextMenu = (e: MouseEvent) => {
      if (!isCopyableTarget(e.target)) {
        e.preventDefault();
      }
    };

    document.addEventListener('copy', handleCopyOrCut);
    document.addEventListener('cut', handleCopyOrCut);
    document.addEventListener('contextmenu', handleContextMenu);

    return () => {
      document.removeEventListener('copy', handleCopyOrCut);
      document.removeEventListener('cut', handleCopyOrCut);
      document.removeEventListener('contextmenu', handleContextMenu);
    };
  }, []);

  // Smooth scroll directly to the search & category filter bar when changing pagination pages
  const scrollToSearchBar = () => {
    const el = document.getElementById('category-filter-section');
    if (el) {
      const navOffset = 70; // 64px header height + padding
      const targetY = el.getBoundingClientRect().top + window.pageYOffset - navOffset;
      window.scrollTo({ top: Math.max(0, targetY), behavior: 'smooth' });
    }
  };

  const scrollToCatalog = () => {
    const el = document.getElementById('category-filter-section') || document.getElementById('catalog-section');
    if (el) {
      const navOffset = 70; // 64px header height + padding
      const targetY = el.getBoundingClientRect().top + window.pageYOffset - navOffset;
      window.scrollTo({ top: Math.max(0, targetY), behavior: 'smooth' });
    }
  };

  const scrollToStudio = () => {
    const el = document.getElementById('top-write-area') || document.getElementById('category-filter-section');
    if (el) {
      const navOffset = 64;
      const targetY = el.getBoundingClientRect().top + window.pageYOffset - navOffset;
      window.scrollTo({ top: Math.max(0, targetY), behavior: 'smooth' });
    }
  };

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    setTimeout(scrollToSearchBar, 40);
  };

  // Smooth scroll to top ONLY when switching main views
  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  }, [currentView]);

  // Save favorites to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('fontmotions_favorites', JSON.stringify(favorites));
    } catch (e) {
      console.error('Failed to save favorites', e);
    }
  }, [favorites]);

  // Compute Categories with font counts & sub-category counts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    const subSets: Record<string, Set<string>> = {};
    fontsCatalog.forEach(f => {
      counts[f.category] = (counts[f.category] || 0) + 1;
      if (f.subCategory) {
        if (!subSets[f.category]) subSets[f.category] = new Set();
        subSets[f.category].add(f.subCategory);
      }
    });

    return Object.keys(counts).map(cat => ({
      name: cat,
      count: counts[cat],
      subCount: subSets[cat]?.size || 0,
    }));
  }, []);

  // Compute sub-categories available inside the currently selected category
  const availableSubCategories = useMemo(() => {
    if (selectedCategory === 'All') return [];
    const counts: Record<string, number> = {};
    fontsCatalog.forEach(f => {
      if (f.category === selectedCategory && f.subCategory) {
        counts[f.subCategory] = (counts[f.subCategory] || 0) + 1;
      }
    });
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => {
        // Put the core category name (e.g. "Gobold") first, then alphabetical
        if (a.name === selectedCategory) return -1;
        if (b.name === selectedCategory) return 1;
        return a.name.localeCompare(b.name);
      });
  }, [selectedCategory]);

  // Reset sub-category whenever main category changes
  const handleSelectCategory = (cat: string) => {
    setSelectedCategory(cat);
    setSelectedSubCategory('All');
  };

  const popularCategoryNames = useMemo(() => {
    return [...categoryCounts]
      .sort((a, b) => b.count - a.count)
      .map(c => c.name);
  }, [categoryCounts]);

  // Filter & Sort fonts
  const filteredFonts = useMemo(() => {
    return fontsCatalog.filter(font => {
      // Category filter
      if (selectedCategory !== 'All' && font.category !== selectedCategory) {
        return false;
      }

      // Sub-category filter
      if (selectedSubCategory !== 'All' && font.subCategory !== selectedSubCategory) {
        return false;
      }

      // Format filter
      if (selectedFormat !== 'All' && font.format.toLowerCase() !== selectedFormat.toLowerCase()) {
        return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = font.name.toLowerCase().includes(q);
        const matchCategory = font.category.toLowerCase().includes(q);
        const matchSubCategory = font.subCategory ? font.subCategory.toLowerCase().includes(q) : false;
        const matchTags = font.tags.some(t => t.toLowerCase().includes(q));
        if (!matchName && !matchCategory && !matchSubCategory && !matchTags) return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
      if (sortBy === 'name-desc') return b.name.localeCompare(a.name);
      if (sortBy === 'size-desc') return b.sizeBytes - a.sizeBytes;
      if (sortBy === 'size-asc') return a.sizeBytes - b.sizeBytes;
      return 0;
    });
  }, [selectedCategory, selectedSubCategory, selectedFormat, searchQuery, sortBy]);

  // Group filtered fonts into main category sections, with nested sub-category sections when present
  const categorySections = useMemo(() => {
    const map = new Map<string, FontItem[]>();
    filteredFonts.forEach(font => {
      const existing = map.get(font.category);
      if (existing) {
        existing.push(font);
      } else {
        map.set(font.category, [font]);
      }
    });

    const groups = Array.from(map.entries()).map(([name, fonts]) => {
      const subMap = new Map<string, FontItem[]>();
      let hasSubCats = false;
      fonts.forEach(font => {
        if (font.subCategory) {
          hasSubCats = true;
          const subKey = font.subCategory;
          const list = subMap.get(subKey);
          if (list) list.push(font);
          else subMap.set(subKey, [font]);
        }
      });

      const subSections = hasSubCats
        ? Array.from(subMap.entries())
            .map(([subName, subFonts]) => ({ name: subName, fonts: subFonts }))
            .sort((a, b) => {
              if (a.name === name) return -1;
              if (b.name === name) return 1;
              return a.name.localeCompare(b.name);
            })
        : [];

      return { name, fonts, subSections };
    });

    groups.sort((a, b) => {
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
      if (sortBy === 'name-desc') return b.name.localeCompare(a.name);
      if (sortBy === 'size-desc') {
        const maxA = Math.max(...a.fonts.map(f => f.sizeBytes));
        const maxB = Math.max(...b.fonts.map(f => f.sizeBytes));
        return maxB - maxA || a.name.localeCompare(b.name);
      }
      if (sortBy === 'size-asc') {
        const minA = Math.min(...a.fonts.map(f => f.sizeBytes));
        const minB = Math.min(...b.fonts.map(f => f.sizeBytes));
        return minA - minB || a.name.localeCompare(b.name);
      }
      return 0;
    });

    return groups;
  }, [filteredFonts, sortBy]);

  // Reset to page 1 on filter/search change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, selectedSubCategory, selectedFormat, searchQuery, sortBy]);

  // Paginate by whole category sections (~TARGET_FONTS_PER_PAGE fonts per page)
  const sectionPages = useMemo(() => {
    type CategorySection = (typeof categorySections)[number];
    const pages: CategorySection[][] = [];
    let current: CategorySection[] = [];
    let currentFontCount = 0;

    for (const section of categorySections) {
      if (current.length > 0 && currentFontCount + section.fonts.length > TARGET_FONTS_PER_PAGE) {
        pages.push(current);
        current = [];
        currentFontCount = 0;
      }
      current.push(section);
      currentFontCount += section.fonts.length;
    }

    if (current.length > 0) {
      pages.push(current);
    }

    return pages;
  }, [categorySections]);

  // Pagination for flat "All Categories" grid view (30 fonts per page, 3 per row)
  const flatTotalPages = Math.ceil(filteredFonts.length / TARGET_FONTS_PER_PAGE) || 1;
  const paginatedFlatFonts = useMemo(() => {
    const start = (currentPage - 1) * TARGET_FONTS_PER_PAGE;
    return filteredFonts.slice(start, start + TARGET_FONTS_PER_PAGE);
  }, [filteredFonts, currentPage]);

  const totalPages = selectedCategory === 'All' ? flatTotalPages : sectionPages.length || 1;
  const paginatedSections = sectionPages[currentPage - 1] || [];

  // Helper toggle functions
  const toggleFavorite = (fontId: string) => {
    setFavorites(prev =>
      prev.includes(fontId) ? prev.filter(id => id !== fontId) : [...prev, fontId]
    );
  };

  // const handleUpdateStudioSettings = (newSettings: Partial<StudioSettings>) => {
  //   setStudioSettings(prev => ({ ...prev, ...newSettings }));
  // };

  const favoriteFonts = useMemo(() => {
    return fontsCatalog.filter(f => favorites.includes(f.id));
  }, [favorites]);

  // Check if any modal or drawer is currently active
  const isModalOpen = Boolean(inspectingFont) || showFavoritesModal;

  // Lock background body scroll when any modal or drawer is open
  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isModalOpen]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col relative selection:bg-red-600 selection:text-white">

      {/* Smooth Page Reload Preloader Animation */}
      <PagePreloader />

      {/* Dynamic Background Graphics */}
      <AnimatedBackground />

      {/* Header Navigation */}
      <Header
        currentView={currentView}
        onViewChange={(view) => {
          if (view === 'catalog') {
            handleSelectCategory('All');
            setSearchQuery('');
          }
          setCurrentView(view);
        }}
        aeDimensionFilter={aeDimensionFilter}
        onSelectAEDimension={(dim) => {
          setAeDimensionFilter(dim);
          setCurrentView('animations');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        colorsTab={colorsTab}
        onSelectColorsTab={(tab) => {
          setColorsTab(tab);
          setCurrentView('colors');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        fontCount={fontsCatalog.length}
        favoriteCount={favorites.length}
        onOpenFavorites={() => setShowFavoritesModal(true)}
      />

      {/* Main View Router with Smooth Transitions (pt-16 clears the fixed curved header) */}
      <main className="flex-1 z-10 pt-16 pb-16">
        <motion.div
          key={currentView}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="w-full"
        >
            {currentView === 'catalog' && (
              <>
                {/* Cinematic Samurai & Dragon Hero Landing Section */}
                <HeroSection
                  totalFonts={fontsCatalog.length}
                  categoriesCount={categoryCounts.length}
                  onExploreCatalog={scrollToCatalog}
                  onOpenStudio={scrollToStudio}
                  onSearch={(q) => {
                    setSearchQuery(q);
                    setTimeout(scrollToCatalog, 60);
                  }}
                  onSelectCategory={(cat) => {
                    handleSelectCategory(cat);
                    setTimeout(scrollToCatalog, 60);
                  }}
                  popularCategories={popularCategoryNames}
                />

                {/* Top Interactive Write Test Area (commented out per user request — uncomment to restore)
                <motion.div
                  initial={{ opacity: 0, y: 35 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                >
                  <TopWriteArea
                    settings={studioSettings}
                    onChange={handleUpdateStudioSettings}
                  />
                </motion.div>
                */}

                {/* Seamless Looping Headline Strip — Clickable button below opens dedicated Premium Fonts page */}
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                  className="pt-6 sm:pt-8 space-y-3"
                >
                  <PremiumLogoMarquee />

                  {/* Clean Button Below Marquee to Open Dedicated Premium Fonts Section */}
                  <div className="w-full px-4 sm:px-6 lg:px-[2cm] flex justify-center">
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentView('premium');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="group h-10 sm:h-11 px-5 rounded-xl bg-slate-950/95 hover:bg-slate-900 border border-slate-800 hover:border-[#D4FF33]/50 text-xs sm:text-[13px] font-bold text-slate-100 hover:text-white inline-flex items-center gap-2.5 transition-colors shadow-lg cursor-pointer"
                    >
                      <Crown className="w-4 h-4 text-[#D4FF33] shrink-0" />
                      <span>Explore Premium Fonts</span>
                      <span className="px-1.5 py-0.5 rounded-md bg-slate-900 border border-slate-700/80 text-[10px] font-mono text-[#FACC15]">
                        34
                      </span>
                      <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#D4FF33] group-hover:translate-x-0.5 transition-all shrink-0" />
                    </button>
                  </div>
                </motion.div>

                {/* Filter Bar with Slide-Up Transition */}
                <motion.div
                  initial={{ opacity: 0, y: 35 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
                >
                  <CategoryFilter
                    categories={categoryCounts}
                    selectedCategory={selectedCategory}
                    onSelectCategory={handleSelectCategory}
                    subCategories={availableSubCategories}
                    selectedSubCategory={selectedSubCategory}
                    onSelectSubCategory={setSelectedSubCategory}
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    selectedFormat={selectedFormat}
                    onFormatChange={setSelectedFormat}
                    sortBy={sortBy}
                    onSortChange={setSortBy}
                    favoritesCount={favorites.length}
                    totalFilteredCount={filteredFonts.length}
                    layoutMode={layoutMode}
                    onLayoutModeChange={setLayoutMode}
                    onDownloadSelectedFamily={() => {
                      const label = selectedSubCategory !== 'All' ? selectedSubCategory : selectedCategory;
                      handleDownloadFamily(`toolbar:${label}`, label, filteredFonts);
                    }}
                    selectedDownloadBusy={
                      zipDownloadingKey === `toolbar:${selectedSubCategory !== 'All' ? selectedSubCategory : selectedCategory}`
                    }
                    selectedDownloadDone={
                      zipDoneKey === `toolbar:${selectedSubCategory !== 'All' ? selectedSubCategory : selectedCategory}`
                    }
                    selectedDownloadProgressText={
                      zipDownloadingKey === `toolbar:${selectedSubCategory !== 'All' ? selectedSubCategory : selectedCategory}`
                        ? `${zipProgress.done}/${zipProgress.total}`
                        : undefined
                    }
                  />
                </motion.div>

                {/* Grouped Font Category Sections */}
                <motion.div
                  id="catalog-section"
                  initial={{ opacity: 0, y: 35 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className="w-full px-4 sm:px-6 lg:px-[2cm] py-4 space-y-8"
                >
                  {selectedCategory === 'All' ? (
                    /* Clean flat grid/list when viewing All Categories — no lonely 1-font boxes */
                    paginatedFlatFonts.length > 0 ? (
                      <div
                        className={
                          layoutMode === 'grid'
                            ? "grid grid-cols-1 xl:grid-cols-2 gap-3"
                            : "flex flex-col gap-2"
                        }
                      >
                        {paginatedFlatFonts.map(font => (
                          <FontCard
                            key={font.id}
                            font={font}
                            settings={studioSettings}
                            isFavorite={favorites.includes(font.id)}
                            onToggleFavorite={() => toggleFavorite(font.id)}
                            onOpenGlyphs={(f) => setInspectingFont(f)}
                            layoutMode={layoutMode}
                          />
                        ))}
                      </div>
                    ) : (
                      /* No Results Placeholder */
                      <div className="text-center py-20 bg-slate-900/50 rounded-3xl border border-slate-800 my-8">
                        <div className="w-16 h-16 rounded-2xl bg-red-600/10 text-red-400 flex items-center justify-center mx-auto mb-4 border border-red-500/20">
                          <Type className="w-8 h-8" />
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">No fonts found</h3>
                        <p className="text-slate-400 text-sm max-w-md mx-auto mb-6">
                          No fonts matched your search or category filter. Try clearing filters or searching for another keyword.
                        </p>
                        <button
                          onClick={() => {
                            handleSelectCategory('All');
                            setSelectedFormat('All');
                            setSearchQuery('');
                          }}
                          className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold text-xs transition-colors duration-200 shadow-lg shadow-red-600/25"
                        >
                          Reset All Filters
                        </button>
                      </div>
                    )
                  ) : paginatedSections.length > 0 ? (
                    <div className="space-y-8">
                      {paginatedSections.map((section) => {
                        const showSubBreakdown = section.subSections.length >= 2 || (selectedCategory === section.name && availableSubCategories.length >= 2);
                        return (
                        <section
                          key={section.name}
                          className="rounded-3xl p-4 sm:p-5 border border-slate-800/80 bg-slate-950/95 shadow-xl space-y-5"
                        >
                          {/* Main Category Section Header */}
                          <div className="space-y-3 pb-3 border-b border-slate-800/80">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className="w-8 h-8 rounded-xl bg-red-600/15 border border-red-500/30 text-red-400 flex items-center justify-center shrink-0">
                                  <FolderOpen className="w-4 h-4" />
                                </div>
                                <h2 className="text-base sm:text-lg font-extrabold text-white font-mono truncate">
                                  {section.name}
                                </h2>
                                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-red-600/15 text-red-300 border border-red-500/30 whitespace-nowrap">
                                  {section.fonts.length} {section.fonts.length === 1 ? 'font' : 'fonts'}
                                </span>
                                {showSubBreakdown && (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-slate-900/80 text-slate-300 border border-slate-700/70 whitespace-nowrap">
                                    {(selectedCategory === section.name ? availableSubCategories : section.subSections).length} sub-categories
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                {section.fonts.length >= 2 && (
                                  <button
                                    type="button"
                                    disabled={zipDownloadingKey !== null}
                                    onClick={() =>
                                      handleDownloadFamily(
                                        `cat:${section.name}`,
                                        section.name,
                                        selectedCategory === section.name && selectedSubCategory !== 'All'
                                          ? section.fonts
                                          : fontsCatalog.filter(f => f.category === section.name)
                                      )
                                    }
                                    className="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-60 text-white text-[11px] font-bold font-mono transition-all duration-200 active:scale-95 shadow-md shadow-red-600/20 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                                    title={`Download ${section.name} font family as ZIP`}
                                  >
                                    {zipDownloadingKey === `cat:${section.name}` ? (
                                      <>
                                        <Loader2 className="w-3 h-3 animate-spin shrink-0" />
                                        <span>{zipProgress.done}/{zipProgress.total}</span>
                                      </>
                                    ) : zipDoneKey === `cat:${section.name}` ? (
                                      <>
                                        <Check className="w-3 h-3 shrink-0" />
                                        <span>Saved!</span>
                                      </>
                                    ) : (
                                      <>
                                        <Download className="w-3 h-3 shrink-0" />
                                        <span>
                                          Download Family ({selectedCategory === section.name && selectedSubCategory !== 'All' ? section.fonts.length : fontsCatalog.filter(f => f.category === section.name).length})
                                        </span>
                                      </>
                                    )}
                                  </button>
                                )}

                                {selectedCategory === 'All' ? (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      handleSelectCategory(section.name);
                                      setTimeout(scrollToSearchBar, 40);
                                    }}
                                    className="px-3 py-1.5 rounded-xl bg-slate-900/70 hover:bg-red-600/20 border border-slate-700/60 hover:border-red-500/40 text-[11px] font-semibold font-mono text-slate-300 hover:text-red-300 transition-all duration-200 active:scale-95 cursor-pointer whitespace-nowrap"
                                  >
                                    View Category
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      handleSelectCategory('All');
                                      setTimeout(scrollToSearchBar, 40);
                                    }}
                                    className="px-3 py-1.5 rounded-xl bg-slate-900/70 hover:bg-red-600/20 border border-slate-700/60 hover:border-red-500/40 text-[11px] font-semibold font-mono text-slate-300 hover:text-red-300 transition-all duration-200 active:scale-95 cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
                                  >
                                    <ArrowLeft className="w-3 h-3" />
                                    <span>All Categories</span>
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Nested Sub-Category Sections OR Direct Fonts Grid */}
                          {section.subSections.length >= 2 ? (
                            <div className="space-y-6">
                              {section.subSections.map((sub) => {
                                const displaySubTitle =
                                  sub.name === section.name
                                    ? `${section.name} Base`
                                    : sub.name;
                                return (
                                  <div
                                    key={sub.name}
                                    className="pl-3 sm:pl-4 border-l-2 border-red-500/35 space-y-3"
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <div className="flex items-center gap-2 min-w-0">
                                        <CornerDownRight className="w-3.5 h-3.5 text-red-400 shrink-0" />
                                        <h3 className="text-sm sm:text-base font-bold text-slate-100 font-mono truncate">
                                          {displaySubTitle}
                                        </h3>
                                        <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-slate-900/90 text-slate-300 border border-slate-800 whitespace-nowrap">
                                          {sub.fonts.length} {sub.fonts.length === 1 ? 'font' : 'fonts'}
                                        </span>
                                      </div>

                                      <div className="flex items-center gap-2.5 shrink-0">
                                        {sub.fonts.length >= 2 && (
                                          <button
                                            type="button"
                                            disabled={zipDownloadingKey !== null}
                                            onClick={() =>
                                              handleDownloadFamily(`sub:${sub.name}`, sub.name, sub.fonts)
                                            }
                                            className="px-2.5 py-1 rounded-lg bg-slate-900/80 hover:bg-red-600/25 border border-slate-700/70 hover:border-red-500/40 disabled:opacity-60 text-[10px] font-mono font-bold text-slate-200 hover:text-red-200 flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap"
                                            title={`Download ${sub.name} (${sub.fonts.length} fonts) as ZIP`}
                                          >
                                            {zipDownloadingKey === `sub:${sub.name}` ? (
                                              <>
                                                <Loader2 className="w-3 h-3 animate-spin shrink-0" />
                                                <span>{zipProgress.done}/{zipProgress.total}</span>
                                              </>
                                            ) : zipDoneKey === `sub:${sub.name}` ? (
                                              <>
                                                <Check className="w-3 h-3 text-emerald-400 shrink-0" />
                                                <span className="text-emerald-300">Saved</span>
                                              </>
                                            ) : (
                                              <>
                                                <Download className="w-3 h-3 text-red-400 shrink-0" />
                                                <span>ZIP ({sub.fonts.length})</span>
                                              </>
                                            )}
                                          </button>
                                        )}

                                        <button
                                          type="button"
                                          onClick={() => {
                                            setSelectedCategory(section.name);
                                            setSelectedSubCategory(sub.name);
                                            setTimeout(scrollToSearchBar, 40);
                                          }}
                                          className="text-[10px] font-mono font-semibold text-slate-400 hover:text-red-300 transition-colors cursor-pointer whitespace-nowrap"
                                        >
                                          Filter
                                        </button>
                                      </div>
                                    </div>

                                    <div
                                      className={
                                      layoutMode === 'grid'
                                        ? "grid grid-cols-1 xl:grid-cols-2 gap-3"
                                        : "flex flex-col gap-2"
                                      }
                                    >
                                      {sub.fonts.map(font => (
                                        <FontCard
                                          key={font.id}
                                          font={font}
                                          settings={studioSettings}
                                          isFavorite={favorites.includes(font.id)}
                                          onToggleFavorite={() => toggleFavorite(font.id)}
                                          onOpenGlyphs={(f) => setInspectingFont(f)}
                                          layoutMode={layoutMode}
                                        />
                                      ))}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          ) : (
                            <div
                              className={
                                layoutMode === 'grid'
                                  ? "grid grid-cols-1 xl:grid-cols-2 gap-3"
                                  : "flex flex-col gap-2"
                              }
                            >
                              {section.fonts.map(font => (
                                <FontCard
                                  key={font.id}
                                  font={font}
                                  settings={studioSettings}
                                  isFavorite={favorites.includes(font.id)}
                                  onToggleFavorite={() => toggleFavorite(font.id)}
                                  onOpenGlyphs={(f) => setInspectingFont(f)}
                                  layoutMode={layoutMode}
                                />
                              ))}
                            </div>
                          )}
                        </section>
                        );
                      })}
                    </div>
                  ) : (
                    /* No Results Placeholder */
                    <div className="text-center py-20 bg-slate-900/50 rounded-3xl border border-slate-800 my-8">
                      <div className="w-16 h-16 rounded-2xl bg-red-600/10 text-red-400 flex items-center justify-center mx-auto mb-4 border border-red-500/20">
                        <Type className="w-8 h-8" />
                      </div>
                      <h3 className="text-xl font-bold text-white mb-2">No fonts found</h3>
                      <p className="text-slate-400 text-sm max-w-md mx-auto mb-6">
                        No fonts matched your search or category filter. Try clearing filters or searching for another keyword.
                      </p>
                      <button
                        onClick={() => {
                          handleSelectCategory('All');
                          setSelectedFormat('All');
                          setSearchQuery('');
                        }}
                        className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold text-xs transition-colors duration-200 shadow-lg shadow-red-600/25"
                      >
                        Reset All Filters
                      </button>
                    </div>
                  )}

                  {/* Pagination Section */}
                  {totalPages > 1 && (
                    <div id="pagination-section" className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/80 border border-slate-800 p-4 rounded-2xl">
                      <div className="text-xs text-slate-400 font-mono">
                        {selectedCategory === 'All' ? (
                          <>
                            Showing <span className="text-white font-bold">{((currentPage - 1) * TARGET_FONTS_PER_PAGE) + 1}</span> - <span className="text-white font-bold">{Math.min(currentPage * TARGET_FONTS_PER_PAGE, filteredFonts.length)}</span> of <span className="text-red-400 font-bold">{filteredFonts.length}</span> fonts
                          </>
                        ) : (
                          <>
                            Page <span className="text-white font-bold">{currentPage}</span> of <span className="text-white font-bold">{totalPages}</span>
                            <span className="mx-2 text-slate-700">•</span>
                            Showing <span className="text-red-400 font-bold">{filteredFonts.length}</span> fonts in <span className="text-white font-bold">{selectedCategory}</span>
                          </>
                        )}
                      </div>

                      <div className="flex items-center gap-2.5 w-full sm:w-auto justify-between sm:justify-end">
                        <button
                          disabled={currentPage === 1}
                          onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                          className="h-10 px-4 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed text-xs sm:text-[13px] font-semibold flex items-center gap-1.5 transition-all duration-200 shadow-sm active:scale-95 cursor-pointer"
                        >
                          <ArrowLeft className="w-4 h-4" />
                          <span>Prev</span>
                        </button>

                        <div className="h-10 flex items-center gap-1.5 px-4 bg-slate-950 rounded-xl border border-slate-800 text-xs sm:text-[13px] font-mono">
                          <span className="text-white font-bold">{currentPage}</span>
                          <span className="text-slate-600">/</span>
                          <span className="text-slate-400">{totalPages}</span>
                        </div>

                        <button
                          disabled={currentPage === totalPages}
                          onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
                          className="h-10 px-4 rounded-xl bg-red-600 hover:bg-red-500 text-white disabled:opacity-40 disabled:cursor-not-allowed text-xs sm:text-[13px] font-semibold flex items-center gap-1.5 transition-all duration-200 shadow-md shadow-red-600/20 active:scale-95 cursor-pointer"
                        >
                          <span>Next</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </motion.div>
              </>
            )}

            {currentView === 'premium' && (
              <PremiumFontsSection
                onBackToCatalog={() => setCurrentView('catalog')}
              />
            )}

            {currentView === 'animations' && (
              <AEAnimationsPage
                fonts={fontsCatalog}
                dimensionFilter={aeDimensionFilter}
                onDimensionFilterChange={setAeDimensionFilter}
              />
            )}

            {currentView === 'colors' && (
              <ColorsPage
                activeTab={colorsTab}
                onActiveTabChange={setColorsTab}
              />
            )}

            {currentView === 'about' && (
              <AboutPage
                onNavigate={(v) => setCurrentView(v)}
                fontCount={fontsCatalog.length}
              />
            )}

            {currentView === 'faq' && (
              <FAQPage
                onNavigate={(v) => setCurrentView(v)}
              />
            )}

            {currentView === 'policy' && (
              <PolicyPage
                onNavigate={(v) => setCurrentView(v)}
              />
            )}
          </motion.div>
      </main>

      {/* Glyph Character Inspector Modal */}
      {inspectingFont && (
        <GlyphModal
          font={inspectingFont}
          onClose={() => setInspectingFont(null)}
        />
      )}

      {/* Bookmarked Favorites Drawer/Modal */}
      {showFavoritesModal && (
        <FavoritesModal
          fonts={favoriteFonts}
          settings={studioSettings}
          onRemoveFavorite={toggleFavorite}
          onClearAll={() => setFavorites([])}
          onClose={() => setShowFavoritesModal(false)}
        />
      )}

      {/* Floating Dynamic Scroll to Top Button (Hidden when modal/drawer is open) */}
      <ScrollNavigationButtons isModalOpen={isModalOpen} />

      {/* Rich Footer with About, FAQ, Policy & DMCA Links */}
      <Footer
        currentView={currentView}
        onViewChange={setCurrentView}
        fontCount={fontsCatalog.length}
      />

    </div>
  );
};

export default App;
