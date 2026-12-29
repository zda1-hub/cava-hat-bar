export function isGalleryPage() {
  return typeof window !== 'undefined' && /\/gallery\/$/.test(window.location.pathname);
}

export function siteHref(hash: string) {
  if (hash === 'gallery') return isGalleryPage() ? './' : './gallery/';
  return isGalleryPage() ? `../#${hash}` : `#${hash}`;
}
