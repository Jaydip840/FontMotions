import React, { useMemo } from 'react';
import { Search, X, Grid, ListFilter, FolderOpen, Layers, Download, Loader2, Check } from 'lucide-react';
import { CustomDropdown, DropdownOption } from './CustomDropdown';

interface CategoryFilterProps {
  categories: { name: string; count: number; subCount?: number }[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  subCategories: { name: string; count: number }[];
  selectedSubCategory: string;
  onSelectSubCategory: (subCategory: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedFormat: string;
  onFormatChange: (format: string) => void;
  sortBy: string;
  onSortChange: (sort: string) => void;
  favoritesCount: number;
  totalFilteredCount: number;
  layoutMode: 'grid' | 'compact';
  onLayoutModeChange: (mode: 'grid' | 'compact') => void;
  onDownloadSelectedFamily?: () => void;
  selectedDownloadBusy?: boolean;
  selectedDownloadDone?: boolean;
  selectedDownloadProgressText?: string;
}

const FORMAT_OPTIONS: DropdownOption[] = [
  { value: 'All', label: 'All Formats' },
  { value: 'ttf', label: '.TTF' },
  { value: 'otf', label: '.OTF' },
  { value: 'woff', label: '.WOFF' },
  { value: 'woff2', label: '.WOFF2' },
];

const SORT_OPTIONS: DropdownOption[] = [
  { value: 'name-asc', label: 'Name (A-Z)' },
  { value: 'name-desc', label: 'Name (Z-A)' },
  { value: 'size-desc', label: 'File Size (Largest)' },
  { value: 'size-asc', label: 'File Size (Smallest)' },
];

export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
  subCategories,
  selectedSubCategory,
  onSelectSubCategory,
  searchQuery,
  onSearchChange,
  selectedFormat,
  onFormatChange,
  sortBy,
  onSortChange,
  totalFilteredCount,
  layoutMode,
  onLayoutModeChange,
  onDownloadSelectedFamily,
  selectedDownloadBusy = false,
  selectedDownloadDone = false,
  selectedDownloadProgressText,
}) => {
  const totalFontsCount = useMemo(
    () => categories.reduce((acc, c) => acc + c.count, 0),
    [categories]
  );

  // Build main category dropdown options: All Categories first, then families sorted by count desc & name asc
  const categoryOptions: DropdownOption[] = useMemo(() => {
    const sorted = [...categories].sort(
      (a, b) => b.count - a.count || a.name.localeCompare(b.name)
    );
    return [
      {
        value: 'All',
        label: 'All Categories',
        sublabel: `${totalFontsCount} fonts`,
        icon: <FolderOpen className="w-3.5 h-3.5 text-red-400 shrink-0" />,
      },
      ...sorted.map((cat) => ({
        value: cat.name,
        label: cat.name,
        sublabel:
          cat.subCount && cat.subCount >= 2
            ? `${cat.count} fonts · ${cat.subCount} sub`
            : `${cat.count} ${cat.count === 1 ? 'font' : 'fonts'}`,
      })),
    ];
  }, [categories, totalFontsCount]);

  // Build sub-category dropdown options when a category has 2+ sub-categories
  const showSubCategoryDropdown = selectedCategory !== 'All' && subCategories.length >= 2;
  const subCategoryOptions: DropdownOption[] = useMemo(() => {
    const totalSubFonts = subCategories.reduce((acc, s) => acc + s.count, 0);
    return [
      {
        value: 'All',
        label: `All ${selectedCategory}`,
        sublabel: `${totalSubFonts} fonts`,
        icon: <Layers className="w-3.5 h-3.5 text-red-400 shrink-0" />,
      },
      ...subCategories.map((sub) => ({
        value: sub.name,
        label: sub.name,
        sublabel: `${sub.count} ${sub.count === 1 ? 'font' : 'fonts'}`,
      })),
    ];
  }, [subCategories, selectedCategory]);

  return (
    <div id="category-filter-section" className="w-full px-4 sm:px-6 lg:px-[2cm] py-3 space-y-3 gpu-smooth relative z-20">

      {/* Filter, Search, Category & Sub-Category Dropdowns Toolbar */}
      <div className="rounded-2xl p-3 sm:p-3.5 border border-slate-700/50 shadow-xl relative z-30 bg-slate-950/95 space-y-3">

        {/* Top Row: Category Dropdown + Optional Sub-Category Dropdown + Search Input */}
        <div className="flex flex-col md:flex-row md:items-center gap-2.5 flex-wrap lg:flex-nowrap">

          {/* All Categories Dropdown */}
          <div className="w-full md:w-64 lg:w-72 shrink-0 relative z-50">
            <CustomDropdown
              labelPrefix="Category:"
              options={categoryOptions}
              value={selectedCategory}
              onChange={onSelectCategory}
              searchable={true}
              searchPlaceholder="Search category (e.g. Gobold, Anabelle)..."
              itemLabel="categories"
              className="w-full"
            />
          </div>

          {/* Sub-Category Dropdown (shown automatically when selected category has 2+ sub-categories) */}
          {showSubCategoryDropdown && (
            <div className="w-full md:w-60 lg:w-64 shrink-0 relative z-40">
              <CustomDropdown
                labelPrefix="Sub:"
                options={subCategoryOptions}
                value={selectedSubCategory}
                onChange={onSelectSubCategory}
                searchable={subCategories.length > 8}
                searchPlaceholder="Search sub-category..."
                itemLabel="sub-categories"
                className="w-full"
              />
            </div>
          )}

          {/* Search Input Bar */}
          <div className="relative w-full md:flex-1 min-w-0">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search fonts, category or sub-category..."
              className="w-full h-[42px] sm:h-10 pl-10 pr-10 rounded-xl bg-slate-950/90 border border-slate-700/50 hover:border-slate-600 focus:border-red-500/80 focus:ring-1 focus:ring-red-500/30 text-sm text-white placeholder-slate-400 font-sans transition-colors duration-150"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                title="Clear search"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* One-Click Download Selected Category / Font Family as ZIP */}
          {selectedCategory !== 'All' && totalFilteredCount > 0 && onDownloadSelectedFamily && (
            <button
              type="button"
              disabled={selectedDownloadBusy}
              onClick={onDownloadSelectedFamily}
              className="h-[42px] sm:h-10 px-4 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-70 text-white text-xs sm:text-[13px] font-bold flex items-center justify-center gap-2 whitespace-nowrap transition-all duration-200 active:scale-95 shrink-0 shadow-md shadow-red-600/25 cursor-pointer"
              title={`Download all ${totalFilteredCount} fonts in ${selectedSubCategory !== 'All' ? selectedSubCategory : selectedCategory} as ZIP`}
            >
              {selectedDownloadBusy ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                  <span>{selectedDownloadProgressText || 'Zipping...'}</span>
                </>
              ) : selectedDownloadDone ? (
                <>
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  <span>Downloaded!</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    Download {totalFilteredCount > 1 ? `Family (${totalFilteredCount}) .ZIP` : 'Font'}
                  </span>
                </>
              )}
            </button>
          )}

          {/* Clear Filter Quick Chip when filtered */}
          {(selectedCategory !== 'All' || selectedSubCategory !== 'All') && (
            <button
              type="button"
              onClick={() => {
                if (selectedSubCategory !== 'All') {
                  onSelectSubCategory('All');
                } else {
                  onSelectCategory('All');
                }
              }}
              className="h-[42px] sm:h-10 px-4 rounded-xl bg-red-600/20 hover:bg-red-600/30 border border-red-500/40 text-red-300 hover:text-white text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap transition-all duration-200 active:scale-95 shrink-0 cursor-pointer"
              title={selectedSubCategory !== 'All' ? 'Clear Sub-Category' : 'Back to All Categories'}
            >
              <span>
                Clear: {selectedSubCategory !== 'All' ? selectedSubCategory : selectedCategory}
              </span>
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Bottom Row: Format, Sort, Layout View Toggle & Found Count */}
        <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 pt-2 border-t border-slate-800/60">

          {/* Dropdowns (Format + Sort) */}
          <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 w-full sm:w-auto">
            <div className="w-full sm:w-36">
              <CustomDropdown
                labelPrefix="Format:"
                options={FORMAT_OPTIONS}
                value={selectedFormat}
                onChange={onFormatChange}
                className="w-full"
              />
            </div>

            <div className="w-full sm:w-44">
              <CustomDropdown
                labelPrefix="Sort:"
                options={SORT_OPTIONS}
                value={sortBy}
                onChange={onSortChange}
                className="w-full"
              />
            </div>
          </div>

          {/* View Mode Toggle + Found Count Badge */}
          <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto shrink-0">

            {/* Grid / Compact View Toggle */}
            <div className="flex items-center gap-1 p-1 bg-slate-950/90 border border-slate-700/50 rounded-xl h-[42px] sm:h-10">
              <button
                type="button"
                onClick={() => onLayoutModeChange('grid')}
                className={`h-8 w-10 sm:w-9 rounded-lg transition-all duration-200 active:scale-95 flex items-center justify-center gap-1 text-xs font-semibold cursor-pointer ${
                  layoutMode === 'grid'
                    ? 'bg-red-600 text-white font-bold shadow-sm shadow-red-600/30'
                    : 'text-slate-400 hover:text-white'
                }`}
                title="Grid Cards Layout"
                aria-label="Grid view"
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onLayoutModeChange('compact')}
                className={`h-8 w-10 sm:w-9 rounded-lg transition-all duration-200 active:scale-95 flex items-center justify-center gap-1 text-xs font-semibold cursor-pointer ${
                  layoutMode === 'compact'
                    ? 'bg-red-600 text-white font-bold shadow-sm shadow-red-600/30'
                    : 'text-slate-400 hover:text-white'
                }`}
                title="Compact Rows Layout"
                aria-label="List view"
              >
                <ListFilter className="w-4 h-4" />
              </button>
            </div>

            {/* Found Count Badge */}
            <div className="h-[42px] sm:h-10 px-3.5 rounded-xl bg-slate-950/90 border border-slate-700/50 text-xs text-slate-300 font-mono whitespace-nowrap flex items-center">
              Found <span className="text-red-400 font-bold ml-1 mr-1">{totalFilteredCount}</span> fonts
              <span className="hidden sm:inline text-slate-500 ml-1">({categories.length} categories)</span>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
