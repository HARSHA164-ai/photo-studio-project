/**
 * Reusable helper text shown below any image URL input in admin forms.
 * Educates admin users about Google Drive link support.
 */
const ImageUrlHint = () => (
  <div className="mt-2 p-2.5 bg-accent/5 border border-accent/10 rounded-lg space-y-1">
    <p className="text-[11px] text-gray-400 leading-relaxed">
      ✅ <span className="text-gray-300 font-medium">Supported:</span>{' '}
      Unsplash, direct image links, or{' '}
      <span className="text-accent font-medium">Google Drive</span> sharing links.
    </p>
    <p className="text-[11px] text-gray-500">
      Paste the sharing link — it will auto-convert to a displayable image.
    </p>
    <div className="p-1.5 bg-black/60 rounded text-[10px] text-gray-500 font-mono break-all">
      drive.google.com/file/d/<span className="text-accent">FILE_ID</span>/view?usp=sharing
    </div>
  </div>
);

export default ImageUrlHint;
