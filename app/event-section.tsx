import './event-section.css';

const quantities = ['25–50', '51–100', '101–150', '151–200', '200+'];
const packages = [
  {name: 'Straw Edition', includes: 'Includes 4 curated accessories', prices: [98, 95, 92, 89, 86]},
  {name: 'Suede – Luxe', includes: 'Includes up to 4 curated accessories', prices: [60, 57, 54, 51, 49]},
  {name: 'Signature Wool', includes: 'Includes 5 curated accessories', prices: [130, 127, 124, 121, 119]},
];
const photos = [
  {id: 0, width: 342, height: 512, alt: 'Guest wearing an ivory cowboy hat with a feather and a delicate gold band'},
  {id: 7, width: 336, height: 448, alt: 'Ivory custom hat with pink bands, a feather, a playing card, and a horseshoe charm'},
  {id: 3, width: 387, height: 457, alt: 'Brown hat styled with a gold band and a peacock feather'},
  {id: 2, width: 808, height: 540, alt: 'Guest wearing a cream hat with layered pink fabric bands at the hat bar'},
  {id: 9, width: 360, height: 480, alt: 'Hat bar display with ribbons, lace, charms, and western accessories'},
  {id: 8, width: 288, height: 512, alt: 'Finished brown hat with tied lace bands at an outdoor evening event'},
];

export default function EventSection() {
  return <>
    <section className="cava-events" id="event-pricing" aria-labelledby="event-title">
      <div className="cava-event-intro">
        <p className="cava-eyebrow">WEDDINGS · PRIVATE EVENTS · POP-UPS</p>
        <h2 id="event-title">A hat bar for your celebration.</h2>
        <p>Guests create their own keepsake with curated accessories and personal details. Choose your collection below.</p>
        <p className="cava-event-context">Event group pricing · Starting at 25 hats · Prices are per hat</p>
      </div>
      <div className="cava-event-packages">{packages.map(item => <article key={item.name}>
        <h3>{item.name}</h3>
        <p className="cava-event-includes">{item.includes}</p>
        <table aria-label={`${item.name} event pricing`}>
          <thead><tr><th scope="col">Number of hats</th><th scope="col">Per hat</th></tr></thead>
          <tbody>{quantities.map((quantity, index) => <tr key={quantity}><th scope="row">{quantity}</th><td>${item.prices[index]}</td></tr>)}</tbody>
        </table>
      </article>)}</div>
      <p className="cava-event-note">These packages apply to event groups, not individual shop purchases or virtual hat designs. For exactly 200 hats, please confirm the applicable tier with Cava when requesting your event quote.</p>
    </section>
    <section className="cava-event-gallery" id="gallery" aria-labelledby="gallery-title">
      <div className="cava-gallery-heading"><p className="cava-eyebrow">THE CAVA EXPERIENCE</p><h2 id="gallery-title">Made personal. Worn your way.</h2><p>A few details, finished hats, and moments from the hat bar.</p></div>
      <div className="cava-gallery-grid">{photos.map(photo => <figure key={photo.id}><img src={`./event-gallery/hat-${photo.id}.jpg`} width={photo.width} height={photo.height} alt={photo.alt} loading="lazy" decoding="async"/></figure>)}</div>
    </section>
  </>;
}
