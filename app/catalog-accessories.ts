// Stable IDs match the owner's printed catalog, including repeated pin photos.
export const catalogCharms = Object.fromEntries(Array.from({length:32},(_,i)=>[`Charm ${String(i+1).padStart(2,'0')}`,`/catalog-accessories/charm-${String(i+1).padStart(2,'0')}.png`]));
export const catalogPins = Object.fromEntries(Array.from({length:23},(_,i)=>[`Pin ${String(i+1).padStart(2,'0')}`,`/catalog-accessories/pin-${String(i+1).padStart(2,'0')}.png`]));
