import {savedSizes} from './hat-sizes';
import type {HatDesign} from './hat-editor';
import {cowboyHatRenders} from './hat-assets';
import {designTotal, hasRetailPrice} from './pricing';
import {catalog, legacyCatalog} from './catalog';

export type BagItem = {id: string; name: string; size: string; price: number; pricePending?: boolean; image: string; design?: HatDesign};
const text = (value: unknown, max: number): value is string => typeof value === 'string' && value.length <= max;
const kinds = new Set(['band', 'feather', 'charm', 'pin', 'branding']);
const ids = new Set(['base', 'basic2', 'basic3', 'one', 'two', 'feather', 'charm', 'accessory2', 'accessory3', 'branding']);
export function readSavedBag(raw: string): BagItem[] {
  const parsed = JSON.parse(raw);
  const items = Array.isArray(parsed) ? parsed : parsed?.version === 1 ? parsed.items : null;
  if (!Array.isArray(items) || items.length > 200) throw new Error('Unrecognized saved bag');
  const seen = new Set<string>();
  return items.map((item: BagItem) => {
    if (!item || !text(item.id, 100) || seen.has(item.id) || !savedSizes.includes(item.size)) throw new Error('Invalid saved item');
    seen.add(item.id);
    if (!item.design) {
      const product = [...catalog,...legacyCatalog].find(p => p.name === item.name);
      if (!product) throw new Error('Unknown saved product');
      return {...item, name: product.name, price: product.price??0, pricePending:product.price==null, image: product.image};
    }
    const d = {...item.design, pieces: Array.isArray(item.design.pieces) ? item.design.pieces.map(p => typeof p?.src === 'string' ? {...p, src: p.src.replace(/^\/?cava-hat-bar\//, '/')} : p) : item.design.pieces};
    if (!cowboyHatRenders[d.shape]?.[d.color] || !savedSizes.includes(d.size) || !text(d.notes, 1000) || !['Back', 'Side'].includes(d.tie) || !Array.isArray(d.pieces) || d.pieces.length > 10) throw new Error('Invalid saved design');
    if(d.viewDegrees!==undefined&&(!Number.isInteger(d.viewDegrees)||d.viewDegrees<0||d.viewDegrees>=360))throw new Error('Invalid saved view');
    const pieceIds = new Set<string>();
    for (const p of d.pieces) {
      if (!p || !ids.has(p.id) || pieceIds.has(p.id) || !kinds.has(p.kind) || !text(p.label, 80) || !text(p.name, 100) || ![p.x, p.y, p.angle, p.scale].every(Number.isFinite) || p.scale < .3 || p.scale > 2 || Math.abs(p.x) > 100 || Math.abs(p.y) > 100 || (p.kind === 'branding' ? !text(p.text, 5) : !text(p.src, 300) || !/^\/(cowboy-renderings|cava-final|catalog-accessories)\/[\w.-]+\.(png|webp)$/i.test(p.src))) throw new Error('Invalid saved piece');
      if (p.anchor !== undefined && (!p.anchor || !['branding','feather','charm','pin'].includes(p.kind) ||
          !Number.isInteger(p.anchor.degrees) || p.anchor.degrees < 0 || p.anchor.degrees >= 360 ||
          !Number.isInteger(p.anchor.height) || p.anchor.height < 5 || p.anchor.height > 90)) throw new Error('Invalid crown placement');
      pieceIds.add(p.id);
    }
    const total = designTotal(d.shape, d.pieces, d.packageName);
    return {id: item.id, name: `Custom ${d.shape} hat`, size: d.size, price: total, pricePending:!hasRetailPrice(d.shape), image: cowboyHatRenders[d.shape][d.color], design: {...d, total}};
  });
}
