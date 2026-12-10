import { mediaUrl } from '@/lib/cinema-media';
import { useEffect, useRef, useState } from 'react';
import { cues, filmFrames, framesPerSecond } from './timeline';

// Starting one frame in forces a real first seek. Some decoders report loadeddata
// at timestamp zero before drawImage can copy a valid picture.
const firstSeekFrame = 1;
const reducedMotionQuery = '(prefers-reduced-motion: reduce)';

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
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(() => window.matchMedia(reducedMotionQuery).matches);
  const saveData = Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
  const enabled = posterReady && !reduced && !saveData && !failed;
  const still = !enabled || paused;
  motionEnabled.current = !still;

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
          if (previous === null) setVideoReady(true);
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
    const update = () => {
      raf = null;
      const position = -element.getBoundingClientRect().top;
      const index = Math.max(0, offsets.findLastIndex((offset) => offset <= position));
      const next = offsets[index + 1] ?? element.offsetHeight - window.innerHeight;
      const fraction = Math.min(1, Math.max(0, (position - offsets[index]) / Math.max(1, next - offsets[index])));
      const start = cues[index].frame;
      const end = (cues[index + 1]?.frame ?? filmFrames) - 1;
      const frame = Math.round(start + fraction * (end - start));
      targetFrame.current = Math.max(firstSeekFrame, frame);
      requestedCue.current = index;
      element.parentElement?.style.setProperty('--journey-progress', String(frame / (filmFrames - 1)));
      if (!motionEnabled.current) {
        if (presentedFrame.current !== null && index !== cueAtFrame(presentedFrame.current)) {
          presentedFrame.current = null;
          setVideoReady(false);
        }
        showCue(index);
      }
      seek();
    };
    const schedule = () => { if (raf === null) raf = requestAnimationFrame(update); };
    const measure = () => {
      offsets = panels.map((panel) => panel.offsetTop);
      schedule();
    };
    const observer = new ResizeObserver(measure);
    panels.forEach((panel) => observer.observe(panel));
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

  useEffect(() => {
    if (!enabled) {
      presentedFrame.current = null;
      setVideoReady(false);
      showCue(requestedCue.current);
    } else if (!paused) {
      // The decoder may already be on target when resuming within the same cue.
      showDecodedFrame();
    }
  }, [enabled, paused]);

  const activePoster = cues[active].poster;
  useEffect(() => {
    if (videoReady) return;
    const image = new Image();
    image.onload = () => setPoster(activePoster);
    image.src = mediaUrl(activePoster, 'webp');
    return () => { image.onload = null; };
  }, [activePoster, videoReady]);

  return {
    track, player, surface, active, poster, enabled, videoReady, paused,
    source: mediaUrl('journey', 'mp4'),
    canAnimate: !reduced && !saveData && !failed,
    staticMode: still,
    setPosterReady, setFailed, togglePause: () => setPaused((value) => !value), seek, showDecodedFrame,
  };
}
