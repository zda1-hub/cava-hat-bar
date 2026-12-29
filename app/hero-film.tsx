import {useEffect, useState} from 'react';
import {assetPath} from './asset-path';

export default function HeroFilm() {
  const [enabled, setEnabled] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const start = () => setEnabled(!motion.matches);
    const respectMotion = () => {
      if (motion.matches) {
        setEnabled(false);
        setPlaying(false);
      }
    };

    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, {once: true});
    motion.addEventListener('change', respectMotion);
    return () => {
      window.removeEventListener('load', start);
      motion.removeEventListener('change', respectMotion);
    };
  }, []);

  return <>
    <div className="cava-hero-media" aria-hidden="true">
      <img src={assetPath('/cava-shoot/cava-film-poster.webp')} width={540} height={960} alt="" fetchPriority="high"/>
      {enabled && <video src={assetPath('/cava-shoot/cava-film.mp4')}
        autoPlay muted loop playsInline preload="none" tabIndex={-1}
        onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onError={() => {setEnabled(false); setPlaying(false);}}
      />}
    </div>
    {playing && <button type="button" className="cava-hero-playback" onClick={() => {
      setEnabled(false);
      setPlaying(false);
    }}>
      Pause motion
    </button>}
  </>;
}
