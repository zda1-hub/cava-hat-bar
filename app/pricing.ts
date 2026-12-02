// Event prices and terms: CAVA Prices 2.pdf, pages 3–4.
// Retail preview prices are separate and still require final owner approval.
export const eventQuantities = ['25–50', '51–100', '101–150', '151–200', '200+'];
export const eventPackages = [
  {name: 'Straw Edition', includes: 'Includes 4 curated accessories', prices: [98, 95, 92, 89, 86]},
  {name: 'Suede – Luxe', includes: 'Includes up to 4 curated accessories', prices: [60, 57, 54, 51, 49]},
  {name: 'Signature Wool', includes: 'Includes 5 curated accessories', prices: [130, 127, 124, 121, 119]},
] as const;
export const eventTerms = {retainer: 0.5, balanceDays: 30} as const;
export function eventEstimate(packageName: string, quantity: number) {
  const collection = eventPackages.find(p => p.name === packageName);
  if (!collection || !Number.isSafeInteger(quantity) || quantity < 25 || quantity === 200) return null;
  const tier = quantity <= 50 ? 0 : quantity <= 100 ? 1 : quantity <= 150 ? 2 : quantity < 200 ? 3 : 4;
  const each = collection.prices[tier];
  return {each, total: each * quantity, retainer: each * quantity * eventTerms.retainer};
}
export const retailBasePrices: Record<string, number> = {Fitted: 170, Adjustable: 130, 'Tear Drop': 130, Camo: 90, 'Poly Blend': 75, Poly: 65, Straw: 50};
export const retailPackages = {
 Classic:{Suede:57,Wool:148,basic:2,premium:0,accessories:1},
 Signature:{Suede:70,Wool:162,basic:2,premium:1,accessories:2},
 'CAVA Reserve':{Suede:88,Wool:180,basic:3,premium:2,accessories:3},
} as const;
export const accessoryPrice = 7;
export const basicBandPrice = 5;
export const premiumBandPrice = 10;
export const brandingPrice = 12;
export function designTotal(shape:string,pieces:{kind:string;id?:string}[],packageName='Classic') {
 const material=shape.startsWith('Suede')?'Suede':shape==='Wool Cowboy'?'Wool':null;
 if(!material)return (retailBasePrices[shape]??0)+pieces.reduce((sum,p)=>sum+(p.kind==='branding'?12:p.kind==='band'?(p.id==='one'||p.id==='two'?10:5):7),0);
 const pack=retailPackages[packageName as keyof typeof retailPackages]??retailPackages.Classic;
 const basic=pieces.filter(p=>p.kind==='band'&&p.id!=='one'&&p.id!=='two').length;
 const premium=pieces.filter(p=>p.kind==='band'&&(p.id==='one'||p.id==='two')).length;
 const accessories=pieces.filter(p=>p.kind!=='branding'&&p.kind!=='band').length;
 return pack[material]+Math.max(0,basic-pack.basic)*5+Math.max(0,premium-pack.premium)*10+Math.max(0,accessories-pack.accessories)*7;
}
export const hasRetailPrice=(shape:string)=>shape.startsWith('Suede')||shape==='Wool Cowboy'||retailBasePrices[shape]!==undefined;
export const money = (amount: number) => new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD', maximumFractionDigits: 2}).format(amount);
