/**
 * Converts any Google Drive sharing URL into a direct embeddable thumbnail URL.
 *
 * Problem: The old `export=view` format often redirects to a preview page
 *          instead of returning the raw image — so <img> tags break.
 *
 * Solution: Use Google Drive's thumbnail endpoint which returns a real image:
 *   https://drive.google.com/thumbnail?id=FILE_ID&sz=w2000
 *
 * The `sz=w2000` parameter requests up to 2000px wide — good quality for display.
 * This endpoint works in <img> tags without CORS issues and without redirects.
 *
 * Supported input formats:
 *  - https://drive.google.com/file/d/FILE_ID/view?usp=sharing
 *  - https://drive.google.com/open?id=FILE_ID
 *  - https://drive.google.com/uc?id=FILE_ID
 *  - https://drive.google.com/uc?export=view&id=FILE_ID  (old format, also fixed)
 *  - https://drive.google.com/thumbnail?id=FILE_ID       (already correct, re-normalized)
 *
 * For all other URLs (Unsplash, etc.) returns the URL unchanged.
 */
export const convertImageUrl = (url, size = 'w2000') => {
  if (!url || typeof url !== 'string') return '';

  // Extract FILE_ID from any known Google Drive URL pattern
  let fileId = null;

  // Pattern 1: /file/d/FILE_ID/
  const fileMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileMatch) fileId = fileMatch[1];

  // Pattern 2: open?id=FILE_ID
  if (!fileId) {
    const openMatch = url.match(/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/);
    if (openMatch) fileId = openMatch[1];
  }

  // Pattern 3: /uc?...id=FILE_ID  (both export=view and plain id= forms)
  if (!fileId) {
    const ucMatch = url.match(/drive\.google\.com\/uc\?[^"]*[?&]id=([a-zA-Z0-9_-]+)/);
    if (ucMatch) fileId = ucMatch[1];
    // Also match simpler form: /uc?id=FILE_ID (no extra params before id)
    if (!fileId) {
      const ucSimple = url.match(/drive\.google\.com\/uc\?id=([a-zA-Z0-9_-]+)/);
      if (ucSimple) fileId = ucSimple[1];
    }
  }

  // Pattern 4: thumbnail?...id=FILE_ID
  if (!fileId) {
    const thumbMatch = url.match(/drive\.google\.com\/thumbnail\?[^"]*id=([a-zA-Z0-9_-]+)/);
    if (thumbMatch) fileId = thumbMatch[1];
  }

  // If we found a Google Drive file ID, return the thumbnail URL
  if (fileId) {
    return `https://drive.google.com/thumbnail?id=${fileId}&sz=${size}`;
  }

  // Not a Google Drive URL — return unchanged
  return url;
};

/**
 * Returns true if the given URL is a Google Drive URL.
 */
export const isGoogleDriveUrl = (url) => {
  return Boolean(url && url.includes('drive.google.com'));
};

/**
 * Extracts the Google Drive file ID from a sharing URL, or returns null.
 */
export const extractGDriveId = (url) => {
  if (!url) return null;
  const match = url.match(/(?:\/d\/|[?&]id=)([a-zA-Z0-9_-]{10,})/);
  return match ? match[1] : null;
};
