import JSZip from 'jszip';
import { FontItem } from '../types/font';

function sanitizeZipName(name: string): string {
  return name
    .replace(/[<>:"/\\|?*\x00-\x1f]+/g, '-')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'font-family';
}

function getUniqueFilePath(used: Set<string>, folder: string, fileName: string): string {
  const dotIdx = fileName.lastIndexOf('.');
  const base = dotIdx > 0 ? fileName.slice(0, dotIdx) : fileName;
  const ext = dotIdx > 0 ? fileName.slice(dotIdx) : '';

  let candidate = folder ? `${folder}/${fileName}` : fileName;
  let counter = 2;
  while (used.has(candidate.toLowerCase())) {
    candidate = folder ? `${folder}/${base}_${counter}${ext}` : `${base}_${counter}${ext}`;
    counter++;
  }
  used.add(candidate.toLowerCase());
  return candidate;
}

/**
 * Downloads a single font family/category (or sub-category) as a single .zip archive.
 * If multiple distinct sub-categories exist inside the provided fonts, they are cleanly
 * grouped into subfolders inside the ZIP.
 */
export async function downloadFontFamilyZip(
  familyName: string,
  fonts: FontItem[],
  onProgress?: (done: number, total: number) => void
): Promise<void> {
  if (!fonts.length) return;

  // For a single font, download directly without zipping
  if (fonts.length === 1) {
    const f = fonts[0];
    const response = await fetch(f.url);
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = f.fileName || `${f.name}.${f.format}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    onProgress?.(1, 1);
    return;
  }

  const zip = new JSZip();
  const safeFamily = sanitizeZipName(familyName);
  const rootFolder = zip.folder(safeFamily);
  if (!rootFolder) throw new Error('Failed to create zip folder');

  // Check if we should organize into sub-category subfolders inside the ZIP
  const subCatSet = new Set(fonts.map((f) => f.subCategory).filter(Boolean) as string[]);
  const useSubFolders = subCatSet.size >= 2;
  const usedPaths = new Set<string>();

  let done = 0;
  const total = fonts.length;
  onProgress?.(0, total);

  // Fetch files in small parallel batches so large families download fast
  const BATCH_SIZE = 6;
  for (let i = 0; i < fonts.length; i += BATCH_SIZE) {
    const batch = fonts.slice(i, i + BATCH_SIZE);
    await Promise.all(
      batch.map(async (font) => {
        try {
          const response = await fetch(font.url);
          if (!response.ok) return;
          const blob = await response.blob();
          const fileName = font.fileName || `${font.name}.${font.format}`;
          const subFolder = useSubFolders && font.subCategory
            ? font.subCategory.replace(/[<>:"/\\|?*\x00-\x1f]+/g, '-').trim()
            : '';
          const entryPath = getUniqueFilePath(usedPaths, subFolder, fileName);
          rootFolder.file(entryPath, blob);
        } catch (err) {
          console.error(`Failed to include font ${font.name} in zip:`, err);
        } finally {
          done++;
          onProgress?.(done, total);
        }
      })
    );
  }

  const zipBlob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
  const downloadUrl = window.URL.createObjectURL(zipBlob);
  const link = document.createElement('a');
  link.href = downloadUrl;
  link.download = `${safeFamily}-Font-Family.zip`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(downloadUrl);
}
