import { useEffect, useRef, useState, type RefObject } from 'react';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useSiteLanguage } from './language';
import { growthDuration, mediaUrl, stageAt } from './timeline';

const mobileQuery = '(max-width: 767px)';
const reducedMotionQuery = '(prefers-reduced-motion: reduce)';

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [query]);
  return matches;
}

function useIntersection(ref: RefObject<HTMLElement | null>, rootMargin: string, threshold = 0, once = false) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      const intersects = entry.isIntersecting && entry.intersectionRatio >= threshold;
      if (!once || intersects) setVisible(intersects);
      if (once && intersects) observer.disconnect();
    }, { rootMargin, threshold });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref, rootMargin, threshold, once]);
  return visible;
}

function usePageVisible() {
  const [visible, setVisible] = useState(() => !document.hidden);
  useEffect(() => {
    const update = () => setVisible(!document.hidden);
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);
  return visible;
}

function savesData() {
  return Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
}

export function Film({ media, hero = false }: { media: string; hero?: boolean }) {
  const container = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const near = useIntersection(container, '240px', 0, true);
  const visible = useIntersection(container, '0px', 0.25);
  const pageVisible = usePageVisible();
  const reduced = useMediaQuery(reducedMotionQuery);
  const mobile = useMediaQuery(mobileQuery);
  const [posterLoaded, setPosterLoaded] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(true);
  const [manual, setManual] = useState(false);
  const [failed, setFailed] = useState(false);
  const [filmReady, setFilmReady] = useState(false);
  const { t } = useSiteLanguage();
  const saveData = savesData();
  const enabled = !failed && (manual || (!reduced && !saveData && (hero ? posterLoaded : near)));
  const src = mediaUrl(`${media}${mobile && media !== 'selection' ? '-mobile' : ''}`, 'mp4');

  useEffect(() => {
    const player = video.current;
    if (!player) return;
    if (!enabled || !visible || !pageVisible || paused || ((reduced || saveData) && !manual)) {
      player.pause();
      return;
    }
    void player.play().catch(() => {});
  }, [enabled, manual, pageVisible, paused, reduced, saveData, src, visible]);

  function togglePlayback() {
    if (playing) {
      setPaused(true);
      video.current?.pause();
    } else {
      setManual(true);
      setPaused(false);
      void video.current?.play().catch(() => {});
    }
  }

  return (
    <div className="film" ref={container} data-media={media}>
      <img src={mediaUrl(media, 'webp')} alt="" className="film-image"
        srcSet={hero ? `${mediaUrl(media + '-mobile', 'webp')} 720w, ${mediaUrl(media, 'webp')} 1280w` : undefined}
        sizes={hero ? '100vw' : undefined}
        loading={hero ? 'eager' : 'lazy'} fetchPriority={hero ? 'high' : 'auto'} decoding="async" onLoad={() => setPosterLoaded(true)} onError={() => setPosterLoaded(true)} />
      {enabled && <video ref={video} src={src} className={filmReady ? 'film-video-ready' : ''} muted={muted} playsInline loop
        aria-hidden="true" preload={hero ? 'metadata' : 'none'}
        onLoadStart={() => setFilmReady(false)} onLoadedData={() => setFilmReady(true)}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => { setPlaying(false); setFailed(true); }} />}
      {!failed && (hero || visible) && <div className="film-controls">
        <button type="button" onClick={togglePlayback} aria-label={playing ? t('Pause film', 'காணொளியை இடைநிறுத்தவும்') : t('Play film', 'காணொளியை இயக்கவும்')}>
          {playing ? <Pause size={17} /> : <Play size={17} />}
        </button>
        {enabled && <button type="button" onClick={() => setMuted(!muted)}
          aria-label={muted ? t('Turn film sound on', 'காணொளி ஒலியை இயக்கவும்') : t('Mute film sound', 'காணொளி ஒலியை நிறுத்தவும்')}>
          {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
        </button>}
      </div>}
    </div>
  );
}

export function useGrowthPlayback() {
  const track = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const target = useRef(0);
  const near = useIntersection(track, '400px', 0, true);
  const reduced = useMediaQuery(reducedMotionQuery);
  const mobile = useMediaQuery(mobileQuery);
  const [active, setActive] = useState(0);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const enabled = near && !reduced && !savesData() && !failed;
  const pinned = !mobile && !reduced && !savesData() && !failed;
  const source = mediaUrl(mobile ? 'growth-mobile' : 'growth', 'mp4');

  function sync() {
    const player = video.current;
    if (!player || player.readyState < 1 || player.seeking) return;
    const frame = Math.round(target.current * 24) / 24;
    const time = Math.min(frame, player.duration - 1 / 24);
    if (Math.abs(player.currentTime - time) >= 1 / 48) player.currentTime = time;
  }

  function seek(seconds: number, updateSlider = true) {
    target.current = seconds;
    if (updateSlider && slider.current) slider.current.value = String(seconds);
    setActive(stageAt(seconds));
    sync();
  }

  useEffect(() => {
    if (!pinned) return;
    let frame: number | null = null;
    const schedule = () => {
      if (frame !== null) return;
      frame = requestAnimationFrame(() => {
        frame = null;
        if (!track.current) return;
        const top = track.current.getBoundingClientRect().top;
        const viewport = track.current.firstElementChild?.getBoundingClientRect().height ?? window.innerHeight;
        const span = track.current.offsetHeight - viewport;
        if (span > 0) seek(Math.min(1, Math.max(0, (72 - top) / span)) * growthDuration);
      });
    };
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [pinned]);

  return { track, video, slider, active, enabled, pinned, source, ready, setReady, setFailed, seek, sync };
}
