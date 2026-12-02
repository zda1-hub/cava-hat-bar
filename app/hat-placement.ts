import {currentHatRenders} from './hat-products';
type Box = {x:number;y:number;w:number;h:number};

// Frame positions are percentages of the shared square canvas, never screen pixels.
// Keep older saved designs in their original reference frame.
export function placeArtwork(box:Box, kind:string, shape:string, color=''):Box {
  if (!Object.hasOwn(currentHatRenders,shape)) return box;
  if (kind==='branding') return {x:42,y:43,w:16,h:8};
  const w=kind==='band'?48:kind==='feather'?24:kind==='pin'?5.5:4.4;
  const h=box.h/box.w*w;
  const cx=kind==='band'?50:kind==='feather'?65:72;
  const bandY=shape==='Wool Cowboy'?(color==='Ivory'?62:60):shape==='Straw Cowboy'?64:shape==='Suede Fedora'?64:shape==='Suede Cowboy'?60:66;
  const cy=kind==='band'?bandY:kind==='feather'?bandY-h/2:bandY+4;
  return {x:cx-w/2,y:cy-h/2,w,h};
}
