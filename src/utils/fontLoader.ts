import { FontItem } from '../types/font';

const loadedFonts = new Map<string, string>();
const loadPromises = new Map<string, Promise<string>>();

function getSafeFontUrl(rawUrl: string): string {
  // fontsCatalog URLs are already segment-encoded with encodeURIComponent.
  // Only encode if the path still contains raw spaces.
  if (/\s/.test(rawUrl)) {
    return rawUrl
      .split('/')
      .map((seg) => (seg ? encodeURIComponent(decodeURIComponent(seg)) : ''))
      .join('/');
  }
  return rawUrl;
}

/**
 * Dynamically injects a @font-face rule into document head for a given FontItem
 * and returns the generated CSS font-family string.
 */
export function loadFontFace(font: FontItem): string {
  if (loadedFonts.has(font.id)) {
    return loadedFonts.get(font.id)!;
  }

  // Generate safe CSS font family identifier
  const safeName = font.id.replace(/[^a-zA-Z0-9]/g, '_');
  const fontFamily = `FontS_${safeName}`;

  const formatMap: Record<string, string> = {
    ttf: 'truetype',
    otf: 'opentype',
    woff: 'woff',
    woff2: 'woff2',
  };
  const format = formatMap[font.format.toLowerCase()] || 'truetype';
  const cleanUrl = getSafeFontUrl(font.url);
  const escapedCssUrl = cleanUrl.replace(/"/g, '\\"');
  const escapedFontName = font.name.replace(/\\/g, '\\\\').replace(/"/g, '\\"');

  // Inject CSS Style element without restrictive weight/style descriptors so the font
  // always applies reliably regardless of the preview element's weight or slant class.
  const styleEl = document.createElement('style');
  styleEl.setAttribute('data-fontmotions-id', font.id);
  styleEl.textContent = `
    @font-face {
      font-family: "${fontFamily}";
      src: url("${escapedCssUrl}") format("${format}");
      font-weight: normal;
      font-style: normal;
      font-display: swap;
    }
    @font-face {
      font-family: "${escapedFontName}";
      src: url("${escapedCssUrl}") format("${format}");
      font-weight: normal;
      font-style: normal;
      font-display: swap;
    }
  `;

  document.head.appendChild(styleEl);
  loadedFonts.set(font.id, fontFamily);

  // Modern browser FontFace eager loader
  if (typeof FontFace !== 'undefined') {
    try {
      const fontFaceObj = new FontFace(fontFamily, `url("${escapedCssUrl}") format("${format}")`, {
        weight: 'normal',
        style: 'normal',
      });
      const promise = fontFaceObj
        .load()
        .then((loaded) => {
          document.fonts.add(loaded);
          return fontFamily;
        })
        .catch(() => fontFamily);
      loadPromises.set(font.id, promise);
    } catch {
      loadPromises.set(font.id, Promise.resolve(fontFamily));
    }
  } else {
    loadPromises.set(font.id, Promise.resolve(fontFamily));
  }

  return fontFamily;
}

/**
 * Loads a font face and resolves with its CSS font-family name once the browser
 * has downloaded and registered the font binary (useful for live animation previews).
 */
export function loadFontFaceAsync(font: FontItem): Promise<string> {
  const family = loadFontFace(font);
  return loadPromises.get(font.id) || Promise.resolve(family);
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}
