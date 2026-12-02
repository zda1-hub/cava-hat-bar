import InquiryForm from './inquiry-form';
import {contactEmail,emailInquiry} from './contact';
import {useEffect, useState} from 'react';
import {eventQuantities, eventPackages, eventEstimate, eventTerms, money} from './pricing';
import {assetPath} from './asset-path';
import './event-section.css';
const photos = [
  {id: 0, width: 342, height: 512, alt: 'Guest wearing an ivory cowboy hat with a feather and a delicate gold band'},
  {id: 7, width: 336, height: 448, alt: 'Ivory custom hat with pink bands, a feather, a playing card, and a horseshoe charm'},
  {id: 3, width: 387, height: 457, alt: 'Brown hat styled with a gold band and a peacock feather'},
  {id: 2, width: 808, height: 540, alt: 'Guest wearing a cream hat with layered pink fabric bands at the hat bar'},
  {id: 9, width: 360, height: 480, alt: 'Hat bar display with ribbons, lace, charms, and western accessories'},
  {id: 8, width: 288, height: 512, alt: 'Finished brown hat with tied lace bands at an outdoor evening event'},
];

export default function EventSection({galleryOnly = false}: {galleryOnly?: boolean}) {
  const [collection, setCollection] = useState<string>(eventPackages[0].name);
  const [quantity, setQuantity] = useState('50');
  const [date, setDate] = useState('');
  const [city, setCity] = useState('Tucson');
  const [summary, setSummary] = useState('');
  const [copyStatus, setCopyStatus] = useState('');
  const [formError, setFormError] = useState('');
  const [requestOpen, setRequestOpen] = useState(false);
  const today = new Date().toLocaleDateString('en-CA');
  useEffect(() => {
    const openRequest = () => {if (window.location.hash === '#event-request') setRequestOpen(true);};
    openRequest(); window.addEventListener('hashchange', openRequest);
    return () => window.removeEventListener('hashchange', openRequest);
  }, []);
  const estimate = eventEstimate(collection, Number(quantity));
  const choosePackage = (name: string) => {setCollection(name); setSummary(''); setRequestOpen(true);};
  const requestText = () => `CAVA EVENT REQUEST\nCollection: ${collection}\nHats: ${quantity}\nDate: ${date}\nVenue / city: ${city.trim()}\n${estimate ? `Hat package estimate: ${money(estimate.total)}\n50% retainer estimate: ${money(estimate.retainer)}` : 'Package price: confirm with Cava'}\nTravel/logistics and final availability require a proposal.\nPlease confirm availability and final pricing.\nThis request does not reserve a date or make a payment.`;
  return <>
    {!galleryOnly && <>
    <section className="cava-events" id="event-pricing" aria-labelledby="event-title">
      <div className="cava-event-intro">
        <p className="cava-eyebrow">WEDDINGS · PRIVATE EVENTS · POP-UPS</p>
        <h1 tabIndex={-1} id="event-title">A hat bar for your celebration.</h1>
        <p>Guests create their own keepsake with curated accessories and personal details. Choose your collection below.</p>
        <a className="cava-solid cava-book-contact" href={emailInquiry('Event inquiry — Cava Hat Bar','Hi Cava! I’d like to book a hat bar.\nEvent date: \nVenue / city: \nNumber of hats: \nMy name: ')}>Email Cava to book <span aria-hidden="true">↗</span></a><p className="cava-book-help">Email your event date, venue, and hat count to cavahatbar@gmail.com. Cava will confirm availability and your quote.</p>
        <p className="cava-event-context">Event group pricing · Starting at 25 hats · Prices are per hat</p>
      </div>
      <div className="cava-package-tabs" aria-label="Choose an event collection">{eventPackages.map(item => <button key={item.name} type="button" aria-pressed={collection===item.name} onClick={() => {setCollection(item.name);setSummary('');}}>{item.name}</button>)}</div>
      <div className="cava-event-packages">{eventPackages.map(item => <article key={item.name} className={collection===item.name?'selected':''}>
        <h3>{item.name}</h3>
        <p className="cava-event-includes">{item.includes}</p>
        <table aria-label={`${item.name} event pricing`}>
          <thead><tr><th scope="col">Number of hats</th><th scope="col">Per hat</th></tr></thead>
          <tbody>{eventQuantities.map((quantity, index) => <tr key={quantity}><th scope="row">{quantity}</th><td>${item.prices[index]}</td></tr>)}</tbody>
        </table>
        <a className="cava-package-link" href="#event-request" onClick={() => choosePackage(item.name)}>Plan a {item.name} event <span aria-hidden="true">→</span></a>
      </article>)}</div>
      <p className="cava-event-note">These packages apply to event groups, not individual shop purchases or virtual hat designs. For exactly 200 hats, please confirm the applicable tier with Cava when requesting your event quote.</p>
      <div className="cava-event-terms">
        <div><h3>Reserve your date</h3><p>A <strong>50% non-refundable retainer</strong> is required to secure your event date. The remaining balance is due <strong>{eventTerms.balanceDays} days before the event</strong>.</p></div>
        <div><h3>Travel & payment</h3><p>Travel and logistics fees may apply outside Tucson. Transportation, lodging, and extended travel costs are included in your proposal upfront. Cava lists Zelle, Cash App, and wire transfer as event payment options; arrange payment directly with Cava.</p></div>
        <details><summary>Need to reschedule?</summary><p>Cava will do its best to accommodate a new event date, subject to availability. For events less than 30 days away, confirm payment timing directly with Cava.</p></details>
      </div>
      <details className="cava-request-disclosure" id="event-request" open={requestOpen} onToggle={e=>setRequestOpen(e.currentTarget.open)}><summary>Estimate your package and prepare a request</summary><section className="cava-event-request" aria-labelledby="event-request-title">
        <div><p className="cava-eyebrow">LET’S PLAN YOUR HAT BAR</p><h3 id="event-request-title">Start with your event details.</h3><p>Choose a collection and guest count to prepare your request. Cava confirms availability, service details, and any travel fees in a proposal.</p><p className="cava-request-note">Prepare your details, then submit the inquiry form below. You can also copy the request or open an email draft as a fallback. A date is reserved only after Cava confirms the proposal and receives the required retainer.</p></div>
        <form onSubmit={e => {e.preventDefault(); if(!date || date < today || !city.trim() || !Number.isSafeInteger(Number(quantity)) || Number(quantity)<25){setFormError('Add a date today or later, venue / city, and a whole number of at least 25 hats.');return;} setFormError(''); setSummary(requestText()); setCopyStatus('');}} onChange={() => {setSummary(''); setCopyStatus(''); setFormError('');}}>
          <label htmlFor="event-collection">Collection</label><select id="event-collection" value={collection} onChange={e => setCollection(e.target.value)}>{eventPackages.map(p => <option key={p.name}>{p.name}</option>)}</select>
          <div className="cava-request-fields"><div><label htmlFor="event-quantity">Number of hats</label><input id="event-quantity" type="number" min="25" step="1" required value={quantity} onChange={e => setQuantity(e.target.value)}/></div><div><label htmlFor="event-date">Event date</label><input id="event-date" type="date" min={today} required value={date} onInput={e => setDate(e.currentTarget.value)} onChange={e => setDate(e.target.value)}/></div></div>
          <label htmlFor="event-city">Venue / city</label><input id="event-city" required maxLength={160} value={city} onChange={e => setCity(e.target.value)}/>
          <div className="cava-event-estimate" aria-live="polite">{estimate ? <><span>Hat package estimate <strong>{money(estimate.total)}</strong></span><span>50% retainer estimate <strong>{money(estimate.retainer)}</strong></span><small>Before any applicable taxes, travel, or logistics. Final quote confirmed by Cava.</small></> : <p>{Number(quantity) === 200 ? 'Exactly 200 hats: Cava must confirm your pricing tier.' : 'Enter a whole number of at least 25 hats for an estimate.'}</p>}</div>
          <button className="cava-solid" type="submit">Prepare event request <span aria-hidden="true">→</span></button>
          {formError && <p role="alert">{formError}</p>}
          {summary && <div className="cava-request-result"><label htmlFor="event-summary">Your request — ready to copy</label><textarea id="event-summary" rows={10} readOnly value={summary}/><button type="button" className="cava-text-button" onClick={async () => {try {await navigator.clipboard.writeText(summary); setCopyStatus('Copied. Send this to your Cava contact to request a proposal.');} catch {setCopyStatus('Copy unavailable. Select the text above and copy it manually.');}}}>Copy request</button><a className="cava-solid" href={emailInquiry('Event inquiry — Cava Hat Bar',summary)}>Open email request →</a><p>Email recipient: {contactEmail}. Press Send in your email app. If it does not open, copy the request and email it manually.</p><p role="status">{copyStatus || 'Nothing has been sent. Send this message to your Cava contact.'}</p></div>}
        </form>{summary&&<InquiryForm subject="Event inquiry — Cava Hat Bar" message={summary}/>}
      </section></details>
    </section>
    </>}
    {galleryOnly && <section className="cava-event-gallery" id="gallery" aria-labelledby="gallery-title">
      <div className="cava-gallery-heading"><p className="cava-eyebrow">THE CAVA EXPERIENCE</p><h1 tabIndex={-1} id="gallery-title">Made personal. Worn your way.</h1><p>A few details, finished hats, and moments from the hat bar.</p></div>
      <div className="cava-gallery-grid">{photos.map(photo => <figure key={photo.id}><img src={assetPath(`/event-gallery/hat-${photo.id}.jpg`)} width={photo.width} height={photo.height} alt={photo.alt} loading="lazy" decoding="async"/></figure>)}</div>
    </section>}
  </>;
}
