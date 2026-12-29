import {useState} from 'react';
import {assetPath} from './asset-path';
import Modal from './modal';
import {shootPhotos} from './shoot-photos';

export default function PhotoGallery() {
  const [selected, setSelected] = useState<number | null>(null);
  const photo = selected === null ? null : shootPhotos[selected];

  return <section className="cava-event-gallery" id="gallery" aria-labelledby="gallery-title">
    <div className="cava-gallery-heading">
      <h1 tabIndex={-1} id="gallery-title">Cava in photos</h1>
      <p>Western hats, personal details, and a day at the ranch with Cava Hat Bar.</p>
    </div>
    <div className="cava-gallery-grid">
      {shootPhotos.map(({id, width, height, alt}, index) =>
        <button className="cava-gallery-photo" key={id} onClick={() => setSelected(index)} aria-label={`Enlarge photo: ${alt}`}>
          <img src={assetPath(`/cava-shoot/look-${id}-small.webp`)} width={width} height={height} alt={alt} loading={index < 3 ? 'eager' : 'lazy'} decoding="async"/>
        </button>
      )}
    </div>
    {photo && selected !== null && <Modal className="cava-gallery-viewer" label="Cava photo gallery" onClose={() => setSelected(null)}>
      <button className="cava-gallery-close" onClick={() => setSelected(null)}>Close</button>
      <img className="cava-gallery-full" src={assetPath(`/cava-shoot/look-${photo.id}.webp`)} width={photo.width} height={photo.height} alt={photo.alt}/>
      <div className="cava-gallery-controls">
        <button onClick={() => setSelected((selected + shootPhotos.length - 1) % shootPhotos.length)}>Previous</button>
        <span aria-live="polite">{selected + 1} of {shootPhotos.length}</span>
        <button onClick={() => setSelected((selected + 1) % shootPhotos.length)}>Next</button>
      </div>
    </Modal>}
  </section>;
}
