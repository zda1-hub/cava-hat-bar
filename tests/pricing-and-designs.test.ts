import test from 'node:test';
import assert from 'node:assert/strict';
import {eventEstimate, eventTerms, designTotal} from '../app/pricing';
import {readSavedBag} from '../app/saved-designs';
import {assetPath} from '../app/asset-path';
import {catalog} from '../app/catalog';
import {currentHatRenders, hatProducts} from '../app/hat-products';
import {onProduct,placeArtwork} from '../app/hat-placement';
import {readFile} from 'node:fs/promises';

test('all event tier boundaries match the owner PDF; 200 is never silently assigned', () => {
  for (const [name, expected] of [['Straw Edition', [98,95,92,89,86]], ['Suede – Luxe', [60,57,54,51,49]], ['Signature Wool', [130,127,124,121,119]]] as const) {
    for (const [i, counts] of [[25,50],[51,100],[101,150],[151,199],[201,250]].entries()) {
      for (const count of counts) {
        const quote = eventEstimate(name,count)!;
        assert.equal(quote.each,expected[i]);
        assert.equal(quote.total,count*expected[i]);
        assert.equal(quote.retainer,quote.total*.5);
      }
    }
    assert.equal(eventEstimate(name,200),null);
  }
  for (const count of [0,24,25.5,NaN,Infinity]) assert.equal(eventEstimate('Straw Edition',count),null);
  assert.equal(eventEstimate('unknown',50),null);
  assert.equal(eventTerms.balanceDays,30);
});

const design = {shape:'Tear Drop',color:'Mocha TD Cowboy',size:'M',notes:'Keep the charm on the side',tie:'Side',total:1,pieces:[
  {id:'base',label:'Base band',name:'Beige Linen',src:'/cowboy-renderings/3ychtu.png',kind:'band',x:1,y:-2,angle:15,scale:.8},
  {id:'branding',label:'Branding',name:'AB',text:'AB',kind:'branding',x:3,y:4,angle:30,scale:1.2},
]};
const item = {id:'saved-1',name:'Custom Tear Drop hat',size:'M',price:1,image:'old-file.png',design};
test('legacy and versioned bags retain individual transforms and recompute preview totals', () => {
  for (const raw of [JSON.stringify([item]),JSON.stringify({version:1,items:[item]})]) {
    const bag = readSavedBag(raw);
    assert.equal(bag[0].price,147);
    assert.equal(bag[0].design?.total,147);
    assert.deepEqual(bag[0].design?.pieces,design.pieces);
    assert.equal(bag[0].design?.tie,'Side');
  }
  assert.equal(designTotal('Tear Drop',Array(5).fill({kind:'band'}).concat({kind:'branding'})),167);
});
test('corrupt or unsupported saved designs fail safely instead of crashing the editor', () => {
  for (const raw of ['{bad','{}',JSON.stringify([null]),JSON.stringify([{...item,design:{...design,shape:'missing'}}]),JSON.stringify([item,item]),JSON.stringify([{...item,design:{...design,pieces:[{...design.pieces[0],scale:0}]}}])]) assert.throws(()=>readSavedBag(raw));
});
test('GitHub Pages saved asset IDs migrate without duplicated subdirectories', () => {
  assert.equal(assetPath('/cowboy-renderings/3ychtu.png'),'./cowboy-renderings/3ychtu.png');
  assert.equal(assetPath('/cava-hat-bar/cowboy-renderings/3ychtu.png'),'./cowboy-renderings/3ychtu.png');
  const legacy = {...item,design:{...design,pieces:[{...design.pieces[0],src:'/cava-hat-bar/cowboy-renderings/3ychtu.png'}]}};
  assert.equal(readSavedBag(JSON.stringify([legacy]))[0].design?.pieces[0].src,'/cowboy-renderings/3ychtu.png');
});

test('all supplied variants have matching product/editor images and no invented retail prices', async () => {
  assert.equal(catalog.length,12);
  assert.deepEqual(Object.keys(currentHatRenders),['Wool Cowboy','Straw Cowboy','Suede Fedora','Suede Cowboy']);
  for(const p of catalog){
    assert.equal(p.price,p.material==='Suede'?57:p.material==='Wool'?148:null);
    assert.equal(p.worn,p.id==='wool-espresso'?'/cava-shoot/brown-cowboy.jpg':null);
    assert.equal(currentHatRenders[p.shape][p.color],p.image);
    const bytes=await readFile(new URL(`../public${p.image}`,import.meta.url));
    assert.equal(bytes.subarray(1,4).toString(),'PNG');
    if(p.material==='Wool')assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],[560,374]);
    else assert.ok(bytes.readUInt32BE(16)>=1000 && bytes.readUInt32BE(20)>=1000);
    assert.equal(bytes[25],6,'RGBA cutout required');
  }
});

test('new hat designs preserve identity/transforms and label accessory-only prices on reopen', () => {
  for(const p of hatProducts){
    const saved={...item,design:{...design,shape:p.shape,color:p.color}};
    const restored=readSavedBag(JSON.stringify({version:1,items:[saved]}))[0];
    assert.equal(restored.pricePending,p.material==='Straw');
    assert.equal(restored.price,p.material==='Suede'?57:p.material==='Wool'?148:17);
    assert.equal(restored.image,p.image);
    assert.deepEqual(restored.design?.pieces,design.pieces);
    assert.equal(restored.design?.shape,p.shape);
    assert.equal(restored.design?.color,p.color);
  }
});

test('new reference layers share a normalized canvas while legacy layouts stay unchanged', () => {
  const original={x:27,y:41.7,w:47.9,h:15.2};
  assert.deepEqual(placeArtwork(original,'band','Tear Drop'),original);
  for(const p of hatProducts){
    const band=placeArtwork(original,'band',p.shape,p.color);
    const feather=placeArtwork({x:48.9,y:31.5,w:34.2,h:24.3},'feather',p.shape,p.color);
    assert.ok(band.x>=0&&band.x+band.w<=100&&band.y+band.h<=100);
    assert.ok(feather.w<band.w,'feather must not dominate the hat');
    assert.ok(Math.abs((feather.y+feather.h)-(band.y+band.h/2))<.01,'feather base meets the band anchor');
  }
});

test('individual packages include their allowances and charge only extras',()=>{
 for(const [name,suede,wool] of [['Classic',57,148],['Signature',70,162],['CAVA Reserve',88,180]] as const){assert.equal(designTotal('Suede Cowboy',[],name),suede);assert.equal(designTotal('Wool Cowboy',[],name),wool);}
 const pieces=[{kind:'band',id:'base'},{kind:'band',id:'basic2'},{kind:'branding'},{kind:'charm'}];
 assert.equal(designTotal('Suede Cowboy',pieces,'Classic'),57);
 assert.equal(designTotal('Suede Cowboy',[...pieces,{kind:'band',id:'one'},{kind:'feather'}],'Classic'),74);
});

 test('email inquiries use the owner address and safely encode selections',async()=>{const {emailInquiry,hatInquiry}=await import('../app/contact');const uri=emailInquiry('Hat & event','Notes: A&B\nDate: tomorrow');assert.ok(uri.startsWith('mailto:cavahatbar@gmail.com?'));const params=new URLSearchParams(uri.split('?')[1]);assert.equal(params.get('subject'),'Hat & event');assert.equal(params.get('body'),'Notes: A&B\nDate: tomorrow');assert.ok(hatInquiry([]).includes('Preferred contact'));});

test('all numbered catalog accessories exist, reopen, and share package allowances',async()=>{
 const {catalogCharms,catalogPins}=await import('../app/catalog-accessories');
 assert.equal(Object.keys(catalogCharms).length,32);assert.equal(Object.keys(catalogPins).length,23);
 for(const [name,src] of Object.entries({...catalogCharms,...catalogPins})){
  const bytes=await readFile(new URL(`../public${src}`,import.meta.url));assert.equal(bytes.subarray(1,4).toString(),'PNG');assert.equal(bytes[25],6);
  const piece={id:'accessory2',kind:name.startsWith('Pin')?'pin':'charm',name,label:'Accessory 2',src,x:-10,y:0,scale:.8,angle:15};
  const raw={...item,design:{...design,shape:'Suede Cowboy',color:'Caramel',packageName:'Signature',pieces:[piece]}};
  assert.deepEqual(readSavedBag(JSON.stringify([raw]))[0].design?.pieces,[piece]);
 }
 const a=[{id:'feather',kind:'feather'},{id:'charm',kind:'charm'},{id:'accessory2',kind:'pin'}];
 assert.equal(designTotal('Suede Cowboy',a,'Classic'),71);assert.equal(designTotal('Suede Cowboy',a,'Signature'),77);assert.equal(designTotal('Suede Cowboy',a,'CAVA Reserve'),88);
 assert.equal(designTotal('Suede Cowboy',[...a,{id:'accessory3',kind:'pin'}],'CAVA Reserve'),95);
});

import {hatInquiry} from '../app/contact';
import {wrap} from '../app/hat-placement';
test('independent 360 placements round-trip into the quote and reject invalid coordinates',()=>{
  const anchor={degrees:wrap(-180),height:48};
  const pieces=[{...design.pieces[1],anchor},{...design.pieces[0],kind:'feather',id:'feather',anchor:{degrees:wrap(450),height:20}}];
  const read=()=>readSavedBag(JSON.stringify([{...item,design:{...design,pieces}}]));
  assert.deepEqual(read()[0].design?.pieces.map(p=>p.anchor?.degrees),[180,90]);
  assert.match(hatInquiry(read()),/back \(180°.*right \(90°/);
  anchor.height=130;
  assert.throws(read,/Invalid crown placement/);
});

test('rear charms and side pins retain their angles, band tie and package allowances',()=>{
  const pieces:import('../app/hat-editor').Piece[]=[design.pieces[0],
    {id:'charm',label:'Accessory 1',name:'Charm 01',kind:'charm',src:'/catalog-accessories/charm-01.png',x:0,y:0,angle:15,scale:1,anchor:{degrees:180,height:14}},
    {id:'accessory2',label:'Accessory 2',name:'Pin 03',kind:'pin',src:'/catalog-accessories/pin-03.png',x:-10,y:0,angle:0,scale:1,anchor:{degrees:90,height:17}}];
  const read=()=>readSavedBag(JSON.stringify([{...item,design:{...design,shape:'Wool Cowboy',color:'Brown',size:'7',pieces,tie:'Back'}}]));
  const saved=read();
  assert.equal(saved[0].price,155);
  assert.match(hatInquiry(saved),/Charm 01 · back \(180°.*Pin 03 · right \(90°.*Band tie: Back/);
  assert.deepEqual(saved[0].design?.pieces,pieces);
  pieces[1]={...pieces[1],anchor:{degrees:360,height:14}};
  assert.throws(read,/Invalid crown placement/);
});

test('the product image shows front details and hides rear details for every hat',()=>{
  for(const {shape,color} of hatProducts){
    const box={x:0,y:0,w:5,h:5};
    const front=onProduct({degrees:0,height:14},box,shape,color);
    assert.ok(front && front.left>25 && front.left<55 && front.top>45 && front.top<70);
    assert.equal(onProduct({degrees:180,height:14},box,shape,color),null);
  }
});
