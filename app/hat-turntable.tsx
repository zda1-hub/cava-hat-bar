import {useEffect, useRef, useState} from 'react';
import * as T from 'three';
import type {Piece} from './hat-editor';
import {wrap, type Anchor} from './hat-placement';

const colors:Record<string,string> = {Brown:'#613c28',Ivory:'#f2e7d6','Olive Green':'#55543b',Black:'#262425','Chocolate Brown':'#673d31',Caramel:'#dbab7e',Beige:'#c5ac8d'};
const rad=Math.PI/180;

// Build the crown and rolled brim as separate continuous surfaces. The crown
// UVs also define the order coordinates, independent of screen size and zoom.
function surface(point:(u:number,v:number)=>number[],cols=120,rows=32) {
  const geometry=new T.PlaneGeometry(1,1,cols,rows);
  const {position,uv}=geometry.attributes;
  for(let i=0;i<position.count;i++) {
    const [x,y,z]=point(uv.getX(i),uv.getY(i));
    position.setXYZ(i,x,y,z);
  }
  geometry.computeVertexNormals();
  return geometry;
}
function createView(canvas:HTMLCanvasElement,shape:string,color:string) {
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
  const scene=new T.Scene(), group=new T.Group();
  const camera=new T.OrthographicCamera(-2,2,2,-2,.1,40);
  camera.position.set(0,3.8,10);camera.lookAt(0,.5,0);
  const light=new T.DirectionalLight(0xfff8eb,2.1);
  light.position.set(-4,7,4);
  scene.add(group,light,new T.HemisphereLight(0xffffff,0xbba899,1.25));
  const fedora=shape.includes('Fedora'),straw=shape.includes('Straw');
  const tone=new T.Color(colors[color]??'#80583e');
  const crownPoint=(u:number,v:number,offset=0)=>{
    const a=u*2*Math.PI, x=Math.sin(a),z=Math.cos(a);
    const pinch=fedora?Math.max(z,0)**3*.3:.06*z;
    const r=1-.13*v-pinch*v*v+offset;
    return [x*r,v*(fedora?1.12:1.28)+.035-(fedora?0:.19*Math.exp(-14*x*x)*v**5),z*r*1.13];
  };
  // A small repeatable grain keeps the preview readable without large texture downloads.
  const grain=new Uint8Array(256*256*4);
  let seed=24;
  for(let i=0;i<grain.length;i+=4){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const value=192+(seed>>>26);
    grain.set([value,value,value,255],i);
  }
  const texture=new T.DataTexture(grain,256,256);
  texture.wrapS=texture.wrapT=T.RepeatWrapping;
  texture.repeat.set(4,1);
  texture.magFilter=T.LinearFilter;
  texture.needsUpdate=true;
  const add=(geo:T.BufferGeometry,shade:T.Color)=>{
    const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({map:texture,color:shade,side:T.DoubleSide,roughness:1}));
    group.add(mesh);return mesh;
  };
  const brim=(u:number,v:number)=>{
    const a=u*2*Math.PI,x=Math.sin(a),z=Math.cos(a);
    return [x*(.96+v*.94),.03+v*v*(fedora ? .05 : .54*x**4-.14*z*z),z*(1.08+v*1.01)];
  };
  add(surface(brim),tone);
  add(surface((u,v)=>{const p=brim(u,1);p[1]-=.045*v;return p},120,1),tone.clone().multiplyScalar(.78));
  const crown=add(surface(crownPoint),tone);
  add(surface((u,v)=>{
    const [x,,z]=crownPoint(u,1);
    const y=fedora?1.155:1.315;
    const r=1-v;
    const crease=fedora ? .22*Math.sin(Math.PI*v*.7):.19*Math.exp(-14*(Math.sin(2*Math.PI*u)*r)**2)+.11*v;
    return [x*r,y+.095*Math.sin(Math.PI*Math.min(1,3*v))-crease,z*r];
  }),tone);
  add(surface((u,v)=>crownPoint(u,.025+v*.105,.014),120,2),straw?new T.Color('#242122'):tone.clone().multiplyScalar(.58));
  const layers=new T.Group();group.add(layers);
  const render=()=>renderer.render(scene,camera);
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    const extent=Math.max(2.17,1.22*w/h);
    camera.left=-extent;camera.right=extent;camera.top=extent*h/w;camera.bottom=-camera.top;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));renderer.setSize(w,h,false);render();
  }
  const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
  function dispose(root:T.Group){
    root.traverse(obj=>{if(obj instanceof T.Mesh){obj.geometry.dispose();obj.material.map?.dispose();obj.material.dispose()}});
    root.clear();
  }
  return {
    turn(degrees:number){group.rotation.y=-degrees*rad;render()},
    pick(x:number,y:number){
      const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(x,y),camera);
      const hit=ray.intersectObjects(group.children,false)[0];
      if(hit?.object!==crown||!hit.uv)return;
      return {degrees:wrap(hit.uv.x*360),height:Math.max(5,Math.min(90,Math.round(hit.uv.y*100)))};
    },
    draw(pieces:Piece[],feather?:HTMLImageElement){
      dispose(layers);
      for(const p of pieces){
        if(p.kind!=='branding'&&p.kind!=='feather')continue;
        const isBrand=p.kind==='branding';
        const anchor=p.anchor??{degrees:wrap((isBrand?0:36)+p.x*2.4),height:Math.min(85,Math.max(10,(isBrand?47:30)-p.y*3))};
        const label=document.createElement('canvas');label.width=512;label.height=160;
        if(isBrand){
          const ctx=label.getContext('2d')!;ctx.font='bold 128px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';
          ctx.fillStyle=tone.r>.48?'#42271a':'#fff1d6';ctx.fillText(p.text??'',256,84,490);
        }else if(!feather)continue;
        const image=isBrand?label:feather!;
        const map=new T.CanvasTexture(image);map.colorSpace=T.SRGBColorSpace;
        const width=(isBrand ? .78:.91)*p.scale,height=width*image.height/image.width;
        const angle=p.angle*rad;
        const geometry=surface((u,v)=>{
          const dx=(u-.5)*width,dy=(v-.5)*height;
          const h=anchor.height/100+(dy*Math.cos(angle)-dx*Math.sin(angle))/1.25;
          const around=anchor.degrees*rad+dx*Math.cos(angle)+dy*Math.sin(angle);
          return crownPoint(around/(2*Math.PI),Math.max(.01,h),isBrand ? .024:.04);
        },36,12);
        layers.add(new T.Mesh(geometry,new T.MeshBasicMaterial({map,transparent:true,alphaTest:.05,side:T.DoubleSide})));
      }
      render();
    },
    close(){observer.disconnect();dispose(group);renderer.dispose();renderer.forceContextLoss()}
  };
}

type Props={shape:string;color:string;pieces:Piece[];degrees:number;turn:(n:number)=>void;place:(a:Anchor)=>void;loadFeather:(src:string)=>Promise<string>};
export default function Turntable({shape,color,pieces,degrees,turn,place,loadFeather}:Props){
  const canvas=useRef<HTMLCanvasElement>(null),view=useRef<ReturnType<typeof createView>|null>(null);
  const drag=useRef<{x:number;y:number;angle:number}|null>(null);
  const [error,setError]=useState('');
  useEffect(()=>{
    try{view.current=createView(canvas.current!,shape,color);setError('')}
    catch{setError('3D unavailable on this device. Switch to Photo to continue.')}
    return ()=>{view.current?.close();view.current=null};
  },[shape,color]);
  useEffect(()=>view.current?.turn(degrees),[degrees,shape,color]);
  useEffect(()=>{
    const scene=view.current;if(!scene)return;
    let live=true;
    setError('');
    const src=pieces.find(p=>p.kind==='feather')?.src;
    if(src){
      loadFeather(src).then(async url=>{
        const img=new Image();img.src=url;await img.decode();
        if(live)scene.draw(pieces,img);
      }).catch(()=>{if(live){scene.draw(pieces);setError('Feather unavailable. Try another feather.')}});
    }else scene.draw(pieces);
    return ()=>{live=false};
  },[shape,color,pieces,loadFeather]);
  return <>
    <canvas ref={canvas} aria-label="360 degree hat placement preview" onContextMenu={e=>e.preventDefault()}
      onPointerDown={e=>{if(!e.isPrimary)return;e.currentTarget.setPointerCapture(e.pointerId);drag.current={x:e.clientX,y:e.clientY,angle:degrees}}}
      onPointerMove={e=>{const d=drag.current;if(d&&e.isPrimary)turn(wrap(d.angle-(e.clientX-d.x)*270/e.currentTarget.clientWidth))}}
      onPointerCancel={()=>{drag.current=null}}
      onPointerUp={e=>{
        const d=drag.current;drag.current=null;
        if(!d||Math.hypot(d.x-e.clientX,d.y-e.clientY)>6)return;
        const r=e.currentTarget.getBoundingClientRect();
        const anchor=view.current?.pick((e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height);
        if(anchor)place(anchor);
      }}/>
    {error&&<p role="alert">{error}</p>}
  </>;
}
