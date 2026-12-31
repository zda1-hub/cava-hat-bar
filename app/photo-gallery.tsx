import {useEffect, useRef, useState} from 'react';
import {assetPath} from './asset-path';
import Modal from './modal';
import {shootPhotos} from './shoot-photos';

const slideInterval = 5000;

function moveReel(track: HTMLDivElement, direction: number) {
  const [first, second] = Array.from(track.children) as HTMLElement[];
  if (!first || !second) return;
  const step = second.offsetLeft - first.offsetLeft;
  if (step <= 0) return;
  const next = Math.round(track.scrollLeft / step) + direction;
  track.scrollTo({left: next * step});
}

export default function PhotoGallery() {
  const reel = useRef<HTMLDivElement>(null);
  const lastInteraction = useRef(0);
  const [edges, setEdges] = useState({start: true, end: false});
  const [autoScroll, setAutoScroll] = useState(() =>
    typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [selected, setSelected] = useState<number | null>(null);
  const photo = selected === null ? null : shootPhotos[selected];

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const disableMotion = () => { if (motion.matches) setAutoScroll(false); };
    motion.addEventListener('change', disableMotion);
    return () => motion.removeEventListener('change', disableMotion);
  }, []);

  useEffect(() => {
    if (!autoScroll || selected !== null) return;
    const timer = window.setInterval(() => {
      const track = reel.current;
      if (!track || document.hidden || track.contains(document.activeElement) ||
        track.matches(':hover') && window.matchMedia('(hover: hover)').matches ||
        Date.now() - lastInteraction.current < slideInterval) return;
      const bounds = track.getBoundingClientRect();
      if (bounds.bottom <= 0 || bounds.top >= window.innerHeight) return;
      const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
      if (atEnd) track.scrollTo({left: 0, behavior: 'instant'});
      else moveReel(track, 1);
    }, slideInterval);
    return () => window.clearInterval(timer);
  }, [autoScroll, selected]);

  function updateEdges() {
    const track = reel.current;
    if (!track) return;
    const start = track.scrollLeft <= 1;
    const end = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
    setEdges(previous => previous.start === start && previous.end === end ? previous : {start, end});
  }

  function stepReel(direction: number) {
    lastInteraction.current = Date.now();
    if (reel.current) moveReel(reel.current, direction);
  }

  return <section className="cava-event-gallery" id="gallery" aria-labelledby="gallery-title">
    <div className="cava-gallery-heading">
      <h1 tabIndex={-1} id="gallery-title">Cava in photos</h1>
      <p>Western hats, personal details, and a day at the ranch with Cava Hat Bar.</p>
    </div>
    <div className="cava-gallery-reel-bar">
      <span>{shootPhotos.length} photos</span>
      <div className="cava-gallery-controls" aria-label="Gallery scrolling" role="group">
        <button type="button" className="cava-gallery-auto" aria-controls="cava-photo-reel" onClick={() => setAutoScroll(!autoScroll)}>{autoScroll ? 'Pause' : 'Auto-scroll'}</button>
        <button type="button" aria-label="Scroll gallery left" aria-controls="cava-photo-reel" disabled={edges.start} onClick={() => stepReel(-1)}>←</button>
        <button type="button" aria-label="Scroll gallery right" aria-controls="cava-photo-reel" disabled={edges.end} onClick={() => stepReel(1)}>→</button>
      </div>
    </div>
    <div id="cava-photo-reel" className="cava-gallery-reel" ref={reel} role="region" aria-label="Photos, scroll horizontally" tabIndex={0} onScroll={updateEdges} onPointerUp={() => {lastInteraction.current = Date.now();}} onTouchEnd={() => {lastInteraction.current = Date.now();}} onWheel={() => {lastInteraction.current = Date.now();}}>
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
