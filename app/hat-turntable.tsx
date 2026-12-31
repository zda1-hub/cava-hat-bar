import {useEffect, useRef, useState} from 'react';
import * as T from 'three';
import type {Piece} from './hat-editor';
import {assetPath} from './asset-path';
import {cowboyHatRenders} from './hat-assets';
import {fabric,ribbon} from './hat-materials';
import {crownAnchor,wrap, type Anchor} from './hat-placement';

const colors:Record<string,string> = {Espresso:'#392a26',Tito:'#f4e8d8',Dante:'#19181a',Bella:'#dcb495',Cognac:'#884e30',Brown:'#613c28',Ivory:'#f2e7d6','Olive Green':'#55543b',Black:'#262425','Chocolate Brown':'#673d31',Caramel:'#dbab7e',Beige:'#c5ac8d'};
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
  camera.position.set(0,4.35,10);camera.lookAt(0,.41,0);
  const light=new T.DirectionalLight(0xfff8eb,2.1);
  light.position.set(-4,7,4);
  scene.add(group,light,new T.HemisphereLight(0xffffff,0xbba899,1.25));
  const fedora=shape.includes('Fedora'),straw=shape.includes('Straw'),suede=shape==='Suede Cowboy';
  const rimLight=new T.DirectionalLight(0xfff2de,fedora?2.1:1.05);
  rimLight.position.set(3,4,-5);scene.add(rimLight);
  const tone=new T.Color(colors[color]??'#80583e');
  const height=fedora?1.09:suede?1.2:1.38;
  const tau=2*Math.PI;
  const crownPoint=(u:number,v:number,offset=0)=>{
    const a=u*tau, x=Math.sin(a),z=Math.cos(a);
    const t=Math.min(1,v);
    const pinch=Math.exp(-(((Math.abs(x)-.61)/.31)**2))*Math.max(0,z)*t**3;
    const r=1-(suede ? .045:.13)*t-.06*t**6-(fedora ? .34:suede ? .04:.13)*pinch+offset;
    const dip=fedora ? .2*Math.max(z,0)**5+.025*x*x:suede ? .085*z:.19*Math.exp(-11*x*x)+.055*x*x;
    return [x*r,.04+height*v-dip*t**4,z*r*1.12];
  };
  const materials=new Map<T.MeshStandardMaterial,number>();
  function add(geo:T.BufferGeometry,factor=1,shade?:(u:number,v:number)=>number){
    if(shade){
      const uv=geo.attributes.uv,values=[];
      for(let i=0;i<uv.count;i++){
        const k=shade(uv.getX(i),uv.getY(i));
        values.push(k,k,k);
      }
      geo.setAttribute('color',new T.Float32BufferAttribute(values,3));
    }
    const mat=new T.MeshStandardMaterial({color:tone.clone().multiplyScalar(factor),side:T.DoubleSide,
      roughness:straw ? .86:.97,vertexColors:!!shade});
    const mesh=new T.Mesh(geo,mat);
    group.add(mesh);materials.set(mat,factor);return mesh;
  }
  const brim=(u:number,v:number)=>{
    const a=u*tau,x=Math.sin(a),z=Math.cos(a);
    const curl=fedora ? .05+.036*x:suede ? .55*x**4-.14*z*z:.49*x**4-.16*z*z;
    return [x*(.96+v*(fedora?1.09:.95)),.03+v*v*curl,z*(1.08+v*1.01)];
  };
  add(surface(brim),1,(_u,v)=>1-.71*Math.exp(-10*v)-.14*Math.exp(-(((v-.968)*110)**2)));
  // Rounded bound edge and a separate top crown with a recessed crease.
  add(surface((u,v)=>{
    const p=brim(u,1),r=.024*Math.sin(v*tau);
    p[0]+=r*Math.sin(u*tau);p[2]+=r*Math.cos(u*tau);p[1]+=.025*Math.cos(v*tau);
    return p;
  },120,12),.83);
  const crown=add(surface(crownPoint),1,(_u,v)=>1-.38*Math.exp(-12*v)-.19*Math.exp(-(((v-.145)*60)**2)));
  const top=add(surface((u,v)=>{
    const [x,y,z]=crownPoint(u,1);
    const r=1-v;
    const ridge=.095*Math.sin(Math.min(v*6,Math.PI));
    const bowl=fedora||suede ? .24*Math.sin(v*Math.PI*.83):.33*Math.exp(-14*(x*r)**2);
    const blend=T.MathUtils.smoothstep(v,0,.6);
    return [x*r,y*(1-blend)+(.04+height-bowl)*blend+ridge,z*r];
  },120,48),.97);
  // Smooth the junction between the two UV islands at the shoulder.
  const sideNormals=crown.geometry.attributes.normal,topNormals=top.geometry.attributes.normal;
  for(let col=0;col<=120;col++){
    for(let row=0;row<6;row++){
      const i=row*121+col,j=(48-row)*121+col;
      const side=new T.Vector3().fromBufferAttribute(sideNormals,i);
      const lid=new T.Vector3().fromBufferAttribute(topNormals,j);
      const avg=side.clone().add(lid).normalize();
      side.lerp(avg,1-row/6).normalize();lid.lerp(avg,1-row/6).normalize();
      sideNormals.setXYZ(i,side.x,side.y,side.z);topNormals.setXYZ(j,lid.x,lid.y,lid.z);
    }
  }
  const base=add(surface((u,v)=>crownPoint(u,.026+v*.101,.018),120,8),.79,(_u,v)=>v<.13||v>.87 ? .65:1);
  if(straw){materials.delete(base.material);base.material.color.set('#201d1b')}
  const buckle=new T.Mesh(new T.TorusGeometry(.06,.011,8,32),new T.MeshStandardMaterial({color:0xeadcc7,metalness:.45,roughness:.4}));
  const buckleAngle=1.22;
  const [bx,by,bz]=crownPoint(buckleAngle/tau,.08,.04);
  buckle.position.set(bx,by,bz);buckle.rotation.y=buckleAngle;
  group.add(buckle);
  const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=256;
  const ctx=shadowCanvas.getContext('2d')!,falloff=ctx.createRadialGradient(128,128,0,128,128,128);
  falloff.addColorStop(0,'#23160e55');falloff.addColorStop(.58,'#23160e22');falloff.addColorStop(1,'#23160e00');
  ctx.fillStyle=falloff;ctx.fillRect(0,0,256,256);
  const shadow=new T.Mesh(new T.PlaneGeometry(4.2,4.4),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false}));
  shadow.rotation.x=-Math.PI/2;shadow.position.y=-.18;group.add(shadow);
  const layers=new T.Group();group.add(layers);
  const render=()=>renderer.render(scene,camera);
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    const extent=Math.max(2.21,1.39*w/h);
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
      group.updateMatrixWorld();
      const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(x,y),camera);
      const hit=ray.intersectObjects(group.children,false)[0];
      if(!hit||(hit.object!==crown&&hit.object!==base)||!hit.uv)return;
      return {degrees:wrap(hit.uv.x*360),height:Math.max(5,Math.min(90,hit.object===base?10:Math.round(hit.uv.y*100)))};
    },
    finish(image:HTMLImageElement){
      const map=fabric(image,fedora);
      for(const [material,factor] of materials){
        material.color.setScalar(factor);
        material.map=map;
        material.bumpMap=map;
        material.bumpScale=straw ? .008:.003;
        material.needsUpdate=true;
      }
      render();
    },
    draw(pieces:Piece[],images:Map<string,HTMLImageElement>,tie:string){
      dispose(layers);
      const slots=['base','basic2','basic3','one','two'];
      const bands=pieces.filter(p=>p.kind==='band').sort((a,b)=>slots.indexOf(a.id)-slots.indexOf(b.id));
      buckle.visible=!bands.length&&!fedora&&!suede;
      const basic=bands.filter(p=>slots.indexOf(p.id)<3);
      const ribbonHeight=basic.length>1 ? .145:.19;
      for(const [index,p] of bands.entries()){
        const img=images.get(p.id);if(!img)continue;
        const premium=slots.indexOf(p.id)>=3;
        const center=premium?(p.id==='two' ? .19:.095):.035+ribbonHeight*(index+.5);
        const strip=ribbon(img);
        // Preserve fine chains at their natural aspect ratio rather than
        // stretching them to the width of a fabric band.
        const chainHeight=T.MathUtils.clamp(strip.height/strip.width*.86,.033,.13);
        const thickness=(premium ? chainHeight:ribbonHeight)*p.scale;
        const mid=Math.min(.82,Math.max(.052,center-p.y*.026));
        const map=new T.CanvasTexture(strip);
        map.colorSpace=T.SRGBColorSpace;map.wrapS=T.MirroredRepeatWrapping;
        map.repeat.x=4;map.offset.x=p.x*.03;map.anisotropy=4;
        const offset=.029+index*.009;
        const geometry=surface((u,v)=>{
          const level=mid+Math.sin(p.angle*rad)*Math.sin(u*tau)*.09+(v-.5)*thickness*1.6;
          return crownPoint(u,Math.max(.01,level),offset);
        },144,12);
        const mat=new T.MeshStandardMaterial({map,color:new T.Color().setScalar(1.36),alphaTest:.13,side:T.DoubleSide,roughness:premium ? .5:.93});
        layers.add(new T.Mesh(geometry,mat));
        // Fold the same fabric into a gathered wrap at the chosen join.
        if(p===basic[basic.length-1]||(!basic.length&&index===0)){
          const join=tie==='Side' ? .25:.5;
          const loop=surface((u,v)=>crownPoint(join+(u-.5)*.036,mid+(v-.5)*thickness*1.95,
            offset+.023+.047*Math.sin(u*Math.PI)+.012*Math.sin(5*u*Math.PI)),32,10);
          const fold=map.clone();fold.repeat.x=.13;fold.offset.x=.46;fold.needsUpdate=true;
          layers.add(new T.Mesh(loop,new T.MeshStandardMaterial({map:fold,alphaTest:.13,side:T.DoubleSide})));
        }
      }
      for(const p of pieces){
        if(p.kind==='band')continue;
        const isBrand=p.kind==='branding',small=p.kind==='pin'||p.kind==='charm';
        const anchor=crownAnchor(p);
        let image:HTMLImageElement|HTMLCanvasElement|undefined=images.get(p.id);
        if(isBrand){
          const label=document.createElement('canvas');label.width=512;label.height=160;
          const ctx=label.getContext('2d')!;ctx.font='bold 128px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';
          ctx.fillStyle=tone.r>.48?'#42271a':'#fff1d6';ctx.fillText(p.text??'',256,84,490);
          image=label;
        }
        if(!image)continue;
        const map=new T.CanvasTexture(image);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
        const width=(small?(p.kind==='pin' ? .31:.27):isBrand ? .78:.91)*p.scale;
        const size=width/Math.max(1,image.height/image.width);
        const angle=p.angle*rad;
        const geometry=surface((u,v)=>{
          const dx=(u-.5)*size,dy=(v-.5)*size*image.height/image.width;
          const h=anchor.height/100+(dy*Math.cos(angle)-dx*Math.sin(angle))/height;
          const around=anchor.degrees*rad+dx*Math.cos(angle)+dy*Math.sin(angle);
          const joinAngle=tie==='Side'?Math.PI/2:Math.PI;
          const overFold=bands.length && h<.6 ? T.MathUtils.smoothstep(Math.cos(around-joinAngle),.95,.994) : 0;
          const lift=(bands.length ? .082:.045)+overFold*.078+(small ? .018:0);
          return crownPoint(around/tau,Math.max(.004,h),lift);
        },36,16);
        layers.add(new T.Mesh(geometry,new T.MeshBasicMaterial({map,transparent:true,alphaTest:.05,side:T.DoubleSide})));
      }
      render();
    },
    close(){observer.disconnect();dispose(group);renderer.dispose();renderer.forceContextLoss()}
  };
}

type Props={shape:string;color:string;pieces:Piece[];degrees:number;turn:(n:number)=>void;place:(a:Anchor)=>void;tie:string;loadArtwork:(src:string,kind:string)=>Promise<string>};
export default function Turntable({shape,color,pieces,degrees,turn,place,tie,loadArtwork}:Props){
  const canvas=useRef<HTMLCanvasElement>(null),view=useRef<ReturnType<typeof createView>|null>(null);
  const drag=useRef<{x:number;y:number;angle:number}|null>(null);
  const [error,setError]=useState('');
  useEffect(()=>{
    try{
      const scene=createView(canvas.current!,shape,color);
      view.current=scene;
      setError('');
      const img=new Image();img.src=assetPath(cowboyHatRenders[shape][color]);
      img.decode().then(()=>{if(view.current===scene)scene.finish(img)}).catch(()=>{/* retain the color material */});
    }
    catch{setError('3D unavailable on this device. Switch to Photo to continue.')}
    return ()=>{view.current?.close();view.current=null};
  },[shape,color]);
  useEffect(()=>view.current?.turn(degrees),[degrees,shape,color]);
  useEffect(()=>{
    const scene=view.current;if(!scene)return;
    let live=true;
    setError('');
    const images=new Map<string,HTMLImageElement>();
    const missing:string[]=[];
    Promise.all(pieces.map(async p=>{
      if(!p.src)return;
      try{
        const img=new Image();img.src=await loadArtwork(p.src,p.kind);
        await img.decode();images.set(p.id,img);
      }catch{missing.push(p.name)}
    })).then(()=>{
      if(!live)return;
      scene.draw(pieces,images,tie);
      if(missing.length)setError('Could not preview '+missing.join(', '));
    });
    return ()=>{live=false};
  },[shape,color,pieces,loadArtwork,tie]);
  return <>
    <canvas ref={canvas} aria-label="360 degree hat placement preview" onContextMenu={e=>e.preventDefault()}
      onPointerDown={e=>{if(!e.isPrimary)return;e.currentTarget.setPointerCapture(e.pointerId);drag.current={x:e.clientX,y:e.clientY,angle:degrees}}}
      onPointerMove={e=>{const d=drag.current;if(d&&e.isPrimary&&Math.abs(d.x-e.clientX)>3)turn(wrap(d.angle-(e.clientX-d.x)*270/e.currentTarget.clientWidth))}}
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
