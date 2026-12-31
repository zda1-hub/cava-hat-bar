import * as T from 'three';

// Use the fabric between the crease and band, away from the transparent brim.
// Mirroring keeps the edges continuous as the patch repeats around the hat.
export function fabric(image:HTMLImageElement,fedora:boolean) {
  const tile=document.createElement('canvas');
  tile.width=tile.height=256;
  const ctx=tile.getContext('2d')!;
  const side=fedora ? .073:.14;
  ctx.drawImage(image,image.width*(.5-side/2),image.height*(fedora ? .471:.355),image.width*side,image.height*side,0,0,256,256);
  const map=new T.CanvasTexture(tile);
  map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.MirroredRepeatWrapping;
  map.repeat.set(8,2);
  map.anisotropy=4;
  return map;
}

// Bands in the 2D catalog are already curved in perspective. Trace the
// centerline and straighten it before wrapping, retaining gaps between beads.
export function ribbon(image:HTMLImageElement) {
  const {width:w,height:h}=image;
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d')!;
  ctx.drawImage(image,0,0);
  const pixels=ctx.getImageData(0,0,w,h).data;
  const center:number[]=[];
  const thickness:number[]=[];
  for(let x=0;x<w;x++){
    let top=h,bottom=-1;
    for(let y=0;y<h;y++){
      if(pixels[(y*w+x)*4+3]>40){top=Math.min(top,y);bottom=y}
    }
    if(bottom>=top){
      center[x]=(top+bottom)/2;
      thickness.push(bottom-top+1);
    }
  }
  thickness.sort((a,b)=>a-b);
  const depth=thickness[Math.floor(thickness.length*.95)]||h;
  const strip=document.createElement('canvas');
  strip.width=Math.max(1,Math.floor(w*.72));
  strip.height=Math.ceil(depth*1.6);
  const out=strip.getContext('2d')!;
  for(let i=0;i<strip.width;i++){
    const x=i+Math.floor(w*.14);
    const near=center.slice(Math.max(0,x-6),x+7).filter(Number.isFinite);
    const y=near.length?near.reduce((a,b)=>a+b,0)/near.length:h/2;
    out.drawImage(image,x,0,1,h,i,Math.round(strip.height/2-y),1,h);
  }
  return strip;
}
