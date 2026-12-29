import {useEffect, useRef, useState} from 'react';
import {assetPath} from './asset-path';

export default function HeroFilm() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoSource, setVideoSource] = useState('');
  const [playing, setPlaying] = useState(false);
  const [useAnimation, setUseAnimation] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    function syncSource() {
      if (motion.matches) {
        setVideoSource('');
        setPlaying(false);
        setUseAnimation(false);
      } else {
        setVideoSource(assetPath('/cava-shoot/cava-loop.mp4'));
      }
    }

    if (document.readyState === 'complete') syncSource();
    else window.addEventListener('load', syncSource, {once: true});
    motion.addEventListener('change', syncSource);
    return () => {
      window.removeEventListener('load', syncSource);
      motion.removeEventListener('change', syncSource);
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!videoSource || !video) return;

    let active = true;
    function tryPlayback() {
      if (!video || !video.paused || video.error) return;
      video.defaultMuted = true;
      video.muted = true;
      void video.play().catch(() => {
        if (active && video.paused) setUseAnimation(true);
      });
    }

    tryPlayback();
    window.addEventListener('click', tryPlayback, true);
    window.addEventListener('keydown', tryPlayback, true);
    return () => {
      active = false;
      window.removeEventListener('click', tryPlayback, true);
      window.removeEventListener('keydown', tryPlayback, true);
    };
  }, [videoSource]);

  return <div className="cava-hero-media" aria-hidden="true">
    <img src={assetPath('/cava-shoot/cava-film-poster.webp')} width={540} height={960} alt="" fetchPriority="high"/>
    {videoSource && useAnimation && !playing &&
      <img src={assetPath('/cava-shoot/cava-loop-fallback.webp')} width={256} height={456} alt=""/>}
    {videoSource && <video ref={videoRef} src={videoSource}
      autoPlay muted loop playsInline preload="auto" tabIndex={-1}
      className={playing ? 'is-playing' : undefined}
      onPlaying={() => setPlaying(true)}
      onError={() => {setPlaying(false); setUseAnimation(true);}}
    />}
  </div>;
}
