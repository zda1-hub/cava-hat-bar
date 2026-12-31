import {placementLabel} from './hat-placement';
import type {BagItem} from './saved-designs';
export const contactEmail='cavahatbar@gmail.com';
export const emailInquiry=(subject:string,body:string)=>`mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
export function hatInquiry(items:BagItem[]) {
 return ['Hi Cava! I’d like a quote for these saved hat designs:',...items.map(item=>`${item.name} — ${item.design?.packageName??'Classic'} package — ${item.design?.color??''} — size ${item.size}.\n${item.design?.pieces.map(p=>`${p.label}: ${p.name}${placementLabel(p.anchor)}`).join('; ')||'No accessories selected yet'}.${item.design?.tie?` Band tie: ${item.design.tie}.`:''}${item.design?.notes?`\nNotes: ${item.design.notes}`:''}\n${item.pricePending?'Hat price on request. Selected extras':'Package estimate'}: $${item.price.toFixed(2)}`),'Please confirm availability, final pricing, and how to share my final placements. I can attach my downloaded saved-design file.','My name: \nPreferred contact: '].join('\n\n');
}
