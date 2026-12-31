import {currentHatRenders} from './hat-products';
type Box = {x:number;y:number;w:number;h:number};

// Frame positions are percentages of the shared square canvas, never screen pixels.
// Keep older saved designs in their original reference frame.
export function placeArtwork(box:Box, kind:string, shape:string, color=''):Box {
  if (!Object.hasOwn(currentHatRenders,shape)) return box;
  if (kind==='branding') return {x:42,y:43,w:16,h:8};
  const angled=shape==='Suede Cowboy'||(shape==='Wool Cowboy'&&Object.hasOwn(currentHatRenders[shape],color));
  const w=kind==='band'?48:kind==='feather'?24:kind==='pin'?5.5:4.4;
  const h=box.h/box.w*w;
  const cx=kind==='band'?(angled?52:50):kind==='feather'?65:angled?68:72;
  const bandY=angled?58:shape==='Wool Cowboy'?(color==='Ivory'?62:60):shape==='Straw Cowboy'?64:shape==='Suede Fedora'?64:shape==='Suede Cowboy'?60:66;
  const cy=kind==='band'?bandY:kind==='feather'?bandY-h/2:bandY+(angled?1:4);
  return {x:cx-w/2,y:cy-h/2,w,h};
}

export type Anchor = { degrees: number; height: number };
export const wrap = (degrees:number) => ((Math.round(degrees)%360)+360)%360;
export function placementLabel(anchor?:Anchor) {
  if (!anchor) return '';
  const side=['front','front right','right','back right','back','back left','left','front left'][Math.round(anchor.degrees/45)%8];
  return ` · ${side} (${anchor.degrees}° from front, ${anchor.height}% up crown)`;
}

// Convert front-photo offsets to an initial crown position until the customer
// taps a precise spot in 3D. The band wraps the whole circumference.
export function crownAnchor(piece:{kind:string;x:number;y:number;anchor?:Anchor}):Anchor {
  if(piece.anchor)return piece.anchor;
  const brand=piece.kind==='branding', feather=piece.kind==='feather';
  return {
    degrees:wrap((brand?0:feather?36:48)+piece.x*2.4),
    height:Math.round(Math.min(90,Math.max(5,(brand?47:feather?32:14)-piece.y*3)))
  };
}


// Project visible guide placements onto the supplied product image.
// Far-side placements remain available in the 360 guide and quote.
export function onProduct(anchor:Anchor,box:Box,shape:string,color:string){
  const angled=shape==='Suede Cowboy'||(shape==='Wool Cowboy'&&Object.hasOwn(currentHatRenders[shape],color));
  const theta=(anchor.degrees-(angled?28:0))*Math.PI/180;
  if(Math.cos(theta)<.18)return null;
  const band=placeArtwork({x:0,y:0,w:1,h:1},'band',shape,color);
  const x=band.x+band.w/2+Math.sin(theta)*(23-anchor.height*.024);
  const y=band.y+band.h/2+1-(anchor.height-12)*.31-5*(1-Math.cos(theta));
  return {left:x-box.w/2,top:y-box.h/2};
}
