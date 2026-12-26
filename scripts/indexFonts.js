import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rootDir = path.resolve(__dirname, '..');
const fontsSourceDir = path.join(rootDir, 'fonts');
const fontsPublicDir = path.join(rootDir, 'public', 'fonts');
const outputJsonFile = path.join(rootDir, 'src', 'data', 'fontsCatalog.json');

console.log('🚀 Starting FontMotions Catalog Indexer...');

if (!fs.existsSync(fontsPublicDir)) {
  fs.mkdirSync(fontsPublicDir, { recursive: true });
}

const dataDir = path.dirname(outputJsonFile);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Noise stripping and family/category grouping helpers
const STYLE_WORDS = new Set([
  'regular', 'reg', 'rg', 'roman', 'normal', 'book', 'plain', 'std', 'pro', 'otf', 'ttf', 'woff', 'woff2',
  'bold', 'bld', 'bd', 'bi', 'bdit', 'extrabold', 'exbold', 'eb', 'semibold', 'smbd', 'demibold', 'demi',
  'heavy', 'hv', 'black', 'blk', 'ultra', 'ultrabold', 'super', 'fat', 'thick', 'xblk', 'semi', 'extra',
  'light', 'lt', 'extralight', 'exlight', 'el', 'ultralight', 'thin', 'hairline', 'medium', 'med', 'md', 'mi',
  'italic', 'ital', 'it', 'oblique', 'obl', 'slanted', 'slant', 'upright', 'right', 'left',
  'condensed', 'cond', 'cn', 'narrow', 'compressed', 'comp', 'crammed', 'compact', 'tall', 'slim',
  'expanded', 'exp', 'expand', 'extended', 'ext', 'wide',
  'outline', 'altoutline', 'out', 'inline', 'shadow', 'shaded', 'hollow', 'engraved', 'engrave', 'embossed',
  'etched', 'blocked', 'blocky', 'cuts', 'stencil', 'grunge', 'distressed', 'rough', 'textured', 'texture',
  'stamped', 'gradient', 'grad', 'chrome', 'laser', 'las', 'halftone', 'grid', 'dots', 'dot', 'line', 'lines',
  'lined', 'offset', '3d', '2d', 'platinum', 'academy', 'sub', 'sup', 'ex',
  'rounded', 'round', 'soft', 'sharp', 'square', 'straight', 'flat',
  'alt', 'alternate', 'alternates', 'swash', 'deco', 'decorative', 'caps', 'smallcaps', 'sc', 'titling',
  'display', 'text', 'headline', 'poster', 'banner', 'title',
  'mono', 'monospace', 'serif', 'sans', 'script', 'brush', 'hand', 'slab', 'grotesk', 'grotesque',
  'demo', 'trial', 'free', 'personal', 'use', 'only', 'bt', 'mt', 'lt', 'at', 'cb', 'cbi', 'ci', 'cr', 'db', 'ss',
  'r', 'i', 'b', 'l', 'm', 's', 'd', 'e', 'f', 'v', 'x', 'c', 'u', 'p', 't', 'w', 'h', 'n', 'g',
  'unboxed', 'boxed', 'copy', 'final', 'new', 'plus', 'edition', 'fixed', 'full',
  'semiital', 'superital', 'leftalic', 'rightalic', 'condital', 'outital', 'expandital', 'titleital', 'gradital', 'lasital'
]);

const GENERIC_ROOTS = new Set([
  'the', 'a', 'an', 'my', 'new', 'old', 'big', 'bad', 'red', 'blue', 'black', 'white', 'dark', 'light',
  'super', 'ultra', 'mega', 'pro', 'mini', 'max', 'neo', 'one', 'two', 'free', 'cool', 'hot', 'ice', 'fire',
  'star', 'sun', 'moon', 'sky', 'sea', 'air', 'god', 'king', 'love', 'dead', 'evil', 'hell', 'wild', 'mad',
  'american', 'blood', 'comic', 'cyber', 'digital', 'dragon', 'future', 'game', 'ghost', 'gold', 'golden',
  'gothic', 'horror', 'iron', 'metal', 'modern', 'night', 'retro', 'royal', 'silver', 'space', 'speed',
  'street', 'tech', 'urban', 'vintage', 'zombie', 'shadow', 'death', 'magic', 'power', 'rock', 'punk',
  'art', 'bold', 'clean', 'deep', 'fast', 'fine', 'good', 'hard', 'high', 'just', 'last', 'next', 'open',
  'pure', 'real', 'rich', 'soft', 'true', 'type', 'zero', 'first', 'all', 'no', 'on', 'in', 'up', 'out',
  'adobe', 'dk', 'sf', 'ntf', 'fff', 'mg', 'aa', 'vt', 'mt', 'lt', 'bt', 'st', 'ch', 'dr', 'mr', 'ms',
  'simple', 'classic', 'happy', 'sweet', 'funny', 'heavy', 'quick', 'sharp', 'solid', 'thick', 'young',
  'alien', 'angel', 'anime', 'beach', 'beast', 'brain', 'crazy', 'cream', 'dream', 'earth', 'flash',
  'giant', 'grand', 'great', 'green', 'heart', 'house', 'human', 'india', 'japan', 'kiddo',
  'lucky', 'money', 'music', 'neon', 'ocean', 'paper', 'party', 'pixel', 'plain', 'polar', 'print',
  'river', 'robot', 'round', 'saint', 'santa', 'skull', 'smart', 'smoke', 'snake', 'snow',
  'sonic', 'sound', 'spark', 'sport', 'squad', 'steel', 'stone', 'storm', 'story', 'style', 'sugar',
  'sunny', 'sword', 'tiger', 'times', 'tokyo', 'tower', 'tribe', 'turbo', 'union',
  'upper', 'value', 'viral', 'voice', 'water', 'world', 'write'
]);

function stripNameNoise(name) {
  let raw = name.trim();
  raw = raw.replace(/\s+[a-f0-9]{10,}$/i, '');
  raw = raw.replace(/\s+[A-Za-z0-9]{4,6}$/, (m) => {
    const t = m.trim();
    if (/^\d{4}$/.test(t) || /^\d+(th|st|nd|rd)$/i.test(t)) return m;
    if (/[0-9]/.test(t) && /[A-Za-z]/.test(t) && t.length >= 4) {
      if (/^(v\d+|3d|2d|04b|x\d+|s\d+|g\d+|extra\d+)$/i.test(t)) return m;
      return '';
    }
    if (/[A-Z]{2}[a-z]/.test(t) || (/[a-z][A-Z]/.test(t) && !/^(Italic|Oblique|Light|Bold|Black|Heavy|Thin|Wide|Narrow|Demo|Trial|Free|Mono|Sans|Serif|Alt|Reg|Cond|Exp|Med|Semi|Demi|Extra|Ultra|Title|Caps|Book|Std|Pro|Use|Only|Bld|It|Bt|Rg|Hv|Bd|Bi|El|Sc|Db|Cb|Ci|Cr|Cbi|Mc|Mac|Di|De|La|Le)$/i.test(t))) {
      return '';
    }
    return m;
  });
  raw = raw.replace(/\s*\([^)]*\)\s*/g, ' ');
  raw = raw.replace(/\b(PERSONAL\s+USE(\s+ONLY)?|COMMERCIAL\s+USE|FREE\s+FOR\s+PERSONAL\s+USE|DEMO(\s+VERSION)?|TRIAL(\s+VERSION)?|FONT(S)?|VERSION|VER)\b/gi, ' ');
  raw = raw.replace(/[-_.,!+/\\[\]{}:;'"`~@#$%^&*]+/g, ' ').replace(/\s+/g, ' ').trim();
  return raw;
}

function splitCamel(str) {
  return str
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim();
}

function toDisplayCase(str) {
  return str
    .split(' ')
    .filter(Boolean)
    .map(w => {
      if (w.length <= 3 && w === w.toUpperCase() && /^[A-Z]+$/.test(w)) return w;
      return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
    })
    .join(' ');
}

function getBaseFamilyName(fontName) {
  const cleaned = stripNameNoise(fontName);
  const tokens = splitCamel(cleaned).split(' ').filter(Boolean);
  if (tokens.length === 0) return fontName;

  while (tokens.length > 1) {
    const last = tokens[tokens.length - 1].toLowerCase();
    if (STYLE_WORDS.has(last) || /^\d+$/.test(last) || last.length === 1) {
      tokens.pop();
    } else {
      break;
    }
  }
  return toDisplayCase(tokens.join(' '));
}

// Assign family-based category across the whole catalog so same-name variants share one category
function assignFamilyCategories(catalog) {
  const items = catalog.map(f => {
    const cleaned = stripNameNoise(f.name);
    const split = splitCamel(cleaned);
    return {
      item: f,
      base: getBaseFamilyName(f.name),
      normFull: split.toLowerCase().replace(/[^a-z0-9]/g, ''),
      normBase: getBaseFamilyName(f.name).toLowerCase().replace(/[^a-z0-9]/g, ''),
      firstWord: (split.split(' ')[0] || '').toLowerCase()
    };
  });

  const baseCounts = {};
  const word1Counts = {};
  for (const x of items) {
    if (!baseCounts[x.normBase]) baseCounts[x.normBase] = { label: x.base, count: 0 };
    baseCounts[x.normBase].count++;

    const w1Raw = x.base.split(' ')[0] || '';
    const w1 = w1Raw.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (w1.length >= 4 && !GENERIC_ROOTS.has(w1)) {
      if (!word1Counts[w1]) word1Counts[w1] = { labels: {}, count: 0 };
      word1Counts[w1].count++;
      word1Counts[w1].labels[w1Raw] = (word1Counts[w1].labels[w1Raw] || 0) + 1;
    }
  }

  const strongWordRoots = Object.entries(word1Counts)
    .filter(([, v]) => v.count >= 2)
    .map(([k, v]) => ({
      key: k,
      label: Object.entries(v.labels).sort((a, b) => b[1] - a[1])[0][0],
      count: v.count
    }))
    .sort((a, b) => b.count - a.count || a.key.length - b.key.length);

  const prefixRoots = [...strongWordRoots];
  for (const [k, v] of Object.entries(baseCounts)) {
    if (k.length >= 6 && v.count >= 2 && !GENERIC_ROOTS.has(k) && !prefixRoots.some(r => r.key === k)) {
      prefixRoots.push({ key: k, label: v.label, count: v.count });
    }
  }
  prefixRoots.sort((a, b) => a.key.length - b.key.length);

  const suffixRe = /^(bold|light|thin|med|medium|reg|regular|ital|italic|oblique|cond|condensed|exp|expand|expanded|ext|extended|out|outline|grad|gradient|las|laser|semi|super|demi|extra|ultra|left|right|straight|3d|2d|blk|black|heavy|hollow|shadow|chrome|academy|halftone|platinum|est|upper|narrow|wide|round|rounded|rough|soft|sharp|inline|stencil|caps|mono|sans|serif|script|brush|demo|trial|pro|book|plain|title|titling|cuts|blocky|unboxed|boxed|offset|high|low|up|lowplus|uplow)/i;

  for (const x of items) {
    // 1. Check shortest strong prefix root for concatenated variants (e.g. Paladins3d -> Paladins, Tarrget3d -> Tarrget, LemonMilkbold -> Lemonmilk)
    let matchedRoot = null;
    for (const r of prefixRoots) {
      if (r.key.length >= 5 && x.normBase.startsWith(r.key)) {
        const rest = x.normBase.slice(r.key.length);
        if (rest.length > 0 && suffixRe.test(rest)) {
          matchedRoot = r;
          break;
        }
      }
    }
    if (matchedRoot) {
      x.item.category = matchedRoot.label;
      continue;
    }

    // 2. Check exact non-generic first word (e.g. "Gobold High" -> "Gobold", "Elgethy Est" -> "Elgethy")
    const firstWordKey = (x.base.split(' ')[0] || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const exactWordRoot = strongWordRoots.find(r => r.key === firstWordKey && r.key.length >= 5);
    if (exactWordRoot) {
      // Special case: "Lemon Milk" / "LemonMilkbold" should merge into "Lemonmilk" when a concatenated variant exists
      if (prefixRoots.some(r => r.key === x.normBase && r.key !== firstWordKey && r.key.length >= 6)) {
        const joined = prefixRoots.find(r => r.key === x.normBase);
        x.item.category = joined.label;
      } else {
        x.item.category = exactWordRoot.label;
      }
      continue;
    }

    // 3. Fallback to exact base count match or base name itself
    if (baseCounts[x.normBase]?.count >= 2) {
      x.item.category = baseCounts[x.normBase].label;
    } else {
      x.item.category = x.base;
    }
  }

  return catalog;
}

// Compute sub-categories within each main category (only assigned when a category has 2+ distinct sub-categories)
const WEIGHT_SLANT_ONLY = new Set([
  'regular', 'reg', 'rg', 'roman', 'normal', 'book', 'plain', 'std', 'pro', 'mt', 'bt', 'lt', 'at', 'ttf', 'otf', 'woff', 'woff2',
  'bold', 'bld', 'bd', 'bi', 'bdit', 'extrabold', 'exbold', 'eb', 'xbold', 'xblk', 'semibold', 'smbd', 'demibold', 'demi', 'semilight', 'slight',
  'heavy', 'hv', 'black', 'blk', 'ultra', 'ultrabold', 'super', 'fat', 'thick', 'extra', 'semi',
  'light', 'extralight', 'exlight', 'el', 'ultralight', 'thin', 'hairline', 'medium', 'med', 'md', 'mi',
  'italic', 'ital', 'it', 'oblique', 'obl', 'slanted', 'slant', 'upright', 'bolditalic', 'boldoblique', 'lightitalic', 'thinitalic', 'blackitalic', 'bookitalic', 'mediumitalic', 'semibolditalic', 'extrabolditalic', 'extralightitalic', 'heavyitalic', 'regularitalic', 'xbolditalic', 'semilightitalic',
  'demo', 'trial', 'free', 'personal', 'use', 'only', 'font', 'fonts', 'version', 'ver', 'final', 'new', 'r', 'i', 'b', 'l', 'm', 's', 'd', 'e', 'f', 'v', 'x',
  '0', '1', '2', '3', '700', '400', '300', '500', '600', '800', '900'
]);

const SUBFAMILY_MAP = {
  cond: 'Condensed',
  condensed: 'Condensed',
  expand: 'Expanded',
  expanded: 'Expanded',
  grad: 'Gradient',
  gradient: 'Gradient',
  out: 'Outline',
  outline: 'Outline',
  las: 'Laser',
  laser: 'Laser',
  left: 'Leftalic',
  leftalic: 'Leftalic',
  semiital: 'SemiItalic',
  semiitalic: 'SemiItalic',
  superital: 'SuperItalic',
  superitalic: 'SuperItalic',
  straight: 'Straight',
  halftone: 'HalfTone',
  academy: 'Academy',
  chrome: 'Chrome',
  engraved: 'Engraved',
  platinum: 'Platinum',
  '3d': '3D',
  '2d': '2D',
  cuts: 'CUTS',
  lowplus: 'Lowplus',
  uplow: 'Uplow',
  blocky: 'Blocky',
  hollow: 'Hollow',
  high: 'High',
  extra1: 'Extra1',
  extra2: 'Extra2',
  sans: 'Sans',
  serif: 'Serif',
  mono: 'Mono',
  est: 'Est',
  upper: 'Upper',
  square: 'Square',
  offset: 'Offset',
};

function isRandomSuffixCode(token) {
  if (!token || token.length < 4 || token.length > 6) return false;
  if (SUBFAMILY_MAP[token.toLowerCase()] || WEIGHT_SLANT_ONLY.has(token.toLowerCase())) return false;
  if (/^\d{4}$/.test(token) || /^\d+(th|st|nd|rd)$/i.test(token)) return false;
  // Mixed letters + digits (e.g. 1Kwg, 4OE9, 63LM, 0e04, RB77, Vz3A, 8PE0)
  if (/[0-9]/.test(token) && /[A-Za-z]/.test(token)) {
    if (/^(v\d+|3d|2d|04b|x\d+|s\d+|g\d+|extra\d)$/i.test(token)) return false;
    return true;
  }
  // Mixed unusual case (e.g. ABEx, XOJo, LdKg, AzVx, KmB7, Y6Yo, AYYmE)
  if (/[A-Z]{2}[a-z]/.test(token) || (/[a-z][A-Z]/.test(token) && !/^(Italic|Oblique|Light|Bold|Black|Heavy|Thin|Wide|Narrow|Demo|Trial|Free|Mono|Sans|Serif|Alt|Reg|Cond|Exp|Med|Semi|Demi|Extra|Ultra|Title|Caps|Book|Std|Pro|Use|Only|Bld|It|Bt|Rg|Hv|Bd|Bi|El|Sc|Db|Cb|Ci|Cr|Cbi|Mc|Mac|Di|De|La|Le)$/i.test(token))) {
    return true;
  }
  // 4-char all-caps random codes like OXLA, MPYY, WEOz (not known font words)
  if (token.length === 4 && /^[A-Z]{4}$/.test(token) && !/^(BOLD|BOOK|MONO|SANS|CAPS|CUTS|THIN|WIDE|DARK|GOLD|HIGH|SOFT|PLUS|PROS|FONT|LITE|TEXT|TYPE|DEMO|FREE|MAIN|FULL|NAME|LINE|STAR|REAL|BEST|COOL|NEXT|FAST|PURE|TRUE)$/.test(token)) {
    return true;
  }
  // 4-char capitalized codes with no vowels or odd pattern like Qzmx, Jzmj, Eznx
  if (token.length === 4 && /^[A-Z][a-z]{3}$/.test(token)) {
    const vowels = (token.match(/[aeiou]/g) || []).length;
    if (vowels === 0 || /^[AEIOU][a-z]{3}$/.test(token) && /^[E][z]/i.test(token)) return true;
  }
  return false;
}

function stripNameNoiseExtended(name) {
  let raw = stripNameNoise(name);
  const parts = raw.split(/\s+/).filter(Boolean);
  if (parts.length > 1 && isRandomSuffixCode(parts[parts.length - 1])) {
    parts.pop();
  }
  return parts.join(' ');
}

function assignSubCategories(catalog) {
  const byCategory = new Map();
  for (const font of catalog) {
    if (!byCategory.has(font.category)) byCategory.set(font.category, []);
    byCategory.get(font.category).push(font);
  }

  for (const [cat, fonts] of byCategory.entries()) {
    if (fonts.length < 2) continue;
    const catKey = cat.toLowerCase().replace(/[^a-z0-9]/g, '');

    const rawSubs = fonts.map(font => {
      const cleaned = stripNameNoiseExtended(font.name);
      const split = splitCamel(
        cleaned
          .replace(/([A-Za-z])(3[Dd]|2[Dd])/g, '$1 $2')
          .replace(/(3[Dd]|2[Dd])([A-Za-z])/g, '$1 $2')
      );
      const tokens = split.split(' ').filter(Boolean);

      // Remove prefix matching the main category name
      let consumed = '';
      let idx = 0;
      while (idx < tokens.length && consumed.length < catKey.length) {
        consumed += tokens[idx].toLowerCase().replace(/[^a-z0-9]/g, '');
        idx++;
      }
      let remainder = '';
      if (consumed === catKey) {
        remainder = tokens.slice(idx).join(' ');
      } else if (tokens.join('').toLowerCase().startsWith(catKey)) {
        remainder = splitCamel(split.replace(/\s+/g, '').slice(catKey.length));
      } else {
        remainder = tokens.slice(1).join(' ');
      }

      const remTokens = remainder
        .replace(/half\s+tone/gi, 'HalfTone')
        .replace(/semi\s+ital(ic)?/gi, 'SemiItalic')
        .replace(/super\s+ital(ic)?/gi, 'SuperItalic')
        .replace(/low\s+plus/gi, 'Lowplus')
        .replace(/up\s+low/gi, 'Uplow')
        .replace(/extra\s+1/gi, 'Extra1')
        .replace(/extra\s+2/gi, 'Extra2')
        .replace(/bold\s+italic/gi, 'BoldItalic')
        .replace(/bold\s+oblique/gi, 'BoldOblique')
        .replace(/light\s+italic/gi, 'LightItalic')
        .replace(/regular\s+italic/gi, 'RegularItalic')
        .replace(/thin\s+italic/gi, 'ThinItalic')
        .replace(/ex(tra)?\s*bold/gi, 'ExtraBold')
        .replace(/ex(tra)?\s*light/gi, 'ExtraLight')
        .replace(/semi\s*bold/gi, 'SemiBold')
        .replace(/demi\s*bold/gi, 'DemiBold')
        .split(/\s+/)
        .filter(Boolean);

      const subTokens = [];
      for (const t of remTokens) {
        const low = t.toLowerCase();
        if (WEIGHT_SLANT_ONLY.has(low)) continue;
        if (isRandomSuffixCode(t)) continue;
        if (/^(bold|light|thin|medium|regular|black|heavy|book)(italic|oblique|it)?$/i.test(low)) continue;
        if (/^x(bold|blk|black|light)$/i.test(low)) continue;
        if (SUBFAMILY_MAP[low]) {
          subTokens.push(SUBFAMILY_MAP[low]);
        } else if (/^[a-z]+$/.test(low) && low.length >= 2) {
          subTokens.push(t.length <= 4 && t === t.toUpperCase() ? t : (t.charAt(0).toUpperCase() + t.slice(1).toLowerCase()));
        } else if (t.length >= 2) {
          subTokens.push(t);
        }
      }

      const dedup = [];
      for (const t of subTokens) {
        if (dedup.length === 0 || dedup[dedup.length - 1].toLowerCase() !== t.toLowerCase()) {
          dedup.push(t);
        }
      }

      return dedup.length === 0 ? cat : `${cat} ${dedup.join(' ')}`;
    });

    // Normalize case-insensitive duplicates (e.g. Semiitalic vs SemiItalic)
    const canonical = new Map();
    for (const s of rawSubs) {
      const k = s.toLowerCase();
      if (!canonical.has(k)) {
        canonical.set(k, s);
      } else {
        const prev = canonical.get(k);
        // Prefer mixed-case version like SemiItalic over Semiitalic
        const prevUpper = (prev.match(/[A-Z]/g) || []).length;
        const currUpper = (s.match(/[A-Z]/g) || []).length;
        if (currUpper > prevUpper) canonical.set(k, s);
      }
    }

    const finalSubs = rawSubs.map(s => canonical.get(s.toLowerCase()));
    const uniqueSubs = new Set(finalSubs);

    // Only assign subCategory when the main category genuinely has 2+ distinct sub-categories
    if (uniqueSubs.size >= 2) {
      fonts.forEach((font, i) => {
        font.subCategory = finalSubs[i];
      });
    } else {
      fonts.forEach((font) => {
        delete font.subCategory;
      });
    }
  }

  return catalog;
}

function categorizeFont(fileName) {
  return getBaseFamilyName(cleanFontName(fileName));
}

function cleanFontName(fileName) {
  let name = path.parse(fileName).name;
  name = name.replace(/%28/g, '(').replace(/%29/g, ')');
  name = name.replace(/[-_.]/g, ' ');
  name = name.replace(/\s+/g, ' ').trim();
  // Capitalize words nicely
  name = name.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  return name;
}

function getFontTags(fileName, folderName = '') {
  const name = `${folderName} ${fileName}`.toLowerCase();
  const tags = [];
  if (name.includes('bold') || name.includes('bd') || name.includes('heavy') || name.includes('black') || name.includes('bld')) tags.push('Bold');
  if (name.includes('italic') || name.includes('ital') || name.includes('oblique') || name.includes('bi') || name.includes('it')) tags.push('Italic');
  if (name.includes('light') || name.includes('thin') || name.includes('lt')) tags.push('Light');
  if (name.includes('condensed') || name.includes('cond') || name.includes('narrow') || name.includes('compressed') || name.includes('crammed')) tags.push('Condensed');
  if (name.includes('expanded') || name.includes('wide')) tags.push('Expanded');
  if (name.includes('rounded') || name.includes('round')) tags.push('Rounded');
  if (name.includes('shadow') || name.includes('3d') || name.includes('hollow') || name.includes('outline') || name.includes('texture')) tags.push('Decorative');
  if (tags.length === 0) tags.push('Regular');
  return tags;
}

// Recursive file search
function getAllFontFiles(dir, baseDir = dir) {
  let results = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results = results.concat(getAllFontFiles(fullPath, baseDir));
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (['.ttf', '.otf', '.woff', '.woff2'].includes(ext)) {
        const relativePath = path.relative(baseDir, fullPath);
        const folderName = path.dirname(relativePath) !== '.' ? path.dirname(relativePath) : '';
        results.push({
          fullPath,
          relativePath,
          fileName: entry.name,
          folderName,
          ext
        });
      }
    }
  }

  return results;
}

try {
  const fontFiles = getAllFontFiles(fontsSourceDir);
  const fontCatalog = [];

  let count = 0;
  for (const item of fontFiles) {
    const destPath = path.join(fontsPublicDir, item.relativePath);
    const destDir = path.dirname(destPath);
    if (!fs.existsSync(destDir)) {
      fs.mkdirSync(destDir, { recursive: true });
    }

    const stats = fs.statSync(item.fullPath);

    // Copy file to public/fonts so Vite can serve it
    if (!fs.existsSync(destPath) || fs.statSync(destPath).size !== stats.size) {
      fs.copyFileSync(item.fullPath, destPath);
    }

    const fontName = cleanFontName(item.fileName);
    const category = categorizeFont(item.fileName, item.folderName);
    const tags = getFontTags(item.fileName, item.folderName);
    const format = item.ext.replace('.', '');

    const urlPath = item.relativePath.split(path.sep).map(encodeURIComponent).join('/');

    fontCatalog.push({
      id: `font-${count + 1}`,
      name: fontName,
      fileName: item.fileName,
      format: format,
      category: category,
      tags: tags,
      weight: tags.includes('Bold') ? 700 : (tags.includes('Light') ? 300 : 400),
      style: tags.includes('Italic') ? 'italic' : 'normal',
      sizeBytes: stats.size,
      url: `/fonts/${urlPath}`
    });

    count++;
  }

  assignFamilyCategories(fontCatalog);
  assignSubCategories(fontCatalog);

  fs.writeFileSync(outputJsonFile, JSON.stringify(fontCatalog, null, 2));
  console.log(`✅ Indexed ${fontCatalog.length} fonts into ${outputJsonFile}`);
  console.log(`✅ Copied font files to ${fontsPublicDir}`);
} catch (err) {
  console.error('❌ Error indexing fonts:', err);
}

