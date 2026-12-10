import { mediaUrl } from '@/lib/cinema-media';
import { useEffect, useRef, useState } from 'react';
import { cues, filmFrames, framesPerSecond } from './timeline';

// Starting one frame in forces a real first seek. Some decoders report loadeddata
// at timestamp zero before drawImage can copy a valid picture.
const firstSeekFrame = 1;
const reducedMotionQuery = '(prefers-reduced-motion: reduce)';

type JourneyMode = 'automatic' | 'manual' | 'paused' | 'finished';
let autoIntroduced = false;

function frameAtProgress(index: number, progress: number) {
  const cue = cues[index];
  const end = (cues[index + 1]?.frame ?? filmFrames) - 1;
  const duration = (end - cue.frame) / framesPerSecond;
  // Preserve motion near its native speed and use the remaining reading time
  // as a deliberate hold. Ease into the held frame without a visible jump.
  const motion = Math.min(1, duration / (cue.seconds * 0.83));
  const time = Math.min(1, progress / motion);
  const eased = time < 0.82 ? time / 0.91 : 1 - ((1 - time) ** 2) / (0.36 * 0.91);
  return Math.round(cue.frame + eased * (end - cue.frame));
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
  const scheduleFrame = useRef<() => void>(() => {});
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
          if (visibleCue.current !== index) {
            showCue(index);
            scheduleFrame.current();
          }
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
            distance * Math.min(40, now - lastTick) / (cues[index].seconds * 1000));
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
      // Keep the active text anchored while its underlying scroll panel advances.
      // A stale frame may remain visible during a seek, so use its cue's geometry.
      const visible = visibleCue.current;
      const limit = element.offsetHeight - window.innerHeight;
      const visibleEnd = offsets[visible + 1] ?? limit;
      const travel = Math.max(0, Math.min(position, visibleEnd) - (offsets[visible] ?? 0));
      element.style.setProperty('--cue-travel', `${travel}px`);
      const exit = 1 - Math.max(0, (fraction - 0.91) / 0.09);
      element.style.setProperty('--cue-opacity', String(
        modeRef.current === 'automatic' && index === visible && index < cues.length - 1 ? exit : 1,
      ));
      const frame = frameAtProgress(index, fraction);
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
    scheduleFrame.current = schedule;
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
      scheduleFrame.current = () => {};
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
