import { mediaUrl } from '@/lib/cinema-media';
import { useEffect, useRef, useState } from 'react';
import { cues, filmFrames, framesPerSecond } from './timeline';

// Starting one frame in forces a real first seek. Some decoders report loadeddata
// at timestamp zero before drawImage can copy a valid picture.
const firstSeekFrame = 1;
const reducedMotionQuery = '(prefers-reduced-motion: reduce)';

type JourneyMode = 'automatic' | 'manual' | 'paused' | 'finished';
let autoIntroduced = false;

function readingTime(index: number) {
  if (index === 0) return 7200;
  const cue = cues[index];
  const words = [cue.eyebrow, cue.title, cue.middle, cue.accent, cue.body]
    .reduce((count, line) => count + (line?.[0].split(/\s+/u).length ?? 0), 0);
  return Math.max(3500, 1800 + words * 310);
}

function cueAtFrame(frame: number) {
  return Math.max(0, cues.findLastIndex((cue) => cue.frame <= frame));
}

export function useJourneyPlayback() {
  const track = useRef<HTMLDivElement>(null);
  const player = useRef<HTMLVideoElement>(null);
  const surface = useRef<HTMLCanvasElement>(null);
  const targetFrame = useRef(firstSeekFrame);
  const presentedFrame = useRef<number | null>(null);
  const requestedCue = useRef(0);
  const visibleCue = useRef(0);
  const motionEnabled = useRef(false);
  const [active, setActive] = useState(0);
  const [poster, setPoster] = useState('opening');
  const [posterReady, setPosterReady] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [mode, setMode] = useState<JourneyMode>(() => {
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    const restored = navigation?.type === 'reload' || navigation?.type === 'back_forward';
    return autoIntroduced || restored || window.location.hash || document.hidden ? 'manual' : 'automatic';
  });
  const modeRef = useRef(mode);
  const [replayCount, setReplayCount] = useState(0);
  const refresh = useRef<() => void>(() => {});
  const [reduced, setReduced] = useState(() => window.matchMedia(reducedMotionQuery).matches);
  const saveData = Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
  const enabled = posterReady && !reduced && !saveData && !failed;
  const still = reduced || saveData || failed;
  motionEnabled.current = enabled && mode !== 'paused' && mode !== 'finished';

  function changeMode(next: JourneyMode) {
    if (modeRef.current === next) return;
    modeRef.current = next;
    motionEnabled.current = enabled && (next === 'manual' || next === 'automatic');
    setMode(next);
    refresh.current();
  }

  function replay() {
    const element = track.current;
    if (!element || still) return;
    const top = window.scrollY + element.getBoundingClientRect().top;
    window.scrollTo({ top, behavior: 'instant' });
    if (window.location.hash) history.replaceState(history.state, '', window.location.pathname + window.location.search);
    setReplayCount((count) => count + 1);
    changeMode('automatic');
  }

  useEffect(() => {
    const query = window.matchMedia(reducedMotionQuery);
    const update = () => setReduced(query.matches);
    query.addEventListener('change', update);
    update();
    return () => query.removeEventListener('change', update);
  }, []);

  function showCue(index: number) {
    if (visibleCue.current === index) return;
    visibleCue.current = index;
    setActive(index);
  }

  function seek() {
    const video = player.current;
    if (!motionEnabled.current || !video || video.seeking || !Number.isFinite(video.duration)) return;
    const destination = targetFrame.current / framesPerSecond;
    if (Math.abs(video.currentTime - destination) >= 0.8 / framesPerSecond) {
      video.currentTime = destination;
    }
  }

  function showDecodedFrame() {
    const video = player.current;
    const canvas = surface.current;
    if (!motionEnabled.current || !video || !canvas || video.seeking || video.readyState < 2) return;
    const frame = Math.round(video.currentTime * framesPerSecond);
    const index = cueAtFrame(frame);

    // A seek already in flight can finish after a fling into another scene.
    // Keep the previous canvas pixels in that case and service the newest target.
    if (index === requestedCue.current && frame !== presentedFrame.current) {
      // Avoid painting a transitional frame from the opposite direction after a reversal.
      const previous = presentedFrame.current;
      const wanted = targetFrame.current;
      const inDirection = previous === null
        ? Math.abs(frame - wanted) <= 2
        : frame >= Math.min(previous, wanted) && frame <= Math.max(previous, wanted);
      if (inDirection) {
        const context = canvas.getContext('2d', { alpha: false });
        if (context) {
          if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
          }
          context.drawImage(video, 0, 0);
          canvas.dataset.frame = String(frame);
          presentedFrame.current = frame;
          showCue(index);
          track.current?.parentElement?.style.setProperty('--journey-progress', String(frame / (filmFrames - 1)));
          if (previous === null) {
            setVideoReady(true);
            refresh.current();
          }
        } else {
          setFailed(true);
        }
      }
    }
    seek();
  }

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    let raf: number | null = null;
    const panels = [...element.querySelectorAll<HTMLElement>('[data-journey-cue]')];
    let offsets: number[] = [];
    let lastTick: number | null = null;
    let automaticPosition: number | null = null;
    let programmedY = window.scrollY;
    const update = (now: number) => {
      raf = null;
      let position = -element.getBoundingClientRect().top;
      if (modeRef.current === 'automatic' && motionEnabled.current && presentedFrame.current !== null) {
        const index = Math.max(0, offsets.findLastIndex((offset) => offset <= position));
        const limit = Math.max(0, element.offsetHeight - window.innerHeight);
        const next = offsets[index + 1] ?? limit;
        if (position >= limit - 0.5 && presentedFrame.current >= filmFrames - 1) {
          changeMode('finished');
        } else if (position > limit + 1 || position < -1) {
          changeMode('manual');
        } else if (lastTick !== null && Math.abs(targetFrame.current - presentedFrame.current) <= 2) {
          // Advance scroll and media from the same clock. Slow downloads hold
          // both at the previous picture until the decoder catches up.
          const distance = Math.max(1, next - offsets[index]);
          automaticPosition = Math.min(limit, (automaticPosition ?? position) +
            distance * Math.min(40, now - lastTick) / readingTime(index));
          window.scrollTo({ top: window.scrollY - position + automaticPosition, behavior: 'instant' });
          programmedY = window.scrollY;
          position = -element.getBoundingClientRect().top;
        }
        lastTick = now;
      } else {
        lastTick = null;
        automaticPosition = null;
      }
      const index = Math.max(0, offsets.findLastIndex((offset) => offset <= position));
      const next = offsets[index + 1] ?? element.offsetHeight - window.innerHeight;
      const fraction = Math.min(1, Math.max(0, (position - offsets[index]) / Math.max(1, next - offsets[index])));
      const start = cues[index].frame;
      const end = (cues[index + 1]?.frame ?? filmFrames) - 1;
      const frame = Math.round(start + fraction * (end - start));
      targetFrame.current = Math.max(firstSeekFrame, frame);
      requestedCue.current = index;
      if (!player.current) {
        element.parentElement?.style.setProperty('--journey-progress', String(frame / (filmFrames - 1)));
        showCue(index);
      }
      seek();
      if (modeRef.current === 'automatic' && motionEnabled.current && presentedFrame.current !== null) schedule();
    };
    const schedule = () => { if (raf === null) raf = requestAnimationFrame(update); };
    const onScroll = () => {
      if (modeRef.current === 'automatic' && Math.abs(window.scrollY - programmedY) > 1) changeMode('manual');
      schedule();
    };
    refresh.current = () => {
      lastTick = null;
      automaticPosition = null;
      programmedY = window.scrollY;
      schedule();
    };
    const measure = () => {
      offsets = panels.map((panel) => panel.offsetTop);
      refresh.current();
    };
    const observer = new ResizeObserver(measure);
    panels.forEach((panel) => observer.observe(panel));
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure);
    measure();
    return () => {
      if (raf !== null) cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      refresh.current = () => {};
      window.removeEventListener('resize', measure);
    };
  }, []);

  useEffect(() => {
    if (mode === 'automatic' && !still) autoIntroduced = true;
    if (still) {
      if (modeRef.current === 'automatic') changeMode('manual');
      presentedFrame.current = null;
      setVideoReady(false);
      showCue(requestedCue.current);
    }
    if ((mode === 'manual' || mode === 'automatic') && enabled) showDecodedFrame();
  }, [enabled, mode, still]);

  useEffect(() => {
    const control = (target: EventTarget | null) =>
      target instanceof Element && target.closest('[data-journey-playback]');
    const inWorkflow = (target: EventTarget | null) => target instanceof Element &&
      target.closest('form, [role="menu"], [role="dialog"], details[open], #site-mobile-menu');
    const manual = (event: Event) => { if (!inWorkflow(event.target)) changeMode('manual'); };
    const pause = (event: Event) => {
      if (modeRef.current !== 'finished' && !control(event.target)) changeMode('paused');
    };
    const keyboard = (event: KeyboardEvent) => {
      if (control(event.target) && (event.key === 'Enter' || event.key === ' ')) return;
      if (!event.defaultPrevented && ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(event.key) &&
        !(event.target instanceof Element && event.target.closest('a, button, input, select, textarea, summary, [contenteditable]')) &&
        !inWorkflow(event.target)) changeMode('manual');
      else pause(event);
    };
    const visibility = () => { if (document.hidden && modeRef.current === 'automatic') changeMode('paused'); };
    const listeners = new AbortController();
    const options = { capture: true, passive: true, signal: listeners.signal };
    window.addEventListener('wheel', manual, options);
    window.addEventListener('touchstart', pause, options);
    window.addEventListener('touchmove', manual, options);
    window.addEventListener('pointerdown', pause, options);
    window.addEventListener('click', pause, options);
    window.addEventListener('keydown', keyboard, options);
    document.addEventListener('visibilitychange', visibility, { signal: listeners.signal });
    return () => listeners.abort();
  }, [enabled]);

  const activePoster = cues[active].poster;
  useEffect(() => {
    if (videoReady) return;
    const image = new Image();
    image.onload = () => setPoster(activePoster);
    image.src = mediaUrl(activePoster, 'webp');
    return () => { image.onload = null; };
  }, [activePoster, videoReady]);

  return {
    track, player, surface, active, poster, enabled, videoReady, mode, replayCount,
    source: mediaUrl('journey', 'mp4'),
    canAnimate: !reduced && !saveData && !failed,
    staticMode: still,
    setPosterReady, setFailed, replay, seek, showDecodedFrame,
    explore: () => changeMode('manual'),
    togglePause: () => changeMode(modeRef.current === 'automatic' ? 'paused' : 'automatic'),
  };
}
