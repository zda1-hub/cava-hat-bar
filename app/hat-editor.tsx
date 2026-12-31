"use client";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { cowboyHatRenders, baseBandAssets, layeredBandAssets, featherAssets } from "./hat-assets";
import "./hat-editor.css";
import BrandLogo from './brand-logo';
import {assetPath, isAlignedArtwork} from './asset-path';
import {retailBasePrices as amounts, designTotal, hasRetailPrice} from './pricing';
import {useDialogFocus} from './modal';
import {currentHatRenders,isIllustration} from './hat-products';
import {sizesForShape} from './hat-sizes';
import HatSizeGuide from './hat-size-guide';
import {catalogCharms,catalogPins} from './catalog-accessories';
import {onProduct,crownAnchor, placeArtwork, placementLabel, wrap, type Anchor} from './hat-placement';

const Turntable=lazy(()=>import('./hat-turntable').catch(()=>({
  default:()=> <p role="alert">360° could not load. Switch to Photo to continue.</p>
})));
const loadArtwork=(src:string,kind:string)=>raster(src,kind).then(a=>a.url);
export type Piece = { anchor?:Anchor; id: string; label: string; name: string; src?: string; text?: string; x: number; y: number; angle: number; scale: number; kind: string };
type Raster = { url: string; x: number; y: number; w: number; h: number };
export type HatDesign = { viewDegrees?:number; shape: string; color: string; size: string; pieces: Piece[]; notes: string; tie: string; total: number; packageName?: string };
const cache = new Map<string, Promise<Raster>>();
const geometry = new Map<string, Raster>();
// Normalize each transparent export once, then crop its actual artwork. The
// interactive rectangle is the piece itself, never its full transparent canvas.
function raster(src: string, kind: string): Promise<Raster> {
  const key = `${kind}:${src}`;
  if (cache.has(key)) return cache.get(key)!;
  const promise = new Promise<Raster>((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      try {
        const canvas = document.createElement("canvas"); canvas.width = canvas.height = 1000;
        const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
        if (!isAlignedArtwork(src) && kind === "feather") { ctx.translate(650,430); ctx.rotate(51.332*Math.PI/180); ctx.scale(.45,.45); ctx.translate(-500,-500); }
        if (!src.startsWith('/catalog-accessories/') && !isAlignedArtwork(src) && kind === "charm") { ctx.translate(740,590); ctx.scale(.068,.068); ctx.translate(-500,-500); }
        ctx.drawImage(image,0,0,1000,1000);
        ctx.setTransform(1,0,0,1,0,0);
        const bytes = ctx.getImageData(0,0,1000,1000).data;
        let left=1000,top=1000,right=0,bottom=0;
        for(let y=0;y<1000;y++) for(let x=0;x<1000;x++) if(bytes[(y*1000+x)*4+3]>8) { left=Math.min(left,x); right=Math.max(right,x); top=Math.min(top,y); bottom=Math.max(bottom,y); }
        if(right<left) throw new Error("Empty artwork");
        const crop = document.createElement("canvas"); crop.width=right-left+1; crop.height=bottom-top+1;
        crop.getContext("2d")!.drawImage(canvas,left,top,crop.width,crop.height,0,0,crop.width,crop.height);
        const result={url:crop.toDataURL(),x:left/10,y:top/10,w:crop.width/10,h:crop.height/10};
        geometry.set(key,result);resolve(result);
      } catch(error) { reject(error); }
    };
    image.onerror=()=>{cache.delete(key);reject(new Error("Unable to load artwork"))}; image.src=assetPath(src);
  }); cache.set(key,promise); return promise;
}
function EditIcon({name}:{name:'left'|'right'|'up'|'down'|'rotate'|'resize'|'minus'|'plus'}) {
 const turn={left:0,up:90,right:180,down:270};
 return <svg className="hat-edit-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{name in turn?<g transform={`rotate(${turn[name as keyof typeof turn]} 12 12)`}><path d="M19 12H5m6-6-6 6 6 6"/></g>:name==='rotate'?<path d="M19 9a8 8 0 1 0 1 6M19 4v5h-5"/>:name==='resize'?<path d="m5 5 14 14M12 19h7v-7M5 12V5h7"/>:<><path d="M6 12h12"/>{name==='plus'&&<path d="M12 6v12"/>}</>}</svg>;
}
function PieceView({piece,active,onSelect,onChange,onBegin,shape,color}:{color:string;shape:string;piece:Piece;active:boolean;onSelect:()=>void;onChange:(p:Partial<Piece>)=>void;onBegin:()=>void}) {
  const [loaded,setLoaded]=useState<{key:string;art?:Raster;error?:boolean}|null>(null);
  const sourceKey=`${piece.kind}:${piece.src}`;
  const art=loaded?.key===sourceKey?loaded.art:null, error=loaded?.key===sourceKey&&loaded.error;
  const gesture=useRef<{x:number;y:number;original:Piece;mode:string;cx:number;cy:number;start:number;distance:number;width:number}|null>(null);
  useEffect(()=>{let live=true;if(piece.src)raster(piece.src,piece.kind).then(art=>{if(live)setLoaded({key:sourceKey,art})}).catch(()=>{if(live)setLoaded({key:sourceKey,error:true})});return()=>{live=false}},[piece.src,piece.kind,sourceKey]);
  const box=placeArtwork(art??{x:48,y:51,w:16,h:8},piece.kind,shape,color);
  const begin=(e:React.PointerEvent<HTMLDivElement>,mode="move")=>{
    if(e.button!==0)return; e.preventDefault();e.stopPropagation();onSelect();onBegin();
    const el=e.currentTarget; const stage=el.closest('.hat-stage')!.getBoundingClientRect();
    const cx=stage.left+(box.x+box.w/2+piece.x)/100*stage.width,cy=stage.top+(box.y+box.h/2+piece.y)/100*stage.height;
    gesture.current={x:e.clientX,y:e.clientY,original:piece,mode,cx,cy,start:Math.atan2(e.clientY-cy,e.clientX-cx),distance:Math.hypot(e.clientX-cx,e.clientY-cy),width:stage.width};
    el.setPointerCapture(e.pointerId);
  };
  const move=(e:React.PointerEvent<HTMLDivElement>)=>{const g=gesture.current;if(!g)return;e.preventDefault();e.stopPropagation();
    if(g.mode==='rotate')onChange({angle:g.original.angle+(Math.atan2(e.clientY-g.cy,e.clientX-g.cx)-g.start)*180/Math.PI});
    else if(g.mode==='scale')onChange({scale:Math.max(.3,Math.min(2,g.original.scale*Math.hypot(e.clientX-g.cx,e.clientY-g.cy)/Math.max(1,g.distance)))});
    else onChange({x:Math.max(-box.x+2,Math.min(98-box.x-box.w,g.original.x+(e.clientX-g.x)/g.width*100)),y:Math.max(-box.y+2,Math.min(98-box.y-box.h,g.original.y+(e.clientY-g.y)/g.width*100))});
  };
  if(error)return <span role="alert" className="art-error">{piece.name} could not load. Choose it again.</span>;
  if(!piece.text&&!art)return null;
  if(piece.anchor){
    const point=onProduct(piece.anchor,box,shape,color);
    if(!point)return null;
    return <button className="hat-piece-art projected-piece" aria-label={'Edit '+piece.name+' in 360°'} onClick={onSelect}
      style={{left:point.left+'%',top:point.top+'%',width:box.w+'%',height:box.h+'%',transform:'rotate('+piece.angle+'deg) scale('+piece.scale+')'}}>
      {piece.text?<span className="hat-brand">{piece.text}</span>:<img src={art!.url} alt=""/>}
    </button>
  }
  const tilt=piece.kind==='band'&&(shape==='Suede Cowboy'||(shape==='Wool Cowboy'&&Object.hasOwn(currentHatRenders[shape],color)))?-5:0;
  const position={left:`${box.x+piece.x}%`,top:`${box.y+piece.y}%`,width:`${box.w}%`,height:`${box.h}%`,transform:`rotate(${piece.angle+tilt}deg) scale(${piece.scale})`};
  const layer=piece.kind==='feather'?2:(piece.kind==='charm'||piece.kind==='pin')||piece.text?8:piece.id==='two'?6:piece.id==='one'?5:4;
  return <><div className="hat-piece-art" style={{...position,zIndex:layer}}>{piece.text?<span className="hat-brand">{piece.text}</span>:<img src={art!.url} draggable={false} alt={piece.name}/>}</div><div className={`hat-piece ${active?'selected':''}`} data-piece={piece.id} role="button" aria-label={`Move ${piece.label}: ${piece.name}`} tabIndex={0}
    style={{...position,zIndex:active?20:piece.kind==='feather'?2:(piece.kind==='charm'||piece.kind==='pin')||piece.text?8:piece.id==='two'?6:piece.id==='one'?5:4}}
    onPointerDown={begin} onPointerMove={move} onPointerUp={()=>{gesture.current=null}} onPointerCancel={()=>{gesture.current=null}} onLostPointerCapture={()=>{gesture.current=null}}
    onFocus={onSelect} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onSelect();return}const d:Record<string,[number,number]>={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};if(d[e.key]){e.preventDefault();onBegin();onChange({x:piece.x+d[e.key][0]*(e.shiftKey?2:.3),y:piece.y+d[e.key][1]*(e.shiftKey?2:.3)})}}}>
    {active&&<><div aria-hidden="true" className="piece-rotate" onPointerDown={e=>begin(e,'rotate')}><EditIcon name="rotate"/></div><div aria-hidden="true" className="piece-resize" onPointerDown={e=>begin(e,'scale')}><EditIcon name="resize"/></div></>}
  </div></>;
}
function ImageChoice({name,src,selected,onClick,kind=''}:{name:string;src?:string;selected:boolean;onClick:()=>void;kind?:string}) {
 const [loaded,setLoaded]=useState<{src:string;url:string}|null>(null);const art=loaded&&loaded.src===src?loaded.url:'';useEffect(()=>{let ok=true;if(src&&kind)raster(src,kind).then(a=>{if(ok)setLoaded({src,url:a.url})}).catch(()=>{});return()=>{ok=false}},[src,kind]);
 return <button type="button" className={`hat-choice ${selected?'chosen':''}`} aria-pressed={selected} onClick={onClick}>{src&&<img src={art||assetPath(src)} alt="" loading="lazy"/>}<span>{name}</span></button>;
}
export default function HatEditor({onClose,onSave,initial}:{onClose:()=>void;onSave:(d:HatDesign)=>void;initial?:HatDesign}) {
 const firstAnchor=initial?.pieces.find(p=>p.anchor)?.anchor;
 const [spin,setSpin]=useState(false),[degrees,setDegrees]=useState(initial?.viewDegrees??firstAnchor?.degrees??0);
 const [shape,setShape]=useState(initial?.shape??'Wool Cowboy'),[color,setColor]=useState(initial?.color??'Espresso'),[size,setSize]=useState(initial?.size??'7');
 const [pieces,setPieces]=useState<Piece[]>(initial?.pieces??[]),[active,setActive]=useState<string|null>(null),[history,setHistory]=useState<Piece[][]>([]),[notes,setNotes]=useState(initial?.notes??''),[tie,setTie]=useState(initial?.tie??'Back'),[review,setReview]=useState(false),[zoom,setZoom]=useState(false),[sizeChart,setSizeChart]=useState(false);
 const [accessorySlot,setAccessorySlot]=useState('charm'),[accessoryCategory,setAccessoryCategory]=useState<'charms'|'pins'>('charms');
 const [packageName,setPackageName]=useState(initial?.packageName??'Classic');
 const current=pieces.find(p=>p.id===active); const total=designTotal(shape,pieces,packageName); const pricePending=!hasRetailPrice(shape);
 const remember=()=>setHistory(h=>[...h.slice(-29),pieces]);
 const update=(id:string,change:Partial<Piece>)=>setPieces(ps=>ps.map(p=>{
   if(p.id!==id)return p;
   const next={...p,...change};
   if(next.anchor)return next;
   const original=p.kind==='branding'?{x:48,y:51,w:16,h:8}:geometry.get(`${p.kind}:${p.src}`);
   if(!original)return next;
   const box=placeArtwork(original,p.kind,shape,color);
   const angle=next.angle*Math.PI/180,c=Math.abs(Math.cos(angle)),s=Math.abs(Math.sin(angle));
   const width=box.w*c+box.h*s,height=box.w*s+box.h*c;
   next.scale=Math.max(.3,Math.min(2,next.scale,92/width,92/height));
   const halfW=width*next.scale/2,halfH=height*next.scale/2,cx=box.x+box.w/2,cy=box.y+box.h/2;
   next.x=Math.max(4+halfW-cx,Math.min(96-halfW-cx,next.x));
   next.y=Math.max(4+halfH-cy,Math.min(96-halfH-cy,next.y));
   return next;
 }));
 const choose=(id:string,label:string,name:string,src:string|undefined,kind:string,text?:string)=>{if(name!=='None'&&text!==''){
   const previous=pieces.find(p=>p.id===id)?.anchor;
   if(previous){setSpin(true);setDegrees(previous.degrees)}
 }
 remember();if(name==='None'||text===''){setPieces(ps=>ps.filter(p=>p.id!==id));if(active===id)setActive(null);return}setPieces(ps=>{const old=ps.find(p=>p.id===id);return [...ps.filter(p=>p.id!==id),{id,label,name,src,kind,text,anchor:old?.anchor??(spin&&kind!=='band'?{
   degrees:wrap(degrees+((kind==='charm'||kind==='pin')&&pieces.some(p=>(p.kind==='charm'||p.kind==='pin')&&crownAnchor(p).degrees===degrees)?(id==='accessory3'?20:-20):0)),
   height:kind==='branding'?Math.max(48,24+pieces.filter(p=>p.kind==='band').length*8):kind==='feather'?32:14
 }:undefined),x:old?.x??(id==='accessory2'?-10:id==='accessory3'?-20:0),y:old?.y??0,angle:old?.angle??0,scale:old?.scale??1}]});setActive(id)};
 const canPlace=current&&current.kind!=='band';
 const place=(anchor:Anchor)=>{if(current&&canPlace){remember();update(current.id,{anchor})}};
 const selectPiece=(id:string)=>{
   const piece=pieces.find(p=>p.id===id);
   setActive(id||null);
   if(piece?.anchor){setSpin(true);setDegrees(piece.anchor.degrees)}
   else if(spin&&piece&&piece.kind!=='band')setDegrees(crownAnchor(piece).degrees);
 };
 const move=(dx:number,dy:number)=>{
   if(!current)return;
   if(spin&&canPlace){
     const a=crownAnchor(current);
     const next=wrap(a.degrees+dx*5);
     place({degrees:next,height:Math.max(5,Math.min(90,a.height-dy*4))});setDegrees(next);
   }else{remember();update(current.id,{x:current.x+dx,y:current.y+dy})}
 };
 const dialogRef=useDialogFocus(()=>review?setReview(false):onClose());
 const reviewRef=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(review)reviewRef.current?.querySelector<HTMLButtonElement>('button')?.focus()},[review]);
 const select=(id:string,label:string,assets:Record<string,string>,kind:string)=> <section className="hat-option-section"><label htmlFor={`pick-${id}`}>{label}<span>+${id==='one'||id==='two'?10:5} beyond package</span></label><select id={`pick-${id}`} value={pieces.find(p=>p.id===id)?.name??'None'} onChange={e=>choose(id,label,e.target.value,assets[e.target.value],kind)}><option>None</option>{Object.keys(assets).map(n=><option key={n}>{n}</option>)}</select></section>;
 const grid=(id:string,label:string,assets:Record<string,string>,kind:string)=><section className="hat-option-section"><h3>{label}<span>$7 beyond package</span></h3><div className="hat-choice-grid"><ImageChoice name="None" selected={!pieces.some(p=>p.id===id)} onClick={()=>choose(id,label,'None',undefined,kind)}/>{Object.entries(assets).map(([name,src])=><ImageChoice key={name} name={name} src={src} kind={kind} selected={pieces.some(p=>p.id===id&&p.name===name)} onClick={()=>choose(id,label,name,src,kind)}/>)}</div></section>;
 return <div className="hat-modal-backdrop"><div ref={dialogRef} tabIndex={-1} className="hat-modal" role="dialog" aria-modal="true" aria-label="Design your Cava hat">
  <header className="hat-modal-head"><BrandLogo/><span>YOUR HAT. YOUR WAY.</span><button aria-label="Close customizer" onClick={onClose}>×</button></header>
  <div className="hat-editor-layout" inert={review}><section className="hat-preview">
   <div className="hat-preview-toolbar"><button aria-pressed={spin} onClick={()=>{setSpin(!spin);if(!spin&&canPlace)setDegrees(crownAnchor(current).degrees);else setActive(null)}}>{spin?'Product':'360° guide'}</button>{!spin&&<button aria-label="Zoom hat" aria-pressed={zoom} onClick={()=>setZoom(!zoom)}>{zoom?'−':'+'}</button>}<button disabled={!history.length} onClick={()=>{setPieces(history[history.length-1]);setHistory(h=>h.slice(0,-1))}}>↶ Undo</button><button disabled={!pieces.length} onClick={()=>{remember();setPieces([]);setActive(null)}}>Start over</button><strong>{pricePending?'Hat price on request':`$${total}.00`}</strong></div>
   {spin?<div className="turntable">
     <Suspense fallback={<p>Loading 360° preview…</p>}><Turntable shape={shape} color={color} pieces={pieces} degrees={degrees} turn={setDegrees} place={place} key={shape+color} tie={tie} loadArtwork={loadArtwork}/></Suspense>
     <div className="turn-directions" role="group" aria-label="Hat view">{['Front','Right','Back','Left'].map((name,i)=><button key={name} aria-pressed={degrees===90*i} onClick={()=>setDegrees(90*i)}>{name}</button>)}</div>
     <label>Rotate hat <input type="range" aria-label="Rotate hat" min={0} max={359} value={degrees} onChange={e=>setDegrees(+e.target.value)}/>{degrees}°</label>
     <p>{canPlace?'Tap to place '+current.label.toLowerCase()+' · Drag to turn':'3D preview · Drag to turn'}</p>
   </div>:<div className={`hat-stage-wrap ${zoom?'zoomed':''}`}>{isIllustration(shape,color)&&<span className="illustration-note">Illustrative preview</span>}<div className="hat-stage" data-tone={color==='Tito'||color==='Bella'||color==='Ivory'||color==='Beige'||color==='Caramel'?'light':'dark'} onPointerDown={()=>setActive(null)}><img className="hat-photo" src={assetPath(cowboyHatRenders[shape][color])} alt={`${color} hat`} draggable={false}/>{pieces.map(piece=><PieceView key={piece.id} shape={shape} color={color} piece={piece} active={active===piece.id} onSelect={()=>selectPiece(piece.id)} onBegin={remember} onChange={p=>update(piece.id,p)}/>)}</div></div>}
   {pieces.length>0&&<label className="hat-mobile-layer-picker">Edit a detail<select aria-label="Select detail to edit" value={active??''} onChange={e=>selectPiece(e.target.value)}><option value="">Choose a detail</option>{pieces.map(p=><option key={p.id} value={p.id}>{p.label}: {p.name}</option>)}</select></label>}<div className="hat-layer-tray" aria-label="Select a piece to edit">{pieces.length===0?<p>{spin?'Choose a band or accessory to start.':'Add your first band to begin.'}</p>:pieces.map(p=><button key={p.id} className={active===p.id?'active':''} aria-pressed={active===p.id} onClick={()=>selectPiece(p.id)}>{p.label}</button>)}</div>
   {current?<><p className="hat-selected-name" aria-live="polite">Editing {current.label}: {current.name}{placementLabel(current.anchor)}</p><div className="hat-adjustments"><b>{current.label}</b><button aria-label="Move selected piece left" onClick={()=>move(-1,0)}><EditIcon name="left"/></button><button aria-label="Move selected piece up" onClick={()=>move(0,-1)}><EditIcon name="up"/></button><button aria-label="Move selected piece down" onClick={()=>move(0,1)}><EditIcon name="down"/></button><button aria-label="Move selected piece right" onClick={()=>move(1,0)}><EditIcon name="right"/></button><button aria-label="Rotate selected piece clockwise" onClick={()=>{remember();update(current.id,{angle:current.angle+15})}}><EditIcon name="rotate"/></button><button aria-label="Make selected piece smaller" disabled={current.scale<=.3} onClick={()=>{remember();update(current.id,{scale:Math.max(.3,current.scale-.1)})}}><EditIcon name="minus"/></button><button aria-label="Make selected piece larger" disabled={current.scale>=2} onClick={()=>{remember();update(current.id,{scale:Math.min(2,current.scale+.1)})}}><EditIcon name="plus"/></button><button onClick={()=>{remember();setPieces(ps=>ps.filter(p=>p.id!==current.id));setActive(null)}}>Remove</button></div></>:spin?null:<p className="hat-hint">{pieces.some(p=>p.anchor)?'Open the 360° guide for all placements.':'Select a detail to move, rotate or resize it.'}</p>}
   <button className="hat-primary" disabled={!sizesForShape(shape).includes(size)} onClick={()=>setReview(true)}>Review your hat <span>{pricePending?'Extras ':''}${total}.00 →</span></button>
  </section><section className="hat-options">
   <div className="hat-options-intro"><h2>Build your hat</h2><p>Basic bands $5 · Premium bands $10 · Accessories $7 · Branding $12</p><p>The 360° guide estimates placement. Cava confirms fit, materials and pricing.</p></div>
   {spin&&current?.anchor&&<button className="show-anchors" onClick={()=>{remember();update(current.id,{anchor:undefined});setSpin(false)}}>Move {current.label.toLowerCase()} to front photo</button>}
   <section className="hat-option-section"><h3>Hat style</h3><div className="hat-choice-grid">{Object.entries(currentHatRenders).map(([name,colors])=><ImageChoice key={name} name={name} src={Object.values(colors)[0]} selected={name===shape} onClick={()=>{setShape(name);setColor(Object.keys(colors)[0]);setSize(sizesForShape(name)[0])}}/>)}</div></section>
   <section className="hat-option-section"><h3>Color <span>{color}</span></h3><div className="hat-choice-grid">{Object.entries(currentHatRenders[shape]??cowboyHatRenders[shape]).map(([name,src])=><ImageChoice key={name} name={name} src={src} selected={name===color} onClick={()=>setColor(name)}/>)}</div></section>
   <section className="hat-option-section"><label htmlFor="retail-package">Individual package</label><select id="retail-package" value={packageName} onChange={e=>setPackageName(e.target.value)}><option>Classic</option><option>Signature</option><option>CAVA Reserve</option></select><p>Classic: 2 basic bands, 1 accessory, branding. Signature: 2 basic bands, 1 premium band, 2 accessories, branding. Reserve: 3 basic bands, 2 premium bands, 3 accessories, branding. Extra selections use the listed add-on prices.</p></section>{select('base','Basic band 1',baseBandAssets,'band')}{select('basic2','Basic band 2',baseBandAssets,'band')}{select('basic3','Basic band 3',baseBandAssets,'band')}{select('one','Premium band 1',layeredBandAssets,'band')}{select('two','Premium band 2',layeredBandAssets,'band')}
   <section className="hat-option-section"><label htmlFor="hat-tie">Band tie placement</label><select id="hat-tie" value={tie} onChange={e=>{setTie(e.target.value);if(spin){setDegrees(e.target.value==="Back"?180:90);setActive(null)}}}><option>Back</option><option>Side</option></select><p>See the band join in 360° view. Choose Back or Right to inspect it. The 3D preview is an approximation.</p></section>
   {grid('feather','Feather',featherAssets,'feather')}
   <section className="hat-option-section"><label htmlFor="hat-branding">Branding <span>{pricePending?'+$12':'Included in package'}</span></label><input id="hat-branding" placeholder="Your initials" maxLength={5} value={pieces.find(p=>p.id==='branding')?.text??''} onChange={e=>choose('branding','Branding',e.target.value,undefined,'branding',e.target.value.replace(/[^a-z]/gi,'').toUpperCase())}/><p>Up to five letters in one placement. Preview color adjusts for visibility; Cava confirms the final branding finish.</p></section>
   <section className="hat-option-section hat-catalog-accessories"><h3>Charms &amp; pins <span>$7 beyond package</span></h3><p>Numbers match Cava’s catalog. Accessories share your package allowance with feathers. Choose a slot, then a charm or pin.</p><div className="hat-accessory-slots" role="group" aria-label="Accessory placement">{['charm','accessory2','accessory3'].map((id,i)=><button key={id} aria-pressed={accessorySlot===id} onClick={()=>setAccessorySlot(id)}>Accessory {i+1}<small>{pieces.find(p=>p.id===id)?.name??'None'}</small></button>)}</div><div className="hat-accessory-tabs" role="group" aria-label="Accessory collection"><button aria-pressed={accessoryCategory==='charms'} onClick={()=>setAccessoryCategory('charms')}>Charms (32)</button><button aria-pressed={accessoryCategory==='pins'} onClick={()=>setAccessoryCategory('pins')}>Pins (23)</button></div><div className="hat-choice-grid hat-catalog-grid"><ImageChoice name="None" selected={!pieces.some(p=>p.id===accessorySlot)} onClick={()=>choose(accessorySlot,`Accessory ${['charm','accessory2','accessory3'].indexOf(accessorySlot)+1}`,'None',undefined,'charm')}/>{Object.entries(accessoryCategory==='charms'?catalogCharms:catalogPins).map(([name,src])=><ImageChoice key={name} name={name} src={src} selected={pieces.some(p=>p.id===accessorySlot&&p.src===src)} onClick={()=>choose(accessorySlot,`Accessory ${['charm','accessory2','accessory3'].indexOf(accessorySlot)+1}`,name,src,accessoryCategory==='pins'?'pin':'charm')}/>)}</div></section>
   <section className="hat-option-section"><h3>Hat size <button aria-expanded={sizeChart} aria-controls="editor-size-guide" onClick={()=>setSizeChart(!sizeChart)}>Size guide</button></h3><div className="hat-sizes">{sizesForShape(shape).map(s=><button key={s} className={size===s?'active':''} aria-pressed={size===s} onClick={()=>setSize(s)}>{s}</button>)}</div><div id="editor-size-guide" hidden={!sizeChart}>{sizeChart&&(shape==='Wool Cowboy'?<HatSizeGuide/>:<p>Contact Cava to confirm fit and availability for this style.</p>)}</div>{!sizesForShape(shape).includes(size)&&<p>Please choose an available size for this hat.</p>}</section>
   <section className="hat-option-section"><label htmlFor="hat-notes">Final details</label><textarea id="hat-notes" placeholder="Anything we should know about your hat?" maxLength={1000} value={notes} onChange={e=>setNotes(e.target.value)}/></section>
  </section></div>
  {review&&<div ref={reviewRef} className="hat-review" role="region" aria-label="Review your custom hat"><button className="review-close" onClick={()=>setReview(false)} aria-label="Back to editing">×</button><p className="review-eyebrow">YOUR FINAL EDIT</p><h2>Made your way.</h2><p>{color} · Size {size}</p><dl><div><dt>{shape} · {packageName}</dt><dd>{pricePending?'Price on request':'Package + extras'}</dd></div>{pieces.some(p=>p.kind==='band')&&<div><dt>Band tie</dt><dd>{tie}</dd></div>}{pieces.map(p=><div key={p.id}><dt>{p.label}: {p.name}{placementLabel(p.anchor)}</dt><dd>Selected</dd></div>)}<div><dt>{pricePending?'Accessory subtotal':'Total'}</dt><dd>${total}.00</dd></div></dl><p>Your selections and every piece’s position will be saved in this browser. This saves a design, not an order. Preview prices require final confirmation.</p><button className="hat-primary" onClick={()=>onSave({shape,color,size,pieces,notes,tie,total,packageName,viewDegrees:spin||pieces.some(p=>p.anchor)?degrees:undefined})}>Save to your bag →</button><button className="hat-secondary" onClick={()=>setReview(false)}>Keep editing</button></div>}
 </div></div>;
}
