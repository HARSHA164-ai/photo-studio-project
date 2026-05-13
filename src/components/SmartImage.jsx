import React, { useState } from 'react';
import { convertImageUrl } from '../lib/imageUtils';
import { ImageOff } from 'lucide-react';

/**
 * SmartImage — drop-in replacement for <img>.
 * - Auto-converts Google Drive sharing URLs to direct embeddable URLs.
 * - Shows a skeleton loader while the image loads.
 * - Shows a graceful error state if the image fails.
 */
const SmartImage = ({
  src,
  alt = '',
  className = '',
  style = {},
  loading = 'lazy',
  onClick,
  skeletonClassName = '',
  ...props
}) => {
  const [status, setStatus] = useState('loading'); // 'loading' | 'loaded' | 'error'
  const convertedSrc = convertImageUrl(src);

  return (
    <div className={`relative overflow-hidden ${skeletonClassName}`} style={skeletonClassName ? {} : { display: 'contents' }}>
      {/* Skeleton shown while loading */}
      {status === 'loading' && (
        <div className="absolute inset-0 bg-white/5 animate-pulse" />
      )}

      {/* Error fallback */}
      {status === 'error' && (
        <div className="absolute inset-0 bg-white/5 flex flex-col items-center justify-center text-gray-600 gap-2">
          <ImageOff size={28} />
          <span className="text-xs">Image unavailable</span>
        </div>
      )}

      {/* The actual image */}
      {status !== 'error' && (
        <img
          src={convertedSrc}
          alt={alt}
          className={`${className} ${status === 'loading' ? 'opacity-0' : 'opacity-100'} transition-opacity duration-500`}
          style={style}
          loading={loading}
          onClick={onClick}
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('error')}
          referrerPolicy="no-referrer"
          {...props}
        />
      )}
    </div>
  );
};

export default SmartImage;
