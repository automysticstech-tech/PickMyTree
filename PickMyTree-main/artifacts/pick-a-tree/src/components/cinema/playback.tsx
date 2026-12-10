import { mediaUrl } from '@/lib/cinema-media';
import { useEffect, useRef, useState } from 'react';
import { cues, filmFrames, framesPerSecond } from './timeline';

const reducedMotionQuery = '(prefers-reduced-motion: reduce)';
const mobileQuery = '(max-width: 767px)';

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    media.addEventListener('change', update);
    update();
    return () => media.removeEventListener('change', update);
  }, [query]);
  return matches;
}

export function useJourneyPlayback() {
  const track = useRef<HTMLDivElement>(null);
  const player = useRef<HTMLVideoElement>(null);
  const target = useRef(0);
  const current = useRef(0);
  const [active, setActive] = useState(0);
  const [poster, setPoster] = useState('opening');
  const [posterReady, setPosterReady] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [paused, setPaused] = useState(false);
  const reduced = useMediaQuery(reducedMotionQuery);
  const mobile = useMediaQuery(mobileQuery);
  const saveData = Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
  const enabled = posterReady && !reduced && !saveData && !paused && !failed;
  const source = mediaUrl(mobile ? 'journey-mobile' : 'journey-desktop', 'mp4');

  function seek() {
    const video = player.current;
    if (!video || video.readyState < 1 || video.seeking || !Number.isFinite(video.duration)) return;
    const destination = Math.max(0, Math.min(target.current, video.duration - 1 / framesPerSecond));
    if (Math.abs(video.currentTime - destination) >= 0.8 / framesPerSecond) {
      video.currentTime = destination;
    }
  }

  function showDecodedFrame() {
    const video = player.current;
    if (!video || video.seeking) return;
    const destination = Math.max(0, Math.min(target.current, video.duration - 1 / framesPerSecond));
    if (Math.abs(video.currentTime - destination) <= 2 / framesPerSecond) setVideoReady(true);
    seek();
  }

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    let raf: number | null = null;
    const panels = [...element.querySelectorAll<HTMLElement>('[data-journey-cue]')];
    let offsets: number[] = [];
    const update = () => {
      raf = null;
      const position = -element.getBoundingClientRect().top;
      const index = Math.max(0, offsets.findLastIndex((offset) => offset <= position + 2));
      const next = offsets[index + 1] ?? element.offsetHeight - window.innerHeight;
      const fraction = Math.min(1, Math.max(0, (position - offsets[index]) / Math.max(1, next - offsets[index])));
      const frame = Math.round(cues[index].frame + fraction * ((cues[index + 1]?.frame ?? filmFrames - 1) - cues[index].frame));
      target.current = frame / framesPerSecond;
      element.parentElement?.style.setProperty('--journey-progress', String(frame / (filmFrames - 1)));
      if (current.current !== index) {
        current.current = index;
        setActive(index);
      }
      seek();
    };
    const schedule = () => { if (raf === null) raf = requestAnimationFrame(update); };
    const measure = () => {
      offsets = panels.map((panel) => panel.offsetTop);
      schedule();
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', measure);
    measure();
    return () => {
      if (raf !== null) cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', measure);
    };
  }, []);

  const activePoster = cues[active].poster;
  useEffect(() => {
    if (videoReady && enabled) return;
    const image = new Image();
    image.onload = () => setPoster(activePoster);
    image.src = mediaUrl(activePoster === 'opening' && mobile ? 'opening-mobile' : activePoster, 'webp');
    return () => { image.onload = null; };
  }, [activePoster, enabled, mobile, videoReady]);

  function togglePause() {
    setVideoReady(false);
    setPaused((value) => !value);
  }

  return {
    track, player, active, poster, enabled, source, videoReady, paused,
    canAnimate: !reduced && !saveData && !failed,
    staticMode: reduced || saveData || failed || paused,
    setPosterReady, setVideoReady, setFailed, togglePause, seek, showDecodedFrame,
  };
}
