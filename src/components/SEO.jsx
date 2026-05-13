import React from 'react';
import { Helmet } from 'react-helmet-async';

export const SEO = ({ 
  title = "Sahasra Photo Factory | Premium Cinematic Photography Studio", 
  description = "Premium cinematic photography studio specializing in weddings, pre-weddings, baby shoots, and events.", 
  keywords = "Wedding Photography, Cinematic Photography, Pre Wedding Shoot, Baby Photography, Event Photography, Photography Studio",
  image = "/og-image.jpg",
  url = "https://sahasra-photo-factory.vercel.app"
}) => {
  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content="website" />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />

      {/* Twitter */}
      <meta property="twitter:card" content="summary_large_image" />
      <meta property="twitter:url" content={url} />
      <meta property="twitter:title" content={title} />
      <meta property="twitter:description" content={description} />
      <meta property="twitter:image" content={image} />

      {/* Schema.org for Google */}
      <script type="application/ld+json">
        {`
          {
            "@context": "http://schema.org",
            "@type": "PhotographyBusiness",
            "name": "Sahasra Photo Factory",
            "image": "${image}",
            "description": "${description}",
            "url": "${url}"
          }
        `}
      </script>
    </Helmet>
  );
};
