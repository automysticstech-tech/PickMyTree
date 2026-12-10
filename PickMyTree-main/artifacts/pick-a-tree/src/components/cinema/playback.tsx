import { mediaUrl } from '@/lib/cinema-media';
import { useEffect, useRef, useState } from 'react';
import { cues, filmFrames, framesPerSecond } from './timeline';

// Starting one frame in forces a real first seek. Some decoders report loadeddata
// at timestamp zero before drawImage can copy a valid picture.
const firstSeekFrame = 1;
const mediaTimeoutMs = 10_000;
const reloadPositionKey = 'pmt-journey-position';
const reducedMotionQuery = '(prefers-reduced-motion: reduce)';

type JourneyMode = 'automatic' | 'manual' | 'paused' | 'finished';
let autoIntroduced = false;

function nextFrame(index: number) {
  return cues[index + 1]?.frame ?? filmFrames;
}

function cueRate(index: number) {
  const cue = cues[index];
  return Math.max(0.25, (nextFrame(index) - cue.frame) / framesPerSecond / cue.seconds);
}

function cueAtFrame(frame: number) {
  return Math.max(0, cues.findLastIndex((cue) => cue.frame <= frame));
}

export function useJourneyPlayback() {
  const track = useRef<HTMLDivElement>(null);
  const player = useRef<HTMLVideoElement>(null);
  const surface = useRef<HTMLCanvasElement>(null);
  const presentedFrame = useRef<number | null>(null);
  const requestedCue = useRef(0);
  const visibleCue = useRef(0);
  const playbackStarted = useRef(false);
  const autoStartFrame = useRef<number | null>(null);
  const waiting = useRef(false);
  const [buffering, setBuffering] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [active, setActive] = useState(0);
  const [poster, setPoster] = useState('opening');
  const [videoReady, setVideoReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const reloadY = useRef(0);
  const [mode, setMode] = useState<JourneyMode>(() => {
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    if (navigation?.type === 'reload') {
      try {
        reloadY.current = Number(sessionStorage.getItem(reloadPositionKey)) || 0;
      } catch {
        // Browser storage can be restricted in embedded previews.
      }
    }
    const restored = navigation?.type === 'back_forward' ||
      (navigation?.type === 'reload' && Math.max(window.scrollY, reloadY.current) >= window.innerHeight);
    return autoIntroduced || restored || window.location.hash || document.hidden ? 'manual' : 'automatic';
  });
  const modeRef = useRef(mode);
  const [replayCount, setReplayCount] = useState(0);
  const startFromGesture = useRef<() => void>(() => {});
  const scheduleFrame = useRef<() => void>(() => {});
  const refresh = useRef<() => void>(() => {});
  const [reduced, setReduced] = useState(() => window.matchMedia(reducedMotionQuery).matches);
  const saveData = Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
  const enabled = !reduced && !saveData && !failed;
  const still = reduced || saveData || failed;
  function updateBuffering(value: boolean) {
    if (waiting.current === value) return;
    waiting.current = value;
    setBuffering(value);
  }

  function changeMode(next: JourneyMode) {
    if (modeRef.current === next) return;
    modeRef.current = next;
    playbackStarted.current = false;
    player.current?.pause();
    updateBuffering(false);
    if (next === 'automatic') {
      setAutoplayBlocked(false);
      autoStartFrame.current ??= presentedFrame.current;
    } else {
      autoStartFrame.current = null;
    }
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
    autoStartFrame.current = firstSeekFrame;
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

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const panels = [...element.querySelectorAll<HTMLElement>('[data-journey-cue]')];
    let offsets: number[] = [];
    let limit = 0;
    let programmedY = window.scrollY;
    let raf: number | null = null;
    let frameCallback: number | null = null;
    let lastNativeFrameAt = 0;
    let observedVideo: HTMLVideoElement | null = null;
    let disposed = false;

    const paint = (video: HTMLVideoElement, frame: number) => {
      if (frame === presentedFrame.current) return;
      const canvas = surface.current;
      const context = canvas?.getContext('2d', { alpha: false });
      if (!canvas || !context) {
        setFailed(true);
        return;
      }
      if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
      }
      context.drawImage(video, 0, 0);
      canvas.dataset.frame = String(frame);
      presentedFrame.current = frame;
      showCue(cueAtFrame(frame));
      element.parentElement?.style.setProperty('--journey-progress', String(frame / (filmFrames - 1)));
      setVideoReady(true);
    };

    const watchFrames = (video: HTMLVideoElement) => {
      if (!video.requestVideoFrameCallback || frameCallback !== null) return;
      frameCallback = video.requestVideoFrameCallback((now, metadata) => {
        frameCallback = null;
        if (disposed || player.current !== video || modeRef.current !== 'automatic' || !playbackStarted.current) return;
        if (!video.seeking && !video.paused) {
          const frame = Math.min(filmFrames - 1, Math.round(metadata.mediaTime * framesPerSecond));
          lastNativeFrameAt = now;
          // A callback can arrive late after the animation-frame fallback painted.
          if (frame >= (presentedFrame.current ?? 0)) paint(video, frame);
        }
        watchFrames(video);
      });
    };

    const seekTo = (video: HTMLVideoElement, frame: number) => {
      if (video.seeking || !Number.isFinite(video.duration)) return false;
      const destination = frame / framesPerSecond;
      if (Math.abs(video.currentTime - destination) >= 0.8 / framesPerSecond) {
        video.currentTime = destination;
        return false;
      }
      return video.readyState >= 2;
    };

    const start = (video: HTMLVideoElement, frame: number) => {
      if (!seekTo(video, frame)) return;
      paint(video, frame);
      autoStartFrame.current = null;
      video.playbackRate = cueRate(cueAtFrame(frame));
      playbackStarted.current = true;
      observedVideo = video;
      lastNativeFrameAt = performance.now();
      watchFrames(video);
      void video.play().catch((error: DOMException) => {
        if (disposed || player.current !== video || modeRef.current !== 'automatic' || !playbackStarted.current) return;
        if (error.name === 'AbortError') return;
        setAutoplayBlocked(true);
        changeMode('paused');
      });
    };

    startFromGesture.current = () => {
      const video = player.current;
      if (video && autoStartFrame.current !== null) start(video, autoStartFrame.current);
    };

    const update = (now: number) => {
      raf = null;
      if (!offsets.length) return;
      const video = player.current;
      let position = -element.getBoundingClientRect().top;
      let index = Math.max(0, offsets.findLastIndex((offset) => offset <= position));
      const fractionAt = (cue: number) =>
        Math.min(1, Math.max(0, (position - offsets[cue]) / Math.max(1, (offsets[cue + 1] ?? limit) - offsets[cue])));
      const scrollFrame = Math.max(firstSeekFrame,
        Math.round(cues[index].frame + fractionAt(index) * (nextFrame(index) - 1 - cues[index].frame)));
      requestedCue.current = index;

      if (modeRef.current === 'automatic' && video) {
        if (position > limit + 1 || position < -1) {
          changeMode('manual');
        } else {
          if (!playbackStarted.current) start(video, autoStartFrame.current ?? scrollFrame);
          if (playbackStarted.current && !waiting.current) {
            if ((!video.requestVideoFrameCallback || now - lastNativeFrameAt > 350) &&
                !video.seeking && !video.paused && video.readyState >= 2) {
              paint(video, Math.min(filmFrames - 1, Math.floor(video.currentTime * framesPerSecond)));
            }
            if (video.ended && video.readyState >= 2) paint(video, filmFrames - 1);
            const displayed = presentedFrame.current ?? scrollFrame;
            index = cueAtFrame(displayed);
            const next = nextFrame(index);
            const rate = cueRate(index);
            if (video.playbackRate !== rate) video.playbackRate = rate;
            // Interpolate only within the decoded frame. The viewport and titles
            // stop advancing when the media clock or the decoder stalls.
            const clock = Math.max(displayed,
              Math.min(displayed + 0.99, video.currentTime * framesPerSecond));
            const fraction = video.ended ? 1 : (clock - cues[index].frame) / (next - cues[index].frame);
            const y = offsets[index] + fraction * ((offsets[index + 1] ?? limit) - offsets[index]);
            window.scrollTo({ top: window.scrollY - position + y, behavior: 'instant' });
            programmedY = window.scrollY;
            position = -element.getBoundingClientRect().top;
            if (video.ended) changeMode('finished');
          }
        }
      }
      if (modeRef.current === 'manual' && video && seekTo(video, scrollFrame)) paint(video, scrollFrame);
      if (!video) {
        element.parentElement?.style.setProperty('--journey-progress', String(scrollFrame / (filmFrames - 1)));
        showCue(index);
      }
      const visible = visibleCue.current;
      const visibleEnd = offsets[visible + 1] ?? limit;
      const travel = Math.max(0, Math.min(position, visibleEnd) - offsets[visible]);
      element.style.setProperty('--cue-travel', `${travel}px`);
      const fade = Math.min(0.32, 0.9 / cues[visible].seconds);
      const exit = Math.min(1, (1 - fractionAt(visible)) / fade);
      if (modeRef.current !== 'paused') {
        element.style.setProperty('--cue-opacity', String(
          modeRef.current === 'automatic' && visible < cues.length - 1 ? exit : 1,
        ));
      }
      if (modeRef.current === 'automatic' && playbackStarted.current && !waiting.current) schedule();
    };

    const schedule = () => { if (raf === null) raf = requestAnimationFrame(update); };
    scheduleFrame.current = schedule;
    let lastPosition: 'opening' | 'story' | null = null;
    const rememberPosition = () => {
      const position = window.scrollY >= window.innerHeight ? 'story' : 'opening';
      if (position === lastPosition) return;
      lastPosition = position;
      try {
        sessionStorage.setItem(reloadPositionKey, String(window.scrollY));
      } catch {
        // Keep the film usable in contexts without browser storage.
      }
    };
    const saveOnExit = () => {
      lastPosition = null;
      rememberPosition();
    };
    const onScroll = () => {
      rememberPosition();
      if (modeRef.current === 'automatic' && Math.abs(window.scrollY - programmedY) > 1) changeMode('manual');
      schedule();
    };
    refresh.current = () => {
      if (observedVideo && observedVideo !== player.current) observedVideo.pause();
      if (frameCallback !== null && observedVideo) observedVideo.cancelVideoFrameCallback(frameCallback);
      frameCallback = null;
      programmedY = window.scrollY;
      schedule();
    };
    const measure = () => {
      offsets = panels.map((panel) => panel.offsetTop);
      limit = Math.max(0, element.offsetHeight - window.innerHeight);
      if (reloadY.current >= window.innerHeight && modeRef.current === 'manual') {
        const savedY = Math.min(reloadY.current, window.scrollY + element.getBoundingClientRect().top + limit);
        reloadY.current = 0;
        if (window.scrollY < window.innerHeight) window.scrollTo({ top: savedY, behavior: 'instant' });
      }
      schedule();
    };
    const observer = new ResizeObserver(measure);
    panels.forEach((panel) => observer.observe(panel));
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure);
    window.addEventListener('pagehide', saveOnExit);
    measure();
    return () => {
      disposed = true;
      observedVideo?.pause();
      if (frameCallback !== null) observedVideo?.cancelVideoFrameCallback(frameCallback);
      if (raf !== null) cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
      window.removeEventListener('pagehide', saveOnExit);
      refresh.current = () => {};
      scheduleFrame.current = () => {};
      startFromGesture.current = () => {};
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
    scheduleFrame.current();
  }, [enabled, mode, still]);

  useEffect(() => {
    if (!enabled || mode === 'paused' || mode === 'finished') return;
    let frame = presentedFrame.current;
    let lastProgress = performance.now();
    const timer = window.setInterval(() => {
      const video = player.current;
      const displayed = presentedFrame.current;
      const pending = displayed === null || mode === 'automatic' || video?.seeking;
      if (!pending || frame !== displayed) {
        frame = displayed;
        lastProgress = performance.now();
      } else if (performance.now() - lastProgress >= mediaTimeoutMs) {
        video?.pause();
        setFailed(true);
      }
    }, 500);
    return () => window.clearInterval(timer);
  }, [enabled, mode]);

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
    phase: still ? 'manual-scrolling' : mode === 'finished' ? 'completed'
      : mode === 'paused' ? 'paused' : mode === 'manual' ? 'manual-scrolling'
      : !videoReady ? 'loading' : buffering ? 'buffering' : 'auto-playing',
    autoplayBlocked,
    setFailed, replay,
    canRetry: failed && !reduced && !saveData,
    retry: () => {
      setFailed(false);
      changeMode('automatic');
    },
    syncMedia: () => scheduleFrame.current(),
    waitForMedia: () => { if (modeRef.current === 'automatic') updateBuffering(true); },
    mediaPlaying: () => {
      updateBuffering(false);
      scheduleFrame.current();
    },
    explore: () => changeMode('manual'),
    togglePause: () => {
      if (modeRef.current === 'automatic') changeMode('paused');
      else {
        changeMode('automatic');
        startFromGesture.current();
      }
    },
  };
}
