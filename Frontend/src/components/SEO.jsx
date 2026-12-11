import { useEffect } from 'react';

const BASE_DOMAIN = 'https://aktravelsmirpur.com';

/**
 * Reusable SEO Component for React/Vite
 * Dynamically updates page title, meta description, keywords, canonical URL,
 * OpenGraph, Twitter tags, and robots indexing directives.
 */
export default function SEO({
  title,
  description,
  keywords,
  canonicalPath = '',
  noindex = false,
  ogType = 'website',
  ogImage = `${BASE_DOMAIN}/logo.png`,
}) {
  const fullTitle = title 
    ? `${title} | AK Travels Mirpur`
    : 'AK Travels & Tours Mirpur | Umrah Packages & Flight Tickets AJK';

  const defaultDescription = 'Leading travel agency in Mirpur, Azad Kashmir (AJK). Book affordable Umrah & Hajj packages, worldwide flight tickets, holiday tours, and visa assistance with AK Travels.';
  const finalDescription = description || defaultDescription;

  const defaultKeywords = 'AK Travels, AK Travels Mirpur, Umrah Packages Mirpur AJK, Travel Agency Mirpur Azad Kashmir, Cheap Flights Pakistan, Hajj Packages 2026, PIA Tickets Mirpur, UK to Pakistan Flights';
  const finalKeywords = keywords || defaultKeywords;

  const canonicalUrl = `${BASE_DOMAIN}${canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`}`;

  useEffect(() => {
    // 1. Update Title
    document.title = fullTitle;

    // Helper to update or create meta tags
    const setMetaTag = (attribute, attributeValue, content) => {
      let tag = document.querySelector(`meta[${attribute}="${attributeValue}"]`);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attribute, attributeValue);
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', content);
    };

    // 2. Primary Meta Tags
    setMetaTag('name', 'description', finalDescription);
    setMetaTag('name', 'keywords', finalKeywords);

    // 3. Robots Indexing Directive (Crucial for preventing admin/auth indexing)
    if (noindex) {
      setMetaTag('name', 'robots', 'noindex, nofollow, noarchive');
    } else {
      setMetaTag('name', 'robots', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
    }

    // 4. OpenGraph Tags
    setMetaTag('property', 'og:title', fullTitle);
    setMetaTag('property', 'og:description', finalDescription);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:type', ogType);
    setMetaTag('property', 'og:image', ogImage);

    // 5. Twitter Card Tags
    setMetaTag('name', 'twitter:title', fullTitle);
    setMetaTag('name', 'twitter:description', finalDescription);
    setMetaTag('name', 'twitter:url', canonicalUrl);
    setMetaTag('name', 'twitter:image', ogImage);

    // 6. Canonical Link Tag
    let canonicalTag = document.querySelector('link[rel="canonical"]');
    if (!canonicalTag) {
      canonicalTag = document.createElement('link');
      canonicalTag.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalTag);
    }
    canonicalTag.setAttribute('href', canonicalUrl);

    return () => {
      // Reset robots back to index on unmount if noindex was set
      if (noindex) {
        setMetaTag('name', 'robots', 'index, follow');
      }
    };
  }, [fullTitle, finalDescription, finalKeywords, canonicalUrl, noindex, ogType, ogImage]);

  return null;
}
