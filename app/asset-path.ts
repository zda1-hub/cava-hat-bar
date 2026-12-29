import manifest from './cava-assets.json';
import {isGalleryPage} from './site-paths';

// Stable source IDs keep old saved designs editable when final files arrive.
// Relative paths work in both the root preview and GitHub Pages subdirectory.
export function assetPath(source: string) {
  const replacements: Record<string, string> = manifest.replacements;
  const canonical = source.replace(/^\/?cava-hat-bar\//, '/');
  const path = replacements[canonical] ?? canonical;
  return path.startsWith('/') ? `${isGalleryPage() ? '..' : '.'}${path}` : path;
}
export function isAlignedArtwork(source: string) {
  return (manifest.alignedArtwork as string[]).includes(source);
}
